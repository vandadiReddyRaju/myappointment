const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const User = require('../models/User');

exports.getPatientProfile = async (req, res) => {
    try {
        const patient = await Patient.findOne({ userId: req.user._id }).populate('userId', 'name email phone profilePicUrl');
        if (!patient) return res.status(404).json({ message: 'Patient profile not found' });
        res.json(patient);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updatePatientProfile = async (req, res) => {
    try {
        const { dob, gender, emergencyContact, name, phone, profilePicUrl } = req.body;

        const patient = await Patient.findOne({ userId: req.user._id });
        if (!patient) return res.status(404).json({ message: 'Patient profile not found' });

        if (dob) patient.dob = dob;
        if (gender) patient.gender = gender;
        if (emergencyContact) patient.emergencyContact = emergencyContact;

        await patient.save();

        if (name || phone || profilePicUrl) {
            await User.findByIdAndUpdate(req.user._id, { name, phone, profilePicUrl });
        }

        res.json({ message: 'Profile updated successfully', patient });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.searchDoctors = async (req, res) => {
    try {
        const { search, specialization, page = 1, limit = 10 } = req.query;
        const query = { isActive: true };

        if (specialization) query.specialization = specialization;

        let doctorQuery = Doctor.find(query).populate('userId', 'name email phone profilePicUrl');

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

exports.getDoctorDetails = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id).populate('userId', 'name email phone profilePicUrl');
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
        res.json(doctor);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.bookAppointment = async (req, res) => {
    try {
        const { doctorId, diseaseCategory, symptoms, scheduledDate, scheduledStartTime, scheduledEndTime } = req.body;

        const patient = await Patient.findOne({ userId: req.user._id });
        if (!patient) return res.status(404).json({ message: 'Patient profile not found' });

        // Check availability (basic check)
        // Real implementation should check against doctor's availability slots and existing appointments
        const existingAppointment = await Appointment.findOne({
            doctorId,
            scheduledDate: new Date(scheduledDate),
            scheduledStartTime,
            status: { $nin: ['cancelled', 'rejected'] }
        });

        if (existingAppointment) {
            return res.status(400).json({ message: 'Slot already booked' });
        }

        const appointment = await Appointment.create({
            patientId: patient._id,
            doctorId,
            diseaseCategory,
            symptoms,
            scheduledDate,
            scheduledStartTime,
            scheduledEndTime,
            createdBy: req.user._id,
            status: 'requested'
        });

        // Trigger Notification
        console.log(`[NOTIFICATION] New appointment request for doctor ${doctorId}`);

        res.status(201).json({ message: 'Appointment booked successfully', appointment });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getMyAppointments = async (req, res) => {
    try {
        const patient = await Patient.findOne({ userId: req.user._id });
        if (!patient) return res.status(404).json({ message: 'Patient profile not found' });

        const appointments = await Appointment.find({ patientId: patient._id })
            .populate({
                path: 'doctorId',
                populate: { path: 'userId', select: 'name email profilePicUrl' }
            })
            .sort({ scheduledDate: -1 });

        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.cancelAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        const patient = await Patient.findOne({ userId: req.user._id });
        const appointment = await Appointment.findOne({ _id: id, patientId: patient._id });

        if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

        if (appointment.status === 'completed') {
            return res.status(400).json({ message: 'Cannot cancel completed appointment' });
        }

        appointment.status = 'cancelled';
        appointment.notes = (appointment.notes || '') + `\nCancelled by patient: ${reason}`;
        await appointment.save();

        res.json({ message: 'Appointment cancelled' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
