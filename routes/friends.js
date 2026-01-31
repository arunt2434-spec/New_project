const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get user's friends
router.get('/:userId', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .populate('friends', 'name email avatar workouts streak points');

        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        res.json({
            success: true,
            friends: user.friends
        });

    } catch (error) {
        console.error('Get friends error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error',
            error: error.message 
        });
    }
});

// Get friend requests
router.get('/:userId/requests', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .populate('friendRequestsReceived', 'name email avatar workouts streak points');

        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        res.json({
            success: true,
            requests: user.friendRequestsReceived
        });

    } catch (error) {
        console.error('Get friend requests error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error',
            error: error.message 
        });
    }
});

// Send friend request
router.post('/request', async (req, res) => {
    try {
        const { senderId, receiverId } = req.body;

        if (senderId === receiverId) {
            return res.status(400).json({ 
                success: false, 
                message: 'Cannot send friend request to yourself' 
            });
        }

        const sender = await User.findById(senderId);
        const receiver = await User.findById(receiverId);

        if (!sender || !receiver) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        // Check if already friends
        if (sender.friends.includes(receiverId)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Already friends with this user' 
            });
        }

        // Check if request already sent
        if (sender.friendRequestsSent.includes(receiverId)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Friend request already sent' 
            });
        }

        // Add to sender's sent requests
        sender.friendRequestsSent.push(receiverId);
        await sender.save();

        // Add to receiver's received requests
        receiver.friendRequestsReceived.push(senderId);
        await receiver.save();

        res.json({
            success: true,
            message: `Friend request sent to ${receiver.name}`
        });

    } catch (error) {
        console.error('Send friend request error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error',
            error: error.message 
        });
    }
});

// Accept friend request
router.post('/accept', async (req, res) => {
    try {
        const { userId, requesterId } = req.body;

        const user = await User.findById(userId);
        const requester = await User.findById(requesterId);

        if (!user || !requester) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        // Remove from pending requests
        user.friendRequestsReceived = user.friendRequestsReceived.filter(
            id => id.toString() !== requesterId
        );
        requester.friendRequestsSent = requester.friendRequestsSent.filter(
            id => id.toString() !== userId
        );

        // Add to friends list (both ways)
        if (!user.friends.includes(requesterId)) {
            user.friends.push(requesterId);
        }
        if (!requester.friends.includes(userId)) {
            requester.friends.push(userId);
        }

        await user.save();
        await requester.save();

        const updatedUser = await User.findById(userId)
            .populate('friends', 'name email avatar workouts streak points')
            .populate('friendRequestsReceived', 'name email avatar workouts streak points')
            .select('-password');

        res.json({
            success: true,
            message: `You are now friends with ${requester.name}`,
            user: updatedUser
        });

    } catch (error) {
        console.error('Accept friend request error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error',
            error: error.message 
        });
    }
});

// Reject friend request
router.delete('/reject', async (req, res) => {
    try {
        const { userId, requesterId } = req.body;

        const user = await User.findById(userId);
        const requester = await User.findById(requesterId);

        if (!user || !requester) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        // Remove from pending requests
        user.friendRequestsReceived = user.friendRequestsReceived.filter(
            id => id.toString() !== requesterId
        );
        requester.friendRequestsSent = requester.friendRequestsSent.filter(
            id => id.toString() !== userId
        );

        await user.save();
        await requester.save();

        res.json({
            success: true,
            message: 'Friend request declined'
        });

    } catch (error) {
        console.error('Reject friend request error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error',
            error: error.message 
        });
    }
});

module.exports = router;
