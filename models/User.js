const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: 6
    },
    avatar: {
        type: String,
        default: function() {
            return this.name ? this.name.charAt(0).toUpperCase() : 'U';
        }
    },
    weight: {
        type: Number,
        min: 30,
        max: 300
    },
    goal: {
        type: String,
        enum: ['lose-weight', 'build-muscle', 'get-fit', 'increase-stamina', 'tone-body'],
        default: 'get-fit'
    },
    bodyType: {
        type: String,
        enum: ['lean', 'muscular', 'toned', 'balanced'],
        default: 'balanced'
    },
    // Stats
    workouts: {
        type: Number,
        default: 0
    },
    streak: {
        type: Number,
        default: 0
    },
    points: {
        type: Number,
        default: 0
    },
    completedChallenges: {
        type: Number,
        default: 0
    },
    // Friends system
    friends: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    friendRequestsSent: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    friendRequestsReceived: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Update avatar when name changes
userSchema.pre('save', function(next) {
    if (this.isModified('name') && this.name) {
        this.avatar = this.name.charAt(0).toUpperCase();
    }
    next();
});

module.exports = mongoose.model('User', userSchema);
