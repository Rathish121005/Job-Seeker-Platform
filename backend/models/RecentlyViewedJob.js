const mongoose = require('mongoose');

const recentlyViewedJobSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job reference is required'],
    },
    viewedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

recentlyViewedJobSchema.index({ userId: 1, jobId: 1 }, { unique: true });
recentlyViewedJobSchema.index({ userId: 1, viewedAt: -1 });

module.exports = mongoose.model('RecentlyViewedJob', recentlyViewedJobSchema);
