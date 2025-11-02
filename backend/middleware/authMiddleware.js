// backend/middleware/authMiddleware.js (with debug logs)

import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  // Accept token from cookie OR Authorization header (Bearer)
  let token = req.cookies && req.cookies.jwt ? req.cookies.jwt : null;
  if (!token && req.headers && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    console.log('Middleware: Token found. Verifying...');
    const secret = process.env.JWT_SECRET || 'dev_jwt_secret';
    const decoded = jwt.verify(token, secret);
    console.log('Middleware: Token verified. Searching for user with ID:', decoded.userId);
    req.user = await User.findById(decoded.userId).select('-password');
    if (!req.user) return res.status(401).json({ message: 'Not authorized, user not found' });
    console.log('Middleware: User found:', req.user.email);
    next();
  } catch (error) {
    console.error('Middleware Error:', error);
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};