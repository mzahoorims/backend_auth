
const express = require('express');
const router = express.Router();

const multer = require('multer');
const upload = multer();

const {
    getAllUsers,
    createUser,
    getUserById,
    updateUser,
    deleteUser
} = require('../controllers/userController');

router.get('/', getAllUsers);

router.post('/', upload.none(), createUser);

router.get('/:id', getUserById);

router.patch('/:id', upload.none(), updateUser);

router.delete('/:id', deleteUser);

module.exports = router;
