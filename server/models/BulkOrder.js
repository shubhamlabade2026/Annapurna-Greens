/**
 * Bulk Order Model - MySQL Version
 * Handles bulk order data operations with MySQL
 */

const { pool } = require('../config/db');

const BulkOrder = {
    /**
     * Find bulk order by ID
     */
    findById: async (id) => {
        const [orders] = await pool.query(
            `SELECT bo.*, u.name as user_name, u.email as user_email, u.phone as user_phone 
             FROM bulk_orders bo 
             LEFT JOIN users u ON bo.user_id = u.id 
             WHERE bo.id = ?`,
            [id]
        );

        if (orders.length === 0) return null;

        // Get order items
        const [items] = await pool.query(
            `SELECT * FROM bulk_order_items WHERE bulk_order_id = ?`,
            [id]
        );

        return BulkOrder.formatOrder(orders[0], items);
    },

    /**
     * Find bulk orders by user
     */
    findByUser: async (userId) => {
        const [orders] = await pool.query(
            `SELECT * FROM bulk_orders WHERE user_id = ? ORDER BY created_at DESC`,
            [userId]
        );

        // Get items for each order
        const ordersWithItems = await Promise.all(
            orders.map(async (order) => {
                const [items] = await pool.query(
                    `SELECT * FROM bulk_order_items WHERE bulk_order_id = ?`,
                    [order.id]
                );
                return BulkOrder.formatOrder(order, items);
            })
        );

        return ordersWithItems;
    },

    /**
     * Find all bulk orders with filters (Admin)
     */
    findAll: async (filters = {}) => {
        const { status, page = 1, limit = 20 } = filters;
        const offset = (page - 1) * limit;

        let query = `SELECT bo.*, u.name as user_name, u.email as user_email, u.phone as user_phone 
                     FROM bulk_orders bo 
                     LEFT JOIN users u ON bo.user_id = u.id 
                     WHERE 1=1`;
        const params = [];

        if (status) {
            query += ` AND bo.status = ?`;
            params.push(status);
        }

        query += ` ORDER BY bo.created_at DESC LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}`;

        const [orders] = await pool.query(query, params);

        // Get items for each order
        const ordersWithItems = await Promise.all(
            orders.map(async (order) => {
                const [items] = await pool.query(
                    `SELECT * FROM bulk_order_items WHERE bulk_order_id = ?`,
                    [order.id]
                );
                return BulkOrder.formatOrder(order, items);
            })
        );

        // Get total count
        let countQuery = `SELECT COUNT(*) as total FROM bulk_orders WHERE 1=1`;
        const countParams = [];
        if (status) {
            countQuery += ` AND status = ?`;
            countParams.push(status);
        }
        const [countResult] = await pool.query(countQuery, countParams);

        return {
            orders: ordersWithItems,
            total: countResult[0].total
        };
    },

    /**
     * Create bulk order with items
     */
    create: async (orderData) => {
        const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            const {
                user, items, totalAmount, totalQuantity,
                companyName, contactName, contactPhone,
                deliveryAddress, paymentMethod = 'bank_transfer', notes
            } = orderData;

            // Insert bulk order
            const [orderResult] = await connection.execute(
                `INSERT INTO bulk_orders (user_id, total_amount, total_quantity, payment_method, 
                                         company_name, contact_name, contact_phone,
                                         delivery_street, delivery_city, delivery_state, 
                                         delivery_pincode, notes) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    user,
                    totalAmount,
                    totalQuantity,
                    paymentMethod,
                    companyName || null,
                    contactName || deliveryAddress?.name || null,
                    contactPhone || deliveryAddress?.phone || null,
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
                    `INSERT INTO bulk_order_items (bulk_order_id, product_id, name, quantity, price, unit) 
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [orderId, item.product || null, item.name, item.quantity, item.price, item.unit || 'kg']
                );
            }

            await connection.commit();
            connection.release();

            return BulkOrder.findById(orderId);
        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }
    },

    /**
     * Update bulk order status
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

        if (fields.length === 0) return BulkOrder.findById(id);

        values.push(id);
        await pool.execute(
            `UPDATE bulk_orders SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        return BulkOrder.findById(id);
    },

    /**
     * Cancel bulk order
     */
    cancel: async (id) => {
        await pool.execute(
            `UPDATE bulk_orders SET status = 'cancelled' WHERE id = ?`,
            [id]
        );
        return BulkOrder.findById(id);
    },

    /**
     * Format bulk order object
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
                unit: item.unit
            })),
            totalAmount: parseFloat(order.total_amount),
            totalQuantity: order.total_quantity,
            status: order.status,
            paymentStatus: order.payment_status,
            paymentMethod: order.payment_method,
            companyName: order.company_name,
            contactName: order.contact_name,
            contactPhone: order.contact_phone,
            deliveryAddress: {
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

module.exports = BulkOrder;
