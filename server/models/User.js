/**
 * User Model - MySQL Version
 * Handles user data operations with MySQL
 */

const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

const User = {
    /**
     * Find user by ID
     */
    findById: async (id) => {
        const [rows] = await pool.execute(
            `SELECT id, name, email, role, phone, street, city, state, pincode, 
                    is_approved, farm_name, farm_location, farm_size, crops, created_at 
             FROM users WHERE id = ?`,
            [id]
        );
        if (rows.length === 0) return null;
        return User.formatUser(rows[0]);
    },

    /**
     * Find user by ID with password (for login)
     */
    findByIdWithPassword: async (id) => {
        const [rows] = await pool.execute(
            `SELECT * FROM users WHERE id = ?`,
            [id]
        );
        if (rows.length === 0) return null;
        return User.formatUser(rows[0], true);
    },

    /**
     * Find user by email
     */
    findByEmail: async (email) => {
        const [rows] = await pool.execute(
            `SELECT * FROM users WHERE email = ?`,
            [email]
        );
        if (rows.length === 0) return null;
        return User.formatUser(rows[0], true);
    },

    /**
     * Create new user
     */
    create: async (userData) => {
        const { name, email, password, role = 'customer', phone, address, farmDetails } = userData;

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Determine approval status
        const isApproved = role !== 'farmer';

        const [result] = await pool.execute(
            `INSERT INTO users (name, email, password, role, phone, street, city, state, pincode, 
                               is_approved, farm_name, farm_location, farm_size, crops) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                email,
                hashedPassword,
                role,
                phone || null,
                address?.street || null,
                address?.city || null,
                address?.state || null,
                address?.pincode || null,
                isApproved,
                farmDetails?.farmName || null,
                farmDetails?.farmLocation || null,
                farmDetails?.farmSize || null,
                farmDetails?.crops ? JSON.stringify(farmDetails.crops) : null
            ]
        );

        return User.findById(result.insertId);
    },

    /**
     * Update user
     */
    update: async (id, updateData) => {
        const { name, phone, address } = updateData;

        await pool.execute(
            `UPDATE users SET name = ?, phone = ?, street = ?, city = ?, state = ?, pincode = ? 
             WHERE id = ?`,
            [
                name,
                phone || null,
                address?.street || null,
                address?.city || null,
                address?.state || null,
                address?.pincode || null,
                id
            ]
        );

        return User.findById(id);
    },

    /**
     * Update user role
     */
    updateRole: async (id, role) => {
        await pool.execute(
            `UPDATE users SET role = ? WHERE id = ?`,
            [role, id]
        );
        return User.findById(id);
    },

    /**
     * Approve farmer
     */
    approve: async (id) => {
        await pool.execute(
            `UPDATE users SET is_approved = TRUE WHERE id = ?`,
            [id]
        );
        return User.findById(id);
    },

    /**
     * Delete user
     */
    delete: async (id) => {
        const [result] = await pool.execute(
            `DELETE FROM users WHERE id = ?`,
            [id]
        );
        return result.affectedRows > 0;
    },

    /**
     * Find all users with filters
     */
    findAll: async (filters = {}) => {
        const { role, isApproved, page = 1, limit = 20 } = filters;
        const offset = (page - 1) * limit;

        let query = `SELECT id, name, email, role, phone, street, city, state, pincode, 
                            is_approved, farm_name, farm_location, farm_size, crops, created_at 
                     FROM users WHERE 1=1`;
        const params = [];

        if (role) {
            query += ` AND role = ?`;
            params.push(role);
        }
        if (isApproved !== undefined) {
            query += ` AND is_approved = ?`;
            params.push(isApproved);
        }

        query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
        params.push(limit, offset);

        const [rows] = await pool.execute(query, params);

        // Get total count
        let countQuery = `SELECT COUNT(*) as total FROM users WHERE 1=1`;
        const countParams = [];
        if (role) {
            countQuery += ` AND role = ?`;
            countParams.push(role);
        }
        if (isApproved !== undefined) {
            countQuery += ` AND is_approved = ?`;
            countParams.push(isApproved);
        }
        const [countResult] = await pool.execute(countQuery, countParams);

        return {
            users: rows.map(row => User.formatUser(row)),
            total: countResult[0].total
        };
    },

    /**
     * Find pending farmers
     */
    findPendingFarmers: async () => {
        const [rows] = await pool.execute(
            `SELECT id, name, email, role, phone, street, city, state, pincode, 
                    is_approved, farm_name, farm_location, farm_size, crops, created_at 
             FROM users WHERE role = 'farmer' AND is_approved = FALSE 
             ORDER BY created_at DESC`
        );
        return rows.map(row => User.formatUser(row));
    },

    /**
     * Find approved farmers
     */
    findApprovedFarmers: async () => {
        const [rows] = await pool.execute(
            `SELECT id, name, email, farm_name, farm_location, farm_size, crops, created_at 
             FROM users WHERE role = 'farmer' AND is_approved = TRUE`
        );
        return rows.map(row => User.formatUser(row));
    },

    /**
     * Compare password
     */
    comparePassword: async (inputPassword, hashedPassword) => {
        return await bcrypt.compare(inputPassword, hashedPassword);
    },

    /**
     * Format user object (convert MySQL row to app format)
     */
    formatUser: (row, includePassword = false) => {
        if (!row) return null;

        const user = {
            _id: row.id,
            id: row.id,
            name: row.name,
            email: row.email,
            role: row.role,
            phone: row.phone,
            address: {
                street: row.street,
                city: row.city,
                state: row.state,
                pincode: row.pincode
            },
            isApproved: Boolean(row.is_approved),
            farmDetails: {
                farmName: row.farm_name,
                farmLocation: row.farm_location,
                farmSize: row.farm_size,
                crops: row.crops ? (typeof row.crops === 'string' ? JSON.parse(row.crops) : row.crops) : []
            },
            createdAt: row.created_at
        };

        if (includePassword) {
            user.password = row.password;
        }

        return user;
    }
};

module.exports = User;
