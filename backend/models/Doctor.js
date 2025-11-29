const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialization: String,
    experienceYears: Number,
    degrees: [String],
    availability: [
        {
            date: Date,
            startTime: String,
            endTime: String,
            breaks: [{ start: String, end: String }]
        }
    ],
    isActive: { type: Boolean, default: true },
    consultationFee: Number,
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
