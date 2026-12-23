
const Product = require('../DB/models/productModel');

// CREATE PRODUCT
const createProduct = async (req, res) => {
    try {
        const { name, description, price, image, stock } = req.body;

        if (!name || price === undefined) {
            return res.status(400).json({
                status: 'error',
                message: 'Product name and price are required'
            });
        }

        const product = await Product.create({
            name,
            description,
            price,
            image,
            stock
        });

        return res.status(201).json({
            status: 'success',
            message: 'Product created successfully',
            data: product
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};


// GET ALL PRODUCTS
const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find().sort({
            createdAt: -1
        });

        return res.status(200).json({
            status: 'success',
            total: products.length,
            data: products
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};


// GET SINGLE PRODUCT
const getSingleProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                status: 'error',
                message: 'Product not found'
            });
        }

        return res.status(200).json({
            status: 'success',
            data: product
        });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
};


module.exports = {
    createProduct,
    getAllProducts,
    getSingleProduct
};
