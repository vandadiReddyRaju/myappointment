const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
    getPatientProfile,
    updatePatientProfile,
    searchDoctors,
    getDoctorDetails,
    bookAppointment,
    getMyAppointments,
    cancelAppointment
} = require('../controllers/patientController');

router.use(protect);
router.use(authorize('patient'));

router.get('/profile', getPatientProfile);
router.put('/profile', updatePatientProfile);

router.get('/doctors', searchDoctors);
router.get('/doctors/:id', getDoctorDetails);

router.post('/appointments', bookAppointment);
router.get('/appointments', getMyAppointments);
router.patch('/appointments/:id/cancel', cancelAppointment);

module.exports = router;
