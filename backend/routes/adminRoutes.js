const express = require('express');
const router = express.Router();
const {
  createOfficer,
  getOfficers,
  assignWard,
  assignIssue,
  getSystemStats,
  getUsers,
  toggleUserActive,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All routes require admin
router.use(protect, authorize('admin'));

// Officer management
router.post('/officers', createOfficer);
router.get('/officers', getOfficers);
router.put('/officers/:id/assign-ward', assignWard);

// Issue management
router.put('/issues/:id/assign', assignIssue);

// System stats
router.get('/stats', getSystemStats);

// User management
router.get('/users', getUsers);
router.put('/users/:id/toggle-active', toggleUserActive);

module.exports = router;
