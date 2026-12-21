
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    first_name: {
        type: String,
        required: true,
        trim: true
    },

    last_name: {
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

    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
        required: true
    },

    job_title: {
        type: String,
        required: true,
        trim: true
    }

}, {
    timestamps: true
});

const User = mongoose.model('User', userSchema);

module.exports = User;
