import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiPhone, FiCalendar, FiBriefcase, FiDollarSign, FiActivity, FiArrowRight } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { FaApple } from 'react-icons/fa';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'patient',
        phone: '',
        dob: '',
        gender: 'Male',
        specialization: '',
        experienceYears: '',
        consultationFee: ''
    });

    const { register } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const submissionData = { ...formData };
            if (submissionData.role === 'doctor') {
                delete submissionData.dob;
                delete submissionData.gender;
            } else if (submissionData.role === 'patient') {
                delete submissionData.specialization;
                delete submissionData.experienceYears;
                delete submissionData.consultationFee;
            }

            await register(submissionData);
            toast.success('Registration successful! Please login.');
            navigate('/login');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Registration failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 py-12">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="glass-card w-full max-w-2xl overflow-hidden relative shadow-2xl bg-white/60 backdrop-blur-xl mx-auto"
            >
                {/* Decorative Header Background */}
                <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-r from-primary/20 to-secondary/20 blur-3xl" />
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-300/30 rounded-full blur-2xl animate-float" />

                <div className="p-6 sm:p-8 md:p-12 relative z-10">
                    <div className="text-center mb-8 md:mb-10">
                        <motion.h2
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary mb-3"
                        >
                            Create Account
                        </motion.h2>
                        <p className="text-gray-500 text-base md:text-lg">Join our premium healthcare network</p>
                    </div>

                    {/* Role Selector */}
                    <div className="flex justify-center mb-8 md:mb-10">
                        <div className="bg-white/50 p-1.5 rounded-full flex relative shadow-inner border border-white/50">
                            {['patient', 'doctor'].map((role) => (
                                <button
                                    key={role}
                                    onClick={() => setFormData({ ...formData, role })}
                                    className={`relative px-6 sm:px-8 py-2.5 rounded-full text-sm font-semibold capitalize transition-all z-10 ${formData.role === role ? 'text-white shadow-md' : 'text-gray-600 hover:text-primary'
                                        }`}
                                >
                                    {role}
                                    {formData.role === role && (
                                        <motion.div
                                            layoutId="activeRole"
                                            className="absolute inset-0 bg-gradient-to-r from-primary to-secondary rounded-full -z-10"
                                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5 md:space-y-6">
                        <div className="grid md:grid-cols-2 gap-5 md:gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 ml-1">Full Name</label>
                                <div className="relative group">
                                    <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        name="name"
                                        className="neumorphic-input pl-12 focus:ring-2 focus:ring-primary/20 transition-all w-full"
                                        placeholder="John Doe"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 ml-1">Phone Number</label>
                                <div className="relative group">
                                    <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="tel"
                                        name="phone"
                                        className="neumorphic-input pl-12 focus:ring-2 focus:ring-primary/20 transition-all w-full"
                                        placeholder="+1 234 567 890"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 ml-1">Email Address</label>
                            <div className="relative group">
                                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                                <input
                                    type="email"
                                    name="email"
                                    className="neumorphic-input pl-12 focus:ring-2 focus:ring-primary/20 transition-all w-full"
                                    placeholder="name@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 ml-1">Password</label>
                            <div className="relative group">
                                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                                <input
                                    type="password"
                                    name="password"
                                    className="neumorphic-input pl-12 focus:ring-2 focus:ring-primary/20 transition-all w-full"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <AnimatePresence mode="wait">
                            {formData.role === 'patient' ? (
                                <motion.div
                                    key="patient-fields"
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="grid md:grid-cols-2 gap-5 md:gap-6 overflow-hidden"
                                >
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700 ml-1">Date of Birth</label>
                                        <div className="relative group">
                                            <FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                                            <input
                                                type="date"
                                                name="dob"
                                                className="neumorphic-input pl-12 focus:ring-2 focus:ring-primary/20 transition-all w-full"
                                                value={formData.dob}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700 ml-1">Gender</label>
                                        <div className="relative group">
                                            <select
                                                name="gender"
                                                className="neumorphic-input pl-6 appearance-none focus:ring-2 focus:ring-primary/20 transition-all w-full"
                                                value={formData.gender}
                                                onChange={handleChange}
                                            >
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                                ▼
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="doctor-fields"
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-5 md:space-y-6 overflow-hidden"
                                >
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700 ml-1">Specialization</label>
                                        <div className="relative group">
                                            <FiActivity className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                                            <input
                                                type="text"
                                                name="specialization"
                                                className="neumorphic-input pl-12 focus:ring-2 focus:ring-primary/20 transition-all w-full"
                                                placeholder="e.g. Cardiologist"
                                                value={formData.specialization}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-5 md:gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-gray-700 ml-1">Experience (Years)</label>
                                            <div className="relative group">
                                                <FiBriefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                <input
                                                    type="number"
                                                    name="experienceYears"
                                                    className="neumorphic-input pl-12 focus:ring-2 focus:ring-primary/20 transition-all w-full"
                                                    placeholder="5"
                                                    value={formData.experienceYears}
                                                    onChange={handleChange}
                                                    required
                                                    min="0"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-gray-700 ml-1">Consultation Fee ($)</label>
                                            <div className="relative group">
                                                <FiDollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                <input
                                                    type="number"
                                                    name="consultationFee"
                                                    className="neumorphic-input pl-12 focus:ring-2 focus:ring-primary/20 transition-all w-full"
                                                    placeholder="100"
                                                    value={formData.consultationFee}
                                                    onChange={handleChange}
                                                    required
                                                    min="0"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            disabled={isLoading}
                            className="btn-primary w-full mt-8 flex items-center justify-center gap-2 group text-lg py-3 md:py-4"
                        >
                            {isLoading ? 'Creating Account...' : 'Register Now'}
                            {!isLoading && <FiArrowRight className="group-hover:translate-x-1 transition-transform" />}
                        </motion.button>
                    </form>

                    <div className="mt-6 md:mt-8">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300/50"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-transparent text-gray-500 bg-white/50 backdrop-blur-sm rounded">Or sign up with</span>
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-2 gap-3">
                            <button className="flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-white/50 transition-colors bg-white/30">
                                <FcGoogle size={20} />
                                <span className="text-sm font-medium text-gray-700">Google</span>
                            </button>
                            <button className="flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-white/50 transition-colors bg-white/30">
                                <FaApple size={20} />
                                <span className="text-sm font-medium text-gray-700">Apple</span>
                            </button>
                        </div>
                    </div>

                    <div className="mt-6 md:mt-8 text-center text-sm text-gray-500">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary font-semibold hover:underline">
                            Login here
                        </Link>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
