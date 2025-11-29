import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            const token = localStorage.getItem('accessToken');
            if (token) {
                try {
                    const decoded = jwtDecode(token);
                    // Check expiry
                    if (decoded.exp * 1000 < Date.now()) {
                        // Token expired, try refresh
                        await refreshToken();
                    } else {
                        // We can also fetch full user profile here if needed
                        // For now, trust the token payload or stored user
                        const storedUser = JSON.parse(localStorage.getItem('user'));
                        setUser(storedUser || { ...decoded });
                    }
                } catch (error) {
                    console.error('Auth init error', error);
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('user');
                }
            }
            setLoading(false);
        };

        initAuth();
    }, []);

    const refreshToken = async () => {
        try {
            const { data } = await api.post('/api/auth/refresh');
            localStorage.setItem('accessToken', data.accessToken);
            // Decode new token to get user info if needed
            const decoded = jwtDecode(data.accessToken);
            setUser(prev => ({ ...prev, ...decoded }));
            return data.accessToken;
        } catch (error) {
            setUser(null);
            throw error;
        }
    };

    const login = async (email, password) => {
        const { data } = await api.post('/api/auth/login', { email, password });
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('user', JSON.stringify(data));
        setUser(data);
        return data;
    };

    const register = async (userData) => {
        const { data } = await api.post('/api/auth/signup', userData);
        return data;
    };

    const logout = async () => {
        try {
            await api.post('/api/auth/logout');
        } catch (error) {
            console.error('Logout error', error);
        } finally {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('user');
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
