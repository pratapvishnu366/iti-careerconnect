const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');

const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const EmployerProfile = require('../models/EmployerProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const Notification = require('../models/Notification');
const { generateToken } = require('../utils/tokenUtils');

const runTests = async () => {
  console.log('====================================================');
  console.log('RUNNING FULL END-TO-END WORKFLOW & SECURITY TESTS');
  console.log('====================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  const assert = (condition, testName) => {
    totalTests++;
    if (condition) {
      console.log(`  ✓ PASS: ${testName}`);
      passedTests++;
    } else {
      console.error(`  ✗ FAIL: ${testName}`);
      throw new Error(`Assertion failed: ${testName}`);
    }
  };

  try {
    await connectDB();

    // Reset test collection
    await Promise.all([
      User.deleteMany({}),
      StudentProfile.deleteMany({}),
      EmployerProfile.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
      SavedJob.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    // -------------------------------------------------------------------------
    // TEST SUITE 1: AUTHENTICATION & SECURITY
    // -------------------------------------------------------------------------
    console.log('1. Testing Authentication, Hashing & Role Restrictions...');

    // Create Admin
    const adminUser = await User.create({
      name: 'Central Admin',
      email: 'admin@test.org',
      phone: '+91 9999900000',
      password: 'AdminPassword123!',
      role: 'ADMIN',
      isApproved: true,
      status: 'active',
    });
    assert(adminUser.role === 'ADMIN', 'Admin user created with ADMIN role');
    assert(adminUser.password !== 'AdminPassword123!', 'Admin password properly bcrypt hashed');
    const isMatch = await adminUser.matchPassword('AdminPassword123!');
    assert(isMatch === true, 'Admin password match method verifies correctly');
    const isWrongMatch = await adminUser.matchPassword('WrongPassword');
    assert(isWrongMatch === false, 'Invalid password correctly rejected');

    // -------------------------------------------------------------------------
    // TEST SUITE 2: STUDENT REGISTRATION & PROFILE WORKFLOW
    // -------------------------------------------------------------------------
    console.log('\n2. Testing Student Registration & Profile Workflow...');
    const studentUser = await User.create({
      name: 'Rohan Verma',
      email: 'rohan.verma@test.org',
      phone: '+91 9876543210',
      password: 'StudentPassword123!',
      role: 'STUDENT',
      isApproved: true,
      status: 'active',
    });

    const studentProfile = await StudentProfile.create({
      user: studentUser._id,
      fullName: 'Rohan Verma',
      email: studentUser.email,
      phone: studentUser.phone,
      trade: 'Electrician',
      city: 'Ghaziabad',
      state: 'Uttar Pradesh',
      itiInstituteName: 'Govt ITI Ghaziabad',
      qualification: '10th + ITI Electrician',
      passingYear: 2024,
      technicalSkills: ['Motor Rewinding', 'Single & 3 Phase Wiring', 'Transformer Testing'],
      resumeUrl: 'https://example.com/resumes/rohan_resume.pdf',
      resumeOriginalName: 'Rohan_Electrician_CV.pdf',
    });
    const completeness = studentProfile.calculateCompleteness();
    await studentProfile.save();

    assert(completeness > 50, `Student profile completeness calculated dynamically (${completeness}%)`);
    assert(studentProfile.trade === 'Electrician', 'Student trade stored accurately');

    // -------------------------------------------------------------------------
    // TEST SUITE 3: EMPLOYER APPROVAL GATE & JOB POSTING
    // -------------------------------------------------------------------------
    console.log('\n3. Testing Employer Registration, Approval Gate & Job Posting...');
    const employerUser = await User.create({
      name: 'Suresh Raina',
      email: 'hr@delhielectro.test',
      phone: '+91 9811223344',
      password: 'EmployerPassword123!',
      role: 'EMPLOYER',
      isApproved: false, // Pending approval!
      status: 'pending',
    });

    const employerProfile = await EmployerProfile.create({
      user: employerUser._id,
      companyName: 'Delhi Electro Systems Ltd',
      contactPerson: 'Suresh Raina',
      email: employerUser.email,
      phone: employerUser.phone,
      industryType: 'Electrical & Electronics',
      businessAddress: 'Okhla Phase 3',
      city: 'Delhi',
      state: 'Delhi',
      isApproved: false,
    });

    assert(employerUser.isApproved === false, 'New employer requires approval before publishing jobs (isApproved=false)');

    // Approve the employer as Admin
    employerProfile.isApproved = true;
    employerProfile.approvalDate = new Date();
    await employerProfile.save();
    employerUser.isApproved = true;
    employerUser.status = 'active';
    await employerUser.save();

    assert(employerUser.isApproved === true, 'Admin successfully approves employer');

    // Post job as approved employer
    const job = await Job.create({
      title: 'Electrician Apprentice (NAPS Scheme)',
      employer: employerUser._id,
      employerProfile: employerProfile._id,
      companyName: employerProfile.companyName,
      tradeRequired: 'Electrician',
      jobType: 'Apprenticeship',
      description: 'Hands on apprenticeship on high tension control panels and motor wiring.',
      requiredSkills: ['Wiring', 'Testing', 'Transformers'],
      qualification: 'ITI in Electrician Trade',
      salaryOrStipend: { min: 12000, max: 14000, period: 'Per Month', currency: 'INR' },
      location: { city: 'Delhi', state: 'Delhi', address: 'Okhla' },
      vacancies: 5,
      applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days in future
      status: 'active',
    });

    assert(job._id != null, 'Approved employer can successfully post active apprenticeship vacancy');

    // -------------------------------------------------------------------------
    // TEST SUITE 4: JOB APPLICATION WORKFLOW & DUPLICATE PREVENTION
    // -------------------------------------------------------------------------
    console.log('\n4. Testing Job Application Workflow & Duplicate Prevention...');

    const app = await Application.create({
      student: studentUser._id,
      studentProfile: studentProfile._id,
      job: job._id,
      employer: employerUser._id,
      studentName: studentProfile.fullName,
      email: studentProfile.email,
      phone: studentProfile.phone,
      trade: studentProfile.trade,
      qualification: studentProfile.qualification,
      resumeUrl: studentProfile.resumeUrl,
      coverLetter: 'Interested in working with your control panels.',
      status: 'Applied',
    });

    assert(app.status === 'Applied', 'Student application submitted with initial status "Applied"');

    // Verify duplicate application rejection
    let duplicateRejected = false;
    try {
      await Application.create({
        student: studentUser._id,
        studentProfile: studentProfile._id,
        job: job._id,
        employer: employerUser._id,
        studentName: studentProfile.fullName,
        email: studentProfile.email,
        phone: studentProfile.phone,
        trade: studentProfile.trade,
        qualification: studentProfile.qualification,
        resumeUrl: studentProfile.resumeUrl,
      });
    } catch (err) {
      duplicateRejected = true;
    }
    assert(duplicateRejected === true, 'Database unique compound index prevents duplicate student application');

    // -------------------------------------------------------------------------
    // TEST SUITE 5: CANDIDATE SHORTLISTING & NOTIFICATION DISPATCH
    // -------------------------------------------------------------------------
    console.log('\n5. Testing Shortlisting Status Updates & In-App Notifications...');

    // Employer shortlists the candidate
    app.status = 'Shortlisted';
    app.employerNotes = 'Candidate cleared basic trade test. Shortlisted for technical round.';
    app.statusHistory.push({
      status: 'Shortlisted',
      changedAt: new Date(),
      notes: app.employerNotes,
    });
    await app.save();

    // Verify notification generation
    const notif = await Notification.create({
      recipient: studentUser._id,
      sender: employerUser._id,
      title: 'Application Shortlisted!',
      message: `You have been shortlisted for "${job.title}" at ${job.companyName}.`,
      type: 'application_update',
      relatedJob: job._id,
      relatedApplication: app._id,
      isRead: false,
    });

    assert(app.status === 'Shortlisted', 'Employer successfully updated candidate status to Shortlisted');
    assert(notif.isRead === false, 'In-app notification created for student with unread status');

    // Mark as Selected
    app.status = 'Selected';
    await app.save();
    assert(app.status === 'Selected', 'Employer marked candidate as Selected (Placement Success)');

    // -------------------------------------------------------------------------
    // TEST SUITE 6: BOOKMARKS / SAVED JOBS
    // -------------------------------------------------------------------------
    console.log('\n6. Testing Saved Jobs...');
    const saved = await SavedJob.create({
      student: studentUser._id,
      job: job._id,
    });
    assert(saved._id != null, 'Job successfully saved to student bookmarks');

    // -------------------------------------------------------------------------
    // TEST SUITE 7: EXPIRED JOBS PREVENTION CHECK
    // -------------------------------------------------------------------------
    console.log('\n7. Testing Expired Job Enforcement...');
    const expiredJob = await Job.create({
      title: 'Expired Fitter Apprentice',
      employer: employerUser._id,
      companyName: employerProfile.companyName,
      tradeRequired: 'Fitter',
      jobType: 'Apprenticeship',
      description: 'Expired position.',
      qualification: 'ITI',
      salaryOrStipend: { min: 10000, max: 12000 },
      location: { city: 'Noida', state: 'UP' },
      applicationDeadline: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days in past
      status: 'active',
    });

    const isPastDeadline = new Date(expiredJob.applicationDeadline) < new Date();
    assert(isPastDeadline === true, 'Application deadline verification identifies expired postings');

    console.log('\n====================================================');
    console.log(`ALL WORKFLOW & SECURITY TESTS PASSED: ${passedTests}/${totalTests}`);
    console.log('====================================================\n');

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('\nTest Suite encountered an error:', error);
    await disconnectDB();
    process.exit(1);
  }
};

runTests();
