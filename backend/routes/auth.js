import express from 'express';
import passport from 'passport';
import {
  registerUser,
  authUser,
  getUserProfile,
  logoutUser
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import generateToken from '../utils/generateToken.js';

const router = express.Router();

// --- Standard Authentication Routes ---
router.post('/register', registerUser);
router.post('/login', authUser);
router.post('/logout', logoutUser);
router.get('/profile', protect, getUserProfile);

// --- Google OAuth Routes ---
router.get(
    '/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get(
  '/google/callback',
  passport.authenticate('google', {
    failureRedirect: process.env.FRONTEND_URL ? `${process.env.FRONTEND_URL}/login` : 'http://localhost:5173/login',
    session: false
  }),
  (req, res) => {
    // Generate JWT token and set cookie
    generateToken(res, req.user._id);
    // Redirect to frontend root - the frontend will detect the cookie and fetch user profile
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/?oauth=success`);
  }
);

export default router;