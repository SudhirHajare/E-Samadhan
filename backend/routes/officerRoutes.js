const express = require('express');
const router = express.Router();
const {
  getWardIssues,
  getAssignedIssues,
  getOfficerStats,
} = require('../controllers/officerController');
const { protect, authorize } = require('../middleware/auth');

// All routes require officer role
router.use(protect, authorize('officer'));

router.get('/issues', getWardIssues);
router.get('/assigned', getAssignedIssues);
router.get('/stats', getOfficerStats);

module.exports = router;
