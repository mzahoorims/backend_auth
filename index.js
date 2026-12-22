
// require('dotenv').config();

// const express = require('express');
// const app = express();

// const connectMongoDB = require('./DB/connect');

// const userRoutes = require('./routes/userRoutes');
// const authRoutes = require('./routes/authRoutes');

// const port = process.env.PORT || 3000;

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

// // Home API
// app.get('/', (req, res) => {
//     return res.send('Welcome to MongoDB REST API');
// });

// // User CRUD Routes
// app.use('/api/users', userRoutes);

// // Authentication Routes
// app.use('/api/auth', authRoutes);

// // Start Server
// async function startServer() {
//     try {
//         await connectMongoDB();

//         const PORT = process.env.PORT || 3000;

//         app.listen(PORT, () => {
//             console.log(`Server running on port ${PORT}`);
//         });

//     } catch (error) {
//         console.error('Server failed to start:', error.message);
//         process.exit(1);
//     }
// }

// startServer();





require('dotenv').config();

const express = require('express');
const app = express();

const connectMongoDB = require('./DB/connect');

const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Debug Middleware
app.use((req, res, next) => {
    console.log('Method:', req.method);
    console.log('URL:', req.originalUrl);
    console.log('Content-Type:', req.headers['content-type']);
    next();
});

// MongoDB connection middleware
app.use(async (req, res, next) => {
    try {
        await connectMongoDB();
        next();
    } catch (error) {
        console.error('MongoDB Connection Error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Database connection failed'
        });
    }
});

// Home API
app.get('/', (req, res) => {
    res.send('Welcome to MongoDB REST API');
});

// User CRUD Routes
app.use('/api/users', userRoutes);

// Authentication Routes
app.use('/api/auth', authRoutes);

// Export Express app for Vercel
module.exports = app;
