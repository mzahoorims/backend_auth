
const mongoose = require('mongoose');

async function connectMongoDB() {
    try {
        console.log('Attempting to connect to MongoDB...');

        await mongoose.connect(process.env.MONGO_URL);

        console.log('MongoDB Connected Successfully!');

    } catch (error) {
        console.log('MongoDB Connection Error:', error.message);
        throw error;
    }
}

module.exports = connectMongoDB;
