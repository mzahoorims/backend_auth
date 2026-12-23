


// require('dotenv').config();

// const express = require('express');
// const app = express();

// const connectMongoDB = require('./DB/connect');

// const userRoutes = require('./routes/userRoutes');
// const authRoutes = require('./routes/authRoutes');

// // Middleware
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Debug Middleware
// app.use((req, res, next) => {
//     console.log('Method:', req.method);
//     console.log('URL:', req.originalUrl);
//     console.log('Content-Type:', req.headers['content-type']);
//     next();
// });

// // MongoDB connection middleware
// app.use(async (req, res, next) => {
//     try {
//         await connectMongoDB();
//         next();
//     } catch (error) {
//         console.error('MongoDB Connection Error:', error);

//         res.status(500).json({
//             status: 'error',
//             message: 'Database connection failed'
//         });
//     }
// });

// // Home API
// app.get('/', (req, res) => {
//     res.send('Welcome to MongoDB REST API');
// });

// // User CRUD Routes
// app.use('/api/users', userRoutes);

// // Authentication Routes
// app.use('/api/auth', authRoutes);

// // Export Express app for Vercel
// module.exports = app;



const express = require('express');
require('dotenv').config();

const connectDB = require('./DB/connect');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');

const app = express();

// DATABASE CONNECTION
connectDB();

// MIDDLEWARE
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HOME ROUTE
app.get('/', (req, res) => {
    res.send('Welcome to Shopping Cart API');
});

// EXISTING ROUTES
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// PRODUCT ROUTES
app.use('/api/products', productRoutes);

// CART ROUTES
app.use('/api/cart', cartRoutes);


// SERVER
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
