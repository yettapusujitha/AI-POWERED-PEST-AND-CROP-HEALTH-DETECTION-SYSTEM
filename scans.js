const express = require('express');
const router = express.Router();
const http = require('http');
const Scan = require('../models/Scan');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access denied. No token provided.'
        });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                success: false,
                message: 'Invalid or expired token.'
            });
        }
        req.user = user;
        next();
    });
};

// Helper to proxy requests to ML service
const proxyRequest = (path, method, body) => {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: '127.0.0.1',
            port: 5000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': body ? Buffer.byteLength(body) : 0
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    // Try to parse JSON, if fails return text
                    const jsonData = JSON.parse(data);
                    resolve({ statusCode: res.statusCode, data: jsonData });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, data: { message: data || 'Non-JSON response from ML service' } });
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        if (body) {
            req.write(body);
        }
        req.end();
    });
};

// Proxy for ML Health Check
router.get('/ml-health', async (req, res) => {
    try {
        const result = await proxyRequest('/api/health', 'GET');
        res.status(result.statusCode).json(result.data);
    } catch (error) {
        console.error('ML Service connection error:', error);
        res.status(503).json({
            success: false,
            message: 'ML Service unavailable',
            model_loaded: false
        });
    }
});

// Proxy for ML Prediction
router.post('/predict', authenticateToken, async (req, res) => {
    try {
        const result = await proxyRequest('/api/predict', 'POST', JSON.stringify(req.body));
        res.status(result.statusCode).json(result.data);
    } catch (error) {
        console.error('ML Prediction error:', error);
        res.status(503).json({
            success: false,
            message: 'Prediction failed: ML Service unavailable'
        });
    }
});

// Create a new scan
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { imageUrl, isHealthy, diseaseName, confidence } = req.body;

        const scan = new Scan({
            userId: req.user.userId,
            imageUrl,
            isHealthy: isHealthy || false,
            diseaseName: diseaseName || null,
            confidence: confidence || 0
        });

        await scan.save();

        res.status(201).json({
            success: true,
            message: 'Scan saved successfully',
            scan
        });

    } catch (error) {
        console.error('Create scan error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again later.',
            error: error.message
        });
    }
});

// Get user's scans (recent scans)
router.get('/', authenticateToken, async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const skip = parseInt(req.query.skip) || 0;

        const scans = await Scan.find({ userId: req.user.userId })
            .sort({ createdAt: -1 })
            .limit(limit)
            .skip(skip);

        res.json({
            success: true,
            scans,
            count: scans.length
        });

    } catch (error) {
        console.error('Get scans error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again later.',
            error: error.message
        });
    }
});

// Get a specific scan by ID
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const scan = await Scan.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!scan) {
            return res.status(404).json({
                success: false,
                message: 'Scan not found'
            });
        }

        res.json({
            success: true,
            scan
        });

    } catch (error) {
        console.error('Get scan error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again later.',
            error: error.message
        });
    }
});

// Update scan (e.g., to save treatment plan)
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const { savedTreatmentPlan } = req.body;

        const scan = await Scan.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!scan) {
            return res.status(404).json({
                success: false,
                message: 'Scan not found'
            });
        }

        if (savedTreatmentPlan) {
            scan.savedTreatmentPlan = savedTreatmentPlan;
        }

        await scan.save();

        res.json({
            success: true,
            message: 'Scan updated successfully',
            scan
        });

    } catch (error) {
        console.error('Update scan error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again later.',
            error: error.message
        });
    }
});

module.exports = router;

