const StudentProfile = require('../models/StudentProfile');
const User = require('../models/User');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const { uploadFile } = require('../config/cloudinary');

// @desc    Get current student's profile
// @route   GET /api/students/profile
// @access  Private (Student)
const getStudentProfile = async (req, res, next) => {
  try {
    let profile = await StudentProfile.findOne({ user: req.user.id });

    if (!profile) {
      profile = await StudentProfile.create({
        user: req.user.id,
        fullName: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        trade: 'General',
        city: 'Delhi',
      });
    }

    profile.calculateCompleteness();
    await profile.save();

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student profile details
// @route   PUT /api/students/profile
// @access  Private (Student)
const updateStudentProfile = async (req, res, next) => {
  try {
    const {
      fullName,
      phone,
      dateOfBirth,
      gender,
      address,
      city,
      state,
      pincode,
      itiInstituteName,
      trade,
      qualification,
      passingYear,
      rollNumber,
      ncvtScvt,
      technicalSkills,
      workExperience,
    } = req.body;

    let profile = await StudentProfile.findOne({ user: req.user.id });
    if (!profile) {
      profile = new StudentProfile({ user: req.user.id });
    }

    if (fullName) {
      profile.fullName = fullName;
      await User.findByIdAndUpdate(req.user.id, { name: fullName });
    }
    if (phone) {
      profile.phone = phone;
      await User.findByIdAndUpdate(req.user.id, { phone });
    }
    if (dateOfBirth) profile.dateOfBirth = dateOfBirth;
    if (gender) profile.gender = gender;
    if (address !== undefined) profile.address = address;
    if (city) profile.city = city;
    if (state !== undefined) profile.state = state;
    if (pincode !== undefined) profile.pincode = pincode;
    if (itiInstituteName !== undefined) profile.itiInstituteName = itiInstituteName;
    if (trade) profile.trade = trade;
    if (qualification !== undefined) profile.qualification = qualification;
    if (passingYear !== undefined) profile.passingYear = passingYear;
    if (rollNumber !== undefined) profile.rollNumber = rollNumber;
    if (ncvtScvt !== undefined) profile.ncvtScvt = ncvtScvt;

    if (Array.isArray(technicalSkills)) {
      profile.technicalSkills = technicalSkills;
    } else if (typeof technicalSkills === 'string') {
      profile.technicalSkills = technicalSkills.split(',').map((s) => s.trim()).filter(Boolean);
    }

    if (Array.isArray(workExperience)) {
      profile.workExperience = workExperience;
    }

    profile.calculateCompleteness();
    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload student resume
// @route   POST /api/students/resume
// @access  Private (Student)
const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a resume file to upload (PDF, DOC, DOCX)',
      });
    }

    const uploadResult = await uploadFile(req.file, 'resumes');

    let profile = await StudentProfile.findOne({ user: req.user.id });
    if (!profile) {
      profile = new StudentProfile({ user: req.user.id, fullName: req.user.name, email: req.user.email, phone: req.user.phone });
    }

    profile.resumeUrl = uploadResult.url;
    profile.resumeOriginalName = req.file.originalname;
    profile.calculateCompleteness();
    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully',
      resumeUrl: profile.resumeUrl,
      resumeOriginalName: profile.resumeOriginalName,
      completionPercentage: profile.completionPercentage,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload student certificate
// @route   POST /api/students/certificates
// @access  Private (Student)
const uploadCertificate = async (req, res, next) => {
  try {
    const { title, certificateNumber, issueDate } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload the certificate file',
      });
    }

    const uploadResult = await uploadFile(req.file, 'certificates');

    let profile = await StudentProfile.findOne({ user: req.user.id });
    if (!profile) {
      profile = new StudentProfile({ user: req.user.id, fullName: req.user.name, email: req.user.email, phone: req.user.phone });
    }

    profile.certificates.push({
      title: title || 'Trade Certificate',
      url: uploadResult.url,
      certificateNumber: certificateNumber || '',
      issueDate: issueDate ? new Date(issueDate) : new Date(),
    });

    profile.calculateCompleteness();
    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Certificate uploaded successfully',
      certificates: profile.certificates,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload student profile photo
// @route   POST /api/students/photo
// @access  Private (Student)
const uploadProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a photo',
      });
    }

    const uploadResult = await uploadFile(req.file, 'avatars');

    await User.findByIdAndUpdate(req.user.id, { avatar: uploadResult.url });
    const profile = await StudentProfile.findOneAndUpdate(
      { user: req.user.id },
      { profilePhoto: uploadResult.url },
      { new: true }
    );

    if (profile) {
      profile.calculateCompleteness();
      await profile.save();
    }

    res.status(200).json({
      success: true,
      message: 'Profile photo updated successfully',
      photoUrl: uploadResult.url,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student dashboard overview statistics
// @route   GET /api/students/dashboard-stats
// @access  Private (Student)
const getStudentDashboardStats = async (req, res, next) => {
  try {
    const studentId = req.user.id;

    const [totalApplications, underReviewCount, shortlistedCount, selectedCount, rejectedCount, savedJobsCount, profile] =
      await Promise.all([
        Application.countDocuments({ student: studentId }),
        Application.countDocuments({ student: studentId, status: 'Under Review' }),
        Application.countDocuments({ student: studentId, status: 'Shortlisted' }),
        Application.countDocuments({ student: studentId, status: 'Selected' }),
        Application.countDocuments({ student: studentId, status: 'Rejected' }),
        SavedJob.countDocuments({ student: studentId }),
        StudentProfile.findOne({ user: studentId }),
      ]);

    // Recent 5 applications
    const recentApplications = await Application.find({ student: studentId })
      .populate('job', 'title companyName location tradeRequired salaryOrStipend jobType status')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        totalApplications,
        underReviewCount,
        shortlistedCount,
        selectedCount,
        rejectedCount,
        savedJobsCount,
        completionPercentage: profile ? profile.completionPercentage : 20,
        hasResume: !!(profile && profile.resumeUrl),
      },
      recentApplications,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudentProfile,
  updateStudentProfile,
  uploadResume,
  uploadCertificate,
  uploadProfilePhoto,
  getStudentDashboardStats,
};
