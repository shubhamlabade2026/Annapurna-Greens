/**
 * Bulk Order Service
 * API calls for bulk order operations with localStorage demo mode fallback
 */

import api from './api';

// Helper to get current demo user ID from localStorage
const getCurrentUserId = () => {
    const demoUser = localStorage.getItem('demoUser');
    if (demoUser) {
        try {
            const user = JSON.parse(demoUser);
            return user._id || user.id || user.email;
        } catch (e) {
            return null;
        }
    }
    return null;
};

// Helper to get demo bulk orders from localStorage for current user
const getDemoBulkOrders = () => {
    const userId = getCurrentUserId();
    if (!userId) return [];

    const allOrders = localStorage.getItem('demoBulkOrders');
    if (!allOrders) return [];

    try {
        const ordersMap = JSON.parse(allOrders);
        return ordersMap[userId] || [];
    } catch (e) {
        return [];
    }
};

// Helper to save demo bulk orders to localStorage for current user
const saveDemoBulkOrders = (orders) => {
    const userId = getCurrentUserId();
    if (!userId) return;

    let ordersMap = {};
    const existing = localStorage.getItem('demoBulkOrders');
    if (existing) {
        try {
            ordersMap = JSON.parse(existing);
        } catch (e) {
            ordersMap = {};
        }
    }

    ordersMap[userId] = orders;
    localStorage.setItem('demoBulkOrders', JSON.stringify(ordersMap));
};

// Generate a random order ID
const generateOrderId = () => {
    return 'BULK' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
};

export const bulkOrderService = {
    // Create bulk order
    createBulkOrder: async (orderData) => {
        try {
            const response = await api.post('/bulk-orders', orderData);
            return response.data;
        } catch (error) {
            console.log('Using demo bulk order - API unavailable');

            // Calculate totals
            const totalQuantity = orderData.items.reduce((sum, item) => sum + item.quantity, 0);
            const totalAmount = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

            // Create demo order
            const demoOrder = {
                _id: generateOrderId(),
                ...orderData,
                totalAmount,
                totalQuantity,
                status: 'pending',
                paymentStatus: 'pending',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            // Save to localStorage
            const orders = getDemoBulkOrders();
            orders.unshift(demoOrder);
            saveDemoBulkOrders(orders);

            return { success: true, order: demoOrder };
        }
    },

    // Get user's bulk orders
    getMyBulkOrders: async () => {
        try {
            const response = await api.get('/bulk-orders');
            return response.data;
        } catch (error) {
            console.log('Using demo bulk orders - API unavailable');
            const orders = getDemoBulkOrders();
            return { success: true, orders };
        }
    },

    // Get single bulk order
    getBulkOrder: async (id) => {
        try {
            const response = await api.get(`/bulk-orders/${id}`);
            return response.data;
        } catch (error) {
            console.log('Using demo bulk order - API unavailable');
            const orders = getDemoBulkOrders();
            const order = orders.find(o => o._id === id);
            if (order) {
                return { success: true, order };
            }
            throw new Error('Bulk order not found');
        }
    },

    // Cancel bulk order
    cancelBulkOrder: async (id) => {
        try {
            const response = await api.put(`/bulk-orders/${id}/cancel`);
            return response.data;
        } catch (error) {
            console.log('Using demo cancel - API unavailable');
            const orders = getDemoBulkOrders();
            const orderIndex = orders.findIndex(o => o._id === id);
            if (orderIndex >= 0) {
                orders[orderIndex].status = 'cancelled';
                orders[orderIndex].updatedAt = new Date().toISOString();
                saveDemoBulkOrders(orders);
                return { success: true, order: orders[orderIndex] };
            }
            throw new Error('Bulk order not found');
        }
    },

    // Admin: Get all bulk orders
    getAllBulkOrders: async (params = {}) => {
        try {
            const response = await api.get('/bulk-orders/admin/all', { params });
            return response.data;
        } catch (error) {
            console.log('Using demo bulk orders - API unavailable');
            const orders = getDemoBulkOrders();
            return { success: true, orders, total: orders.length };
        }
    },

    // Admin: Update bulk order status
    updateBulkOrderStatus: async (id, statusData) => {
        try {
            const response = await api.put(`/bulk-orders/${id}/status`, statusData);
            return response.data;
        } catch (error) {
            console.log('Using demo status update - API unavailable');
            const orders = getDemoBulkOrders();
            const orderIndex = orders.findIndex(o => o._id === id);
            if (orderIndex >= 0) {
                orders[orderIndex] = { ...orders[orderIndex], ...statusData, updatedAt: new Date().toISOString() };
                saveDemoBulkOrders(orders);
                return { success: true, order: orders[orderIndex] };
            }
            throw new Error('Bulk order not found');
        }
    }
};

export default bulkOrderService;
