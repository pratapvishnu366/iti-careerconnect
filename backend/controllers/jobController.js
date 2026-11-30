const Job = require('../models/Job');
const EmployerProfile = require('../models/EmployerProfile');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');

// @desc    Get all jobs with search, filters and pagination
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res, next) => {
  try {
    const {
      search,
      trade,
      city,
      state,
      jobType,
      minSalary,
      maxSalary,
      experience,
      sort = 'newest',
      page = 1,
      limit = 9,
      includeExpired,
    } = req.query;

    const query = { status: 'active' };

    // By default, exclude expired jobs from active public listings
    if (!includeExpired) {
      query.applicationDeadline = { $gte: new Date() };
    }

    // Trade filter
    if (trade && trade !== 'all') {
      query.tradeRequired = { $regex: new RegExp(`^${trade.trim()}$`, 'i') };
    }

    // Location filters
    if (city && city !== 'all') {
      query['location.city'] = { $regex: new RegExp(city.trim(), 'i') };
    }
    if (state && state !== 'all') {
      query['location.state'] = { $regex: new RegExp(state.trim(), 'i') };
    }

    // Job Type filter
    if (jobType && jobType !== 'all') {
      query.jobType = jobType;
    }

    // Experience filter
    if (experience && experience !== 'all') {
      query.experienceRequired = { $regex: new RegExp(experience.trim(), 'i') };
    }

    // Salary / Stipend range filter
    if (minSalary) {
      query['salaryOrStipend.max'] = { $gte: Number(minSalary) };
    }
    if (maxSalary) {
      query['salaryOrStipend.min'] = { $lte: Number(maxSalary) };
    }

    // Text search on title, companyName, description, tradeRequired
    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { companyName: searchRegex },
        { tradeRequired: searchRegex },
        { 'location.city': searchRegex },
        { requiredSkills: { $in: [searchRegex] } },
      ];
    }

    // Sorting
    let sortOption = { createdAt: -1 };
    if (sort === 'salary_high') {
      sortOption = { 'salaryOrStipend.max': -1 };
    } else if (sort === 'salary_low') {
      sortOption = { 'salaryOrStipend.min': 1 };
    } else if (sort === 'deadline') {
      sortOption = { applicationDeadline: 1 };
    }

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const limitNumber = Math.max(1, parseInt(limit, 10) || 9);
    const skip = (pageNumber - 1) * limitNumber;

    const [jobs, totalJobs] = await Promise.all([
      Job.find(query)
        .populate('employerProfile', 'companyLogo industryType companySize')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNumber),
      Job.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalJobs / limitNumber) || 1;

    res.status(200).json({
      success: true,
      count: jobs.length,
      totalJobs,
      totalPages,
      currentPage: pageNumber,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('employer', 'name email phone avatar')
      .populate('employerProfile');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found',
      });
    }

    // Increment views asynchronously
    job.totalViews += 1;
    await job.save();

    // Check if authenticated user has already applied or saved this job
    let hasApplied = false;
    let isSaved = false;
    let applicationStatus = null;

    if (req.user && req.user.role === 'STUDENT') {
      const application = await Application.findOne({
        student: req.user.id,
        job: job._id,
      });
      if (application) {
        hasApplied = true;
        applicationStatus = application.status;
      }

      const saved = await SavedJob.findOne({
        student: req.user.id,
        job: job._id,
      });
      if (saved) {
        isSaved = true;
      }
    }

    // Fetch related jobs in same trade
    const relatedJobs = await Job.find({
      _id: { $ne: job._id },
      tradeRequired: job.tradeRequired,
      status: 'active',
      applicationDeadline: { $gte: new Date() },
    })
      .limit(4)
      .select('title companyName location tradeRequired salaryOrStipend jobType companyLogo');

    res.status(200).json({
      success: true,
      job,
      hasApplied,
      applicationStatus,
      isSaved,
      relatedJobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new job posting
// @route   POST /api/jobs
// @access  Private (Employer)
const createJob = async (req, res, next) => {
  try {
    // Check employer approval
    if (!req.user.isApproved) {
      return res.status(403).json({
        success: false,
        message: 'Your employer account is pending admin verification. You can post jobs once approved.',
      });
    }

    const {
      title,
      tradeRequired,
      jobType,
      description,
      requiredSkills,
      qualification,
      eligibilityCriteria,
      experienceRequired,
      salaryOrStipend,
      location,
      vacancies,
      workingHours,
      applicationDeadline,
    } = req.body;

    if (!title || !tradeRequired || !jobType || !description || !qualification || !applicationDeadline) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all mandatory job fields (Title, Trade, Job Type, Description, Qualification, Deadline)',
      });
    }

    const employerProfile = await EmployerProfile.findOne({ user: req.user.id });

    const job = await Job.create({
      title,
      employer: req.user.id,
      employerProfile: employerProfile ? employerProfile._id : null,
      companyName: employerProfile ? employerProfile.companyName : req.user.name,
      companyLogo: employerProfile ? employerProfile.companyLogo : '',
      tradeRequired,
      jobType,
      description,
      requiredSkills: Array.isArray(requiredSkills)
        ? requiredSkills
        : (requiredSkills || '').split(',').map((s) => s.trim()).filter(Boolean),
      qualification,
      eligibilityCriteria: eligibilityCriteria || '',
      experienceRequired: experienceRequired || 'Fresher / 0-1 Year',
      salaryOrStipend: {
        min: Number(salaryOrStipend?.min) || 10000,
        max: Number(salaryOrStipend?.max) || 18000,
        period: salaryOrStipend?.period || 'Per Month',
        currency: 'INR',
        isNegotiable: Boolean(salaryOrStipend?.isNegotiable),
      },
      location: {
        address: location?.address || '',
        city: location?.city || (employerProfile?.city || 'Delhi'),
        state: location?.state || (employerProfile?.state || 'Delhi'),
        pincode: location?.pincode || '',
      },
      vacancies: Number(vacancies) || 1,
      workingHours: workingHours || '8 Hours / Shift',
      applicationDeadline: new Date(applicationDeadline),
      status: 'active',
      isModerated: true,
    });

    res.status(201).json({
      success: true,
      message: 'Job posted successfully!',
      job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update job posting
// @route   PUT /api/jobs/:id
// @access  Private (Employer or Admin)
const updateJob = async (req, res, next) => {
  try {
    let job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found',
      });
    }

    // Ownership check: must be job owner or admin
    if (job.employer.toString() !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this job posting',
      });
    }

    const {
      title,
      tradeRequired,
      jobType,
      description,
      requiredSkills,
      qualification,
      eligibilityCriteria,
      experienceRequired,
      salaryOrStipend,
      location,
      vacancies,
      workingHours,
      applicationDeadline,
      status,
    } = req.body;

    if (title) job.title = title;
    if (tradeRequired) job.tradeRequired = tradeRequired;
    if (jobType) job.jobType = jobType;
    if (description) job.description = description;
    if (qualification) job.qualification = qualification;
    if (eligibilityCriteria !== undefined) job.eligibilityCriteria = eligibilityCriteria;
    if (experienceRequired) job.experienceRequired = experienceRequired;
    if (vacancies) job.vacancies = vacancies;
    if (workingHours) job.workingHours = workingHours;
    if (applicationDeadline) job.applicationDeadline = new Date(applicationDeadline);
    if (status) job.status = status;

    if (requiredSkills !== undefined) {
      job.requiredSkills = Array.isArray(requiredSkills)
        ? requiredSkills
        : (requiredSkills || '').split(',').map((s) => s.trim()).filter(Boolean);
    }

    if (salaryOrStipend) {
      if (salaryOrStipend.min) job.salaryOrStipend.min = Number(salaryOrStipend.min);
      if (salaryOrStipend.max) job.salaryOrStipend.max = Number(salaryOrStipend.max);
      if (salaryOrStipend.period) job.salaryOrStipend.period = salaryOrStipend.period;
      if (salaryOrStipend.isNegotiable !== undefined) job.salaryOrStipend.isNegotiable = salaryOrStipend.isNegotiable;
    }

    if (location) {
      if (location.address !== undefined) job.location.address = location.address;
      if (location.city) job.location.city = location.city;
      if (location.state) job.location.state = location.state;
      if (location.pincode !== undefined) job.location.pincode = location.pincode;
    }

    await job.save();

    res.status(200).json({
      success: true,
      message: 'Job posting updated successfully',
      job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete or Close a job posting
// @route   DELETE /api/jobs/:id
// @access  Private (Employer or Admin)
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found',
      });
    }

    if (job.employer.toString() !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this job posting',
      });
    }

    await Job.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Job posting deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
};
