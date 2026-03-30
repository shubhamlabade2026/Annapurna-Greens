/**
 * Product Routes
 * Handles product CRUD operations
 */

const express = require('express');
const router = express.Router();
const {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductsByFarmer,
    updateStock
} = require('../controllers/productController');
const { protect, authorize, checkFarmerApproved } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/', getProducts);
router.get('/:id', getProduct);
router.get('/farmer/:farmerId', getProductsByFarmer);

// Protected routes (Admin and approved Farmers only)
router.post('/', protect, authorize('admin', 'farmer'), checkFarmerApproved, upload.single('image'), createProduct);
router.put('/:id', protect, authorize('admin', 'farmer'), checkFarmerApproved, upload.single('image'), updateProduct);
router.delete('/:id', protect, authorize('admin', 'farmer'), deleteProduct);
router.put('/:id/stock', protect, authorize('admin', 'farmer'), updateStock);

module.exports = router;
