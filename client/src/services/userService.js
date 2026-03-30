/**
 * User Service
 * API calls for user management operations
 */

import api from './api';

export const userService = {
    // Get all users (admin)
    getAllUsers: async (params = {}) => {
        const response = await api.get('/users', { params });
        return response.data;
    },

    // Get pending farmers (admin)
    getPendingFarmers: async () => {
        const response = await api.get('/users/pending-farmers');
        return response.data;
    },

    // Approve farmer (admin)
    approveFarmer: async (id) => {
        const response = await api.put(`/users/${id}/approve`);
        return response.data;
    },

    // Reject farmer (admin)
    rejectFarmer: async (id) => {
        const response = await api.put(`/users/${id}/reject`);
        return response.data;
    },

    // Update user role (admin)
    updateUserRole: async (id, role) => {
        const response = await api.put(`/users/${id}/role`, { role });
        return response.data;
    },

    // Delete user (admin)
    deleteUser: async (id) => {
        const response = await api.delete(`/users/${id}`);
        return response.data;
    },

    // Get approved farmers (public)
    getApprovedFarmers: async () => {
        const response = await api.get('/users/farmers');
        return response.data;
    }
};

export default userService;
