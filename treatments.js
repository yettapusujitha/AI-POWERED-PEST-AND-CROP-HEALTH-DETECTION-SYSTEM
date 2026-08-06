const express = require('express');
const router = express.Router();
const SavedTreatment = require('../models/SavedTreatment');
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

// Save a treatment plan
router.post('/save', authenticateToken, async (req, res) => {
    try {
        const { diseaseName, scanId, treatmentType, treatmentContent } = req.body;

        if (!treatmentType || !treatmentContent) {
            return res.status(400).json({
                success: false,
                message: 'Treatment type and content are required'
            });
        }

        const savedTreatment = new SavedTreatment({
            user: req.user.userId,
            diseaseName,
            scanId: scanId || null,
            treatmentType,
            treatmentContent
        });

        await savedTreatment.save();

        res.status(201).json({
            success: true,
            message: 'Treatment plan saved successfully',
            savedTreatment
        });

    } catch (error) {
        console.error('Save treatment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again later.',
            error: error.message
        });
    }
});

// Get user's saved treatment plans
router.get('/', authenticateToken, async (req, res) => {
    try {
        const treatments = await SavedTreatment.find({ user: req.user.userId })
            .sort({ savedAt: -1 })
            .populate('scanId', 'imageUrl createdAt'); // Optional: populate scan details if needed

        res.json({
            success: true,
            treatments
        });

    } catch (error) {
        console.error('Get treatments error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again later.',
            error: error.message
        });
    }
});

module.exports = router;
