import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Bar, Doughnut } from 'react-chartjs-2';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUsers, FiActivity, FiCalendar, FiUserPlus, FiSettings, FiLogOut, FiPieChart, FiGrid } from 'react-icons/fi';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';
import AddDoctorModal from '../components/AddDoctorModal';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [showAddDoctor, setShowAddDoctor] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');
    const { logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const { data } = await api.get('/api/admin/dashboard');
            setStats(data);
        } catch (error) {
            toast.error('Failed to fetch dashboard stats');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!stats) return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    const appointmentData = {
        labels: stats.appointmentsByStatus.map(s => s._id),
        datasets: [
            {
                label: 'Appointments by Status',
                data: stats.appointmentsByStatus.map(s => s.count),
                backgroundColor: [
                    'rgba(99, 102, 241, 0.6)',
                    'rgba(16, 185, 129, 0.6)',
                    'rgba(245, 158, 11, 0.6)',
                    'rgba(239, 68, 68, 0.6)',
                ],
                borderColor: [
                    'rgba(99, 102, 241, 1)',
                    'rgba(16, 185, 129, 1)',
                    'rgba(245, 158, 11, 1)',
                    'rgba(239, 68, 68, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };

    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: FiGrid },
        { id: 'doctors', label: 'Doctors', icon: FiActivity },
        { id: 'patients', label: 'Patients', icon: FiUsers },
        { id: 'appointments', label: 'Appointments', icon: FiCalendar },
        { id: 'settings', label: 'Settings', icon: FiSettings },
    ];

    return (
        <div className="flex h-screen overflow-hidden bg-transparent">
            {/* Glass Sidebar */}
            <aside className="w-72 glass-panel m-4 mr-0 flex flex-col relative z-20">
                <div className="p-8 text-center border-b border-white/20">
                    <div className="w-20 h-20 mx-auto bg-gradient-to-tr from-primary to-accent rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg mb-4">
                        A
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">Admin Panel</h2>
                    <p className="text-sm text-primary font-medium mt-1">System Administrator</p>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative ${activeTab === item.id ? 'text-primary font-semibold' : 'text-gray-600 hover:text-primary hover:bg-white/30'
                                }`}
                        >
                            {activeTab === item.id && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute inset-0 bg-white shadow-sm rounded-xl border border-white/50"
                                    initial={false}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}
                            <item.icon className="relative z-10 text-lg" />
                            <span className="relative z-10">{item.label}</span>
                        </button>
                    ))}

                    <button
                        onClick={() => setShowAddDoctor(true)}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:text-primary hover:bg-white/30 transition-all"
                    >
                        <FiUserPlus className="text-lg" />
                        <span>Add Doctor</span>
                    </button>
                </nav>

                <div className="p-4 border-t border-white/20">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                    >
                        <FiLogOut />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-6 relative z-10">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className="h-full"
                    >
                        {activeTab === 'dashboard' && (
                            <div className="space-y-8">
                                <div className="flex justify-between items-center">
                                    <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
                                    <div className="glass-panel px-4 py-2 text-sm text-gray-600">
                                        Last updated: {new Date().toLocaleTimeString()}
                                    </div>
                                </div>

                                {/* Stats Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {[
                                        { label: 'Total Doctors', value: stats.totalDoctors, icon: FiActivity, color: 'text-blue-600', bg: 'bg-blue-100' },
                                        { label: 'Total Patients', value: stats.totalPatients, icon: FiUsers, color: 'text-purple-600', bg: 'bg-purple-100' },
                                        { label: 'Today\'s Appointments', value: stats.totalAppointmentsToday, icon: FiCalendar, color: 'text-green-600', bg: 'bg-green-100' },
                                        { label: 'Pending Requests', value: stats.pendingAppointments, icon: FiPieChart, color: 'text-yellow-600', bg: 'bg-yellow-100' },
                                    ].map((stat, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="glass-card p-6 flex items-center justify-between"
                                        >
                                            <div>
                                                <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
                                                <p className="text-3xl font-bold text-gray-800 mt-1">{stat.value}</p>
                                            </div>
                                            <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-full flex items-center justify-center text-xl`}>
                                                <stat.icon />
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>

                                {/* Charts */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.4 }}
                                        className="glass-card p-6"
                                    >
                                        <h3 className="text-lg font-bold text-gray-800 mb-6">Appointment Status</h3>
                                        <div className="h-64 flex justify-center relative">
                                            <Doughnut
                                                data={appointmentData}
                                                options={{
                                                    maintainAspectRatio: false,
                                                    plugins: {
                                                        legend: {
                                                            position: 'bottom',
                                                            labels: {
                                                                usePointStyle: true,
                                                                padding: 20
                                                            }
                                                        }
                                                    }
                                                }}
                                            />
                                        </div>
                                    </motion.div>

                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.5 }}
                                        className="glass-card p-6"
                                    >
                                        <h3 className="text-lg font-bold text-gray-800 mb-6">Recent Activity</h3>
                                        <div className="space-y-4">
                                            {[1, 2, 3].map((_, i) => (
                                                <div key={i} className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/40 transition-colors">
                                                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-800">New appointment booked</p>
                                                        <p className="text-xs text-gray-500">2 minutes ago</p>
                                                    </div>
                                                </div>
                                            ))}
                                            <p className="text-center text-sm text-gray-500 mt-4">View all activity</p>
                                        </div>
                                    </motion.div>
                                </div>
                            </div>
                        )}

                        {activeTab !== 'dashboard' && (
                            <div className="flex items-center justify-center h-full">
                                <div className="text-center text-gray-500">
                                    <FiSettings className="text-4xl mx-auto mb-2 opacity-50" />
                                    <p>This section is under development</p>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </main>

            {/* Modals */}
            {showAddDoctor && (
                <AddDoctorModal
                    onClose={() => setShowAddDoctor(false)}
                    onSuccess={() => {
                        fetchStats();
                        setShowAddDoctor(false);
                    }}
                />
            )}
        </div>
    );
};

export default AdminDashboard;
