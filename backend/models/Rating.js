const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema(
  {
    issue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Issue',
      required: true,
    },
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    officer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Please provide a rating'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    feedback: {
      type: String,
      trim: true,
      maxlength: [500, 'Feedback cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Ensure one rating per citizen per issue
ratingSchema.index({ issue: 1, citizen: 1 }, { unique: true });
ratingSchema.index({ officer: 1 });

module.exports = mongoose.model('Rating', ratingSchema);
