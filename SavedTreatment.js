const mongoose = require('mongoose');

const savedTreatmentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    diseaseName: {
        type: String,
        required: true
    },
    scanId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Scan'
    },
    treatmentType: {
        type: String,
        enum: ['organic', 'chemical'],
        required: true
    },
    treatmentContent: [{
        title: String,
        description: String,
        icon: String
    }],
    savedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('SavedTreatment', savedTreatmentSchema);
