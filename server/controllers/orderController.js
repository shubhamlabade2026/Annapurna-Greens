/**
 * Order Controller
 * Handles order creation and management
 */

const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

/**
 * @desc    Create a new order
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = async (req, res) => {
    try {
        const { deliveryAddress, paymentMethod, notes, orderType = 'retail' } = req.body;

        // Get user's cart
        const cart = await Cart.getCartForCheckout(req.user.id);

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Cart is empty'
            });
        }

        // Build order items and calculate total
        let totalAmount = 0;
        const orderItems = [];

        for (const item of cart.items) {
            if (!item.product) continue;

            // Check stock
            if (item.product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${item.product.name}`
                });
            }

            // Use bulk price for dealers
            const price = (orderType === 'bulk' && item.product.bulkPrice)
                ? item.product.bulkPrice
                : item.product.price;

            orderItems.push({
                product: item.product.id,
                name: item.product.name,
                quantity: item.quantity,
                price: price,
                image: item.product.image
            });

            totalAmount += price * item.quantity;

            // Update stock
            await Product.incrementStock(item.product.id, -item.quantity);
        }

        // Create order
        const order = await Order.create({
            user: req.user.id,
            items: orderItems,
            totalAmount,
            orderType,
            deliveryAddress,
            paymentMethod,
            notes
        });

        // Clear cart
        await Cart.clear(req.user.id);

        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create order',
            error: error.message
        });
    }
};

/**
 * @desc    Get user's orders
 * @route   GET /api/orders
 * @access  Private
 */
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.findByUser(req.user.id);

        res.json({
            success: true,
            count: orders.length,
            orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch orders',
            error: error.message
        });
    }
};

/**
 * @desc    Get single order by ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Check ownership (unless admin)
        if (req.user.role !== 'admin' && order.user.id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this order'
            });
        }

        res.json({
            success: true,
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch order',
            error: error.message
        });
    }
};

/**
 * @desc    Get all orders (Admin)
 * @route   GET /api/orders/admin/all
 * @access  Private (Admin)
 */
const getAllOrders = async (req, res) => {
    try {
        const { status, orderType, page = 1, limit = 20 } = req.query;

        const result = await Order.findAll({
            status,
            orderType,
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
            message: 'Failed to fetch orders',
            error: error.message
        });
    }
};

/**
 * @desc    Update order status
 * @route   PUT /api/orders/:id/status
 * @access  Private (Admin)
 */
const updateOrderStatus = async (req, res) => {
    try {
        const { status, paymentStatus } = req.body;

        const order = await Order.updateStatus(req.params.id, { status, paymentStatus });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.json({
            success: true,
            message: 'Order status updated',
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update order status',
            error: error.message
        });
    }
};

/**
 * @desc    Cancel order
 * @route   PUT /api/orders/:id/cancel
 * @access  Private
 */
const cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Check ownership
        if (req.user.role !== 'admin' && order.user.id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to cancel this order'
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
            await Product.incrementStock(item.product, item.quantity);
        }

        const cancelledOrder = await Order.cancel(req.params.id);

        res.json({
            success: true,
            message: 'Order cancelled successfully',
            order: cancelledOrder
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to cancel order',
            error: error.message
        });
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getOrder,
    getAllOrders,
    updateOrderStatus,
    cancelOrder
};
