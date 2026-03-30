/**
 * Enquiry Routes
 * Handles contact form submissions
 */

const express = require('express');
const router = express.Router();
const {
    createEnquiry,
    getAllEnquiries,
    updateEnquiryStatus,
    deleteEnquiry
} = require('../controllers/enquiryController');
const { protect, authorize } = require('../middleware/auth');

// Public route - submit enquiry
router.post('/', createEnquiry);

// Admin routes
router.get('/', protect, authorize('admin'), getAllEnquiries);
router.put('/:id/status', protect, authorize('admin'), updateEnquiryStatus);
router.delete('/:id', protect, authorize('admin'), deleteEnquiry);

module.exports = router;
