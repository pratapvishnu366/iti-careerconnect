const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const EmployerProfile = require('../models/EmployerProfile');
const Notification = require('../models/Notification');
const { generateToken } = require('../utils/tokenUtils');

// @desc    Register a new Student
// @route   POST /api/auth/register-student
// @access  Public
const registerStudent = async (req, res, next) => {
  try {
    const { name, email, phone, password, confirmPassword, trade, city, state } = req.body;

    if (!name || !email || !phone || !password || !trade || !city) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required fields (Name, Email, Phone, Password, Trade, City)',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match',
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists. Please log in.',
      });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password,
      role: 'STUDENT',
      isApproved: true,
      status: 'active',
    });

    const studentProfile = await StudentProfile.create({
      user: user._id,
      fullName: name,
      email: email.toLowerCase(),
      phone,
      trade,
      city,
      state: state || '',
      qualification: 'ITI in ' + trade,
      completionPercentage: 35,
    });

    // Create a welcome notification
    await Notification.create({
      recipient: user._id,
      title: 'Welcome to ITI CareerConnect!',
      message: 'Your student profile has been created. Complete your profile and upload your resume to start applying for jobs and apprenticeships.',
      type: 'system',
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isApproved: user.isApproved,
        avatar: user.avatar,
      },
      profile: studentProfile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register a new Employer
// @route   POST /api/auth/register-employer
// @access  Public
const registerEmployer = async (req, res, next) => {
  try {
    const {
      contactPerson,
      companyName,
      email,
      phone,
      password,
      confirmPassword,
      industryType,
      businessAddress,
      city,
      state,
      website,
    } = req.body;

    if (!contactPerson || !companyName || !email || !phone || !password || !businessAddress) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required employer details (Contact Person, Company Name, Email, Phone, Password, Business Address)',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match',
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists. Please log in.',
      });
    }

    const user = await User.create({
      name: contactPerson,
      email: email.toLowerCase(),
      phone,
      password,
      role: 'EMPLOYER',
      isApproved: false, // Employers must be approved by admin before posting jobs
      status: 'pending',
    });

    const employerProfile = await EmployerProfile.create({
      user: user._id,
      companyName,
      contactPerson,
      email: email.toLowerCase(),
      phone,
      industryType: industryType || 'Manufacturing',
      businessAddress,
      city: city || '',
      state: state || '',
      website: website || '',
      isApproved: false,
    });

    // Notify admins about new employer registration
    const admins = await User.find({ role: 'ADMIN' });
    if (admins.length > 0) {
      const notifications = admins.map((admin) => ({
        recipient: admin._id,
        title: 'New Employer Registration Pending Approval',
        message: `${companyName} (${contactPerson}) has registered as an employer and is awaiting verification.`,
        type: 'employer_approval',
      }));
      await Notification.insertMany(notifications);
    }

    // Welcome notification to employer
    await Notification.create({
      recipient: user._id,
      title: 'Registration Received',
      message: 'Thank you for registering with ITI CareerConnect. Your account is under admin review. You can browse and complete your company profile.',
      type: 'system',
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      message: 'Employer registered successfully. Account is pending admin approval before publishing jobs.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isApproved: user.isApproved,
        avatar: user.avatar,
      },
      profile: employerProfile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user (Student, Employer, Admin)
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    // Find user with password selected
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended by an administrator. Please contact support.',
      });
    }

    // Load role specific profile
    let profile = null;
    if (user.role === 'STUDENT') {
      profile = await StudentProfile.findOne({ user: user._id });
    } else if (user.role === 'EMPLOYER') {
      profile = await EmployerProfile.findOne({ user: user._id });
    }

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isApproved: user.isApproved,
        status: user.status,
        avatar: user.avatar,
      },
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    let profile = null;
    if (user.role === 'STUDENT') {
      profile = await StudentProfile.findOne({ user: user._id });
    } else if (user.role === 'EMPLOYER') {
      profile = await EmployerProfile.findOne({ user: user._id });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isApproved: user.isApproved,
        status: user.status,
        avatar: user.avatar,
      },
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update Password
// @route   PUT /api/auth/update-password
// @access  Private
const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both current and new password',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long',
      });
    }

    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerStudent,
  registerEmployer,
  login,
  getMe,
  updatePassword,
};
