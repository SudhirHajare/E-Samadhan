const asyncHandler = require('express-async-handler');
const Issue = require('../models/Issue');
const Rating = require('../models/Rating');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Get issues assigned to current officer's ward
 * @route   GET /api/officer/issues
 * @access  Private (Officer)
 */
const getWardIssues = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, category } = req.query;
  const query = { ward: req.user.ward };

  if (status) query.status = status;
  if (category) query.category = category;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [issues, total] = await Promise.all([
    Issue.find(query)
      .populate('citizen', 'name email phone')
      .populate('assignedOfficer', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Issue.countDocuments(query),
  ]);

  new ApiResponse(200, {
    issues,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      limit: parseInt(limit),
    },
  }, 'Ward issues fetched').send(res);
});

/**
 * @desc    Get issues specifically assigned to current officer
 * @route   GET /api/officer/assigned
 * @access  Private (Officer)
 */
const getAssignedIssues = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const query = { assignedOfficer: req.user._id };
  if (status) query.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [issues, total] = await Promise.all([
    Issue.find(query)
      .populate('citizen', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Issue.countDocuments(query),
  ]);

  new ApiResponse(200, {
    issues,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      limit: parseInt(limit),
    },
  }, 'Assigned issues fetched').send(res);
});

/**
 * @desc    Get officer performance stats
 * @route   GET /api/officer/stats
 * @access  Private (Officer)
 */
const getOfficerStats = asyncHandler(async (req, res) => {
  const officerId = req.user._id;

  const [
    totalAssigned,
    resolved,
    inProgress,
    pending,
    avgRating,
    wardStats,
  ] = await Promise.all([
    Issue.countDocuments({ assignedOfficer: officerId }),
    Issue.countDocuments({ assignedOfficer: officerId, status: 'resolved' }),
    Issue.countDocuments({ assignedOfficer: officerId, status: 'in-progress' }),
    Issue.countDocuments({ assignedOfficer: officerId, status: { $in: ['pending', 'assigned'] } }),
    Rating.aggregate([
      { $match: { officer: officerId } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, totalRatings: { $sum: 1 } } },
    ]),
    Issue.aggregate([
      { $match: { ward: req.user.ward } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  new ApiResponse(200, {
    totalAssigned,
    resolved,
    inProgress,
    pending,
    resolutionRate: totalAssigned > 0
      ? ((resolved / totalAssigned) * 100).toFixed(1)
      : 0,
    avgRating: avgRating.length > 0 ? avgRating[0].avgRating.toFixed(1) : 'N/A',
    totalRatings: avgRating.length > 0 ? avgRating[0].totalRatings : 0,
    wardStats,
  }, 'Officer stats fetched').send(res);
});

module.exports = {
  getWardIssues,
  getAssignedIssues,
  getOfficerStats,
};
