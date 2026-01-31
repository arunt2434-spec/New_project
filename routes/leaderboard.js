const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get leaderboard (all users sorted by points)
router.get('/', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;

        const users = await User.find()
            .select('name email avatar workouts streak points')
            .sort({ points: -1 })
            .limit(limit);

        res.json({
            success: true,
            leaderboard: users
        });

    } catch (error) {
        console.error('Leaderboard error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error',
            error: error.message 
        });
    }
});

module.exports = router;
