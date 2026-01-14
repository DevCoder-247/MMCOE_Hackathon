// routes/complaints.js - Verify this is correct
const express = require('express');
const {
  createComplaint,
  getUserComplaints,
  getComplaint,
  updateComplaintStatus
} = require('../controllers/complaintController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// All routes are protected
router.use(protect);

router.post('/', upload.array('evidence', 5), createComplaint); // Make sure this line is correct
router.get('/', getUserComplaints);
router.get('/:id', getComplaint);
router.patch('/:id/status', updateComplaintStatus);

module.exports = router;