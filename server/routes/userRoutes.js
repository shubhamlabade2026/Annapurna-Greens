/**
 * User Routes
 * Handles user management (Admin operations)
 */

const express = require('express');
const router = express.Router();
const {
    getAllUsers,
    getPendingFarmers,
    approveFarmer,
    rejectFarmer,
    updateUserRole,
    deleteUser,
    getApprovedFarmers
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

// Public route - get approved farmers for display
router.get('/farmers', getApprovedFarmers);

// Admin routes
router.get('/', protect, authorize('admin'), getAllUsers);
router.get('/pending-farmers', protect, authorize('admin'), getPendingFarmers);
router.put('/:id/approve', protect, authorize('admin'), approveFarmer);
router.put('/:id/reject', protect, authorize('admin'), rejectFarmer);
router.put('/:id/role', protect, authorize('admin'), updateUserRole);
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
