const express = require('express');
const router = express.Router();
const {
  createIssue,
  getIssues,
  getIssueById,
  updateIssueStatus,
  addRemark,
  upvoteIssue,
  getMyIssues,
  uploadIssueImages,
  deleteIssue,
  getMyStats,
} = require('../controllers/issueController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public
router.get('/', getIssues);

// Citizen routes (must be before /:id to avoid param conflict)
router.get('/user/my', protect, authorize('citizen'), getMyIssues);
router.get('/user/stats', protect, authorize('citizen'), getMyStats);
router.post('/', protect, authorize('citizen'), upload.array('images', 5), createIssue);

// Parameterized routes
router.get('/:id', getIssueById);
router.put('/:id/upvote', protect, upvoteIssue);
router.delete('/:id', protect, deleteIssue);

// Image upload to existing issue
router.post(
  '/:id/images',
  protect,
  authorize('citizen'),
  upload.array('images', 5),
  uploadIssueImages
);

// Officer / Admin routes
router.put('/:id/status', protect, authorize('officer', 'admin'), updateIssueStatus);
router.post('/:id/remarks', protect, authorize('officer', 'admin'), addRemark);

module.exports = router;
