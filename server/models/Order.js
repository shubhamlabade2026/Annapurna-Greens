/**
 * Order Model - MySQL Version
 * Handles order data operations with MySQL
 */

const { pool } = require('../config/db');

const Order = {
    /**
     * Find order by ID
     */
    findById: async (id) => {
        const [orders] = await pool.execute(
            `SELECT o.*, u.name as user_name, u.email as user_email, u.phone as user_phone 
             FROM orders o 
             LEFT JOIN users u ON o.user_id = u.id 
             WHERE o.id = ?`,
            [id]
        );

        if (orders.length === 0) return null;

        // Get order items
        const [items] = await pool.execute(
            `SELECT * FROM order_items WHERE order_id = ?`,
            [id]
        );

        return Order.formatOrder(orders[0], items);
    },

    /**
     * Find orders by user
     */
    findByUser: async (userId) => {
        const [orders] = await pool.execute(
            `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
            [userId]
        );

        // Get items for each order
        const ordersWithItems = await Promise.all(
            orders.map(async (order) => {
                const [items] = await pool.execute(
                    `SELECT * FROM order_items WHERE order_id = ?`,
                    [order.id]
                );
                return Order.formatOrder(order, items);
            })
        );

        return ordersWithItems;
    },

    /**
     * Find all orders with filters
     */
    findAll: async (filters = {}) => {
        const { status, orderType, page = 1, limit = 20 } = filters;
        const offset = (page - 1) * limit;

        let query = `SELECT o.*, u.name as user_name, u.email as user_email, u.phone as user_phone 
                     FROM orders o 
                     LEFT JOIN users u ON o.user_id = u.id 
                     WHERE 1=1`;
        const params = [];

        if (status) {
            query += ` AND o.status = ?`;
            params.push(status);
        }
        if (orderType) {
            query += ` AND o.order_type = ?`;
            params.push(orderType);
        }

        query += ` ORDER BY o.created_at DESC LIMIT ? OFFSET ?`;
        params.push(limit, offset);

        const [orders] = await pool.execute(query, params);

        // Get items for each order
        const ordersWithItems = await Promise.all(
            orders.map(async (order) => {
                const [items] = await pool.execute(
                    `SELECT * FROM order_items WHERE order_id = ?`,
                    [order.id]
                );
                return Order.formatOrder(order, items);
            })
        );

        // Get total count
        let countQuery = `SELECT COUNT(*) as total FROM orders WHERE 1=1`;
        const countParams = [];
        if (status) {
            countQuery += ` AND status = ?`;
            countParams.push(status);
        }
        if (orderType) {
            countQuery += ` AND order_type = ?`;
            countParams.push(orderType);
        }
        const [countResult] = await pool.execute(countQuery, countParams);

        return {
            orders: ordersWithItems,
            total: countResult[0].total
        };
    },

    /**
     * Create order with items
     */
    create: async (orderData) => {
        const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            const {
                user, items, totalAmount, orderType = 'retail',
                deliveryAddress, paymentMethod = 'cod', notes
            } = orderData;

            // Insert order
            const [orderResult] = await connection.execute(
                `INSERT INTO orders (user_id, total_amount, order_type, payment_method, 
                                     delivery_name, delivery_phone, delivery_street, 
                                     delivery_city, delivery_state, delivery_pincode, notes) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    user,
                    totalAmount,
                    orderType,
                    paymentMethod,
                    deliveryAddress?.name || null,
                    deliveryAddress?.phone || null,
                    deliveryAddress?.street || null,
                    deliveryAddress?.city || null,
                    deliveryAddress?.state || null,
                    deliveryAddress?.pincode || null,
                    notes || null
                ]
            );

            const orderId = orderResult.insertId;

            // Insert order items
            for (const item of items) {
                await connection.execute(
                    `INSERT INTO order_items (order_id, product_id, name, quantity, price, image) 
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [orderId, item.product, item.name, item.quantity, item.price, item.image || null]
                );
            }

            await connection.commit();
            connection.release();

            return Order.findById(orderId);
        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }
    },

    /**
     * Update order status
     */
    updateStatus: async (id, statusData) => {
        const { status, paymentStatus } = statusData;

        const fields = [];
        const values = [];

        if (status) {
            fields.push('status = ?');
            values.push(status);
            if (status === 'delivered') {
                fields.push('delivered_at = NOW()');
            }
        }
        if (paymentStatus) {
            fields.push('payment_status = ?');
            values.push(paymentStatus);
        }

        if (fields.length === 0) return Order.findById(id);

        values.push(id);
        await pool.execute(
            `UPDATE orders SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        return Order.findById(id);
    },

    /**
     * Cancel order
     */
    cancel: async (id) => {
        await pool.execute(
            `UPDATE orders SET status = 'cancelled' WHERE id = ?`,
            [id]
        );
        return Order.findById(id);
    },

    /**
     * Get order statistics (for admin dashboard)
     */
    getStats: async () => {
        const [revenueResult] = await pool.execute(
            `SELECT SUM(total_amount) as total_revenue, COUNT(*) as total_orders 
             FROM orders WHERE status != 'cancelled'`
        );

        const [productsSoldResult] = await pool.execute(
            `SELECT SUM(oi.quantity) as total_quantity 
             FROM order_items oi 
             JOIN orders o ON oi.order_id = o.id 
             WHERE o.status != 'cancelled'`
        );

        return {
            totalRevenue: parseFloat(revenueResult[0].total_revenue) || 0,
            totalOrders: revenueResult[0].total_orders || 0,
            totalProductsSold: productsSoldResult[0].total_quantity || 0
        };
    },

    /**
     * Get monthly trends
     */
    getMonthlyTrends: async () => {
        const [rows] = await pool.execute(
            `SELECT 
                YEAR(created_at) as year,
                MONTH(created_at) as month,
                SUM(total_amount) as revenue,
                COUNT(*) as orders
             FROM orders 
             WHERE status != 'cancelled' 
               AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
             GROUP BY YEAR(created_at), MONTH(created_at)
             ORDER BY year, month`
        );

        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        return rows.map(row => ({
            month: monthNames[row.month - 1],
            year: row.year,
            revenue: parseFloat(row.revenue),
            orders: row.orders
        }));
    },

    /**
     * Format order object
     */
    formatOrder: (order, items = []) => {
        if (!order) return null;

        return {
            _id: order.id,
            id: order.id,
            user: order.user_id ? {
                _id: order.user_id,
                id: order.user_id,
                name: order.user_name,
                email: order.user_email,
                phone: order.user_phone
            } : order.user_id,
            items: items.map(item => ({
                _id: item.id,
                product: item.product_id,
                name: item.name,
                quantity: item.quantity,
                price: parseFloat(item.price),
                image: item.image
            })),
            totalAmount: parseFloat(order.total_amount),
            orderType: order.order_type,
            status: order.status,
            paymentStatus: order.payment_status,
            paymentMethod: order.payment_method,
            deliveryAddress: {
                name: order.delivery_name,
                phone: order.delivery_phone,
                street: order.delivery_street,
                city: order.delivery_city,
                state: order.delivery_state,
                pincode: order.delivery_pincode
            },
            notes: order.notes,
            estimatedDelivery: order.estimated_delivery,
            deliveredAt: order.delivered_at,
            createdAt: order.created_at
        };
    }
};

module.exports = Order;
