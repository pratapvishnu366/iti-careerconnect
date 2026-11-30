const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    profilePhoto: {
      type: String,
      default: '',
    },
    dateOfBirth: {
      type: Date,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', 'Prefer not to say'],
      default: 'Prefer not to say',
    },
    address: {
      type: String,
      default: '',
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      default: '',
      trim: true,
    },
    pincode: {
      type: String,
      default: '',
    },
    itiInstituteName: {
      type: String,
      default: '',
    },
    trade: {
      type: String,
      required: true,
      trim: true,
    },
    qualification: {
      type: String,
      default: 'ITI Certified',
    },
    passingYear: {
      type: Number,
    },
    rollNumber: {
      type: String,
      default: '',
    },
    ncvtScvt: {
      type: String,
      enum: ['NCVT', 'SCVT', 'Other'],
      default: 'NCVT',
    },
    technicalSkills: {
      type: [String],
      default: [],
    },
    workExperience: [
      {
        title: String,
        company: String,
        duration: String,
        description: String,
      },
    ],
    resumeUrl: {
      type: String,
      default: '',
    },
    resumeOriginalName: {
      type: String,
      default: '',
    },
    certificates: [
      {
        title: String,
        url: String,
        issueDate: Date,
        certificateNumber: String,
      },
    ],
    completionPercentage: {
      type: Number,
      default: 20,
    },
  },
  { timestamps: true }
);

studentProfileSchema.methods.calculateCompleteness = function () {
  let score = 0;
  const weights = {
    fullName: 5,
    email: 5,
    phone: 5,
    trade: 10,
    city: 10,
    itiInstituteName: 10,
    qualification: 10,
    passingYear: 5,
    technicalSkills: 10,
    profilePhoto: 10,
    resumeUrl: 15,
    workExperience: 5,
  };

  if (this.fullName) score += weights.fullName;
  if (this.email) score += weights.email;
  if (this.phone) score += weights.phone;
  if (this.trade) score += weights.trade;
  if (this.city) score += weights.city;
  if (this.itiInstituteName) score += weights.itiInstituteName;
  if (this.qualification) score += weights.qualification;
  if (this.passingYear) score += weights.passingYear;
  if (this.technicalSkills && this.technicalSkills.length > 0) score += weights.technicalSkills;
  if (this.profilePhoto) score += weights.profilePhoto;
  if (this.resumeUrl) score += weights.resumeUrl;
  if (this.workExperience && this.workExperience.length > 0) score += weights.workExperience;

  this.completionPercentage = Math.min(100, score);
  return this.completionPercentage;
};

module.exports = mongoose.model('StudentProfile', studentProfileSchema);
