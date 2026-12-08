const mongoose = require('mongoose');

const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract'];
const WORK_MODES = ['On-site', 'Hybrid', 'Remote'];
const EXPERIENCE_LEVELS = [
  'Fresher',
  'Entry Level',
  'Mid Level',
  'Senior Level',
];

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [150, 'Job title cannot exceed 150 characters'],
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    companyLogo: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      default: 'Software Engineering',
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    jobType: {
      type: String,
      required: [true, 'Job type is required'],
      enum: {
        values: JOB_TYPES,
        message: 'Invalid job type',
      },
    },
    workMode: {
      type: String,
      required: [true, 'Work mode is required'],
      enum: {
        values: WORK_MODES,
        message: 'Invalid work mode',
      },
      default: 'On-site',
    },
    salaryMin: {
      type: Number,
      min: [0, 'Minimum salary cannot be negative'],
      default: null,
    },
    salaryMax: {
      type: Number,
      min: [0, 'Maximum salary cannot be negative'],
      default: null,
      validate: {
        validator: function validateSalaryRange(value) {
          if (value === null || value === undefined) return true;
          if (this.salaryMin === null || this.salaryMin === undefined) return true;
          return value >= this.salaryMin;
        },
        message: 'Maximum salary must be greater than or equal to minimum salary',
      },
    },
    salaryCurrency: {
      type: String,
      trim: true,
      default: 'USD',
    },
    experienceLevel: {
      type: String,
      required: [true, 'Experience level is required'],
      enum: {
        values: EXPERIENCE_LEVELS,
        message: 'Invalid experience level',
      },
    },
    skills: {
      type: [String],
      default: [],
      set: (skills) =>
        Array.isArray(skills)
          ? [...new Set(skills.map((s) => String(s).trim()).filter(Boolean))]
          : [],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    qualifications: {
      type: [String],
      default: [],
    },
    benefits: {
      type: [String],
      default: [],
    },
    postedAt: {
      type: Date,
      default: Date.now,
    },
    applicationDeadline: {
      type: Date,
      default: null,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

jobSchema.virtual('isExpired').get(function getIsExpired() {
  if (!this.isActive) return true;
  if (this.applicationDeadline && new Date(this.applicationDeadline) < new Date()) {
    return true;
  }
  return false;
});

jobSchema.index(
  { title: 'text', company: 'text', description: 'text', skills: 'text', location: 'text' },
  { name: 'job_search_text_index' }
);
jobSchema.index({ isActive: 1, postedAt: -1 });
jobSchema.index({ isFeatured: 1, isActive: 1, postedAt: -1 });
jobSchema.index({ jobType: 1, experienceLevel: 1, workMode: 1 });
jobSchema.index({ skills: 1 });
jobSchema.index({ category: 1 });
jobSchema.index({ title: 1, company: 1 }, { unique: true });

module.exports = mongoose.model('Job', jobSchema);
module.exports.JOB_TYPES = JOB_TYPES;
module.exports.WORK_MODES = WORK_MODES;
module.exports.EXPERIENCE_LEVELS = EXPERIENCE_LEVELS;
