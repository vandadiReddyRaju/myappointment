const request = require('supertest');
const app = require('../server');
const mongoose = require('mongoose');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');

let patientToken;
let doctorId;

describe('Patient Endpoints', () => {
    const bcrypt = require('bcryptjs');

    // ...

    beforeAll(async () => {
        await mongoose.connect(process.env.MONGO_URI);

        // Cleanup specific test users if they exist
        await User.deleteMany({ email: { $in: ['dr.booking@example.com', 'patient.test@example.com'] } });
        // We need to find the doctor/patient docs associated with these emails to delete them safely, 
        // but since we are creating fresh ones, we can just ensure the Users are gone. 
        // Orphaned doctor/patient docs might remain if we don't look them up, but it's safer than deleteMany({})

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        // Create doctor for booking
        const doctorUser = await User.create({
            name: 'Dr. Booking',
            email: 'dr.booking@example.com',
            password: hashedPassword,
            role: 'doctor',
            phone: `111${Math.floor(Math.random() * 10000000)}`
        });
        const doctor = await Doctor.create({
            userId: doctorUser._id,
            specialization: 'General',
            experienceYears: 10,
            consultationFee: 100
        });
        doctorId = doctor._id;

        // Create patient
        const patientUser = await User.create({
            name: 'Patient Test',
            email: 'patient.test@example.com',
            password: hashedPassword,
            role: 'patient',
            phone: `222${Math.floor(Math.random() * 10000000)}`
        });
        await Patient.create({
            userId: patientUser._id,
            dob: new Date(),
            gender: 'Female'
        });

        // Login
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'patient.test@example.com',
                password: 'password123'
            });
        patientToken = res.body.accessToken;
    });

    afterAll(async () => {
        // Safe cleanup - find users first to get IDs
        const users = await User.find({ email: { $in: ['dr.booking@example.com', 'patient.test@example.com'] } });
        const userIds = users.map(u => u._id);

        await Doctor.deleteMany({ userId: { $in: userIds } });
        await Patient.deleteMany({ userId: { $in: userIds } });
        await User.deleteMany({ _id: { $in: userIds } });
        await mongoose.connection.close();
    });

    it('should search doctors', async () => {
        const res = await request(app)
            .get('/api/patient/doctors')
            .set('Authorization', `Bearer ${patientToken}`);
        expect(res.statusCode).toEqual(200);
        expect(res.body.doctors.length).toBeGreaterThan(0);
    });

    it('should book an appointment', async () => {
        const res = await request(app)
            .post('/api/patient/appointments')
            .set('Authorization', `Bearer ${patientToken}`)
            .send({
                doctorId,
                diseaseCategory: 'Flu',
                symptoms: 'Fever',
                scheduledDate: new Date(),
                scheduledStartTime: '10:00',
                scheduledEndTime: '10:30'
            });
        expect(res.statusCode).toEqual(201);
    });
});
