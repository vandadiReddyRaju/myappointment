const Joi = require('joi');

const registerSchema = Joi.object({
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('admin', 'doctor', 'patient').required(),
    phone: Joi.string().optional(),
    // Doctor specific
    specialization: Joi.string().when('role', { is: 'doctor', then: Joi.required() }),
    experienceYears: Joi.number().when('role', { is: 'doctor', then: Joi.required() }),
    consultationFee: Joi.number().when('role', { is: 'doctor', then: Joi.required() }),
    // Patient specific
    dob: Joi.date().when('role', { is: 'patient', then: Joi.required() }),
    gender: Joi.string().when('role', { is: 'patient', then: Joi.required() }),
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
});

module.exports = { registerSchema, loginSchema };
