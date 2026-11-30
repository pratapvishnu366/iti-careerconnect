const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const EmployerProfile = require('../models/EmployerProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Notification = require('../models/Notification');

// @desc    Get admin dashboard overall statistics and chart data
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
const getAdminDashboardStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalEmployers,
      pendingEmployerApprovals,
      totalJobPostings,
      activeJobs,
      totalApplications,
      successfulPlacements,
    ] = await Promise.all([
      User.countDocuments({ role: 'STUDENT' }),
      User.countDocuments({ role: 'EMPLOYER' }),
      EmployerProfile.countDocuments({ isApproved: false }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'active' }),
      Application.countDocuments(),
      Application.countDocuments({ status: 'Selected' }),
    ]);

    // Status breakdown for applications
    const statusAgg = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const applicationStatusDistribution = [
      { status: 'Applied', count: 0 },
      { status: 'Under Review', count: 0 },
      { status: 'Shortlisted', count: 0 },
      { status: 'Selected', count: 0 },
      { status: 'Rejected', count: 0 },
    ];

    statusAgg.forEach((item) => {
      const match = applicationStatusDistribution.find((s) => s.status === item._id);
      if (match) match.count = item.count;
    });

    // Top trades demand
    const tradeDemand = await Job.aggregate([
      { $group: { _id: '$tradeRequired', count: { $sum: 1 }, vacancies: { $sum: '$vacancies' } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]);

    // Recent 5 pending employers
    const pendingEmployersList = await EmployerProfile.find({ isApproved: false })
      .populate('user', 'createdAt')
      .limit(5);

    // Recent 5 applications
    const recentApplications = await Application.find()
      .populate('job', 'title companyName')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalEmployers,
        pendingEmployerApprovals,
        totalJobPostings,
        activeJobs,
        totalApplications,
        successfulPlacements,
      },
      applicationStatusDistribution,
      tradeDemand,
      pendingEmployersList,
      recentApplications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all students
// @route   GET /api/admin/students
// @access  Private (Admin)
const getStudents = async (req, res, next) => {
  try {
    const { search, trade, page = 1, limit = 15 } = req.query;

    const query = { role: 'STUDENT' };
    if (search && search.trim() !== '') {
      const s = search.trim();
      query.$or = [
        { name: { $regex: s, $options: 'i' } },
        { email: { $regex: s, $options: 'i' } },
        { phone: { $regex: s, $options: 'i' } },
      ];
    }

    const pageNumber = Math.max(1, parseInt(page, 10));
    const limitNumber = Math.max(1, parseInt(limit, 10));
    const skip = (pageNumber - 1) * limitNumber;

    const [students, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNumber),
      User.countDocuments(query),
    ]);

    // Populate student profiles
    const userIds = students.map((s) => s._id);
    const profiles = await StudentProfile.find({ user: { $in: userIds } });
    const profileMap = {};
    profiles.forEach((p) => {
      profileMap[p.user.toString()] = p;
    });

    const studentsWithProfiles = students.map((s) => ({
      user: s,
      profile: profileMap[s._id.toString()] || null,
    }));

    res.status(200).json({
      success: true,
      total,
      totalPages: Math.ceil(total / limitNumber),
      currentPage: pageNumber,
      students: studentsWithProfiles,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all employers
// @route   GET /api/admin/employers
// @access  Private (Admin)
const getEmployers = async (req, res, next) => {
  try {
    const { search, approvalStatus } = req.query;

    let profileQuery = {};
    if (approvalStatus === 'pending') {
      profileQuery.isApproved = false;
    } else if (approvalStatus === 'approved') {
      profileQuery.isApproved = true;
    }

    if (search && search.trim() !== '') {
      const s = search.trim();
      profileQuery.$or = [
        { companyName: { $regex: s, $options: 'i' } },
        { contactPerson: { $regex: s, $options: 'i' } },
        { email: { $regex: s, $options: 'i' } },
      ];
    }

    const employers = await EmployerProfile.find(profileQuery)
      .populate('user', 'status isApproved createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: employers.length,
      employers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject employer registration
// @route   PATCH /api/admin/employers/:id/approval
// @access  Private (Admin)
const updateEmployerApproval = async (req, res, next) => {
  try {
    const { isApproved } = req.body;
    const { id } = req.params;

    const employerProfile = await EmployerProfile.findById(id);
    if (!employerProfile) {
      return res.status(404).json({
        success: false,
        message: 'Employer profile not found',
      });
    }

    employerProfile.isApproved = Boolean(isApproved);
    employerProfile.approvalDate = isApproved ? new Date() : null;
    employerProfile.approvedBy = req.user.id;
    await employerProfile.save();

    // Update user record
    await User.findByIdAndUpdate(employerProfile.user, {
      isApproved: Boolean(isApproved),
      status: isApproved ? 'active' : 'pending',
    });

    // Notify the employer
    await Notification.create({
      recipient: employerProfile.user,
      title: isApproved ? 'Employer Account Approved!' : 'Employer Verification Update',
      message: isApproved
        ? `Congratulations! Your company profile for ${employerProfile.companyName} has been verified and approved. You can now post jobs and apprenticeships.`
        : `Your company profile registration for ${employerProfile.companyName} was not approved or requires additional documentation.`,
      type: 'employer_approval',
    });

    res.status(200).json({
      success: true,
      message: `Employer profile ${isApproved ? 'approved' : 'rejected'} successfully`,
      employer: employerProfile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Suspend or activate any user
// @route   PATCH /api/admin/users/:id/status
// @access  Private (Admin)
const toggleUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!['active', 'suspended', 'pending'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be active, suspended, or pending',
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (user.role === 'ADMIN') {
      return res.status(400).json({
        success: false,
        message: 'Cannot suspend an administrator account',
      });
    }

    user.status = status;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User status updated to ${status}`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all jobs for moderation
// @route   GET /api/admin/jobs
// @access  Private (Admin)
const getAllJobs = async (req, res, next) => {
  try {
    const { status, search } = req.query;

    const query = {};
    if (status && status !== 'all') {
      query.status = status;
    }
    if (search && search.trim() !== '') {
      const s = search.trim();
      query.$or = [
        { title: { $regex: s, $options: 'i' } },
        { companyName: { $regex: s, $options: 'i' } },
        { tradeRequired: { $regex: s, $options: 'i' } },
      ];
    }

    const jobs = await Job.find(query)
      .populate('employer', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update job moderation status (close, activate, delete fraudulent)
// @route   PATCH /api/admin/jobs/:id/status
// @access  Private (Admin)
const updateJobStatus = async (req, res, next) => {
  try {
    const { status, isModerated } = req.body;
    const { id } = req.params;

    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found',
      });
    }

    if (status) job.status = status;
    if (isModerated !== undefined) job.isModerated = isModerated;

    await job.save();

    res.status(200).json({
      success: true,
      message: 'Job status updated by admin',
      job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all platform applications
// @route   GET /api/admin/applications
// @access  Private (Admin)
const getAllApplications = async (req, res, next) => {
  try {
    const { status, search } = req.query;

    const query = {};
    if (status && status !== 'all') query.status = status;

    let applications = await Application.find(query)
      .populate('job', 'title companyName tradeRequired location')
      .populate('student', 'name email phone avatar')
      .populate('employer', 'name email')
      .sort({ createdAt: -1 });

    if (search && search.trim() !== '') {
      const s = search.toLowerCase();
      applications = applications.filter(
        (a) =>
          a.studentName?.toLowerCase().includes(s) ||
          a.email?.toLowerCase().includes(s) ||
          a.job?.companyName?.toLowerCase().includes(s) ||
          a.job?.title?.toLowerCase().includes(s)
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

module.exports = {
  getAdminDashboardStats,
  getStudents,
  getEmployers,
  updateEmployerApproval,
  toggleUserStatus,
  getAllJobs,
  updateJobStatus,
  getAllApplications,
};
