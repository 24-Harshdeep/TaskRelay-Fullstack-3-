import express from 'express';
import { searchUsers, getUserById } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes in this file are protected and can only be accessed by logged-in users.
router.use(protect);

// @route   GET /api/users
// @desc    Search for users by username or email query
// @access  Private
// Example: /api/users?q=rohit
router.get('/', searchUsers);


// @route   GET /api/users/:id
// @desc    Get a single user by their ID
// @access  Private
router.get('/:id', getUserById);


export default router;