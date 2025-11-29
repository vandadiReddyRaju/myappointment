const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
    getDoctorProfile,
    updateDoctorProfile,
    getDoctorAppointments,
    updateAppointment
} = require('../controllers/doctorController');

router.use(protect);
router.use(authorize('doctor'));

router.get('/profile', getDoctorProfile);
router.put('/profile', updateDoctorProfile);
router.get('/appointments', getDoctorAppointments);
router.patch('/appointments/:id', updateAppointment);

module.exports = router;
