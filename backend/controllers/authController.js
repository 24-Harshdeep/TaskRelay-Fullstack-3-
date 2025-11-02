import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

// @desc    Auth user/set token
// @route   POST /api/auth/login
// @access  Public
export const authUser = async (req, res) => {
  console.log('--- Login attempt received ---');
  console.log('Request body:', req.body); // Check if data arrives
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      const token = generateToken(res, user._id);
      console.log('Login successful for:', user.email);
      res.status(200).json({
        _id: user._id,
        username: user.username,
        email: user.email,
        token,
      });
    } else {
      console.log('Login failed: Invalid email or password');
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Error in authUser:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  console.log('--- Registration attempt received ---');
  console.log('Request body:', req.body);
  try {
    const { username, email, password } = req.body;

    // --- FIX: Check for both existing email AND username ---
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });

    if (existingUser) {
      // Determine which field is duplicated for a better error message
      let message = 'User already exists.';
      if (existingUser.email === email) {
        message = 'A user with this email already exists.';
      } else if (existingUser.username === username) {
        message = 'This username is already taken.';
      }
      
      console.log(`Registration failed: ${message}`);
      return res.status(400).json({ message });
    }

    const user = await User.create({
      username,
      email,
      password,
    });

    if (user) {
      const token = generateToken(res, user._id);
      console.log('Registration successful for:', user.email);
      res.status(201).json({
        _id: user._id,
        username: user.username,
        email: user.email,
        token,
      });
    } else {
      // This case is less likely to be hit now, but good to keep
      console.log('Registration failed: Invalid user data');
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Error in registerUser:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};


// ... (getUserProfile and logoutUser functions)
export const getUserProfile = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.status(200).json({
      _id: req.user._id,
      username: req.user.username,
      email: req.user.email,
    });
  } catch (error) {
    console.error('Error in getUserProfile:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

export const logoutUser = (req, res) => {
  try {
    // Clear the JWT cookie
    res.clearCookie('jwt', {
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'lax',
    });
    return res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Error in logoutUser:', error);
    return res.status(500).json({ message: 'Server Error' });
  }
};