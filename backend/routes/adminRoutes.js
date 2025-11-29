const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
    getDashboardStats,
    getAllDoctors,
    createDoctor,
    updateDoctor,
    deleteDoctor,
    getAllPatients,
    getAllAppointments,
    updateAppointmentStatus,
    getDiseaseCategories,
    createDiseaseCategory,
    deleteDiseaseCategory
} = require('../controllers/adminController');

// All routes are protected and admin only
router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);

router.get('/doctors', getAllDoctors);
router.post('/doctors', createDoctor);
router.put('/doctors/:id', updateDoctor);
router.delete('/doctors/:id', deleteDoctor);

router.get('/patients', getAllPatients);

router.get('/appointments', getAllAppointments);
router.patch('/appointments/:id/status', updateAppointmentStatus);

router.get('/disease-categories', getDiseaseCategories);
router.post('/disease-categories', createDiseaseCategory);
router.delete('/disease-categories/:id', deleteDiseaseCategory);

module.exports = router;
