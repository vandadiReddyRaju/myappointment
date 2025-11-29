const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    role: { type: String, enum: ['admin', 'doctor', 'patient'], required: true },
    email: { type: String, unique: true, required: true, index: true },
    password: { type: String, required: true, select: false },
    name: { type: String, required: true },
    phone: { type: String },
    profilePicUrl: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
