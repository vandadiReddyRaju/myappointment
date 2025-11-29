const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { uploadFile } = require('../controllers/uploadController');

router.post('/', protect, uploadFile);

module.exports = router;
