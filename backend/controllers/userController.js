import User from '../models/User.js';

// @desc    Search for users by username or email
// @route   GET /api/users/search?q=query
// @access  Private
export const searchUsers = async (req, res) => {
    const query = req.query.q ? {
        $or: [
            { username: { $regex: req.query.q, $options: 'i' } },
            { email: { $regex: req.query.q, $options: 'i' } }
        ]
    } : {};

    try {
        // Find users, exclude the current user from results, and select only key fields
        const users = await User.find(query)
            .where('_id').ne(req.user._id)
            .select('id username email');
            
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

// @desc    Get a single user by ID
// @route   GET /api/users/:id
// @access  Private
export const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};