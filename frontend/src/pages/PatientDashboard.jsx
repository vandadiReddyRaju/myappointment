import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCalendar, FiSearch, FiUser, FiLogOut, FiClock, FiMapPin, FiStar, FiX } from 'react-icons/fi';
import Profile from '../components/Profile';

const PatientDashboard = () => {
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [showBookModal, setShowBookModal] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [activeTab, setActiveTab] = useState('appointments');
    const [bookingData, setBookingData] = useState({
        date: '',
        time: '',
        symptoms: '',
        diseaseCategory: 'General Checkup'
    });

    const { logout, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchAppointments();
        fetchDoctors();
    }, []);

    const fetchAppointments = async () => {
        try {
            const { data } = await api.get('/api/patient/appointments');
            setAppointments(data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchDoctors = async () => {
        try {
            const { data } = await api.get('/api/patient/doctors');
            setDoctors(data.doctors);
        } catch (error) {
            console.error(error);
        }
    };

    const handleBookClick = (doctor) => {
        setSelectedDoctor(doctor);
        setShowBookModal(true);
    };

    const handleBookSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/patient/appointments', {
                doctorId: selectedDoctor._id,
                diseaseCategory: bookingData.diseaseCategory,
                symptoms: bookingData.symptoms,
                scheduledDate: bookingData.date,
                scheduledStartTime: bookingData.time,
                scheduledEndTime: calculateEndTime(bookingData.time)
            });
            toast.success('Appointment requested successfully!');
            setShowBookModal(false);
            fetchAppointments();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Booking failed');
        }
    };

    const calculateEndTime = (startTime) => {
        const [hours, minutes] = startTime.split(':').map(Number);
        const date = new Date();
        date.setHours(hours, minutes + 30);
        return date.toTimeString().slice(0, 5);
    };

    const menuItems = [
        { id: 'appointments', label: 'My Appointments', icon: FiCalendar },
        { id: 'doctors', label: 'Find Doctors', icon: FiSearch },
        { id: 'profile', label: 'Profile', icon: FiUser },
    ];

    return (
        <div className="flex h-screen overflow-hidden bg-transparent">
            {/* Glass Sidebar */}
            <aside className="w-72 glass-panel m-4 mr-0 flex flex-col relative z-20">
                <div className="p-8 text-center border-b border-white/20">
                    <div className="w-20 h-20 mx-auto bg-gradient-to-tr from-secondary to-accent rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg mb-4">
                        {user?.name?.charAt(0) || 'P'}
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">{user?.name}</h2>
                    <p className="text-sm text-secondary font-medium mt-1">Patient Portal</p>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative ${activeTab === item.id ? 'text-secondary font-semibold' : 'text-gray-600 hover:text-secondary hover:bg-white/30'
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
                        {activeTab === 'doctors' && (
                            <div className="space-y-6">
                                <h1 className="text-2xl font-bold text-gray-800">Find a Doctor</h1>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {doctors.map((doc, index) => (
                                        <motion.div
                                            key={doc._id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="glass-card p-6 hover:shadow-xl transition-all duration-300 group"
                                        >
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center text-xl font-bold text-primary overflow-hidden border-2 border-white shadow-sm">
                                                        {doc.userId?.profilePicUrl ? (
                                                            <img src={`${import.meta.env.VITE_API_URL}${doc.userId.profilePicUrl}`} alt={doc.userId.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            doc.userId?.name.charAt(0)
                                                        )}
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-gray-800">{doc.userId?.name}</h3>
                                                        <p className="text-sm text-primary font-medium">{doc.specialization}</p>
                                                    </div>
                                                </div>
                                                <div className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                                                    <FiStar className="fill-current" /> 4.8
                                                </div>
                                            </div>

                                            <div className="space-y-2 mb-6">
                                                <div className="flex items-center text-sm text-gray-600 gap-2">
                                                    <FiClock className="text-gray-400" />
                                                    <span>{doc.experienceYears} Years Experience</span>
                                                </div>
                                                <div className="flex items-center text-sm text-gray-600 gap-2">
                                                    <FiMapPin className="text-gray-400" />
                                                    <span>New York Medical Center</span>
                                                </div>
                                                <div className="flex items-center text-sm text-gray-600 gap-2">
                                                    <span className="font-bold text-gray-800">${doc.consultationFee}</span>
                                                    <span>/ Consultation</span>
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => handleBookClick(doc)}
                                                className="btn-primary w-full text-sm py-3 shadow-lg shadow-primary/20 group-hover:shadow-primary/40"
                                            >
                                                Book Appointment
                                            </button>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'appointments' && (
                            <div className="space-y-6">
                                <h1 className="text-2xl font-bold text-gray-800">My Appointments</h1>
                                <div className="glass-card overflow-hidden">
                                    <table className="w-full text-left">
                                        <thead className="bg-white/50 border-b border-white/20">
                                            <tr>
                                                <th className="p-6 font-semibold text-gray-600">Doctor</th>
                                                <th className="p-6 font-semibold text-gray-600">Date & Time</th>
                                                <th className="p-6 font-semibold text-gray-600">Status</th>
                                                <th className="p-6 font-semibold text-gray-600">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/10">
                                            {appointments.map(app => (
                                                <tr key={app._id} className="hover:bg-white/30 transition-colors">
                                                    <td className="p-6">
                                                        <div className="font-semibold text-gray-800">{app.doctorId?.userId?.name}</div>
                                                        <div className="text-sm text-gray-500">{app.doctorId?.specialization}</div>
                                                    </td>
                                                    <td className="p-6">
                                                        <div className="font-medium text-gray-800">{new Date(app.scheduledDate).toLocaleDateString()}</div>
                                                        <div className="text-sm text-gray-500">{app.scheduledStartTime}</div>
                                                    </td>
                                                    <td className="p-6">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                                                            ${app.status === 'approved' ? 'bg-green-100 text-green-700' :
                                                                app.status === 'completed' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                            {app.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-6">
                                                        <button className="text-sm text-primary hover:underline font-medium">View Details</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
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

            {/* Booking Modal */}
            <AnimatePresence>
                {showBookModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                            onClick={() => setShowBookModal(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="glass-card w-full max-w-lg p-8 relative z-10 bg-white/90"
                        >
                            <button
                                onClick={() => setShowBookModal(false)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                            >
                                <FiX size={24} />
                            </button>

                            <h2 className="text-2xl font-bold mb-6 text-gray-800">Book Appointment</h2>
                            <div className="flex items-center gap-4 mb-8 p-4 bg-blue-50 rounded-xl">
                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-primary font-bold">
                                    {selectedDoctor?.userId?.name?.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-800">Dr. {selectedDoctor?.userId?.name}</h3>
                                    <p className="text-sm text-gray-600">{selectedDoctor?.specialization}</p>
                                </div>
                            </div>

                            <form onSubmit={handleBookSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700">Date</label>
                                        <input
                                            type="date"
                                            className="neumorphic-input"
                                            required
                                            onChange={e => setBookingData({ ...bookingData, date: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700">Time</label>
                                        <input
                                            type="time"
                                            className="neumorphic-input"
                                            required
                                            onChange={e => setBookingData({ ...bookingData, time: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700">Symptoms</label>
                                    <textarea
                                        className="neumorphic-input rounded-2xl min-h-[100px]"
                                        placeholder="Describe your symptoms..."
                                        required
                                        onChange={e => setBookingData({ ...bookingData, symptoms: e.target.value })}
                                    ></textarea>
                                </div>
                                <div className="flex justify-end gap-3 mt-6">
                                    <button type="button" onClick={() => setShowBookModal(false)} className="px-6 py-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors font-medium">Cancel</button>
                                    <button type="submit" className="btn-primary">Confirm Booking</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PatientDashboard;
