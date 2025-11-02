import nodemailer from 'nodemailer';

// Try to load SendGrid client if available
let sgMail = null;
try {
  // eslint-disable-next-line import/no-extraneous-dependencies
  // top-level await is allowed in ESM; load only if installed
  const imported = await import('@sendgrid/mail');
  sgMail = imported && (imported.default || imported);
} catch (e) {
  sgMail = null;
}

/**
 * Sends a notification email. Prefers SendGrid when SENDGRID_API_KEY is provided.
 * Falls back to SMTP via nodemailer if SMTP env vars are present.
 * Returns a structured result { ok: boolean, provider: 'sendgrid'|'smtp', info, error }
 */
export const sendNotificationEmail = async (to, subject, text, html) => {
  const sgKey = process.env.SENDGRID_API_KEY || process.env.SENDFRID_API_KEY;
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER || '';

  if (!to || !to.includes('@')) {
    const e = new Error('Invalid "to" email');
    console.error(e);
    throw e;
  }

  // Prefer SendGrid when key present
  if (sgKey && sgMail) {
    try {
      sgMail.setApiKey(sgKey);
      if (!from) {
        const warnMsg = 'EMAIL_FROM is not set; SendGrid will reject the email';
        console.error(warnMsg);
        throw new Error(warnMsg);
      }
      const msg = { to, from: from || 'no-reply@taskrelay.local', subject, text, html };
      const res = await sgMail.send(msg);
      console.log('SendGrid send result:', res && res[0] ? res[0].statusCode : 'ok');
      return { ok: true, provider: 'sendgrid', info: res };
    } catch (err) {
      const errorMsg = err?.response?.body?.errors?.[0]?.message || err?.message || 'Unknown SendGrid error';
      console.error('SendGrid send failed:', errorMsg);
      console.error('Full error:', err?.response?.body || err);
      
      // If sender not verified, throw clear error
      if (errorMsg.includes('Sender') || errorMsg.includes('from') || errorMsg.includes('verified')) {
        throw new Error(`SendGrid Error: Sender email "${from}" is not verified. Please verify it at https://app.sendgrid.com/settings/sender_auth/senders`);
      }
      // fall through to attempt SMTP if available
      console.log('Attempting SMTP fallback...');
    }
  } else if (sgKey && !sgMail) {
    console.warn('SENDGRID key present but @sendgrid/mail not installed; skipping sendgrid');
  }

  // SMTP fallback via nodemailer if SMTP config present
  const smtpHost = process.env.EMAIL_HOST;
  const smtpUser = process.env.EMAIL_USER;
  const smtpPass = process.env.EMAIL_PASS;
  const smtpPort = process.env.EMAIL_PORT || 587;
  const smtpSecure = (process.env.EMAIL_SECURE === 'true' || String(smtpPort) === '465');

  if (smtpHost || (smtpUser && smtpPass)) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: smtpUser ? { user: smtpUser, pass: smtpPass } : undefined,
      });

      const info = await transporter.sendMail({ from: `"TaskRelay" <${from || smtpUser || 'no-reply@taskrelay.local'}>`, to, subject, text, html });
      console.log('Nodemailer message sent: %s', info.messageId);
      return { ok: true, provider: 'smtp', info };
    } catch (error) {
      console.error('Nodemailer send failed:', error?.response || error?.message || error);
      throw error;
    }
  }

  const err = new Error('No email provider configured: set SENDGRID_API_KEY or SMTP env vars (EMAIL_HOST / EMAIL_USER / EMAIL_PASS)');
  console.error(err.message);
  throw err;
};

// Example usage:
// sendNotificationEmail(
//   'user@example.com',
//   'Task Deadline Approaching',
//   'Your task "Design Landing Page" is due tomorrow.',
//   '<b>Your task "Design Landing Page" is due tomorrow.</b>'
// );