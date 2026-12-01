
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Load backend environment variables
require('dotenv').config({
    path: path.join(__dirname, '.env')
});

// Import routes
const auth = require('./routes/auth');
const item = require('./routes/items');
const admin = require('./routes/admin');

const app = express();

// Middleware
app.use(express.json());

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Serve uploaded food images
app.use(
    '/uploads',
    express.static(path.join(__dirname, 'uploads'))
);

// Serve frontend files
const frontendPath = path.join(__dirname, '../frontend');

app.use(express.static(frontendPath));

// API routes
app.use('/', item);
app.use('/auth', auth);
app.use('/admin', admin);

// Port configuration
const PORT = process.env.PORT || 4000;

// Start server after MongoDB connection
const startServer = async () => {
    try {

        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is not configured');
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB Connected Successfully!');

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`SmartServe server running on port ${PORT}`);
        });

    } catch (error) {

        console.error('Server startup failed:', error.message);

        process.exit(1);

    }
};

startServer();
