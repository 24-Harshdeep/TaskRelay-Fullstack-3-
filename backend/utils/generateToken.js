import jwt from 'jsonwebtoken';

const generateToken = (res, userId) => {
  const secret = process.env.JWT_SECRET || 'dev_jwt_secret';
  const token = jwt.sign({ userId }, secret, {
    expiresIn: '30d',
  });

  // Send as HTTP-only cookie (more secure). In development we relax 'secure' so localhost works.
  res.cookie('jwt', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV !== 'development', // Use secure cookies in production
    // Use 'lax' by default but provide token in JSON too for clients that prefer Authorization header.
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });

  // Also return the token so the controller can include it in the JSON response for JS clients.
  return token;
};

export default generateToken;