/**
 * User Controller
 * Handles user management (Admin operations)
 */

const User = require('../models/User');

/**
 * @desc    Get all users
 * @route   GET /api/users
 * @access  Private (Admin)
 */
const getAllUsers = async (req, res) => {
    try {
        const { role, isApproved, page = 1, limit = 20 } = req.query;

        const result = await User.findAll({
            role,
            isApproved: isApproved !== undefined ? isApproved === 'true' : undefined,
            page: Number(page),
            limit: Number(limit)
        });

        res.json({
            success: true,
            count: result.users.length,
            total: result.total,
            totalPages: Math.ceil(result.total / limit),
            currentPage: Number(page),
            users: result.users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch users',
            error: error.message
        });
    }
};

/**
 * @desc    Get pending farmers
 * @route   GET /api/users/pending-farmers
 * @access  Private (Admin)
 */
const getPendingFarmers = async (req, res) => {
    try {
        const farmers = await User.findPendingFarmers();

        res.json({
            success: true,
            count: farmers.length,
            farmers
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch pending farmers',
            error: error.message
        });
    }
};

/**
 * @desc    Approve farmer
 * @route   PUT /api/users/:id/approve
 * @access  Private (Admin)
 */
const approveFarmer = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (user.role !== 'farmer') {
            return res.status(400).json({
                success: false,
                message: 'User is not a farmer'
            });
        }

        const approvedUser = await User.approve(req.params.id);

        res.json({
            success: true,
            message: 'Farmer approved successfully',
            user: approvedUser
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to approve farmer',
            error: error.message
        });
    }
};

/**
 * @desc    Reject farmer
 * @route   PUT /api/users/:id/reject
 * @access  Private (Admin)
 */
const rejectFarmer = async (req, res) => {
    try {
        await User.delete(req.params.id);

        res.json({
            success: true,
            message: 'Farmer application rejected and removed'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to reject farmer',
            error: error.message
        });
    }
};

/**
 * @desc    Update user role
 * @route   PUT /api/users/:id/role
 * @access  Private (Admin)
 */
const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;

        const user = await User.updateRole(req.params.id, role);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User role updated',
            user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update user role',
            error: error.message
        });
    }
};

/**
 * @desc    Delete user
 * @route   DELETE /api/users/:id
 * @access  Private (Admin)
 */
const deleteUser = async (req, res) => {
    try {
        const deleted = await User.delete(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete user',
            error: error.message
        });
    }
};

/**
 * @desc    Get all approved farmers (public)
 * @route   GET /api/users/farmers
 * @access  Public
 */
const getApprovedFarmers = async (req, res) => {
    try {
        const farmers = await User.findApprovedFarmers();

        res.json({
            success: true,
            count: farmers.length,
            farmers
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch farmers',
            error: error.message
        });
    }
};

module.exports = {
    getAllUsers,
    getPendingFarmers,
    approveFarmer,
    rejectFarmer,
    updateUserRole,
    deleteUser,
    getApprovedFarmers
};
