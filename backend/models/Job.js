const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    employerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EmployerProfile',
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    companyLogo: {
      type: String,
      default: '',
    },
    tradeRequired: {
      type: String,
      required: [true, 'Trade is required'],
      trim: true,
    },
    jobType: {
      type: String,
      enum: ['Apprenticeship', 'Full-Time', 'Part-Time', 'Contract'],
      default: 'Apprenticeship',
      required: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    qualification: {
      type: String,
      required: [true, 'Qualification is required'],
      default: 'ITI in relevant trade',
    },
    eligibilityCriteria: {
      type: String,
      default: '',
    },
    experienceRequired: {
      type: String,
      default: 'Fresher / 0-1 Year',
    },
    salaryOrStipend: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
      period: { type: String, default: 'Per Month' },
      currency: { type: String, default: 'INR' },
      isNegotiable: { type: Boolean, default: false },
    },
    location: {
      address: { type: String, default: '' },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      pincode: { type: String, default: '' },
    },
    vacancies: {
      type: Number,
      default: 1,
      min: 1,
    },
    workingHours: {
      type: String,
      default: '8 Hours / Shift (General or Rotational)',
    },
    applicationDeadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'paused'],
      default: 'active',
    },
    isModerated: {
      type: Boolean,
      default: true,
    },
    totalViews: {
      type: Number,
      default: 0,
    },
    totalApplications: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Indexes for fast searching and filtering
jobSchema.index({ title: 'text', description: 'text', companyName: 'text', tradeRequired: 'text' });
jobSchema.index({ tradeRequired: 1, 'location.city': 1, jobType: 1, status: 1 });
jobSchema.index({ employer: 1, status: 1 });

module.exports = mongoose.model('Job', jobSchema);
