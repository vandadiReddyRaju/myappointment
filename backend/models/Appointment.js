const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    diseaseCategory: String,
    symptoms: String,
    status: {
        type: String,
        enum: ['requested', 'approved', 'rejected', 'rescheduled', 'cancelled', 'completed'],
        default: 'requested'
    },
    scheduledDate: Date,
    scheduledStartTime: String,
    scheduledEndTime: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: String,
    prescriptionUrl: String,
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
