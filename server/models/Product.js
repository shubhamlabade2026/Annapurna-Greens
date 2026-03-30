/**
 * Product Model - MySQL Version
 * Handles product data operations with MySQL
 */

const { pool } = require('../config/db');

const Product = {
    /**
     * Find product by ID
     */
    findById: async (id) => {
        const [rows] = await pool.execute(
            `SELECT p.*, u.name as farmer_name, u.farm_name 
             FROM products p 
             LEFT JOIN users u ON p.farmer_id = u.id 
             WHERE p.id = ?`,
            [id]
        );
        if (rows.length === 0) return null;
        return Product.formatProduct(rows[0]);
    },

    /**
     * Find all products with filters
     */
    findAll: async (filters = {}) => {
        const { category, minPrice, maxPrice, search, sort, page = 1, limit = 12, isAvailable = true } = filters;
        const offset = (page - 1) * limit;

        let query = `SELECT p.*, u.name as farmer_name, u.farm_name 
                     FROM products p 
                     LEFT JOIN users u ON p.farmer_id = u.id 
                     WHERE 1=1`;
        const params = [];

        if (isAvailable !== undefined) {
            query += ` AND p.is_available = ?`;
            params.push(isAvailable ? 1 : 0);
        }

        if (category && category !== 'all') {
            query += ` AND p.category = ?`;
            params.push(category);
        }

        if (minPrice) {
            query += ` AND p.price >= ?`;
            params.push(Number(minPrice));
        }

        if (maxPrice) {
            query += ` AND p.price <= ?`;
            params.push(Number(maxPrice));
        }

        if (search) {
            query += ` AND (p.name LIKE ? OR p.description LIKE ?)`;
            params.push(`%${search}%`, `%${search}%`);
        }

        // Sorting
        if (sort === 'price_asc') {
            query += ` ORDER BY p.price ASC`;
        } else if (sort === 'price_desc') {
            query += ` ORDER BY p.price DESC`;
        } else {
            query += ` ORDER BY p.created_at DESC`;
        }

        query += ` LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}`;

        const [rows] = await pool.query(query, params);

        // Get total count
        let countQuery = `SELECT COUNT(*) as total FROM products p WHERE 1=1`;
        const countParams = [];

        if (isAvailable !== undefined) {
            countQuery += ` AND p.is_available = ?`;
            countParams.push(isAvailable ? 1 : 0);
        }
        if (category && category !== 'all') {
            countQuery += ` AND p.category = ?`;
            countParams.push(category);
        }
        if (minPrice) {
            countQuery += ` AND p.price >= ?`;
            countParams.push(Number(minPrice));
        }
        if (maxPrice) {
            countQuery += ` AND p.price <= ?`;
            countParams.push(Number(maxPrice));
        }
        if (search) {
            countQuery += ` AND (p.name LIKE ? OR p.description LIKE ?)`;
            countParams.push(`%${search}%`, `%${search}%`);
        }

        const [countResult] = await pool.query(countQuery, countParams);

        return {
            products: rows.map(row => Product.formatProduct(row)),
            total: countResult[0].total
        };
    },

    /**
     * Find products by farmer
     */
    findByFarmer: async (farmerId) => {
        const [rows] = await pool.execute(
            `SELECT * FROM products WHERE farmer_id = ? AND is_available = TRUE`,
            [farmerId]
        );
        return rows.map(row => Product.formatProduct(row));
    },

    /**
     * Create product
     */
    create: async (productData) => {
        const {
            name, description, category, price, unit = 'kg', stock = 0,
            image = 'default-product.jpg', farmer, isOrganic = true,
            organicCertification = '', harvestDate, isAvailable = true,
            bulkPrice, minBulkQuantity = 10
        } = productData;

        const [result] = await pool.execute(
            `INSERT INTO products (name, description, category, price, unit, stock, image, 
                                   farmer_id, is_organic, organic_certification, harvest_date, 
                                   is_available, bulk_price, min_bulk_quantity) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name, description, category, price, unit, stock, image,
                farmer || null, isOrganic, organicCertification,
                harvestDate || null, isAvailable, bulkPrice || null, minBulkQuantity
            ]
        );

        return Product.findById(result.insertId);
    },

    /**
     * Update product
     */
    update: async (id, updateData) => {
        const fields = [];
        const values = [];

        const allowedFields = {
            name: 'name', description: 'description', category: 'category',
            price: 'price', unit: 'unit', stock: 'stock', image: 'image',
            isOrganic: 'is_organic', organicCertification: 'organic_certification',
            harvestDate: 'harvest_date', isAvailable: 'is_available',
            bulkPrice: 'bulk_price', minBulkQuantity: 'min_bulk_quantity'
        };

        for (const [key, dbField] of Object.entries(allowedFields)) {
            if (updateData[key] !== undefined) {
                fields.push(`${dbField} = ?`);
                values.push(updateData[key]);
            }
        }

        if (fields.length === 0) return Product.findById(id);

        values.push(id);
        await pool.execute(
            `UPDATE products SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        return Product.findById(id);
    },

    /**
     * Update stock
     */
    updateStock: async (id, stock) => {
        await pool.execute(
            `UPDATE products SET stock = ? WHERE id = ?`,
            [stock, id]
        );
        return Product.findById(id);
    },

    /**
     * Increment/Decrement stock
     */
    incrementStock: async (id, amount) => {
        await pool.execute(
            `UPDATE products SET stock = stock + ? WHERE id = ?`,
            [amount, id]
        );
        return Product.findById(id);
    },

    /**
     * Delete product
     */
    delete: async (id) => {
        const [result] = await pool.execute(
            `DELETE FROM products WHERE id = ?`,
            [id]
        );
        return result.affectedRows > 0;
    },

    /**
     * Format product object
     */
    formatProduct: (row) => {
        if (!row) return null;

        return {
            _id: row.id,
            id: row.id,
            name: row.name,
            description: row.description,
            category: row.category,
            price: parseFloat(row.price),
            unit: row.unit,
            stock: row.stock,
            image: row.image,
            farmer: row.farmer_id ? {
                _id: row.farmer_id,
                id: row.farmer_id,
                name: row.farmer_name,
                farmDetails: {
                    farmName: row.farm_name
                }
            } : null,
            isOrganic: Boolean(row.is_organic),
            organicCertification: row.organic_certification,
            harvestDate: row.harvest_date,
            isAvailable: Boolean(row.is_available),
            bulkPrice: row.bulk_price ? parseFloat(row.bulk_price) : null,
            minBulkQuantity: row.min_bulk_quantity,
            createdAt: row.created_at
        };
    }
};

module.exports = Product;
