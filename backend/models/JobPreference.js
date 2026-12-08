const mongoose = require('mongoose');
const { EXPERIENCE_LEVELS, JOB_TYPES, WORK_MODES } = require('./Job');

const jobPreferenceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    skills: {
      type: [String],
      default: [],
      set: (skills) =>
        Array.isArray(skills)
          ? [...new Set(skills.map((s) => String(s).trim()).filter(Boolean))]
          : [],
    },
    experienceLevel: {
      type: String,
      enum: ['', ...EXPERIENCE_LEVELS],
      default: '',
    },
    preferredLocation: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    preferredJobType: {
      type: String,
      enum: ['', ...JOB_TYPES],
      default: '',
    },
    preferredWorkMode: {
      type: String,
      enum: ['', ...WORK_MODES],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('JobPreference', jobPreferenceSchema);
