const request = require('supertest');
const app = require('../server');
const mongoose = require('mongoose');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const bcrypt = require('bcryptjs');

let adminToken;
let doctorId;

describe('Admin Endpoints', () => {
    beforeAll(async () => {
        await mongoose.connect(process.env.MONGO_URI);

        // Cleanup if exists
        await User.deleteMany({ email: 'admin.test@example.com' });
        await User.deleteMany({ email: 'dr.test@example.com' });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        // Create admin user
        const admin = await User.create({
            name: 'Admin Test',
            email: 'admin.test@example.com',
            password: hashedPassword,
            role: 'admin',
            phone: '9999999999'
        });

        // Login to get token
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'admin.test@example.com',
                password: 'password123'
            });

        adminToken = res.body.accessToken;
        if (!adminToken) console.error('Failed to get admin token:', res.body);
    });

    afterAll(async () => {
        await User.deleteMany({ email: 'admin.test@example.com' });
        if (doctorId) {
            await Doctor.findByIdAndDelete(doctorId);
        }
        await User.deleteMany({ email: 'dr.test@example.com' });
        await mongoose.connection.close();
    });

    it('should get dashboard stats', async () => {
        const res = await request(app)
            .get('/api/admin/dashboard')
            .set('Authorization', `Bearer ${adminToken}`);
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('totalDoctors');
    });

    it('should create a doctor', async () => {
        const res = await request(app)
            .post('/api/admin/doctors')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                name: 'Dr. Test',
                email: 'dr.test@example.com',
                password: 'password123',
                role: 'doctor',
                phone: `987${Math.floor(Math.random() * 10000000)}`,
                specialization: 'General',
                experienceYears: 5,
                consultationFee: 100,
                availability: []
            });

        expect(res.statusCode).toEqual(201);
        doctorId = res.body.doctor._id;
    });
});
