const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Issue = require('../models/Issue');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Create an officer account
 * @route   POST /api/admin/officers
 * @access  Private (Admin)
 */
const createOfficer = asyncHandler(async (req, res, next) => {
  const { name, email, password, phone, ward, department } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new ApiError('User with this email already exists', 400));
  }

  const officer = await User.create({
    name,
    email,
    password,
    phone,
    role: 'officer',
    ward,
    department,
  });

  new ApiResponse(201, { officer }, 'Officer created successfully').send(res);
});

/**
 * @desc    Get all officers
 * @route   GET /api/admin/officers
 * @access  Private (Admin)
 */
const getOfficers = asyncHandler(async (req, res) => {
  const officers = await User.find({ role: 'officer' }).sort({ createdAt: -1 });

  new ApiResponse(200, { officers }, 'Officers fetched successfully').send(res);
});

/**
 * @desc    Update officer ward assignment
 * @route   PUT /api/admin/officers/:id/assign-ward
 * @access  Private (Admin)
 */
const assignWard = asyncHandler(async (req, res, next) => {
  const { ward, department } = req.body;

  const officer = await User.findById(req.params.id);
  if (!officer || officer.role !== 'officer') {
    return next(new ApiError('Officer not found', 404));
  }

  if (ward) officer.ward = ward;
  if (department) officer.department = department;
  await officer.save();

  new ApiResponse(200, { officer }, 'Ward assigned successfully').send(res);
});

/**
 * @desc    Assign issue to officer
 * @route   PUT /api/admin/issues/:id/assign
 * @access  Private (Admin)
 */
const assignIssue = asyncHandler(async (req, res, next) => {
  const { officerId } = req.body;

  const issue = await Issue.findById(req.params.id);
  if (!issue) {
    return next(new ApiError('Issue not found', 404));
  }

  const officer = await User.findById(officerId);
  if (!officer || officer.role !== 'officer') {
    return next(new ApiError('Officer not found', 404));
  }

  issue.assignedOfficer = officerId;
  issue.status = 'assigned';
  await issue.save();

  const populated = await Issue.findById(issue._id)
    .populate('citizen', 'name email')
    .populate('assignedOfficer', 'name email ward department');

  new ApiResponse(200, { issue: populated }, 'Issue assigned to officer').send(res);
});

/**
 * @desc    Get system statistics
 * @route   GET /api/admin/stats
 * @access  Private (Admin)
 */
const getSystemStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalOfficers,
    totalIssues,
    statusStats,
    categoryStats,
    wardStats,
    recentIssues,
  ] = await Promise.all([
    User.countDocuments({ role: 'citizen' }),
    User.countDocuments({ role: 'officer' }),
    Issue.countDocuments(),
    Issue.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Issue.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Issue.aggregate([
      { $group: { _id: '$ward', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Issue.find()
      .populate('citizen', 'name')
      .sort({ createdAt: -1 })
      .limit(10),
  ]);

  // Issues over time (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const issuesOverTime = await Issue.aggregate([
    { $match: { createdAt: { $gte: thirtyDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  new ApiResponse(200, {
    totalUsers,
    totalOfficers,
    totalIssues,
    statusStats,
    categoryStats,
    wardStats,
    issuesOverTime,
    recentIssues,
  }, 'System stats fetched').send(res);
});

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role } = req.query;
  const query = {};
  if (role) query.role = role;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
    User.countDocuments(query),
  ]);

  new ApiResponse(200, {
    users,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    },
  }, 'Users fetched successfully').send(res);
});

/**
 * @desc    Toggle user active status
 * @route   PUT /api/admin/users/:id/toggle-active
 * @access  Private (Admin)
 */
const toggleUserActive = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return next(new ApiError('User not found', 404));
  }

  user.isActive = !user.isActive;
  await user.save();

  new ApiResponse(200, { user }, `User ${user.isActive ? 'activated' : 'deactivated'}`).send(res);
});

module.exports = {
  createOfficer,
  getOfficers,
  assignWard,
  assignIssue,
  getSystemStats,
  getUsers,
  toggleUserActive,
};
