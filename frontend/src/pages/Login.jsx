import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { FaApple } from 'react-icons/fa';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const data = await login(email, password);
            toast.success(`Welcome back, ${data.name}!`);

            // Redirect based on role
            if (data.role === 'admin') navigate('/admin/dashboard');
            else if (data.role === 'doctor') navigate('/doctor/dashboard');
            else navigate('/patient/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="glass-card w-full max-w-4xl grid md:grid-cols-2 overflow-hidden shadow-2xl mx-auto"
            >
                {/* Left Side - Form */}
                <div className="p-6 sm:p-8 md:p-12 flex flex-col justify-center relative z-10 bg-white/40 backdrop-blur-sm">
                    <div className="mb-6 md:mb-8">
                        <motion.h2
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary mb-2"
                        >
                            Welcome Back
                        </motion.h2>
                        <p className="text-gray-500 text-base md:text-lg">Sign in to access your medical dashboard</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5 md:space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 ml-1">Email Address</label>
                            <div className="relative group">
                                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                                <input
                                    type="email"
                                    className="neumorphic-input pl-12 focus:ring-2 focus:ring-primary/20 transition-all w-full"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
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
                                    className="neumorphic-input pl-12 focus:ring-2 focus:ring-primary/20 transition-all w-full"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-sm gap-2 sm:gap-0">
                            <label className="flex items-center cursor-pointer">
                                <input type="checkbox" className="rounded border-gray-300 text-primary focus:ring-primary" />
                                <span className="ml-2 text-gray-600">Remember me</span>
                            </label>
                            <Link to="/forgot-password" className="text-primary hover:text-primary-light font-medium transition-colors">
                                Forgot Password?
                            </Link>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            disabled={isLoading}
                            className="btn-primary w-full flex items-center justify-center gap-2 group text-lg py-3 md:py-4"
                        >
                            {isLoading ? 'Signing in...' : 'Sign In'}
                            {!isLoading && <FiArrowRight className="group-hover:translate-x-1 transition-transform" />}
                        </motion.button>
                    </form>

                    <div className="mt-6 md:mt-8">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300/50"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-transparent text-gray-500 bg-white/50 backdrop-blur-sm rounded">Or continue with</span>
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
                        Don't have an account?{' '}
                        <Link to="/register" className="text-primary font-semibold hover:underline">
                            Create Account
                        </Link>
                    </div>
                </div>

                {/* Right Side - Illustration/Decorative */}
                <div className="hidden md:flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10 p-12 relative overflow-hidden">
                    <div className="absolute inset-0 bg-grid-slate-200/50 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />

                    {/* Animated Blobs */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-purple-300/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '0s' }} />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-300/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />

                    <motion.div
                        animate={{
                            y: [0, -20, 0],
                            rotate: [0, 5, -5, 0]
                        }}
                        transition={{
                            duration: 6,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        className="relative z-10 w-72 h-72 bg-white/30 backdrop-blur-xl rounded-full flex items-center justify-center shadow-2xl border border-white/50"
                    >
                        <div className="text-9xl filter drop-shadow-lg">🏥</div>

                        {/* Orbiting Elements */}
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-0 rounded-full border border-dashed border-primary/30"
                        >
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center text-xs">❤️</div>
                        </motion.div>

                        <motion.div
                            animate={{ rotate: -360 }}
                            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-4 rounded-full border border-dotted border-secondary/30"
                        >
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center text-xs">💊</div>
                        </motion.div>
                    </motion.div>

                    <div className="mt-12 text-center relative z-10">
                        <h3 className="text-3xl font-bold text-gray-800 mb-3">Your Health, Reimagined</h3>
                        <p className="text-gray-600 max-w-xs mx-auto text-lg leading-relaxed">
                            Experience the future of healthcare management with our premium digital platform.
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
