const mongoose = require('mongoose');

const diseaseCategorySchema = new mongoose.Schema({
    name: String,
    description: String,
}, { timestamps: true });

module.exports = mongoose.model('DiseaseCategory', diseaseCategorySchema);
