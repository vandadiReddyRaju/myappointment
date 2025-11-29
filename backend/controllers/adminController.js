const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const DiseaseCategory = require('../models/DiseaseCategory');
const ActivityLog = require('../models/ActivityLog');
const bcrypt = require('bcryptjs');

// --- Dashboard Stats ---
exports.getDashboardStats = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const totalAppointmentsToday = await Appointment.countDocuments({
            scheduledDate: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
        });
        const pendingAppointments = await Appointment.countDocuments({ status: 'requested' });
        const totalDoctors = await Doctor.countDocuments({});
        const totalPatients = await Patient.countDocuments({});

        // Appointments per status
        const appointmentsByStatus = await Appointment.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        res.json({
            totalAppointmentsToday,
            pendingAppointments,
            totalDoctors,
            totalPatients,
            appointmentsByStatus
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// --- Doctor Management ---
exports.getAllDoctors = async (req, res) => {
    try {
        const { search, specialization, isActive, page = 1, limit = 10 } = req.query;
        const query = {};

        if (specialization) query.specialization = specialization;
        if (isActive !== undefined) query.isActive = isActive === 'true';

        let doctorQuery = Doctor.find(query).populate('userId', 'name email phone profilePicUrl');

        // If search is provided, we need to filter by User name/email which is in a different collection
        // This is tricky with Mongoose separate collections. 
        // Option 1: Find Users first matching search, then find Doctors with those userIds.
        if (search) {
            const users = await User.find({
                role: 'doctor',
                $or: [
                    { name: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } }
                ]
            }).select('_id');
            const userIds = users.map(u => u._id);
            query.userId = { $in: userIds };
            // Re-run find with updated query
            doctorQuery = Doctor.find(query).populate('userId', 'name email phone profilePicUrl');
        }

        const doctors = await doctorQuery
            .skip((page - 1) * limit)
            .limit(Number(limit));

        const total = await Doctor.countDocuments(query);

        res.json({ doctors, total, page: Number(page), pages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.createDoctor = async (req, res) => {
    // This is similar to register but admin only and maybe more fields
    // For now, we reuse the register logic or call it directly? 
    // Better to have separate logic here to allow setting availability immediately etc.
    try {
        const { name, email, password, phone, specialization, experienceYears, consultationFee, availability } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'doctor',
            phone
        });

        const doctor = await Doctor.create({
            userId: user._id,
            specialization,
            experienceYears,
            consultationFee,
            availability // Expecting array of objects
        });

        res.status(201).json({ message: 'Doctor created successfully', doctor });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateDoctor = async (req, res) => {
    try {
        const { id } = req.params; // Doctor ID
        const { name, phone, specialization, experienceYears, consultationFee, availability, isActive } = req.body;

        const doctor = await Doctor.findById(id);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

        // Update User fields
        if (name || phone) {
            await User.findByIdAndUpdate(doctor.userId, { name, phone });
        }

        // Update Doctor fields
        if (specialization) doctor.specialization = specialization;
        if (experienceYears) doctor.experienceYears = experienceYears;
        if (consultationFee) doctor.consultationFee = consultationFee;
        if (availability) doctor.availability = availability;
        if (isActive !== undefined) doctor.isActive = isActive;

        await doctor.save();
        res.json({ message: 'Doctor updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        const doctor = await Doctor.findById(id);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

        await User.findByIdAndDelete(doctor.userId);
        await Doctor.findByIdAndDelete(id);
        // Also consider cancelling future appointments

        res.json({ message: 'Doctor deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// --- Patient Management ---
exports.getAllPatients = async (req, res) => {
    try {
        const { search, page = 1, limit = 10 } = req.query;
        const query = {};

        if (search) {
            const users = await User.find({
                role: 'patient',
                $or: [
                    { name: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } }
                ]
            }).select('_id');
            const userIds = users.map(u => u._id);
            query.userId = { $in: userIds };
        }

        const patients = await Patient.find(query)
            .populate('userId', 'name email phone profilePicUrl')
            .skip((page - 1) * limit)
            .limit(Number(limit));

        const total = await Patient.countDocuments(query);

        res.json({ patients, total, page: Number(page), pages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// --- Appointment Management ---
exports.getAllAppointments = async (req, res) => {
    try {
        const { status, date, doctorId, page = 1, limit = 10 } = req.query;
        const query = {};

        if (status) query.status = status;
        if (date) {
            const startDate = new Date(date);
            startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(date);
            endDate.setHours(23, 59, 59, 999);
            query.scheduledDate = { $gte: startDate, $lte: endDate };
        }
        if (doctorId) query.doctorId = doctorId;

        const appointments = await Appointment.find(query)
            .populate({
                path: 'patientId',
                populate: { path: 'userId', select: 'name email phone' }
            })
            .populate({
                path: 'doctorId',
                populate: { path: 'userId', select: 'name email' }
            })
            .sort({ scheduledDate: -1 })
            .skip((page - 1) * limit)
            .limit(Number(limit));

        const total = await Appointment.countDocuments(query);

        res.json({ appointments, total, page: Number(page), pages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateAppointmentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, reason, newDate, newStartTime, newEndTime } = req.body;

        const appointment = await Appointment.findById(id);
        if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

        appointment.status = status;
        if (reason) appointment.notes = (appointment.notes || '') + `\nStatus changed to ${status}: ${reason}`;

        if (status === 'rescheduled' && newDate) {
            appointment.scheduledDate = newDate;
            appointment.scheduledStartTime = newStartTime;
            appointment.scheduledEndTime = newEndTime;
        }

        await appointment.save();

        // Trigger Notification (Mock)
        console.log(`[NOTIFICATION] Appointment ${id} status changed to ${status}`);

        if (status === 'approved') {
            const { triggerAppointmentConfirmation } = require('../services/n8nService');
            // Fetch full details for notification
            const fullAppointment = await Appointment.findById(id)
                .populate('patientId')
                .populate('doctorId');

            if (fullAppointment) {
                triggerAppointmentConfirmation({
                    appointmentId: id,
                    patientId: fullAppointment.patientId._id,
                    doctorId: fullAppointment.doctorId._id,
                    date: fullAppointment.scheduledDate,
                    time: fullAppointment.scheduledStartTime
                });
            }
        }

        res.json({ message: 'Appointment updated', appointment });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// --- Disease Categories ---
exports.getDiseaseCategories = async (req, res) => {
    try {
        const categories = await DiseaseCategory.find({});
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.createDiseaseCategory = async (req, res) => {
    try {
        const { name, description } = req.body;
        const category = await DiseaseCategory.create({ name, description });
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteDiseaseCategory = async (req, res) => {
    try {
        await DiseaseCategory.findByIdAndDelete(req.params.id);
        res.json({ message: 'Category deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
