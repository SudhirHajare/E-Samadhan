const asyncHandler = require('express-async-handler');
const Rating = require('../models/Rating');
const Issue = require('../models/Issue');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Rate an officer for a resolved issue
 * @route   POST /api/ratings
 * @access  Private (Citizen)
 */
const createRating = asyncHandler(async (req, res, next) => {
  const { issueId, rating, feedback } = req.body;

  const issue = await Issue.findById(issueId);
  if (!issue) {
    return next(new ApiError('Issue not found', 404));
  }

  if (issue.status !== 'resolved') {
    return next(new ApiError('Can only rate resolved issues', 400));
  }

  if (issue.citizen.toString() !== req.user._id.toString()) {
    return next(new ApiError('You can only rate issues you reported', 403));
  }

  if (!issue.assignedOfficer) {
    return next(new ApiError('No officer assigned to this issue', 400));
  }

  // Check if already rated
  const existing = await Rating.findOne({
    issue: issueId,
    citizen: req.user._id,
  });

  if (existing) {
    return next(new ApiError('You have already rated this issue', 400));
  }

  const newRating = await Rating.create({
    issue: issueId,
    citizen: req.user._id,
    officer: issue.assignedOfficer,
    rating,
    feedback,
  });

  new ApiResponse(201, { rating: newRating }, 'Rating submitted').send(res);
});

/**
 * @desc    Get ratings for an officer
 * @route   GET /api/ratings/officer/:officerId
 * @access  Private (Admin)
 */
const getOfficerRatings = asyncHandler(async (req, res) => {
  const ratings = await Rating.find({ officer: req.params.officerId })
    .populate('citizen', 'name')
    .populate('issue', 'title')
    .sort({ createdAt: -1 });

  new ApiResponse(200, { ratings }, 'Ratings fetched').send(res);
});

module.exports = {
  createRating,
  getOfficerRatings,
};
