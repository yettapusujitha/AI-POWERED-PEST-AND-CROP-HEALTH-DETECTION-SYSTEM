const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    imageUrl: {
        type: String,
        required: true
    },
    isHealthy: {
        type: Boolean,
        default: false
    },
    diseaseName: {
        type: String,
        default: null
    },
    confidence: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },
    savedTreatmentPlan: {
        type: String,
        enum: ['organic', 'chemical', null],
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for faster queries
scanSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Scan', scanSchema);

