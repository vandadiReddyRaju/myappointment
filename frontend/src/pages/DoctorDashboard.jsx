import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCalendar, FiClock, FiUser, FiSettings, FiLogOut, FiCheck, FiX, FiCheckCircle } from 'react-icons/fi';
import DoctorAvailability from '../components/DoctorAvailability';
import Profile from '../components/Profile';

const DoctorDashboard = () => {
    const [appointments, setAppointments] = useState([]);
    const [profile, setProfile] = useState(null);
    const [activeTab, setActiveTab] = useState('appointments');
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [appRes, profileRes] = await Promise.all([
                api.get('/api/doctor/appointments'),
                api.get('/api/doctor/profile')
            ]);
            setAppointments(appRes.data.appointments);
            setProfile(profileRes.data);
        } catch (error) {
            toast.error('Failed to load dashboard data');
        }
    };

    const handleStatusChange = async (id, status) => {
        try {
            await api.patch(`/api/doctor/appointments/${id}`, { status });
            toast.success(`Appointment ${status}`);
            fetchData();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const menuItems = [
        { id: 'appointments', label: 'Appointments', icon: FiCalendar },
        { id: 'availability', label: 'Availability', icon: FiClock },
        { id: 'profile', label: 'Profile', icon: FiUser },
    ];

    return (
        <div className="flex h-screen overflow-hidden bg-transparent">
            {/* Glass Sidebar */}
            <aside className="w-72 glass-panel m-4 mr-0 flex flex-col relative z-20">
                <div className="p-8 text-center border-b border-white/20">
                    <div className="w-20 h-20 mx-auto bg-gradient-to-tr from-primary to-secondary rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg mb-4">
                        {user?.name?.charAt(0) || 'D'}
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">Dr. {user?.name}</h2>
                    <p className="text-sm text-primary font-medium mt-1">Cardiologist</p>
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
                </nav>

                <div className="p-4 border-t border-white/20">
                    <button
                        onClick={() => { logout(); navigate('/login'); }}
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
                        {activeTab === 'appointments' && (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <h1 className="text-2xl font-bold text-gray-800">My Appointments</h1>
                                    <div className="glass-panel px-4 py-2 text-sm text-gray-600">
                                        {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                    </div>
                                </div>

                                <div className="glass-card overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead className="bg-white/50 border-b border-white/20">
                                                <tr>
                                                    <th className="p-6 font-semibold text-gray-600">Patient</th>
                                                    <th className="p-6 font-semibold text-gray-600">Date & Time</th>
                                                    <th className="p-6 font-semibold text-gray-600">Symptoms</th>
                                                    <th className="p-6 font-semibold text-gray-600">Status</th>
                                                    <th className="p-6 font-semibold text-gray-600">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/10">
                                                {appointments.length === 0 ? (
                                                    <tr><td colSpan="5" className="p-8 text-center text-gray-500">No appointments found.</td></tr>
                                                ) : (
                                                    appointments.map(app => (
                                                        <tr key={app._id} className="hover:bg-white/30 transition-colors">
                                                            <td className="p-6">
                                                                <div className="font-semibold text-gray-800">{app.patientId?.userId?.name}</div>
                                                                <div className="text-sm text-gray-500">{app.patientId?.gender}, {new Date().getFullYear() - new Date(app.patientId?.dob).getFullYear()} yrs</div>
                                                            </td>
                                                            <td className="p-6">
                                                                <div className="font-medium text-gray-800">{new Date(app.scheduledDate).toLocaleDateString()}</div>
                                                                <div className="text-sm text-gray-500">{app.scheduledStartTime} - {app.scheduledEndTime}</div>
                                                            </td>
                                                            <td className="p-6 text-gray-600">{app.symptoms}</td>
                                                            <td className="p-6">
                                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                                                                    ${app.status === 'approved' ? 'bg-green-100 text-green-700' :
                                                                        app.status === 'requested' ? 'bg-yellow-100 text-yellow-700' :
                                                                            app.status === 'completed' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                                                                    {app.status}
                                                                </span>
                                                            </td>
                                                            <td className="p-6">
                                                                <div className="flex gap-2">
                                                                    {app.status === 'requested' && (
                                                                        <>
                                                                            <button onClick={() => handleStatusChange(app._id, 'approved')} className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors" title="Accept">
                                                                                <FiCheck />
                                                                            </button>
                                                                            <button onClick={() => handleStatusChange(app._id, 'rejected')} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors" title="Reject">
                                                                                <FiX />
                                                                            </button>
                                                                        </>
                                                                    )}
                                                                    {app.status === 'approved' && (
                                                                        <button onClick={() => handleStatusChange(app._id, 'completed')} className="flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium">
                                                                            <FiCheckCircle /> Complete
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'availability' && (
                            <div className="glass-card p-6">
                                <DoctorAvailability />
                            </div>
                        )}

                        {activeTab === 'profile' && (
                            <div className="glass-card p-6">
                                <Profile />
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </main>
        </div>
    );
};

export default DoctorDashboard;
