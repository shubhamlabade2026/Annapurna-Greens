/**
 * Order Service
 * API calls for order operations with localStorage demo mode fallback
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

// Helper to get demo orders from localStorage for current user
const getDemoOrders = () => {
    const userId = getCurrentUserId();
    if (!userId) return [];

    const allOrders = localStorage.getItem('demoOrders');
    if (!allOrders) return [];

    try {
        const ordersMap = JSON.parse(allOrders);
        return ordersMap[userId] || [];
    } catch (e) {
        return [];
    }
};

// Helper to save demo orders to localStorage for current user
const saveDemoOrders = (orders) => {
    const userId = getCurrentUserId();
    if (!userId) return;

    let ordersMap = {};
    const existing = localStorage.getItem('demoOrders');
    if (existing) {
        try {
            ordersMap = JSON.parse(existing);
        } catch (e) {
            ordersMap = {};
        }
    }

    ordersMap[userId] = orders;
    localStorage.setItem('demoOrders', JSON.stringify(ordersMap));
};

// Generate a random order ID
const generateOrderId = () => {
    return 'ORD' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
};

export const orderService = {
    // Create order
    createOrder: async (orderData) => {
        try {
            const response = await api.post('/orders', orderData);
            return response.data;
        } catch (error) {
            console.log('Using demo order - API unavailable');

            // Create demo order
            const demoOrder = {
                _id: generateOrderId(),
                ...orderData,
                status: 'confirmed',
                paymentStatus: orderData.paymentMethod === 'cod' ? 'pending' : 'completed',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            // Save to localStorage
            const orders = getDemoOrders();
            orders.unshift(demoOrder);
            saveDemoOrders(orders);

            return { success: true, order: demoOrder };
        }
    },

    // Get user's orders
    getMyOrders: async () => {
        try {
            const response = await api.get('/orders');
            return response.data;
        } catch (error) {
            console.log('Using demo orders - API unavailable');
            const orders = getDemoOrders();
            return { success: true, orders };
        }
    },

    // Get single order
    getOrder: async (id) => {
        try {
            const response = await api.get(`/orders/${id}`);
            return response.data;
        } catch (error) {
            console.log('Using demo order - API unavailable');
            const orders = getDemoOrders();
            const order = orders.find(o => o._id === id);
            if (order) {
                return { success: true, order };
            }
            throw new Error('Order not found');
        }
    },

    // Cancel order
    cancelOrder: async (id) => {
        try {
            const response = await api.put(`/orders/${id}/cancel`);
            return response.data;
        } catch (error) {
            console.log('Using demo cancel - API unavailable');
            const orders = getDemoOrders();
            const orderIndex = orders.findIndex(o => o._id === id);
            if (orderIndex >= 0) {
                orders[orderIndex].status = 'cancelled';
                orders[orderIndex].updatedAt = new Date().toISOString();
                saveDemoOrders(orders);
                return { success: true, order: orders[orderIndex] };
            }
            throw new Error('Order not found');
        }
    },

    // Admin: Get all orders
    getAllOrders: async (params = {}) => {
        try {
            const response = await api.get('/orders/admin/all', { params });
            return response.data;
        } catch (error) {
            console.log('Using demo orders - API unavailable');
            const orders = getDemoOrders();
            return { success: true, orders, total: orders.length };
        }
    },

    // Admin: Update order status
    updateOrderStatus: async (id, statusData) => {
        try {
            const response = await api.put(`/orders/${id}/status`, statusData);
            return response.data;
        } catch (error) {
            console.log('Using demo status update - API unavailable');
            const orders = getDemoOrders();
            const orderIndex = orders.findIndex(o => o._id === id);
            if (orderIndex >= 0) {
                orders[orderIndex] = { ...orders[orderIndex], ...statusData, updatedAt: new Date().toISOString() };
                saveDemoOrders(orders);
                return { success: true, order: orders[orderIndex] };
            }
            throw new Error('Order not found');
        }
    }
};

export default orderService;
