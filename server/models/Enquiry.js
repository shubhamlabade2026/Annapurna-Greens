/**
 * Enquiry Model - MySQL Version
 * Handles contact form submissions with MySQL
 */

const { pool } = require('../config/db');

const Enquiry = {
    /**
     * Create new enquiry
     */
    create: async (enquiryData) => {
        const { name, email, phone, subject, message } = enquiryData;

        const [result] = await pool.execute(
            `INSERT INTO enquiries (name, email, phone, subject, message) 
             VALUES (?, ?, ?, ?, ?)`,
            [name, email, phone || null, subject || null, message]
        );

        return Enquiry.findById(result.insertId);
    },

    /**
     * Find enquiry by ID
     */
    findById: async (id) => {
        const [rows] = await pool.execute(
            `SELECT * FROM enquiries WHERE id = ?`,
            [id]
        );
        if (rows.length === 0) return null;
        return Enquiry.formatEnquiry(rows[0]);
    },

    /**
     * Find all enquiries with filters
     */
    findAll: async (filters = {}) => {
        const { status, page = 1, limit = 20 } = filters;
        const offset = (page - 1) * limit;

        let query = `SELECT * FROM enquiries WHERE 1=1`;
        const params = [];

        if (status) {
            query += ` AND status = ?`;
            params.push(status);
        }

        query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
        params.push(limit, offset);

        const [rows] = await pool.execute(query, params);

        // Get total count
        let countQuery = `SELECT COUNT(*) as total FROM enquiries WHERE 1=1`;
        const countParams = [];
        if (status) {
            countQuery += ` AND status = ?`;
            countParams.push(status);
        }
        const [countResult] = await pool.execute(countQuery, countParams);

        return {
            enquiries: rows.map(row => Enquiry.formatEnquiry(row)),
            total: countResult[0].total
        };
    },

    /**
     * Update enquiry status
     */
    updateStatus: async (id, status) => {
        await pool.execute(
            `UPDATE enquiries SET status = ? WHERE id = ?`,
            [status, id]
        );
        return Enquiry.findById(id);
    },

    /**
     * Delete enquiry
     */
    delete: async (id) => {
        const [result] = await pool.execute(
            `DELETE FROM enquiries WHERE id = ?`,
            [id]
        );
        return result.affectedRows > 0;
    },

    /**
     * Format enquiry object
     */
    formatEnquiry: (row) => {
        if (!row) return null;

        return {
            _id: row.id,
            id: row.id,
            name: row.name,
            email: row.email,
            phone: row.phone,
            subject: row.subject,
            message: row.message,
            status: row.status,
            createdAt: row.created_at
        };
    }
};

module.exports = Enquiry;
