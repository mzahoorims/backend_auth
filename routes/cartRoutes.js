
const express = require('express');

const router = express.Router();

const authMiddleware = require('../middleware/authmiddleware');

const {
    addToCart,
    getCart,
    updateCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    getCartTotal
} = require('../controllers/cartController');


// All cart routes require authentication
router.use(authMiddleware);

// ADD PRODUCT
router.post('/add', addToCart);

// GET COMPLETE CART
router.get('/', getCart);

// UPDATE QUANTITY
router.put('/update/:itemId', updateCart);

// INCREASE QUANTITY
router.patch('/increase/:itemId', increaseQuantity);

// DECREASE QUANTITY
router.patch('/decrease/:itemId', decreaseQuantity);

// REMOVE SINGLE ITEM
router.delete('/remove/:itemId', removeFromCart);

// CLEAR CART
router.delete('/clear', clearCart);

// GET TOTAL
router.get('/total', getCartTotal);


module.exports = router;
