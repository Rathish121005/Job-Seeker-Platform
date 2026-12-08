const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    originalName: { type: String, trim: true, required: true },
    storedName: { type: String, trim: true, required: true },
    mimeType: { type: String, trim: true, required: true },
    size: { type: Number, required: true, min: 1, max: 5 * 1024 * 1024 },
    storageKey: { type: String, trim: true, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const profilePictureSchema = new mongoose.Schema(
  {
    storedName: { type: String, trim: true, required: true },
    mimeType: { type: String, trim: true, required: true },
    size: { type: Number, required: true, min: 1, max: 2 * 1024 * 1024 },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const workExperienceSchema = new mongoose.Schema(
  {
    companyName: { type: String, trim: true, maxlength: 150 },
    role: { type: String, trim: true, maxlength: 150 },
    employmentType: { type: String, trim: true, maxlength: 50 },
    startDate: Date,
    endDate: Date,
    description: { type: String, trim: true, maxlength: 3000 },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 3000 },
    technologiesUsed: [{ type: String, trim: true, maxlength: 80 }],
    githubUrl: { type: String, trim: true, maxlength: 500 },
    liveUrl: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const certificationSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 200 },
    issuingOrganization: { type: String, trim: true, maxlength: 200 },
    issueDate: Date,
    credentialUrl: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    phone: { type: String, trim: true, required: true, maxlength: 30 },
    location: { type: String, trim: true, required: true, maxlength: 150 },
    profilePicture: profilePictureSchema,
    degree: { type: String, trim: true, required: true, maxlength: 150 },
    department: { type: String, trim: true, required: true, maxlength: 150 },
    college: { type: String, trim: true, required: true, maxlength: 200 },
    graduationYear: { type: Number, required: true, min: 1950, max: 2100 },
    academicScore: { type: Number, min: 0, max: 100 },
    academicScoreType: { type: String, enum: ['', 'CGPA', 'Percentage'], default: '' },
    manualSkills: [{ type: String, trim: true, maxlength: 80 }],
    extractedSkills: [{ type: String, trim: true, maxlength: 80 }],
    workExperience: [workExperienceSchema],
    projects: [projectSchema],
    certifications: [certificationSchema],
    resume: resumeSchema,
    isProfileComplete: { type: Boolean, default: false },
  },
  { timestamps: true }
);

profileSchema.pre('validate', function updateCompletionStatus(next) {
  this.isProfileComplete = Boolean(
    this.phone?.trim() &&
      this.location?.trim() &&
      this.degree?.trim() &&
      this.department?.trim() &&
      this.college?.trim() &&
      Number.isInteger(this.graduationYear) &&
      this.graduationYear >= 1950 &&
      this.graduationYear <= 2100
  );
  next();
});

module.exports = mongoose.model('Profile', profileSchema);
