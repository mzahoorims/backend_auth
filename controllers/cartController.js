
const Cart = require('../DB/models/cartModel');
const Product = require('../DB/models/productModel');


// HELPER: CALCULATE CART TOTAL
const calculateCart = (cart) => {

    const totalItems = cart.items.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const totalAmount = cart.items.reduce(
        (sum, item) => sum + (item.price * item.quantity),
        0
    );

    return {
        totalItems,
        totalAmount
    };
};


// 1. ADD PRODUCT TO CART
const addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;

        if (!productId) {
            return res.status(400).json({
                status: 'error',
                message: 'Product ID is required'
            });
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Quantity must be a positive integer'
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                status: 'error',
                message: 'Product not found'
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                status: 'error',
                message: 'Insufficient product stock'
            });
        }

        let cart = await Cart.findOne({
            user: req.userId
        });

        if (!cart) {
            cart = new Cart({
                user: req.userId,
                items: []
            });
        }

        const existingItem = cart.items.find(
            item => item.product.toString() === productId
        );

        if (existingItem) {

            const newQuantity = existingItem.quantity + quantity;

            if (newQuantity > product.stock) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Insufficient product stock'
                });
            }

            existingItem.quantity = newQuantity;

        } else {

            cart.items.push({
                product: product._id,
                quantity,
                price: product.price
            });
        }

        await cart.save();

        const totals = calculateCart(cart);

        return res.status(200).json({
            status: 'success',
            message: 'Product added to cart successfully',
            data: cart,
            ...totals
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};


// 2. GET USER CART
const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user: req.userId
        }).populate('items.product');

        if (!cart) {
            return res.status(200).json({
                status: 'success',
                message: 'Your cart is empty',
                data: [],
                totalItems: 0,
                totalAmount: 0
            });
        }

        const totals = calculateCart(cart);

        return res.status(200).json({
            status: 'success',
            message: 'Cart fetched successfully',
            data: cart.items,
            ...totals
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};


// 3. UPDATE PRODUCT QUANTITY
const updateCart = async (req, res) => {
    try {
        const { quantity } = req.body;
        const { itemId } = req.params;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Quantity must be a positive integer'
            });
        }

        const cart = await Cart.findOne({
            user: req.userId
        });

        if (!cart) {
            return res.status(404).json({
                status: 'error',
                message: 'Cart not found'
            });
        }

        const item = cart.items.id(itemId);

        if (!item) {
            return res.status(404).json({
                status: 'error',
                message: 'Cart item not found'
            });
        }

        const product = await Product.findById(item.product);

        if (!product) {
            return res.status(404).json({
                status: 'error',
                message: 'Product not found'
            });
        }

        if (quantity > product.stock) {
            return res.status(400).json({
                status: 'error',
                message: 'Insufficient product stock'
            });
        }

        item.quantity = quantity;

        await cart.save();

        return res.status(200).json({
            status: 'success',
            message: 'Cart quantity updated successfully',
            data: cart,
            ...calculateCart(cart)
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};


// 4. INCREASE QUANTITY
const increaseQuantity = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user: req.userId
        });

        if (!cart) {
            return res.status(404).json({
                status: 'error',
                message: 'Cart not found'
            });
        }

        const item = cart.items.id(req.params.itemId);

        if (!item) {
            return res.status(404).json({
                status: 'error',
                message: 'Cart item not found'
            });
        }

        const product = await Product.findById(item.product);

        if (!product || item.quantity >= product.stock) {
            return res.status(400).json({
                status: 'error',
                message: 'Cannot increase quantity. Stock limit reached.'
            });
        }

        item.quantity += 1;

        await cart.save();

        return res.status(200).json({
            status: 'success',
            message: 'Quantity increased successfully',
            data: cart,
            ...calculateCart(cart)
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};


// 5. DECREASE QUANTITY
const decreaseQuantity = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user: req.userId
        });

        if (!cart) {
            return res.status(404).json({
                status: 'error',
                message: 'Cart not found'
            });
        }

        const item = cart.items.id(req.params.itemId);

        if (!item) {
            return res.status(404).json({
                status: 'error',
                message: 'Cart item not found'
            });
        }

        if (item.quantity <= 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Minimum quantity is 1. Use remove API instead.'
            });
        }

        item.quantity -= 1;

        await cart.save();

        return res.status(200).json({
            status: 'success',
            message: 'Quantity decreased successfully',
            data: cart,
            ...calculateCart(cart)
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};


// 6. REMOVE SINGLE ITEM
const removeFromCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user: req.userId
        });

        if (!cart) {
            return res.status(404).json({
                status: 'error',
                message: 'Cart not found'
            });
        }

        const item = cart.items.id(req.params.itemId);

        if (!item) {
            return res.status(404).json({
                status: '404',
                message: 'Cart item not found'
            });
        }

        cart.items.pull({
            _id: req.params.itemId
        });

        await cart.save();

        return res.status(200).json({
            status: 'success',
            message: 'Product removed from cart successfully',
            data: cart,
            ...calculateCart(cart)
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};


// 7. CLEAR COMPLETE CART
const clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user: req.userId
        });

        if (!cart) {
            return res.status(200).json({
                status: 'success',
                message: 'Cart is already empty'
            });
        }

        cart.items = [];

        await cart.save();

        return res.status(200).json({
            status: 'success',
            message: 'Cart cleared successfully',
            data: [],
            totalItems: 0,
            totalAmount: 0
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};


// 8. GET CART TOTAL
const getCartTotal = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user: req.userId
        });

        if (!cart) {
            return res.status(200).json({
                status: 'success',
                totalItems: 0,
                totalAmount: 0
            });
        }

        return res.status(200).json({
            status: 'success',
            ...calculateCart(cart)
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};


module.exports = {
    addToCart,
    getCart,
    updateCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    getCartTotal
};
