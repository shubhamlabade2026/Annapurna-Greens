/**
 * Bulk Order Routes
 * Handles bulk order management
 */

const express = require('express');
const router = express.Router();
const {
    createBulkOrder,
    getMyBulkOrders,
    getBulkOrder,
    getAllBulkOrders,
    updateBulkOrderStatus,
    cancelBulkOrder
} = require('../controllers/bulkOrderController');
const { protect, authorize } = require('../middleware/auth');

// User routes
router.post('/', protect, createBulkOrder);
router.get('/', protect, getMyBulkOrders);
router.get('/:id', protect, getBulkOrder);
router.put('/:id/cancel', protect, cancelBulkOrder);

// Admin routes
router.get('/admin/all', protect, authorize('admin'), getAllBulkOrders);
router.put('/:id/status', protect, authorize('admin'), updateBulkOrderStatus);

module.exports = router;
