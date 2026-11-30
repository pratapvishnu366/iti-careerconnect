const Application = require('../models/Application');
const Job = require('../models/Job');
const StudentProfile = require('../models/StudentProfile');
const SavedJob = require('../models/SavedJob');
const Notification = require('../models/Notification');

// @desc    Apply for a job
// @route   POST /api/applications
// @access  Private (Student)
const applyForJob = async (req, res, next) => {
  try {
    const { jobId, coverLetter, resumeUrl: customResumeUrl } = req.body;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: 'Job ID is required to apply',
      });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job opening not found',
      });
    }

    // Check if job is active and not expired
    if (job.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'This job posting is no longer active or is currently closed.',
      });
    }

    if (new Date(job.applicationDeadline) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'The application deadline for this position has expired.',
      });
    }

    // Check duplicate application
    const existingApp = await Application.findOne({
      student: req.user.id,
      job: jobId,
    });

    if (existingApp) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this position. You can track your status in your dashboard.',
      });
    }

    // Fetch student profile
    const studentProfile = await StudentProfile.findOne({ user: req.user.id });
    if (!studentProfile) {
      return res.status(400).json({
        success: false,
        message: 'Please complete your student profile before applying for jobs.',
      });
    }

    const effectiveResumeUrl = customResumeUrl || studentProfile.resumeUrl;
    if (!effectiveResumeUrl) {
      return res.status(400).json({
        success: false,
        message: 'A resume is required to apply. Please upload your resume in your profile or application form.',
      });
    }

    // Create Application
    const application = await Application.create({
      student: req.user.id,
      studentProfile: studentProfile._id,
      job: job._id,
      employer: job.employer,
      studentName: studentProfile.fullName || req.user.name,
      email: req.user.email,
      phone: studentProfile.phone || req.user.phone,
      trade: studentProfile.trade || job.tradeRequired,
      qualification: studentProfile.qualification || 'ITI',
      resumeUrl: effectiveResumeUrl,
      coverLetter: coverLetter || '',
      status: 'Applied',
      statusHistory: [
        {
          status: 'Applied',
          changedAt: new Date(),
          notes: 'Application submitted successfully',
        },
      ],
    });

    // Increment job application count
    job.totalApplications += 1;
    await job.save();

    // Create notification for employer
    await Notification.create({
      recipient: job.employer,
      sender: req.user.id,
      title: 'New Candidate Application Received',
      message: `${studentProfile.fullName || req.user.name} applied for "${job.title}" (${studentProfile.trade || job.tradeRequired}).`,
      type: 'new_application',
      relatedJob: job._id,
      relatedApplication: application._id,
    });

    // Create confirmation notification for student
    await Notification.create({
      recipient: req.user.id,
      sender: job.employer,
      title: 'Application Submitted',
      message: `Your application for "${job.title}" at ${job.companyName} was successfully sent. The employer has been notified.`,
      type: 'application_update',
      relatedJob: job._id,
      relatedApplication: application._id,
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully! Best of luck.',
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student's own applications
// @route   GET /api/applications/my
// @access  Private (Student)
const getMyApplications = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { student: req.user.id };

    if (status && status !== 'all') {
      filter.status = status;
    }

    const applications = await Application.find(filter)
      .populate('job', 'title companyName companyLogo tradeRequired location salaryOrStipend jobType status applicationDeadline')
      .populate('employer', 'name email phone avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single application by ID
// @route   GET /api/applications/:id
// @access  Private
const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('job')
      .populate('studentProfile')
      .populate('student', 'name email phone avatar')
      .populate('employer', 'name email phone');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Authorization check: student who applied, employer who owns the job, or admin
    const isStudentOwner = application.student._id.toString() === req.user.id;
    const isEmployerOwner = application.employer._id.toString() === req.user.id;
    const isAdmin = req.user.role === 'ADMIN';

    if (!isStudentOwner && !isEmployerOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this application',
      });
    }

    res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Save or Unsave a job
// @route   POST /api/applications/save-job/:jobId
// @access  Private (Student)
const toggleSaveJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    const existing = await SavedJob.findOne({
      student: req.user.id,
      job: jobId,
    });

    if (existing) {
      await SavedJob.findByIdAndDelete(existing._id);
      return res.status(200).json({
        success: true,
        message: 'Job removed from saved list',
        isSaved: false,
      });
    } else {
      await SavedJob.create({
        student: req.user.id,
        job: jobId,
      });
      return res.status(201).json({
        success: true,
        message: 'Job saved to your bookmarks',
        isSaved: true,
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get all saved jobs for student
// @route   GET /api/applications/saved-jobs
// @access  Private (Student)
const getSavedJobs = async (req, res, next) => {
  try {
    const saved = await SavedJob.find({ student: req.user.id })
      .populate({
        path: 'job',
        populate: { path: 'employerProfile', select: 'companyLogo industryType' },
      })
      .sort({ createdAt: -1 });

    const jobs = saved.map((s) => s.job).filter(Boolean);

    res.status(200).json({
      success: true,
      count: jobs.length,
      savedJobs: jobs,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getApplicationById,
  toggleSaveJob,
  getSavedJobs,
};
