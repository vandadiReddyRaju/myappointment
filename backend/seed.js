const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Patient = require('./models/Patient');
const Appointment = require('./models/Appointment');
const DiseaseCategory = require('./models/DiseaseCategory');

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        // Clear existing data
        await User.deleteMany({});
        await Doctor.deleteMany({});
        await Patient.deleteMany({});
        await Appointment.deleteMany({});
        await DiseaseCategory.deleteMany({});

        console.log('Data cleared');

        // Create Admin
        const salt = await bcrypt.genSalt(10);
        const adminPassword = await bcrypt.hash('AdminPass123!', salt);
        const admin = await User.create({
            role: 'admin',
            email: 'admin@clinic.com',
            password: adminPassword,
            name: 'Super Admin',
            phone: '1234567890'
        });

        // Create Doctors
        const doctorUsers = [];
        const doctors = [];
        const specializations = ['Cardiologist', 'Dermatologist', 'General Physician'];

        for (let i = 0; i < 3; i++) {
            const password = await bcrypt.hash('DoctorPass123!', salt);
            const user = await User.create({
                role: 'doctor',
                email: `doctor${i + 1}@clinic.com`,
                password: password,
                name: `Dr. ${specializations[i]}`,
                phone: `123456789${i + 1}`
            });
            doctorUsers.push(user);

            const doctor = await Doctor.create({
                userId: user._id,
                specialization: specializations[i],
                experienceYears: 5 + i,
                degrees: ['MBBS', 'MD'],
                consultationFee: 100 + (i * 50),
                availability: []
            });
            doctors.push(doctor);
        }

        // Create Patients
        const patientUsers = [];
        const patients = [];
        for (let i = 0; i < 5; i++) {
            const password = await bcrypt.hash('PatientPass123!', salt);
            const user = await User.create({
                role: 'patient',
                email: `patient${i + 1}@clinic.com`,
                password: password,
                name: `Patient ${i + 1}`,
                phone: `987654321${i}`
            });
            patientUsers.push(user);

            const patient = await Patient.create({
                userId: user._id,
                dob: new Date(1990, i, 1),
                gender: i % 2 === 0 ? 'Male' : 'Female',
                emergencyContact: {
                    name: 'Emergency Contact',
                    phone: '1112223333',
                    relation: 'Parent'
                }
            });
            patients.push(patient);
        }

        // Create Disease Categories
        const diseases = ['Flu', 'Heart Pain', 'Skin Rash', 'General Checkup'];
        for (const d of diseases) {
            await DiseaseCategory.create({ name: d, description: `Description for ${d}` });
        }

        // Create Appointments
        // 5 appointments
        const statuses = ['requested', 'approved', 'completed', 'cancelled', 'rescheduled'];
        for (let i = 0; i < 5; i++) {
            await Appointment.create({
                patientId: patients[i]._id,
                doctorId: doctors[i % 3]._id,
                diseaseCategory: diseases[i % 4],
                symptoms: 'Sample symptoms',
                status: statuses[i],
                scheduledDate: new Date(),
                scheduledStartTime: '10:00',
                scheduledEndTime: '10:30',
                createdBy: patientUsers[i]._id
            });
        }

        console.log('Seed data imported!');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

seedData();
