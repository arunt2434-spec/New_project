const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get all users (for suggested friends)
router.get('/', async (req, res) => {
    try {
        const { excludeId } = req.query;
        
        let query = {};
        if (excludeId) {
            const mongoose = require('mongoose');
            if (mongoose.Types.ObjectId.isValid(excludeId)) {
                query._id = { $ne: excludeId };
            }
        }

        const users = await User.find(query)
            .select('-password')
            .sort({ points: -1 });

        res.json({
            success: true,
            users
        });

    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error',
            error: error.message 
        });
    }
});

// Get user by ID
router.get('/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password')
            .populate('friends', 'name email avatar workouts streak points')
            .populate('friendRequestsReceived', 'name email avatar workouts streak points');

        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        res.json({
            success: true,
            user
        });

    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error',
            error: error.message 
        });
    }
});

// Update user stats
router.put('/:id', async (req, res) => {
    try {
        const { workouts, streak, points, completedChallenges } = req.body;

        const updateData = {};
        if (workouts !== undefined) updateData.workouts = workouts;
        if (streak !== undefined) updateData.streak = streak;
        if (points !== undefined) updateData.points = points;
        if (completedChallenges !== undefined) updateData.completedChallenges = completedChallenges;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        res.json({
            success: true,
            message: 'User updated successfully',
            user
        });

    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error',
            error: error.message 
        });
    }
});

// Increment workout and points
router.post('/:id/workout', async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { 
                $inc: { workouts: 1, points: 100 },
            },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        res.json({
            success: true,
            message: 'Workout completed! +100 points',
            user
        });

    } catch (error) {
        console.error('Workout update error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error',
            error: error.message 
        });
    }
});

module.exports = router;
