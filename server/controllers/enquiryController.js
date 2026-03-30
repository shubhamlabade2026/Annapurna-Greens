/**
 * Enquiry Controller
 * Handles contact form submissions
 */

const Enquiry = require('../models/Enquiry');

/**
 * @desc    Create new enquiry
 * @route   POST /api/enquiries
 * @access  Public
 */
const createEnquiry = async (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body;

        const enquiry = await Enquiry.create({
            name,
            email,
            phone,
            subject,
            message
        });

        res.status(201).json({
            success: true,
            message: 'Thank you for your enquiry. We will get back to you soon!',
            enquiry
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to submit enquiry',
            error: error.message
        });
    }
};

/**
 * @desc    Get all enquiries
 * @route   GET /api/enquiries
 * @access  Private (Admin)
 */
const getAllEnquiries = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;

        const result = await Enquiry.findAll({
            status,
            page: Number(page),
            limit: Number(limit)
        });

        res.json({
            success: true,
            count: result.enquiries.length,
            total: result.total,
            totalPages: Math.ceil(result.total / limit),
            currentPage: Number(page),
            enquiries: result.enquiries
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch enquiries',
            error: error.message
        });
    }
};

/**
 * @desc    Update enquiry status
 * @route   PUT /api/enquiries/:id/status
 * @access  Private (Admin)
 */
const updateEnquiryStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const enquiry = await Enquiry.updateStatus(req.params.id, status);

        if (!enquiry) {
            return res.status(404).json({
                success: false,
                message: 'Enquiry not found'
            });
        }

        res.json({
            success: true,
            message: 'Enquiry status updated',
            enquiry
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update enquiry status',
            error: error.message
        });
    }
};

/**
 * @desc    Delete enquiry
 * @route   DELETE /api/enquiries/:id
 * @access  Private (Admin)
 */
const deleteEnquiry = async (req, res) => {
    try {
        const deleted = await Enquiry.delete(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Enquiry not found'
            });
        }

        res.json({
            success: true,
            message: 'Enquiry deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete enquiry',
            error: error.message
        });
    }
};

module.exports = {
    createEnquiry,
    getAllEnquiries,
    updateEnquiryStatus,
    deleteEnquiry
};
