
const User = require('../DB/models/user');
const mongoose = require('mongoose');

// GET ALL USERS
async function getAllUsers(req, res) {
    try {
        const users = await User.find();

        return res.status(200).json({
            status: 'success',
            users
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
}

// CREATE USER
async function createUser(req, res) {
    try {
        const {
            first_name,
            last_name,
            email,
            gender,
            job_title
        } = req.body;

        const user = await User.create({
            first_name,
            last_name,
            email,
            gender,
            job_title
        });

        return res.status(201).json({
            status: 'success',
            message: 'User created successfully',
            user
        });

    } catch (error) {
        return res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
}

// GET SINGLE USER
async function getUserById(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid user ID'
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'User not found'
            });
        }

        return res.status(200).json({
            status: 'success',
            message: 'User found successfully',
            user
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
}

// UPDATE USER
async function updateUser(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid user ID'
            });
        }

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Request body is empty'
            });
        }

        const allowedFields = [
            'first_name',
            'last_name',
            'email',
            'gender',
            'job_title'
        ];

        const updateData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                status: 'error',
                message: 'No valid fields provided'
            });
        }

        const user = await User.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'User not found'
            });
        }

        return res.status(200).json({
            status: 'success',
            message: 'User updated successfully',
            user
        });

    } catch (error) {
        return res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
}

// DELETE USER
async function deleteUser(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid user ID'
            });
        }

        const user = await User.findByIdAndDelete(id);

        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'User not found'
            });
        }

        return res.status(200).json({
            status: 'success',
            message: 'User deleted successfully',
            user
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
}

module.exports = {
    getAllUsers,
    createUser,
    getUserById,
    updateUser,
    deleteUser
};
