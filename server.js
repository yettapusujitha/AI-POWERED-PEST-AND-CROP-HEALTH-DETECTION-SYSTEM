const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files from the frontend directory
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/TomatoGuardAI?directConnection=true';
mongoose.connect(MONGODB_URI)
.then(() => {
    console.log('✅ Connected to MongoDB');
})
.catch((error) => {
    console.error('❌ MongoDB connection error:', error);
});

// Import Routes
const authRoutes = require('./routes/auth');
const scanRoutes = require('./routes/scans');
const treatmentRoutes = require('./routes/treatments');

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/treatments', treatmentRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'TomatoGuard AI API is running' });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        service: 'TomatoGuard AI API',
        status: 'running',
        endpoints: {
            health: '/api/health',
            signup: '/api/auth/signup (POST)',
            login: '/api/auth/login (POST)',
            scans: '/api/scans (GET, POST)'
        },
        message: 'API server is running. Use the frontend HTML files to interact with the application.'
    });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});

