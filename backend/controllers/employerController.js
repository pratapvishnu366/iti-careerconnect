const EmployerProfile = require('../models/EmployerProfile');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const { uploadFile } = require('../config/cloudinary');

// @desc    Get current employer profile
// @route   GET /api/employers/profile
// @access  Private (Employer)
const getEmployerProfile = async (req, res, next) => {
  try {
    let profile = await EmployerProfile.findOne({ user: req.user.id });

    if (!profile) {
      profile = await EmployerProfile.create({
        user: req.user.id,
        companyName: req.user.name,
        contactPerson: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        businessAddress: 'Industrial Area',
        industryType: 'Manufacturing',
      });
    }

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update employer profile
// @route   PUT /api/employers/profile
// @access  Private (Employer)
const updateEmployerProfile = async (req, res, next) => {
  try {
    const {
      companyName,
      contactPerson,
      phone,
      industryType,
      description,
      businessAddress,
      city,
      state,
      pincode,
      website,
      establishedYear,
      companySize,
      gstOrCin,
    } = req.body;

    let profile = await EmployerProfile.findOne({ user: req.user.id });
    if (!profile) {
      profile = new EmployerProfile({ user: req.user.id });
    }

    if (companyName) profile.companyName = companyName;
    if (contactPerson) {
      profile.contactPerson = contactPerson;
      await User.findByIdAndUpdate(req.user.id, { name: contactPerson });
    }
    if (phone) {
      profile.phone = phone;
      await User.findByIdAndUpdate(req.user.id, { phone });
    }
    if (industryType) profile.industryType = industryType;
    if (description !== undefined) profile.description = description;
    if (businessAddress) profile.businessAddress = businessAddress;
    if (city !== undefined) profile.city = city;
    if (state !== undefined) profile.state = state;
    if (pincode !== undefined) profile.pincode = pincode;
    if (website !== undefined) profile.website = website;
    if (establishedYear !== undefined) profile.establishedYear = establishedYear;
    if (companySize !== undefined) profile.companySize = companySize;
    if (gstOrCin !== undefined) profile.gstOrCin = gstOrCin;

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Company profile updated successfully',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload company logo
// @route   POST /api/employers/logo
// @access  Private (Employer)
const uploadCompanyLogo = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a logo image',
      });
    }

    const uploadResult = await uploadFile(req.file, 'company_logos');

    await User.findByIdAndUpdate(req.user.id, { avatar: uploadResult.url });
    const profile = await EmployerProfile.findOneAndUpdate(
      { user: req.user.id },
      { companyLogo: uploadResult.url },
      { new: true }
    );

    // Also update company logo in existing jobs
    await Job.updateMany({ employer: req.user.id }, { companyLogo: uploadResult.url });

    res.status(200).json({
      success: true,
      message: 'Company logo uploaded successfully',
      logoUrl: uploadResult.url,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get employer dashboard stats
// @route   GET /api/employers/dashboard-stats
// @access  Private (Employer)
const getEmployerDashboardStats = async (req, res, next) => {
  try {
    const employerId = req.user.id;

    const [totalJobsPosted, activeJobs, totalApplications, shortlistedCandidates, selectedCandidates] =
      await Promise.all([
        Job.countDocuments({ employer: employerId }),
        Job.countDocuments({ employer: employerId, status: 'active' }),
        Application.countDocuments({ employer: employerId }),
        Application.countDocuments({ employer: employerId, status: 'Shortlisted' }),
        Application.countDocuments({ employer: employerId, status: 'Selected' }),
      ]);

    const recentApplications = await Application.find({ employer: employerId })
      .populate('job', 'title tradeRequired salaryOrStipend')
      .populate('student', 'name email phone avatar')
      .sort({ createdAt: -1 })
      .limit(6);

    const profile = await EmployerProfile.findOne({ user: employerId });

    res.status(200).json({
      success: true,
      stats: {
        totalJobsPosted,
        activeJobs,
        totalApplications,
        shortlistedCandidates,
        selectedCandidates,
        isApproved: req.user.isApproved,
      },
      profile,
      recentApplications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all jobs posted by current employer
// @route   GET /api/employers/my-jobs
// @access  Private (Employer)
const getEmployerJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ employer: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications received for current employer's jobs
// @route   GET /api/employers/applications
// @access  Private (Employer)
const getEmployerApplications = async (req, res, next) => {
  try {
    const { jobId, status, trade, search } = req.query;

    const query = { employer: req.user.id };
    if (jobId) query.job = jobId;
    if (status && status !== 'all') query.status = status;
    if (trade && trade !== 'all') query.trade = trade;

    let applications = await Application.find(query)
      .populate('job', 'title tradeRequired location jobType salaryOrStipend')
      .populate({
        path: 'studentProfile',
        select: 'technicalSkills passingYear itiInstituteName ncvtScvt certificates completionPercentage',
      })
      .sort({ createdAt: -1 });

    if (search && search.trim() !== '') {
      const s = search.toLowerCase();
      applications = applications.filter(
        (app) =>
          app.studentName.toLowerCase().includes(s) ||
          app.email.toLowerCase().includes(s) ||
          app.phone.includes(s) ||
          app.trade.toLowerCase().includes(s)
      );
    }

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status (Review, Shortlist, Reject, Select)
// @route   PATCH /api/employers/applications/:id/status
// @access  Private (Employer)
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const { id } = req.params;

    const validStatuses = ['Applied', 'Under Review', 'Shortlisted', 'Rejected', 'Selected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const application = await Application.findOne({ _id: id, employer: req.user.id }).populate('job');
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found or unauthorized to update this application',
      });
    }

    application.status = status;
    if (notes) {
      application.employerNotes = notes;
    }
    application.statusHistory.push({
      status,
      changedAt: new Date(),
      notes: notes || `Status updated to ${status}`,
    });

    await application.save();

    // Send in-app notification to the student
    const statusMessages = {
      'Under Review': `Your application for "${application.job.title}" at ${application.job.companyName} is now under review.`,
      Shortlisted: `Congratulations! You have been shortlisted for "${application.job.title}" at ${application.job.companyName}. The employer may contact you soon.`,
      Rejected: `Update regarding your application for "${application.job.title}" at ${application.job.companyName}.`,
      Selected: `Exciting News! You have been marked as SELECTED for "${application.job.title}" at ${application.job.companyName}!`,
    };

    if (statusMessages[status]) {
      await Notification.create({
        recipient: application.student,
        sender: req.user.id,
        title: `Application Status: ${status}`,
        message: statusMessages[status],
        type: 'application_update',
        relatedJob: application.job._id,
        relatedApplication: application._id,
      });
    }

    res.status(200).json({
      success: true,
      message: `Candidate application status updated to ${status}`,
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get public employer profile by ID
// @route   GET /api/employers/:id
// @access  Public
const getEmployerById = async (req, res, next) => {
  try {
    const employerProfile = await EmployerProfile.findOne({
      $or: [{ user: req.params.id }, { _id: req.params.id }],
    });

    if (!employerProfile) {
      return res.status(404).json({
        success: false,
        message: 'Employer not found',
      });
    }

    // Also fetch their active jobs
    const activeJobs = await Job.find({
      employer: employerProfile.user,
      status: 'active',
      applicationDeadline: { $gte: new Date() },
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      employer: employerProfile,
      activeJobs,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEmployerProfile,
  updateEmployerProfile,
  uploadCompanyLogo,
  getEmployerDashboardStats,
  getEmployerJobs,
  getEmployerApplications,
  updateApplicationStatus,
  getEmployerById,
};
