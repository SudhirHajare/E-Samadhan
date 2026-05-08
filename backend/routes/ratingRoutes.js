const express = require('express');
const router = express.Router();
const { createRating, getOfficerRatings } = require('../controllers/ratingController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('citizen'), createRating);
router.get('/officer/:officerId', protect, authorize('admin'), getOfficerRatings);

module.exports = router;
