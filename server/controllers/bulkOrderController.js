/**
 * Bulk Order Controller
 * Handles bulk order creation and management
 */

const BulkOrder = require('../models/BulkOrder');
const Product = require('../models/Product');

/**
 * @desc    Create a new bulk order
 * @route   POST /api/bulk-orders
 * @access  Private
 */
const createBulkOrder = async (req, res) => {
    try {
        const { items, companyName, contactName, contactPhone, deliveryAddress, paymentMethod, notes } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Items are required for bulk order'
            });
        }

        // Calculate total
        let totalAmount = 0;
        let totalQuantity = 0;
        const orderItems = [];

        for (const item of items) {
            const price = item.price || 0;
            const quantity = item.quantity || 0;

            orderItems.push({
                product: item.product,
                name: item.name,
                quantity: quantity,
                price: price,
                unit: item.unit || 'kg'
            });

            totalAmount += price * quantity;
            totalQuantity += quantity;

            // Update product stock if product exists
            if (item.product) {
                await Product.incrementStock(item.product, -quantity);
            }
        }

        // Create bulk order
        const order = await BulkOrder.create({
            user: req.user.id,
            items: orderItems,
            totalAmount,
            totalQuantity,
            companyName,
            contactName,
            contactPhone,
            deliveryAddress,
            paymentMethod,
            notes
        });

        res.status(201).json({
            success: true,
            message: 'Bulk order placed successfully',
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create bulk order',
            error: error.message
        });
    }
};

/**
 * @desc    Get user's bulk orders
 * @route   GET /api/bulk-orders
 * @access  Private
 */
const getMyBulkOrders = async (req, res) => {
    try {
        const orders = await BulkOrder.findByUser(req.user.id);

        res.json({
            success: true,
            count: orders.length,
            orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch bulk orders',
            error: error.message
        });
    }
};

/**
 * @desc    Get single bulk order by ID
 * @route   GET /api/bulk-orders/:id
 * @access  Private
 */
const getBulkOrder = async (req, res) => {
    try {
        const order = await BulkOrder.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Bulk order not found'
            });
        }

        // Check ownership (unless admin)
        if (req.user.role !== 'admin' && order.user.id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this bulk order'
            });
        }

        res.json({
            success: true,
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch bulk order',
            error: error.message
        });
    }
};

/**
 * @desc    Get all bulk orders (Admin)
 * @route   GET /api/bulk-orders/admin/all
 * @access  Private (Admin)
 */
const getAllBulkOrders = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;

        const result = await BulkOrder.findAll({
            status,
            page: Number(page),
            limit: Number(limit)
        });

        res.json({
            success: true,
            count: result.orders.length,
            total: result.total,
            totalPages: Math.ceil(result.total / limit),
            currentPage: Number(page),
            orders: result.orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch bulk orders',
            error: error.message
        });
    }
};

/**
 * @desc    Update bulk order status
 * @route   PUT /api/bulk-orders/:id/status
 * @access  Private (Admin)
 */
const updateBulkOrderStatus = async (req, res) => {
    try {
        const { status, paymentStatus } = req.body;

        const order = await BulkOrder.updateStatus(req.params.id, { status, paymentStatus });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Bulk order not found'
            });
        }

        res.json({
            success: true,
            message: 'Bulk order status updated',
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update bulk order status',
            error: error.message
        });
    }
};

/**
 * @desc    Cancel bulk order
 * @route   PUT /api/bulk-orders/:id/cancel
 * @access  Private
 */
const cancelBulkOrder = async (req, res) => {
    try {
        const order = await BulkOrder.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Bulk order not found'
            });
        }

        // Check ownership
        if (req.user.role !== 'admin' && order.user.id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to cancel this bulk order'
            });
        }

        // Only pending orders can be cancelled
        if (order.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Only pending orders can be cancelled'
            });
        }

        // Restore stock
        for (const item of order.items) {
            if (item.product) {
                await Product.incrementStock(item.product, item.quantity);
            }
        }

        const cancelledOrder = await BulkOrder.cancel(req.params.id);

        res.json({
            success: true,
            message: 'Bulk order cancelled successfully',
            order: cancelledOrder
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to cancel bulk order',
            error: error.message
        });
    }
};

module.exports = {
    createBulkOrder,
    getMyBulkOrders,
    getBulkOrder,
    getAllBulkOrders,
    updateBulkOrderStatus,
    cancelBulkOrder
};
