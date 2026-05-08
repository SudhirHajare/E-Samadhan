const asyncHandler = require('express-async-handler');
const path = require('path');
const fs = require('fs');
const Issue = require('../models/Issue');
const User = require('../models/User');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Create a new issue (with optional image uploads)
 * @route   POST /api/issues
 * @access  Private (Citizen)
 */
const createIssue = asyncHandler(async (req, res) => {
  const { title, description, category, priority, ward } = req.body;

  // Parse location — may arrive as JSON string from multipart form
  let location;
  try {
    location =
      typeof req.body.location === 'string'
        ? JSON.parse(req.body.location)
        : req.body.location;
  } catch {
    location = { address: req.body.location || '' };
  }

  // Build image paths relative to uploads dir for URL serving
  const images = req.files
    ? req.files.map((f) => `uploads/${f.filename}`)
    : [];

  const issue = await Issue.create({
    title,
    description,
    category,
    priority: priority || 'medium',
    ward,
    location,
    citizen: req.user._id,
    images,
  });

  // Auto-assign to an officer of the same ward if available
  const wardOfficer = await User.findOne({ role: 'officer', ward, isActive: true });
  if (wardOfficer) {
    issue.assignedOfficer = wardOfficer._id;
    issue.status = 'assigned';
    await issue.save();
  }

  const populated = await Issue.findById(issue._id)
    .populate('citizen', 'name email')
    .populate('assignedOfficer', 'name email ward department');

  new ApiResponse(201, { issue: populated }, 'Issue reported successfully').send(res);
});

/**
 * @desc    Get all issues with filtering, search, and pagination
 * @route   GET /api/issues
 * @access  Public
 */
const getIssues = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    category,
    ward,
    priority,
    search,
    startDate,
    endDate,
    sortBy = 'createdAt',
    order = 'desc',
  } = req.query;

  const query = {};

  if (status) query.status = status;
  if (category) query.category = category;
  if (ward) query.ward = ward;
  if (priority) query.priority = priority;

  // Text search
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  // Date range filter
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const sortOrder = order === 'asc' ? 1 : -1;

  const [issues, total] = await Promise.all([
    Issue.find(query)
      .populate('citizen', 'name email')
      .populate('assignedOfficer', 'name email ward department')
      .sort({ [sortBy]: sortOrder })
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
  }, 'Issues fetched successfully').send(res);
});

/**
 * @desc    Get single issue by ID
 * @route   GET /api/issues/:id
 * @access  Public
 */
const getIssueById = asyncHandler(async (req, res, next) => {
  const issue = await Issue.findById(req.params.id)
    .populate('citizen', 'name email phone')
    .populate('assignedOfficer', 'name email ward department')
    .populate('remarks.by', 'name role');

  if (!issue) {
    return next(new ApiError('Issue not found', 404));
  }

  new ApiResponse(200, { issue }, 'Issue fetched successfully').send(res);
});

/**
 * @desc    Update issue status
 * @route   PUT /api/issues/:id/status
 * @access  Private (Officer, Admin)
 */
const updateIssueStatus = asyncHandler(async (req, res, next) => {
  const { status, remark } = req.body;
  const issue = await Issue.findById(req.params.id);

  if (!issue) {
    return next(new ApiError('Issue not found', 404));
  }

  const validTransitions = {
    pending: ['assigned', 'rejected'],
    assigned: ['in-progress', 'rejected'],
    'in-progress': ['resolved', 'assigned'],
    resolved: [],
    rejected: ['pending'],
  };

  if (
    validTransitions[issue.status] &&
    !validTransitions[issue.status].includes(status)
  ) {
    return next(
      new ApiError(
        `Cannot transition from '${issue.status}' to '${status}'`,
        400
      )
    );
  }

  issue.status = status;
  if (status === 'resolved') {
    issue.resolvedAt = new Date();
  }

  // Optionally add a remark with the status change
  if (remark) {
    issue.remarks.push({
      text: remark,
      by: req.user._id,
    });
  }

  await issue.save();

  const updated = await Issue.findById(issue._id)
    .populate('citizen', 'name email')
    .populate('assignedOfficer', 'name email ward department')
    .populate('remarks.by', 'name role');

  new ApiResponse(200, { issue: updated }, 'Issue status updated').send(res);
});

/**
 * @desc    Add remark to issue
 * @route   POST /api/issues/:id/remarks
 * @access  Private (Officer, Admin)
 */
const addRemark = asyncHandler(async (req, res, next) => {
  const { text } = req.body;

  if (!text || !text.trim()) {
    return next(new ApiError('Remark text is required', 400));
  }

  const issue = await Issue.findById(req.params.id);

  if (!issue) {
    return next(new ApiError('Issue not found', 404));
  }

  issue.remarks.push({
    text: text.trim(),
    by: req.user._id,
  });

  await issue.save();

  const updated = await Issue.findById(issue._id)
    .populate('remarks.by', 'name role');

  new ApiResponse(200, { issue: updated }, 'Remark added successfully').send(res);
});

/**
 * @desc    Upvote an issue (toggle)
 * @route   PUT /api/issues/:id/upvote
 * @access  Private
 */
const upvoteIssue = asyncHandler(async (req, res, next) => {
  const issue = await Issue.findById(req.params.id);

  if (!issue) {
    return next(new ApiError('Issue not found', 404));
  }

  const alreadyUpvoted = issue.upvotes.includes(req.user._id);

  if (alreadyUpvoted) {
    issue.upvotes = issue.upvotes.filter(
      (id) => id.toString() !== req.user._id.toString()
    );
  } else {
    issue.upvotes.push(req.user._id);
  }

  await issue.save();

  new ApiResponse(200, {
    upvoteCount: issue.upvotes.length,
    upvoted: !alreadyUpvoted,
  }, alreadyUpvoted ? 'Upvote removed' : 'Issue upvoted').send(res);
});

/**
 * @desc    Get issues by current user
 * @route   GET /api/issues/user/my
 * @access  Private (Citizen)
 */
const getMyIssues = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const query = { citizen: req.user._id };
  if (status) query.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [issues, total] = await Promise.all([
    Issue.find(query)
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
  }, 'Your issues fetched successfully').send(res);
});

/**
 * @desc    Upload images to an existing issue
 * @route   POST /api/issues/:id/images
 * @access  Private (Citizen - owner only)
 */
const uploadIssueImages = asyncHandler(async (req, res, next) => {
  const issue = await Issue.findById(req.params.id);

  if (!issue) {
    return next(new ApiError('Issue not found', 404));
  }

  if (issue.citizen.toString() !== req.user._id.toString()) {
    return next(new ApiError('Not authorized to modify this issue', 403));
  }

  if (!req.files || req.files.length === 0) {
    return next(new ApiError('Please upload at least one image', 400));
  }

  const newImages = req.files.map((f) => `uploads/${f.filename}`);
  issue.images.push(...newImages);

  // Cap total images at 10
  if (issue.images.length > 10) {
    return next(new ApiError('Maximum 10 images per issue', 400));
  }

  await issue.save();

  new ApiResponse(200, { issue }, 'Images uploaded successfully').send(res);
});

/**
 * @desc    Delete an issue (only by citizen who created it, and only if pending)
 * @route   DELETE /api/issues/:id
 * @access  Private (Citizen - owner, or Admin)
 */
const deleteIssue = asyncHandler(async (req, res, next) => {
  const issue = await Issue.findById(req.params.id);

  if (!issue) {
    return next(new ApiError('Issue not found', 404));
  }

  const isOwner = issue.citizen.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    return next(new ApiError('Not authorized to delete this issue', 403));
  }

  if (isOwner && issue.status !== 'pending') {
    return next(
      new ApiError('Can only delete issues that are still pending', 400)
    );
  }

  // Clean up uploaded images from disk
  for (const imgPath of issue.images) {
    const fullPath = path.join(__dirname, '..', imgPath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }

  await Issue.findByIdAndDelete(req.params.id);

  new ApiResponse(200, null, 'Issue deleted successfully').send(res);
});

/**
 * @desc    Get issue statistics for the current citizen
 * @route   GET /api/issues/user/stats
 * @access  Private (Citizen)
 */
const getMyStats = asyncHandler(async (req, res) => {
  const citizenId = req.user._id;

  const [total, statusBreakdown, categoryBreakdown] = await Promise.all([
    Issue.countDocuments({ citizen: citizenId }),
    Issue.aggregate([
      { $match: { citizen: citizenId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Issue.aggregate([
      { $match: { citizen: citizenId } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  new ApiResponse(200, {
    total,
    statusBreakdown,
    categoryBreakdown,
  }, 'Your stats fetched').send(res);
});

module.exports = {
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
};
