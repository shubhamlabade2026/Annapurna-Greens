/**
 * Admin Controller
 * Handles admin-specific operations like dashboard stats
 */

const Order = require('../models/Order');
const User = require('../models/User');

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/stats
 * @access  Private (Admin)
 */
const getDashboardStats = async (req, res) => {
    try {
        // Get order statistics
        const orderStats = await Order.getStats();

        // Get monthly trends
        const monthlyTrends = await Order.getMonthlyTrends();

        // Get farmer partners
        const farmers = await User.findApprovedFarmers();

        // Get pending farmers count
        const pendingFarmers = await User.findPendingFarmers();

        res.json({
            success: true,
            stats: {
                totalRevenue: orderStats.totalRevenue,
                totalOrders: orderStats.totalOrders,
                totalProductsSold: orderStats.totalProductsSold,
                pendingFarmers: pendingFarmers.length
            },
            monthlyTrends,
            farmers
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard stats',
            error: error.message
        });
    }
};

module.exports = { getDashboardStats };
