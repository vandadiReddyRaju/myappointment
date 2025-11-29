const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const RefreshToken = require('../models/RefreshToken');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');
const { registerSchema, loginSchema } = require('../utils/validation');

// Helper to create refresh token in DB
const createRefreshToken = async (user, ipAddress) => {
    const token = generateRefreshToken(user._id);
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    await new RefreshToken({
        user: user._id,
        token,
        expires,
        createdByIp: ipAddress
    }).save();
    return token;
};

exports.register = async (req, res) => {
    try {
        const { error } = registerSchema.validate(req.body);
        if (error) return res.status(400).json({ message: error.details[0].message });

        const { email, password, role, name, phone, ...otherDetails } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: 'User already exists' });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            phone
        });

        // Create role specific profile
        if (role === 'doctor') {
            await Doctor.create({
                userId: user._id,
                specialization: otherDetails.specialization,
                experienceYears: otherDetails.experienceYears,
                consultationFee: otherDetails.consultationFee
            });
        } else if (role === 'patient') {
            await Patient.create({
                userId: user._id,
                dob: otherDetails.dob,
                gender: otherDetails.gender
            });
        }

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error(error);
        if (error.code === 11000) {
            const field = Object.keys(error.keyValue)[0];
            return res.status(400).json({ message: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists` });
        }
        res.status(500).json({ message: 'Server error' });
    }
};

exports.login = async (req, res) => {
    try {
        const { error } = loginSchema.validate(req.body);
        if (error) return res.status(400).json({ message: error.details[0].message });

        const { email, password } = req.body;
        const user = await User.findOne({ email }).select('+password');

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const accessToken = generateAccessToken(user._id, user.role);
        const refreshToken = await createRefreshToken(user, req.ip);

        // Set refresh token in HTTP-only cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            accessToken,
            refreshToken // Sending it in body too just in case client needs it for non-browser
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.refreshToken = async (req, res) => {
    const token = req.cookies.refreshToken || req.body.refreshToken;
    if (!token) return res.status(400).json({ message: 'Token is required' });

    try {
        const rToken = await RefreshToken.findOne({ token });
        if (!rToken || !rToken.isActive) {
            return res.status(400).json({ message: 'Invalid refresh token' });
        }

        const user = await User.findById(rToken.user);
        const newAccessToken = generateAccessToken(user._id, user.role);
        const newRefreshToken = await createRefreshToken(user, req.ip);

        // Revoke old token (replace)
        rToken.revoked = Date.now();
        rToken.replacedByToken = newRefreshToken;
        await rToken.save();

        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });

        res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.logout = async (req, res) => {
    const token = req.cookies.refreshToken || req.body.refreshToken;
    if (!token) return res.status(200).json({ message: 'Logged out' }); // Already logged out effectively

    try {
        const rToken = await RefreshToken.findOne({ token });
        if (rToken) {
            rToken.revoked = Date.now();
            await rToken.save();
        }
        res.clearCookie('refreshToken');
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.forgotPassword = async (req, res) => {
    // Simulate email sending
    console.log(`[SIMULATION] Sending password reset link to ${req.body.email}`);
    res.json({ message: 'Password reset link sent (simulated)' });
};

exports.resetPassword = async (req, res) => {
    // Simulate reset
    console.log(`[SIMULATION] Resetting password for token ${req.body.token}`);
    res.json({ message: 'Password reset successfully (simulated)' });
};
