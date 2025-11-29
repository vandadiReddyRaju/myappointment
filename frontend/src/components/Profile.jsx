import { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { FiUser, FiPhone, FiCalendar, FiBriefcase, FiDollarSign, FiCamera, FiEdit2, FiSave, FiX } from 'react-icons/fi';

const Profile = () => {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});
    const [file, setFile] = useState(null);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const endpoint = user.role === 'doctor' ? '/api/doctor/profile' : '/api/patient/profile';
            const { data } = await api.get(endpoint);
            setProfile(data);
            setFormData({
                name: data.userId.name,
                phone: data.userId.phone,
                specialization: data.specialization,
                consultationFee: data.consultationFee,
                dob: data.dob ? new Date(data.dob).toISOString().split('T')[0] : '',
                gender: data.gender
            });
        } catch (error) {
            console.error(error);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
        if (selectedFile) {
            handleUpload(selectedFile);
        }
    };

    const handleUpload = async (selectedFile) => {
        const formData = new FormData();
        formData.append('file', selectedFile);

        try {
            const { data } = await api.post('/api/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const endpoint = user.role === 'doctor' ? '/api/doctor/profile' : '/api/patient/profile';
            await api.put(endpoint, { profilePicUrl: data.url });
            toast.success('Profile picture updated');
            fetchProfile();
        } catch (error) {
            toast.error('Upload failed');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const endpoint = user.role === 'doctor' ? '/api/doctor/profile' : '/api/patient/profile';
            await api.put(endpoint, formData);
            toast.success('Profile updated');
            setIsEditing(false);
            fetchProfile();
        } catch (error) {
            toast.error('Update failed');
        }
    };

    if (!profile) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
        >
            <div className="glass-card overflow-hidden">
                {/* Header / Banner */}
                <div className="h-32 bg-gradient-to-r from-primary/20 to-secondary/20 relative">
                    <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
                </div>

                <div className="px-8 pb-8">
                    <div className="relative flex justify-between items-end -mt-12 mb-8">
                        <div className="relative group">
                            <div className="w-32 h-32 rounded-full border-4 border-white bg-white shadow-lg overflow-hidden relative">
                                {profile.userId.profilePicUrl ? (
                                    <img src={`${import.meta.env.VITE_API_URL}${profile.userId.profilePicUrl}`} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                                        <span className="text-4xl text-gray-400 font-bold">{profile.userId.name.charAt(0)}</span>
                                    </div>
                                )}

                                <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                    <input type="file" className="hidden" onChange={handleFileChange} />
                                    <FiCamera className="text-white text-2xl" />
                                </label>
                            </div>
                        </div>

                        {!isEditing && (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="btn-primary flex items-center gap-2 px-6"
                            >
                                <FiEdit2 /> Edit Profile
                            </button>
                        )}
                    </div>

                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-gray-800">{profile.userId.name}</h2>
                        <p className="text-primary font-medium capitalize flex items-center gap-2 mt-1">
                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                            {user.role}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 ml-1">Full Name</label>
                                <div className="relative">
                                    <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        name="name"
                                        className={`neumorphic-input pl-12 ${!isEditing && 'bg-gray-50/50'}`}
                                        value={formData.name || ''}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 ml-1">Phone Number</label>
                                <div className="relative">
                                    <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        name="phone"
                                        className={`neumorphic-input pl-12 ${!isEditing && 'bg-gray-50/50'}`}
                                        value={formData.phone || ''}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                    />
                                </div>
                            </div>

                            {user.role === 'doctor' && (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700 ml-1">Specialization</label>
                                        <div className="relative">
                                            <FiBriefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="text"
                                                name="specialization"
                                                className={`neumorphic-input pl-12 ${!isEditing && 'bg-gray-50/50'}`}
                                                value={formData.specialization || ''}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700 ml-1">Consultation Fee</label>
                                        <div className="relative">
                                            <FiDollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="number"
                                                name="consultationFee"
                                                className={`neumorphic-input pl-12 ${!isEditing && 'bg-gray-50/50'}`}
                                                value={formData.consultationFee || ''}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                            />
                                        </div>
                                    </div>
                                </>
                            )}

                            {user.role === 'patient' && (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700 ml-1">Date of Birth</label>
                                        <div className="relative">
                                            <FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="date"
                                                name="dob"
                                                className={`neumorphic-input pl-12 ${!isEditing && 'bg-gray-50/50'}`}
                                                value={formData.dob || ''}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700 ml-1">Gender</label>
                                        <div className="relative">
                                            <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <select
                                                name="gender"
                                                className={`neumorphic-input pl-12 ${!isEditing && 'bg-gray-50/50'}`}
                                                value={formData.gender || ''}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                            >
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {isEditing && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-8 flex justify-end gap-4 border-t border-gray-100 pt-6"
                            >
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsEditing(false);
                                        fetchProfile(); // Reset form
                                    }}
                                    className="px-6 py-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors flex items-center gap-2"
                                >
                                    <FiX /> Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary flex items-center gap-2 px-8"
                                >
                                    <FiSave /> Save Changes
                                </button>
                            </motion.div>
                        )}
                    </form>
                </div>
            </div>
        </motion.div>
    );
};

export default Profile;
