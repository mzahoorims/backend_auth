
const express = require('express');
const router = express.Router();

const {
    signup,
    verifyOTP,
    login,
    forgotPassword,
    resetPassword,
    changePassword
} = require('../controllers/authController');

const authMiddleware = require('../middleware/authmiddleware');

// SIGNUP
router.post('/signup', signup);

// EMAIL OTP VERIFICATION
router.post('/verify-otp', verifyOTP);

// LOGIN
router.post('/login', login);

// FORGOT PASSWORD
router.post('/forgot-password', forgotPassword);

// RESET PASSWORD
router.post('/reset-password', resetPassword);

// CHANGE PASSWORD (JWT REQUIRED)
router.post('/change-password', authMiddleware, changePassword);

module.exports = router;
