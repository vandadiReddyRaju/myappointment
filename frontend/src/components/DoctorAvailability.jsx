import { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCalendar, FiClock, FiPlus, FiTrash2 } from 'react-icons/fi';

const DoctorAvailability = () => {
    const [availability, setAvailability] = useState([]);
    const [newSlot, setNewSlot] = useState({
        date: '',
        startTime: '',
        endTime: ''
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const { data } = await api.get('/api/doctor/profile');
            setAvailability(data.availability || []);
        } catch (error) {
            console.error(error);
        }
    };

    const handleAddSlot = async (e) => {
        e.preventDefault();
        try {
            const updatedAvailability = [...availability, newSlot];
            await api.put('/api/doctor/profile', { availability: updatedAvailability });
            setAvailability(updatedAvailability);
            toast.success('Availability updated');
            setNewSlot({ date: '', startTime: '', endTime: '' });
        } catch (error) {
            toast.error('Failed to update availability');
        }
    };

    const handleRemoveSlot = async (index) => {
        try {
            const updatedAvailability = availability.filter((_, i) => i !== index);
            await api.put('/api/doctor/profile', { availability: updatedAvailability });
            setAvailability(updatedAvailability);
            toast.success('Slot removed');
        } catch (error) {
            toast.error('Failed to remove slot');
        }
    };

    return (
        <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <FiClock className="text-primary" /> Manage Availability
            </h3>

            <form onSubmit={handleAddSlot} className="glass-panel p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 ml-1">Date</label>
                        <div className="relative">
                            <FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="date"
                                className="neumorphic-input pl-12"
                                required
                                value={newSlot.date}
                                onChange={e => setNewSlot({ ...newSlot, date: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 ml-1">Start Time</label>
                        <div className="relative">
                            <FiClock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="time"
                                className="neumorphic-input pl-12"
                                required
                                value={newSlot.startTime}
                                onChange={e => setNewSlot({ ...newSlot, startTime: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 ml-1">End Time</label>
                        <div className="relative">
                            <FiClock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="time"
                                className="neumorphic-input pl-12"
                                required
                                value={newSlot.endTime}
                                onChange={e => setNewSlot({ ...newSlot, endTime: e.target.value })}
                            />
                        </div>
                    </div>
                </div>
                <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                    <FiPlus /> Add Slot
                </button>
            </form>

            <div className="space-y-3">
                <AnimatePresence>
                    {availability.map((slot, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="flex justify-between items-center p-4 bg-white/50 backdrop-blur-sm rounded-xl border border-white/60 shadow-sm hover:shadow-md transition-all"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-primary">
                                    <FiCalendar />
                                </div>
                                <div>
                                    <div className="font-semibold text-gray-800">{new Date(slot.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                                    <div className="text-sm text-gray-500 flex items-center gap-2">
                                        <FiClock size={14} />
                                        {slot.startTime} - {slot.endTime}
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => handleRemoveSlot(index)}
                                className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Remove Slot"
                            >
                                <FiTrash2 />
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>
                {availability.length === 0 && (
                    <div className="text-center py-8 text-gray-500 bg-white/30 rounded-xl border border-dashed border-gray-300">
                        No availability slots set. Add one above.
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorAvailability;
