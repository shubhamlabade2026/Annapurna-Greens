/**
 * Cart Model - MySQL Version
 * Handles shopping cart operations with MySQL
 */

const { pool } = require('../config/db');

const Cart = {
    /**
     * Find cart by user ID with populated products
     */
    findByUser: async (userId) => {
        // Get or create cart
        let [carts] = await pool.execute(
            `SELECT * FROM carts WHERE user_id = ?`,
            [userId]
        );

        let cart;
        if (carts.length === 0) {
            // Cart doesn't exist, return empty
            return { items: [], total: 0 };
        } else {
            cart = carts[0];
        }

        // Get cart items with product details
        const [items] = await pool.execute(
            `SELECT ci.*, p.name, p.price, p.image, p.stock, p.unit, p.is_available 
             FROM cart_items ci 
             JOIN products p ON ci.product_id = p.id 
             WHERE ci.cart_id = ?`,
            [cart.id]
        );

        // Calculate total
        let total = 0;
        const formattedItems = items.map(item => {
            const itemTotal = parseFloat(item.price) * item.quantity;
            total += itemTotal;
            return {
                _id: item.id,
                product: {
                    _id: item.product_id,
                    id: item.product_id,
                    name: item.name,
                    price: parseFloat(item.price),
                    image: item.image,
                    stock: item.stock,
                    unit: item.unit,
                    isAvailable: Boolean(item.is_available)
                },
                quantity: item.quantity
            };
        });

        return {
            _id: cart.id,
            id: cart.id,
            user: userId,
            items: formattedItems,
            total,
            updatedAt: cart.updated_at
        };
    },

    /**
     * Add item to cart
     */
    addItem: async (userId, productId, quantity = 1) => {
        // Get or create cart
        let [carts] = await pool.execute(
            `SELECT * FROM carts WHERE user_id = ?`,
            [userId]
        );

        let cartId;
        if (carts.length === 0) {
            const [result] = await pool.execute(
                `INSERT INTO carts (user_id) VALUES (?)`,
                [userId]
            );
            cartId = result.insertId;
        } else {
            cartId = carts[0].id;
        }

        // Check if item already exists
        const [existingItems] = await pool.execute(
            `SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?`,
            [cartId, productId]
        );

        if (existingItems.length > 0) {
            // Update quantity
            await pool.execute(
                `UPDATE cart_items SET quantity = quantity + ? WHERE cart_id = ? AND product_id = ?`,
                [quantity, cartId, productId]
            );
        } else {
            // Insert new item
            await pool.execute(
                `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)`,
                [cartId, productId, quantity]
            );
        }

        return Cart.findByUser(userId);
    },

    /**
     * Update cart item quantity
     */
    updateItem: async (userId, productId, quantity) => {
        const [carts] = await pool.execute(
            `SELECT * FROM carts WHERE user_id = ?`,
            [userId]
        );

        if (carts.length === 0) return null;

        if (quantity <= 0) {
            // Remove item
            await pool.execute(
                `DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?`,
                [carts[0].id, productId]
            );
        } else {
            // Update quantity
            await pool.execute(
                `UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ?`,
                [quantity, carts[0].id, productId]
            );
        }

        return Cart.findByUser(userId);
    },

    /**
     * Remove item from cart
     */
    removeItem: async (userId, productId) => {
        const [carts] = await pool.execute(
            `SELECT * FROM carts WHERE user_id = ?`,
            [userId]
        );

        if (carts.length === 0) return null;

        await pool.execute(
            `DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?`,
            [carts[0].id, productId]
        );

        return Cart.findByUser(userId);
    },

    /**
     * Clear entire cart
     */
    clear: async (userId) => {
        const [carts] = await pool.execute(
            `SELECT * FROM carts WHERE user_id = ?`,
            [userId]
        );

        if (carts.length > 0) {
            await pool.execute(
                `DELETE FROM cart_items WHERE cart_id = ?`,
                [carts[0].id]
            );
        }

        return { items: [], total: 0 };
    },

    /**
     * Get cart with product details for checkout
     */
    getCartForCheckout: async (userId) => {
        const cart = await Cart.findByUser(userId);

        // Filter out unavailable products
        cart.items = cart.items.filter(item => item.product && item.product.isAvailable);

        // Recalculate total
        cart.total = cart.items.reduce((sum, item) => {
            return sum + (item.product.price * item.quantity);
        }, 0);

        return cart;
    }
};

module.exports = Cart;
