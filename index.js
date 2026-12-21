
require('dotenv').config();

const express = require('express');
const app = express();

const connectMongoDB = require('./DB/connect');

const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');

const port = process.env.PORT || 3000;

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

// Home API
app.get('/', (req, res) => {
    return res.send('Welcome to MongoDB REST API');
});

// User CRUD Routes
app.use('/api/users', userRoutes);

// Authentication Routes
app.use('/api/auth', authRoutes);

// Start Server
async function startServer() {
    try {
        await connectMongoDB();

        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });

    } catch (error) {
        console.error('Server failed to start:', error.message);
        process.exit(1);
    }
}

startServer();
