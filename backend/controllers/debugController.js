import { sendNotificationEmail } from '../services/emailService.js';

export const sendTestEmail = async (req, res) => {
  try {
    // allow sending to any address in development only
    if (process.env.NODE_ENV === 'production') return res.status(403).json({ message: 'Not allowed in production' });
    const { to, subject, text, html } = req.body;
    if (!to || !to.includes('@')) return res.status(400).json({ message: 'Valid "to" email required' });
    const s = subject || 'Test from TaskRelay';
    const t = text || 'This is a test email from TaskRelay';
    const h = html || `<p>${t}</p>`;
    const result = await sendNotificationEmail(to, s, t, h);
    res.status(200).json({ message: 'sent', result });
  } catch (err) {
    console.error('Debug send email failed', err);
    res.status(500).json({ message: 'failed', error: err?.message || String(err) });
  }
};
