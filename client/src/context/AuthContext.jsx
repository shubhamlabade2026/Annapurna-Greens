/**
 * Authentication Context
 * Manages user authentication state and provides login/logout functions
 */

import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);

    // Check authentication on mount
    useEffect(() => {
        const initAuth = async () => {
            // First check for demo user
            const demoUser = localStorage.getItem('demoUser');
            if (demoUser) {
                try {
                    setUser(JSON.parse(demoUser));
                    setLoading(false);
                    return;
                } catch (e) {
                    localStorage.removeItem('demoUser');
                }
            }

            if (token) {
                try {
                    const response = await api.get('/auth/profile');
                    setUser(response.data.user);
                } catch (error) {
                    // Token invalid, clear it
                    localStorage.removeItem('token');
                    setToken(null);
                }
            }
            setLoading(false);
        };

        initAuth();
    }, [token]);

    // Login function
    const login = async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        const { token: newToken, user: userData } = response.data;

        localStorage.setItem('token', newToken);
        setToken(newToken);
        setUser(userData);

        return response.data;
    };

    // Register function
    const register = async (userData) => {
        const response = await api.post('/auth/register', userData);
        const { token: newToken, user: newUser } = response.data;

        localStorage.setItem('token', newToken);
        setToken(newToken);
        setUser(newUser);

        return response.data;
    };

    // Logout function
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('demoUser');
        setToken(null);
        setUser(null);
    };

    // Update profile function
    const updateProfile = async (userData) => {
        const response = await api.put('/auth/profile', userData);
        setUser(response.data.user);
        return response.data;
    };

    const value = {
        user,
        token,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isFarmer: user?.role === 'farmer',
        isDealer: user?.role === 'dealer',
        login,
        register,
        logout,
        updateProfile
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
