const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const friendRoutes = require('./routes/friends');
const leaderboardRoutes = require('./routes/leaderboard');
const nutritionRoutes = require('./routes/nutrition');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (HTML, CSS, JS, images)
app.use(express.static(__dirname));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/friends', friendRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/nutrition', nutritionRoutes);

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'fitness_challenge.html'));
});

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI;

if (MONGODB_URI) {
    mongoose.connect(MONGODB_URI)
        .then(async () => {
            console.log('✅ Connected to MongoDB');
            
            // Seed some sample users if database is empty (only in development or if explicitly allowed)
            if (process.env.NODE_ENV !== 'production' || process.env.ALLOW_SEEDING === 'true') {
                const User = require('./models/User');
                const userCount = await User.countDocuments();
                
                if (userCount === 0) {
                    console.log('📝 Seeding sample users...');
                    const sampleUsers = [
                        { name: 'Sarah Johnson', email: 'sarah@example.com', password: 'password123', weight: 65, goal: 'lose-weight', bodyType: 'toned', workouts: 45, streak: 30, points: 3200 },
                        { name: 'Mike Wilson', email: 'mike@example.com', password: 'password123', weight: 80, goal: 'build-muscle', bodyType: 'muscular', workouts: 38, streak: 22, points: 2800 },
                        { name: 'Emma Davis', email: 'emma@example.com', password: 'password123', weight: 58, goal: 'get-fit', bodyType: 'lean', workouts: 52, streak: 35, points: 3800 },
                        { name: 'Alex Turner', email: 'alex@example.com', password: 'password123', weight: 75, goal: 'increase-stamina', bodyType: 'balanced', workouts: 28, streak: 18, points: 2100 },
                        { name: 'Lisa Chen', email: 'lisa@example.com', password: 'password123', weight: 55, goal: 'tone-body', bodyType: 'toned', workouts: 35, streak: 25, points: 2600 },
                    ];
                    
                    for (const userData of sampleUsers) {
                        const user = new User(userData);
                        await user.save();
                    }
                    console.log('✅ Sample users created successfully!');
                }
            }
        })
        .catch(err => {
            console.error('❌ MongoDB connection error:', err.message);
        });
} else {
    console.warn('⚠️ MONGODB_URI is not defined in environment variables.');
}

// Start server (only if not running as a Vercel serverless function)
if (process.env.NODE_ENV !== 'production' && require.main === module) {
    app.listen(PORT, () => {
        console.log('');
        console.log('🔥 ═══════════════════════════════════════════');
        console.log('🏋️  FITQUEST SERVER STARTED');
        console.log('🔥 ═══════════════════════════════════════════');
        console.log(`🌐 Server running at: http://localhost:${PORT}`);
        console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
        console.log('');
        console.log('📌 Available API Endpoints:');
        console.log('   POST /api/auth/register - Register new user');
        console.log('   POST /api/auth/login    - Login user');
        console.log('   GET  /api/users         - Get all users');
        console.log('   GET  /api/users/:id     - Get user by ID');
        console.log('   PUT  /api/users/:id     - Update user stats');
        console.log('   GET  /api/friends/:id   - Get user\'s friends');
        console.log('   POST /api/friends/request - Send friend request');
        console.log('   POST /api/friends/accept  - Accept friend request');
        console.log('   GET  /api/leaderboard   - Get leaderboard');
        console.log('   GET  /api/nutrition     - Get nutrition data');
        console.log('');
        console.log('🔥 ═══════════════════════════════════════════');
    });
}

// Export the app for Vercel
module.exports = app;
