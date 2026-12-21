
const mongoose = require('mongoose');

const authUserSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    isVerified: {
        type: Boolean,
        default: false
    },

    otp: {
        type: String,
        default: null
    },

    otpExpiry: {
        type: Date,
        default: null
    },

    otpPurpose: {
        type: String,
        enum: ['signup', 'forgot-password', null],
        default: null
    }

}, {
    timestamps: true
});

const AuthUser = mongoose.model('AuthUser', authUserSchema);

module.exports = AuthUser;
