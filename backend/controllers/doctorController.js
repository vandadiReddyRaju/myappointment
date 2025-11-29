const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const User = require('../models/User');

exports.getDoctorProfile = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ userId: req.user._id }).populate('userId', 'name email phone profilePicUrl');
        if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
        res.json(doctor);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateDoctorProfile = async (req, res) => {
    try {
        const { specialization, experienceYears, consultationFee, availability, name, phone, profilePicUrl } = req.body;

        const doctor = await Doctor.findOne({ userId: req.user._id });
        if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

        if (specialization) doctor.specialization = specialization;
        if (experienceYears) doctor.experienceYears = experienceYears;
        if (consultationFee) doctor.consultationFee = consultationFee;
        if (availability) doctor.availability = availability;

        await doctor.save();

        if (name || phone || profilePicUrl) {
            await User.findByIdAndUpdate(req.user._id, { name, phone, profilePicUrl });
        }

        res.json({ message: 'Profile updated successfully', doctor });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getDoctorAppointments = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ userId: req.user._id });
        if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

        const { status, date, page = 1, limit = 10 } = req.query;
        const query = { doctorId: doctor._id };

        if (status) query.status = status;
        if (date) {
            const startDate = new Date(date);
            startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(date);
            endDate.setHours(23, 59, 59, 999);
            query.scheduledDate = { $gte: startDate, $lte: endDate };
        }

        const appointments = await Appointment.find(query)
            .populate({
                path: 'patientId',
                populate: { path: 'userId', select: 'name email phone dob gender' }
            })
            .sort({ scheduledDate: 1 })
            .skip((page - 1) * limit)
            .limit(Number(limit));

        const total = await Appointment.countDocuments(query);

        res.json({ appointments, total, page: Number(page), pages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, reason, notes, prescriptionUrl } = req.body;

        const doctor = await Doctor.findOne({ userId: req.user._id });
        const appointment = await Appointment.findOne({ _id: id, doctorId: doctor._id });

        if (!appointment) return res.status(404).json({ message: 'Appointment not found or not assigned to you' });

        if (status) appointment.status = status;
        if (notes) appointment.notes = notes; // Append or replace? Let's replace or append logic in frontend. Here just save.
        if (prescriptionUrl) appointment.prescriptionUrl = prescriptionUrl;

        if (reason) {
            appointment.notes = (appointment.notes || '') + `\nReason: ${reason}`;
        }

        await appointment.save();

        // Trigger Notification (Mock)
        console.log(`[NOTIFICATION] Doctor updated appointment ${id} to ${status}`);

        res.json({ message: 'Appointment updated', appointment });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
