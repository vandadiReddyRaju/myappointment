const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    dob: Date,
    gender: String,
    emergencyContact: {
        name: String,
        phone: String,
        relation: String
    },
    medicalReports: [{
        filename: String,
        url: String,
        uploadedAt: Date
    }],
}, { timestamps: true });

module.exports = mongoose.model('Patient', patientSchema);
