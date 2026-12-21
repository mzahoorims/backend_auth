
const AuthUser = require('../DB/models/authUser');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const sendEmail = require('../utils/sendEmail');

// Generate OTP
function generateOTP() {
    return crypto.randomInt(100000, 1000000).toString();
}

// Hash OTP
function hashOTP(otp) {
    return crypto
        .createHash('sha256')
        .update(otp)
        .digest('hex');
}

// Generate JWT
function generateToken(user) {
    return jwt.sign(
        {
            id: user._id,
            email: user.email
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '1d'
        }
    );
}

// ========================================
// 1. SIGNUP
// ========================================

async function signup(req, res) {
    try {
        const { name, email, password, confirm_password } = req.body;

        if (!name || !email || !password || !confirm_password) {
            return res.status(400).json({
                status: 'error',
                message: 'All fields are required'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid email address'
            });
        }

        if (password !== confirm_password) {
            return res.status(400).json({
                status: 'error',
                message: 'Passwords do not match'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                status: 'error',
                message: 'Password must be at least 8 characters'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        let user = await AuthUser.findOne({
            email: normalizedEmail
        });

        if (user && user.isVerified) {
            return res.status(409).json({
                status: 'error',
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const otp = generateOTP();

        const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

        if (user) {
            user.name = name.trim();
            user.password = hashedPassword;
            user.otp = hashOTP(otp);
            user.otpExpiry = otpExpiry;
            user.otpPurpose = 'signup';

            await user.save();

        } else {
            user = await AuthUser.create({
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                otp: hashOTP(otp),
                otpExpiry,
                otpPurpose: 'signup'
            });
        }

        try {
            await sendEmail(
                normalizedEmail,
                'Email Verification OTP',
                `<h2>Email Verification</h2>
                 <p>Your verification OTP is:</p>
                 <h1>${otp}</h1>
                 <p>This OTP expires in 5 minutes.</p>`
            );
        } catch (emailError) {
            user.otp = null;
            user.otpExpiry = null;
            user.otpPurpose = null;
            await user.save();

            return res.status(500).json({
                status: 'error',
                message: 'Unable to send verification email'
            });
        }

        return res.status(200).json({
            status: 'success',
            message: 'OTP sent successfully. Please verify your email.'
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
}

// ========================================
// 2. VERIFY EMAIL OTP
// ========================================

async function verifyOTP(req, res) {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                status: 'error',
                message: 'Email and OTP are required'
            });
        }

        const user = await AuthUser.findOne({
            email: email.trim().toLowerCase(),
            isVerified: false,
            otpPurpose: 'signup'
        });

        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'Signup request not found'
            });
        }

        if (!user.otp || !user.otpExpiry ||
            user.otpExpiry.getTime() <= Date.now()) {
            return res.status(400).json({
                status: 'error',
                message: 'OTP expired. Please signup again.'
            });
        }

        if (user.otp !== hashOTP(String(otp))) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid OTP'
            });
        }

        user.isVerified = true;
        user.otp = null;
        user.otpExpiry = null;
        user.otpPurpose = null;

        await user.save();

        return res.status(200).json({
            status: 'success',
            message: 'Account created successfully'
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
}

// ========================================
// 3. LOGIN
// ========================================

async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                status: 'error',
                message: 'Email and password are required'
            });
        }

        const user = await AuthUser.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid email or password'
            });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                status: 'error',
                message: 'Please verify your email first'
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid email or password'
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            status: 'success',
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
}

// ========================================
// 4. FORGOT PASSWORD
// ========================================

async function forgotPassword(req, res) {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                status: 'error',
                message: 'Email is required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await AuthUser.findOne({
            email: normalizedEmail,
            isVerified: true
        });

        // Generic response prevents email enumeration.
        const successResponse = {
            status: 'success',
            message: 'If the verified account exists, a reset OTP will be sent.'
        };

        if (!user) {
            return res.status(200).json(successResponse);
        }

        const otp = generateOTP();

        user.otp = hashOTP(otp);
        user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
        user.otpPurpose = 'forgot-password';

        await user.save();

        try {
            await sendEmail(
                normalizedEmail,
                'Password Reset OTP',
                `<h2>Password Reset</h2>
                 <p>Your password reset OTP is:</p>
                 <h1>${otp}</h1>
                 <p>This OTP expires in 5 minutes.</p>`
            );
        } catch (emailError) {
            user.otp = null;
            user.otpExpiry = null;
            user.otpPurpose = null;
            await user.save();

            return res.status(500).json({
                status: 'error',
                message: 'Unable to send password reset email'
            });
        }

        return res.status(200).json(successResponse);

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
}

// ========================================
// 5. RESET PASSWORD
// ========================================

async function resetPassword(req, res) {
    try {
        const {
            email,
            otp,
            password,
            confirm_password
        } = req.body;

        if (!email || !otp || !password || !confirm_password) {
            return res.status(400).json({
                status: 'error',
                message: 'All fields are required'
            });
        }

        if (password !== confirm_password) {
            return res.status(400).json({
                status: 'error',
                message: 'Passwords do not match'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                status: 'error',
                message: 'Password must be at least 8 characters'
            });
        }

        const user = await AuthUser.findOne({
            email: email.trim().toLowerCase(),
            isVerified: true,
            otpPurpose: 'forgot-password'
        });

        if (!user) {
            return res.status(400).json({
                status: 'error',
                message: 'Password reset request not found'
            });
        }

        if (!user.otp || !user.otpExpiry ||
            user.otpExpiry.getTime() <= Date.now()) {
            return res.status(400).json({
                status: 'error',
                message: 'OTP expired. Request a new OTP.'
            });
        }

        if (user.otp !== hashOTP(String(otp))) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid OTP'
            });
        }

        user.password = await bcrypt.hash(password, 12);

        user.otp = null;
        user.otpExpiry = null;
        user.otpPurpose = null;

        await user.save();

        return res.status(200).json({
            status: 'success',
            message: 'Password change Successfully'
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
}

// ========================================
// 6. CHANGE PASSWORD
// ========================================

async function changePassword(req, res) {
    try {
        const {
            old_password,
            password,
            confirm_password
        } = req.body;

        if (!old_password || !password || !confirm_password) {
            return res.status(400).json({
                status: 'error',
                message: 'All fields are required'
            });
        }

        if (password !== confirm_password) {
            return res.status(400).json({
                status: 'error',
                message: 'Passwords do not match'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                status: 'error',
                message: 'Password must be at least 8 characters'
            });
        }

        const user = await AuthUser.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'User not found'
            });
        }

        const isMatch = await bcrypt.compare(
            old_password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                status: 'error',
                message: 'Old password is incorrect'
            });
        }

        user.password = await bcrypt.hash(password, 12);

        await user.save();

        return res.status(200).json({
            status: 'success',
            message: 'Password change Successfully'
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
}

// Export Functions
module.exports = {
    signup,
    verifyOTP,
    login,
    forgotPassword,
    resetPassword,
    changePassword
};
