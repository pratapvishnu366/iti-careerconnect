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

/**
 * Inserts demo data using the CURRENT mongoose connection.
 * Exported so server.js can seed its own (possibly in-memory) database.
 */
const seedData = async () => {
    console.log('--- Starting Database Seeding ---');
    console.log('Clearing existing records...');
    await Promise.all([
      User.deleteMany({}),
      StudentProfile.deleteMany({}),
      EmployerProfile.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
      SavedJob.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    console.log('Existing records cleared.');

    // 1. Create Admin User
    console.log('Creating Admin account...');
    const adminUser = await User.create({
      name: 'Central ITI Administrator',
      email: 'admin@careerconnect.org',
      phone: '+91 9811002233',
      password: 'AdminPassword123!',
      role: 'ADMIN',
      isApproved: true,
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    });

    // 2. Create Employers (Approved and Pending)
    console.log('Creating Employers...');
    const employerData = [
      {
        name: 'Rajesh Malhotra',
        email: 'rajesh.malhotra@bharatprecision.in',
        phone: '+91 9871234567',
        password: 'EmployerPassword123!',
        companyName: 'Bharat Precision Engineering Works',
        contactPerson: 'Rajesh Malhotra (HR Manager)',
        industryType: 'Heavy Engineering & Manufacturing',
        businessAddress: 'Plot 42, Sector 8, Industrial Area',
        city: 'Faridabad',
        state: 'Haryana',
        pincode: '121006',
        website: 'https://bharatprecision.example.com',
        establishedYear: 2004,
        companySize: '250-500 Employees',
        isApproved: true,
        logo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=150&auto=format&fit=crop&q=80',
        description: 'Manufacturer of high-precision CNC turned components, hydraulic valves, and automotive engine assemblies.',
      },
      {
        name: 'Sunita Deshmukh',
        email: 'careers@puneautoworks.com',
        phone: '+91 9922334455',
        password: 'EmployerPassword123!',
        companyName: 'Apex Auto Ancillaries Pvt Ltd',
        contactPerson: 'Sunita Deshmukh (Talent Acquisition Lead)',
        industryType: 'Automobile',
        businessAddress: 'B-12, MIDC Industrial Area, Chakan',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '410501',
        website: 'https://apexautoancillaries.example.com',
        establishedYear: 2011,
        companySize: '100-250 Employees',
        isApproved: true,
        logo: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=150&auto=format&fit=crop&q=80',
        description: 'OEM supplier of sheet metal assemblies, robotic welding fixtures, and chassis parts for major automobile brands.',
      },
      {
        name: 'Vikas Aggarwal',
        email: 'hr@electrocorpsolutions.com',
        phone: '+91 9810112233',
        password: 'EmployerPassword123!',
        companyName: 'Metro ElectroTech Systems',
        contactPerson: 'Vikas Aggarwal (Operations Director)',
        industryType: 'Electrical & Electronics',
        businessAddress: 'C-88, Phase 2, Industrial Area',
        city: 'Noida',
        state: 'Uttar Pradesh',
        pincode: '201305',
        website: 'https://metroelectrotech.example.com',
        establishedYear: 2015,
        companySize: '50-100 Employees',
        isApproved: true,
        logo: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=150&auto=format&fit=crop&q=80',
        description: 'Assembly and repair of industrial electrical control panels, PLC automation racks, and power distribution transformers.',
      },
      {
        name: 'Karthik Subramanian',
        email: 'recruitment@chennaipowerfab.in',
        phone: '+91 9444112233',
        password: 'EmployerPassword123!',
        companyName: 'Southern Power Fabrication Ltd',
        contactPerson: 'Karthik Subramanian (Works Manager)',
        industryType: 'Metal Fabrication',
        businessAddress: 'No. 18, Ambattur Industrial Estate',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pincode: '600058',
        website: 'https://southernpowerfab.example.com',
        establishedYear: 2008,
        companySize: '150-300 Employees',
        isApproved: true,
        logo: 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=150&auto=format&fit=crop&q=80',
        description: 'Specialists in structural steel fabrication, pressure vessel welding, pipeline laying, and boiler plant maintenance.',
      },
      {
        name: 'Anand Patel',
        email: 'anand@gujaratdiesellogistics.com',
        phone: '+91 9825001122',
        password: 'EmployerPassword123!',
        companyName: 'Gujarat Heavy Haul & Fleet Maintenance',
        contactPerson: 'Anand Patel (Fleet Superintendent)',
        industryType: 'Transportation & Heavy Equipment',
        businessAddress: 'Sanand Industrial Park, Phase IV',
        city: 'Ahmedabad',
        state: 'Gujarat',
        pincode: '382170',
        website: 'https://gujaratheavyhaul.example.com',
        establishedYear: 2017,
        companySize: '80-150 Employees',
        isApproved: false, // Pending employer awaiting admin review!
        logo: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=150&auto=format&fit=crop&q=80',
        description: 'Commercial fleet maintenance workshop providing overhauls of heavy diesel engines, hydraulic brakes, and transmissions.',
      },
    ];

    const createdEmployers = [];
    const createdEmployerProfiles = [];

    for (const emp of employerData) {
      const user = await User.create({
        name: emp.contactPerson,
        email: emp.email,
        phone: emp.phone,
        password: emp.password,
        role: 'EMPLOYER',
        isApproved: emp.isApproved,
        status: emp.isApproved ? 'active' : 'pending',
        avatar: emp.logo,
      });

      const profile = await EmployerProfile.create({
        user: user._id,
        companyName: emp.companyName,
        contactPerson: emp.contactPerson,
        email: emp.email,
        phone: emp.phone,
        companyLogo: emp.logo,
        industryType: emp.industryType,
        description: emp.description,
        businessAddress: emp.businessAddress,
        city: emp.city,
        state: emp.state,
        pincode: emp.pincode,
        website: emp.website,
        establishedYear: emp.establishedYear,
        companySize: emp.companySize,
        isApproved: emp.isApproved,
        approvalDate: emp.isApproved ? new Date() : null,
        approvedBy: emp.isApproved ? adminUser._id : null,
      });

      createdEmployers.push(user);
      createdEmployerProfiles.push(profile);
    }

    // 3. Create Students
    console.log('Creating Students...');
    const studentData = [
      {
        name: 'Rahul Sharma',
        email: 'rahul.sharma@example.com',
        phone: '+91 9876543210',
        password: 'StudentPassword123!',
        trade: 'Electrician',
        city: 'Ghaziabad',
        state: 'Uttar Pradesh',
        itiInstituteName: 'Government ITI Ghaziabad',
        qualification: '10th + ITI (Electrician NCVT)',
        passingYear: 2024,
        ncvtScvt: 'NCVT',
        technicalSkills: ['Single & Three Phase Wiring', 'Motor Rewinding', 'Multimeter & Megger Testing', 'Transformer Maintenance', 'Industrial Panel Wiring'],
        completionPercentage: 90,
        resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        resumeOriginalName: 'Rahul_Sharma_Electrician_Resume.pdf',
      },
      {
        name: 'Amit Kumar',
        email: 'amit.kumar@example.com',
        phone: '+91 9811223344',
        password: 'StudentPassword123!',
        trade: 'Fitter',
        city: 'Faridabad',
        state: 'Haryana',
        itiInstituteName: 'Industrial Training Institute Faridabad',
        qualification: '12th + ITI (Fitter)',
        passingYear: 2023,
        ncvtScvt: 'NCVT',
        technicalSkills: ['Blueprint Reading', 'Lathe Machine Operation', 'Precision Measurement (Micrometer/Vernier)', 'Bench Work & Filing', 'Gear Assembly'],
        completionPercentage: 85,
        resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        resumeOriginalName: 'Amit_Kumar_Fitter_CV.pdf',
      },
      {
        name: 'Priya Singh',
        email: 'priya.singh@example.com',
        phone: '+91 9717889900',
        password: 'StudentPassword123!',
        trade: 'Electronics Mechanic',
        city: 'Noida',
        state: 'Uttar Pradesh',
        itiInstituteName: 'Women ITI Noida',
        qualification: 'ITI in Electronics Mechanic',
        passingYear: 2024,
        ncvtScvt: 'NCVT',
        technicalSkills: ['SMD Soldering', 'Oscilloscope Calibration', 'PCB Troubleshooting', 'Sensor Testing', 'Microcontroller Interfacing'],
        completionPercentage: 95,
        resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        resumeOriginalName: 'Priya_Singh_Electronics_Resume.pdf',
      },
      {
        name: 'Vikram Patel',
        email: 'vikram.patel@example.com',
        phone: '+91 9909112233',
        password: 'StudentPassword123!',
        trade: 'Machinist',
        city: 'Pune',
        state: 'Maharashtra',
        itiInstituteName: 'Aundh ITI Pune',
        qualification: '10th + ITI Machinist',
        passingYear: 2023,
        ncvtScvt: 'NCVT',
        technicalSkills: ['CNC Milling', 'Milling Cutter Setup', 'Surface Grinding', 'G-Code Programming', 'Tolerance Verification'],
        completionPercentage: 80,
        resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        resumeOriginalName: 'Vikram_Patel_Machinist_Resume.pdf',
      },
      {
        name: 'Manish Verma',
        email: 'manish.verma@example.com',
        phone: '+91 9654112233',
        password: 'StudentPassword123!',
        trade: 'Welder',
        city: 'Delhi',
        state: 'Delhi',
        itiInstituteName: 'Pusa ITI New Delhi',
        qualification: 'ITI Welder (Gas & Electric)',
        passingYear: 2024,
        ncvtScvt: 'NCVT',
        technicalSkills: ['MIG/MAG Welding', 'TIG Welding', 'Arc Welding', 'Oxy-Acetylene Cutting', 'Pipe Joint Testing'],
        completionPercentage: 75,
        resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        resumeOriginalName: 'Manish_Verma_Welder_Resume.pdf',
      },
    ];

    const createdStudents = [];
    const createdStudentProfiles = [];

    for (const stu of studentData) {
      const user = await User.create({
        name: stu.name,
        email: stu.email,
        phone: stu.phone,
        password: stu.password,
        role: 'STUDENT',
        isApproved: true,
        status: 'active',
      });

      const profile = await StudentProfile.create({
        user: user._id,
        fullName: stu.name,
        email: stu.email,
        phone: stu.phone,
        trade: stu.trade,
        city: stu.city,
        state: stu.state,
        itiInstituteName: stu.itiInstituteName,
        qualification: stu.qualification,
        passingYear: stu.passingYear,
        ncvtScvt: stu.ncvtScvt,
        technicalSkills: stu.technicalSkills,
        completionPercentage: stu.completionPercentage,
        resumeUrl: stu.resumeUrl,
        resumeOriginalName: stu.resumeOriginalName,
        certificates: [
          {
            title: `National Trade Certificate (${stu.trade})`,
            url: stu.resumeUrl,
            issueDate: new Date('2024-06-15'),
            certificateNumber: `NTC-DGT-2024-${Math.floor(100000 + Math.random() * 900000)}`,
          },
        ],
      });

      createdStudents.push(user);
      createdStudentProfiles.push(profile);
    }

    // 4. Create Realistic Job Postings (10 required categories)
    console.log('Creating Realistic Trade Jobs & Apprenticeships...');
    const futureDate = (daysAhead) => new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);

    const jobsData = [
      {
        title: 'Electrician Apprentice (NAPS Scheme)',
        employer: createdEmployers[0]._id, // Bharat Precision
        employerProfile: createdEmployerProfiles[0]._id,
        companyName: createdEmployerProfiles[0].companyName,
        companyLogo: createdEmployerProfiles[0].companyLogo,
        tradeRequired: 'Electrician',
        jobType: 'Apprenticeship',
        description: 'Demonstration Opportunity: 1-Year National Apprenticeship Promotion Scheme (NAPS) training at our precision machine tool plant. Apprentices will receive hands-on mentoring in industrial 3-phase wiring, maintenance of high-load electrical motors, circuit breaker troubleshooting, and control cabinet testing under certified master technicians.',
        requiredSkills: ['Single & 3-Phase Wiring', 'Circuit Breakers', 'Motor Testing', 'Safety Compliance', 'Multimeter'],
        qualification: 'ITI in Electrician Trade (NCVT/SCVT)',
        eligibilityCriteria: 'Candidates passing ITI in 2023 or 2024. Age between 18 and 25 years. Valid NATS/NAPS portal registration number required.',
        experienceRequired: 'Fresher',
        salaryOrStipend: { min: 11500, max: 13500, period: 'Per Month', currency: 'INR', isNegotiable: false },
        location: { address: 'Plot 42, Sector 8 Industrial Area', city: 'Faridabad', state: 'Haryana', pincode: '121006' },
        vacancies: 6,
        workingHours: '8 Hours / General Shift (8:30 AM to 5:00 PM)',
        applicationDeadline: futureDate(45),
        status: 'active',
      },
      {
        title: 'Fitter Apprentice - Toolroom & Assembly',
        employer: createdEmployers[1]._id, // Apex Auto
        employerProfile: createdEmployerProfiles[1]._id,
        companyName: createdEmployerProfiles[1].companyName,
        companyLogo: createdEmployerProfiles[1].companyLogo,
        tradeRequired: 'Fitter',
        jobType: 'Apprenticeship',
        description: 'Demonstration Opportunity: Comprehensive mechanical apprenticeship opportunity in automotive chassis component assembly and die maintenance. Work involves reading engineering blueprints, using micrometers and height gauges, assembling pneumatic jigs, and assisting toolmakers.',
        requiredSkills: ['Blueprint Reading', 'Bench Fitting', 'Vernier Caliper', 'Pneumatics', 'Assembly Operations'],
        qualification: 'ITI in Fitter Trade',
        eligibilityCriteria: 'Passing year 2022, 2023, or 2024. Physically fit with good hand-eye coordination.',
        experienceRequired: 'Fresher',
        salaryOrStipend: { min: 12000, max: 14000, period: 'Per Month', currency: 'INR', isNegotiable: false },
        location: { address: 'B-12, MIDC Chakan', city: 'Pune', state: 'Maharashtra', pincode: '410501' },
        vacancies: 8,
        workingHours: '8 Hours / Rotational Shifts (Morning & Evening)',
        applicationDeadline: futureDate(30),
        status: 'active',
      },
      {
        title: 'MIG / TIG Welder & Fabrication Specialist',
        employer: createdEmployers[3]._id, // Southern Power
        employerProfile: createdEmployerProfiles[3]._id,
        companyName: createdEmployerProfiles[3].companyName,
        companyLogo: createdEmployerProfiles[3].companyLogo,
        tradeRequired: 'Welder',
        jobType: 'Full-Time',
        description: 'Demonstration Opportunity: Seeking skilled Welders for our structural steel and pressure vessel workshop. Candidates must be proficient in argon gas TIG welding on stainless steel tubes and heavy plate MIG welding with minimal slag. Visual and X-ray weld inspection standards apply.',
        requiredSkills: ['MIG Welding', 'TIG Argon Welding', 'Gas Cutting', 'Structural Blueprint', 'Grinding'],
        qualification: 'ITI in Welder Trade (NCVT)',
        eligibilityCriteria: 'Minimum 1 year industrial welding experience or completed ITI apprenticeship. Weld test coupon required during technical interview.',
        experienceRequired: '1-3 Years',
        salaryOrStipend: { min: 18000, max: 24000, period: 'Per Month', currency: 'INR', isNegotiable: true },
        location: { address: 'Ambattur Industrial Estate', city: 'Chennai', state: 'Tamil Nadu', pincode: '600058' },
        vacancies: 5,
        workingHours: '8 Hours / Shift + Overtime allowance',
        applicationDeadline: futureDate(25),
        status: 'active',
      },
      {
        title: 'CNC Machine Operator & Programmer (Fanuc/Siemens)',
        employer: createdEmployers[0]._id, // Bharat Precision
        employerProfile: createdEmployerProfiles[0]._id,
        companyName: createdEmployerProfiles[0].companyName,
        companyLogo: createdEmployerProfiles[0].companyLogo,
        tradeRequired: 'CNC Operator',
        jobType: 'Full-Time',
        description: 'Demonstration Opportunity: Operate 3-axis and 4-axis CNC turning and VMC machining centers. Responsibilities include loading raw metal billets, setting offsets, checking component tolerances with dial gauges, replacing worn carbide inserts, and basic G/M-code troubleshooting.',
        requiredSkills: ['Fanuc Controller', 'VMC Machining', 'Tool Offsets', 'Insert Replacement', 'Dial Gauges'],
        qualification: 'ITI in Machinist / Turner / Mechanical',
        eligibilityCriteria: 'ITI certification with at least 6 months operating experience on CNC lathes or VMCs.',
        experienceRequired: '0-2 Years',
        salaryOrStipend: { min: 16000, max: 22000, period: 'Per Month', currency: 'INR', isNegotiable: true },
        location: { address: 'Industrial Area Phase 1', city: 'Ghaziabad', state: 'Uttar Pradesh', pincode: '201001' },
        vacancies: 4,
        workingHours: '8 Hours / Shift (Rotational)',
        applicationDeadline: futureDate(20),
        status: 'active',
      },
      {
        title: 'Mechanical Technician - Plant Maintenance',
        employer: createdEmployers[1]._id, // Apex Auto
        employerProfile: createdEmployerProfiles[1]._id,
        companyName: createdEmployerProfiles[1].companyName,
        companyLogo: createdEmployerProfiles[1].companyLogo,
        tradeRequired: 'Mechanical',
        jobType: 'Full-Time',
        description: 'Demonstration Opportunity: Maintenance technician responsible for preventive and breakdown maintenance of hydraulic presses, overhead cranes, conveyor rollers, and cooling pumps across production shops. Lubrication schedule management and bearing replacement.',
        requiredSkills: ['Hydraulic Pumps', 'Pneumatic Valves', 'Bearing Pullers', 'Preventive Maintenance', 'Lubrication'],
        qualification: 'ITI in Mechanical / Fitter or Diploma in Mechanical',
        eligibilityCriteria: 'Strong understanding of mechanical components and safety lock-out tag-out (LOTO) protocols.',
        experienceRequired: '1-3 Years',
        salaryOrStipend: { min: 19000, max: 25000, period: 'Per Month', currency: 'INR', isNegotiable: true },
        location: { address: 'Udyog Vihar Phase 5', city: 'Gurugram', state: 'Haryana', pincode: '122016' },
        vacancies: 3,
        workingHours: '8 Hours / General Shift',
        applicationDeadline: futureDate(35),
        status: 'active',
      },
      {
        title: 'Heavy Diesel Mechanic & Fleet Technician',
        employer: createdEmployers[0]._id, // Bharat Precision
        employerProfile: createdEmployerProfiles[0]._id,
        companyName: 'Northern Diesel Dynamics',
        companyLogo: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=150&auto=format&fit=crop&q=80',
        tradeRequired: 'Diesel Mechanic',
        jobType: 'Full-Time',
        description: 'Demonstration Opportunity: Diagnostics, fuel injector calibration, turbocharger overhaul, and cylinder head reconditioning for commercial diesel generators and logistics trucks. Field service visits for generator maintenance.',
        requiredSkills: ['Diesel Engine Overhaul', 'Fuel Injection Systems', 'Turbochargers', 'Air Brakes', 'Diagnostic Scan Tools'],
        qualification: 'ITI in Mechanic Diesel Trade',
        eligibilityCriteria: 'Sound practical knowledge of 4-stroke diesel engine timing, compression testing, and cooling systems.',
        experienceRequired: '0-2 Years',
        salaryOrStipend: { min: 17000, max: 23000, period: 'Per Month', currency: 'INR', isNegotiable: true },
        location: { address: 'Kandivali Industrial Estate', city: 'Mumbai', state: 'Maharashtra', pincode: '400067' },
        vacancies: 4,
        workingHours: '9:00 AM to 6:00 PM',
        applicationDeadline: futureDate(40),
        status: 'active',
      },
      {
        title: 'Electronics Technician - PCB Assembly & Testing',
        employer: createdEmployers[2]._id, // Metro ElectroTech
        employerProfile: createdEmployerProfiles[2]._id,
        companyName: createdEmployerProfiles[2].companyName,
        companyLogo: createdEmployerProfiles[2].companyLogo,
        tradeRequired: 'Electronics Mechanic',
        jobType: 'Full-Time',
        description: 'Demonstration Opportunity: Assembling, soldering, and functional bench-testing of industrial automation controller boards and LED driver modules. Using digital multimeters, oscilloscope, and soldering rework stations to isolate component faults.',
        requiredSkills: ['PCB Soldering', 'SMD Rework', 'Multimeter', 'Circuit Diagrams', 'Testing & Quality Check'],
        qualification: 'ITI in Electronics Mechanic / Instrument Mechanic',
        eligibilityCriteria: 'Keen eye for detail, understanding of ESD precautions, and IPC soldering standards.',
        experienceRequired: 'Fresher to 1 Year',
        salaryOrStipend: { min: 15000, max: 20000, period: 'Per Month', currency: 'INR', isNegotiable: false },
        location: { address: 'Electronic City Phase 1', city: 'Bengaluru', state: 'Karnataka', pincode: '560100' },
        vacancies: 6,
        workingHours: '8 Hours / General Shift',
        applicationDeadline: futureDate(28),
        status: 'active',
      },
      {
        title: 'Industrial Plumber & Pipe Fitter',
        employer: createdEmployers[3]._id, // Southern Power
        employerProfile: createdEmployerProfiles[3]._id,
        companyName: createdEmployerProfiles[3].companyName,
        companyLogo: createdEmployerProfiles[3].companyLogo,
        tradeRequired: 'Plumber',
        jobType: 'Contract',
        description: 'Demonstration Opportunity: Installation and pressure testing of industrial GI, MS, and CPVC piping networks for water treatment plants, steam distribution, and chemical conveyance lines. Thread cutting, flange bolting, and leak detection.',
        requiredSkills: ['Pipe Threading', 'Flange Joints', 'Pressure Testing', 'Industrial Valves', 'Pipe Bending'],
        qualification: 'ITI in Plumber Trade',
        eligibilityCriteria: 'Experience with pipeline pressure testing up to 10 bar. Ability to read schematic piping P&IDs.',
        experienceRequired: '1-2 Years',
        salaryOrStipend: { min: 16000, max: 21000, period: 'Per Month', currency: 'INR', isNegotiable: true },
        location: { address: 'Okhla Industrial Area Phase 3', city: 'Delhi', state: 'Delhi', pincode: '110020' },
        vacancies: 5,
        workingHours: '8 Hours / Day',
        applicationDeadline: futureDate(18),
        status: 'active',
      },
      {
        title: 'Precision Turner & Conventional Lathe Machinist',
        employer: createdEmployers[0]._id, // Bharat Precision
        employerProfile: createdEmployerProfiles[0]._id,
        companyName: createdEmployerProfiles[0].companyName,
        companyLogo: createdEmployerProfiles[0].companyLogo,
        tradeRequired: 'Turner',
        jobType: 'Full-Time',
        description: 'Demonstration Opportunity: Manufacturing custom bronze bushings, steel shafts, and threaded couplings on precision center lathes. Thread cutting (metric and Acme), step turning, taper turning, and knurling to tight dimensional tolerances (±0.02 mm).',
        requiredSkills: ['Conventional Lathe', 'Thread Cutting', 'Taper Turning', 'Micrometer', 'Tool Grinding'],
        qualification: 'ITI in Turner Trade',
        eligibilityCriteria: 'Candidate must have strong practical grasp of HSS/carbide tool angles and cutting speeds.',
        experienceRequired: '0-2 Years',
        salaryOrStipend: { min: 16500, max: 21500, period: 'Per Month', currency: 'INR', isNegotiable: false },
        location: { address: 'Sector 62', city: 'Noida', state: 'Uttar Pradesh', pincode: '201309' },
        vacancies: 3,
        workingHours: '8 Hours / Shift',
        applicationDeadline: futureDate(22),
        status: 'active',
      },
      {
        title: 'Production Technician - Automobile Assembly Line',
        employer: createdEmployers[1]._id, // Apex Auto
        employerProfile: createdEmployerProfiles[1]._id,
        companyName: createdEmployerProfiles[1].companyName,
        companyLogo: createdEmployerProfiles[1].companyLogo,
        tradeRequired: 'Production Technician',
        jobType: 'Full-Time',
        description: 'Demonstration Opportunity: Fast-paced assembly line operations for commercial two-wheelers and electrical vehicles. Fastening sub-assemblies with torque-controlled pneumatic wrenches, wire harness routing, and end-of-line functional inspection.',
        requiredSkills: ['Torque Tools', 'Line Assembly', 'Standard Operating Procedures (SOP)', '5S Principles', 'Quality Inspection'],
        qualification: 'ITI in any Technical Trade (Fitter / Electrician / Motor Mechanic / Welder)',
        eligibilityCriteria: 'Energetic candidates with focus on safety and line takt time. Fresh ITI passouts encouraged to apply.',
        experienceRequired: 'Fresher / 0-1 Year',
        salaryOrStipend: { min: 14500, max: 18500, period: 'Per Month', currency: 'INR', isNegotiable: false },
        location: { address: 'Sanand Industrial Estate', city: 'Ahmedabad', state: 'Gujarat', pincode: '382170' },
        vacancies: 12,
        workingHours: '8 Hours / Rotational 3 Shifts',
        applicationDeadline: futureDate(50),
        status: 'active',
      },
      {
        title: 'COPA Apprentice - Industrial Data Entry & ERP Assistant',
        employer: createdEmployers[2]._id, // Metro ElectroTech
        employerProfile: createdEmployerProfiles[2]._id,
        companyName: createdEmployerProfiles[2].companyName,
        companyLogo: createdEmployerProfiles[2].companyLogo,
        tradeRequired: 'COPA',
        jobType: 'Apprenticeship',
        description: 'Demonstration Opportunity: IT & computer apprentice for shop floor production tracking, inventory stock logging in SAP/Tally, dispatch documentation, and basic IT hardware maintenance.',
        requiredSkills: ['MS Excel / Spreadsheets', 'ERP Data Entry', 'Hardware Troubleshooting', 'Email Communication'],
        qualification: 'ITI in Computer Operator and Programming Assistant (COPA)',
        eligibilityCriteria: 'Passing year 2023 or 2024. Typing speed 30+ wpm.',
        experienceRequired: 'Fresher',
        salaryOrStipend: { min: 11000, max: 13000, period: 'Per Month', currency: 'INR', isNegotiable: false },
        location: { address: 'Sector 18', city: 'Gurugram', state: 'Haryana', pincode: '122008' },
        vacancies: 2,
        workingHours: '9:00 AM to 5:30 PM',
        applicationDeadline: futureDate(30),
        status: 'active',
      },
    ];

    const createdJobs = await Job.insertMany(jobsData);
    console.log(`Created ${createdJobs.length} realistic jobs.`);

    // 5. Create Applications & Notifications
    console.log('Creating Applications and Interactive Workflow Records...');

    // Application 1: Rahul Sharma applied for Electrician Apprentice (Under Review)
    const app1 = await Application.create({
      student: createdStudents[0]._id,
      studentProfile: createdStudentProfiles[0]._id,
      job: createdJobs[0]._id,
      employer: createdJobs[0].employer,
      studentName: createdStudents[0].name,
      email: createdStudents[0].email,
      phone: createdStudents[0].phone,
      trade: 'Electrician',
      qualification: '10th + ITI Electrician (NCVT)',
      resumeUrl: createdStudentProfiles[0].resumeUrl,
      coverLetter: 'I have completed my NCVT Electrician trade certification with distinction and have practical experience in 3-phase wiring and motor testing. Excited to join Bharat Precision as an apprentice.',
      status: 'Under Review',
      statusHistory: [
        { status: 'Applied', changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), notes: 'Application submitted' },
        { status: 'Under Review', changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), notes: 'Profile matches requirements. Forwarded to shop floor supervisor.' },
      ],
      employerNotes: 'Good academic record and clear NCVT credentials.',
    });
    createdJobs[0].totalApplications += 1;
    await createdJobs[0].save();

    // Application 2: Amit Kumar applied for Fitter Apprentice (Shortlisted)
    const app2 = await Application.create({
      student: createdStudents[1]._id,
      studentProfile: createdStudentProfiles[1]._id,
      job: createdJobs[1]._id,
      employer: createdJobs[1].employer,
      studentName: createdStudents[1].name,
      email: createdStudents[1].email,
      phone: createdStudents[1].phone,
      trade: 'Fitter',
      qualification: '12th + ITI Fitter',
      resumeUrl: createdStudentProfiles[1].resumeUrl,
      coverLetter: 'Specialized in precision bench fitting and pneumatic assembly. Looking forward to automotive toolroom training at Apex Auto.',
      status: 'Shortlisted',
      statusHistory: [
        { status: 'Applied', changedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), notes: 'Application submitted' },
        { status: 'Under Review', changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), notes: 'Documents verified' },
        { status: 'Shortlisted', changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), notes: 'Shortlisted for plant walk-in interview and bench test' },
      ],
      employerNotes: 'Excellent recommendation from ITI Faridabad.',
    });
    createdJobs[1].totalApplications += 1;
    await createdJobs[1].save();

    // Application 3: Priya Singh applied for Electronics Technician (Selected)
    const app3 = await Application.create({
      student: createdStudents[2]._id,
      studentProfile: createdStudentProfiles[2]._id,
      job: createdJobs[6]._id,
      employer: createdJobs[6].employer,
      studentName: createdStudents[2].name,
      email: createdStudents[2].email,
      phone: createdStudents[2].phone,
      trade: 'Electronics Mechanic',
      qualification: 'ITI in Electronics Mechanic',
      resumeUrl: createdStudentProfiles[2].resumeUrl,
      coverLetter: 'Equipped with fine SMD soldering and oscilloscope testing expertise. Passionate about PCB assembly lines.',
      status: 'Selected',
      statusHistory: [
        { status: 'Applied', changedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), notes: 'Application submitted' },
        { status: 'Under Review', changedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), notes: 'Profile reviewed' },
        { status: 'Shortlisted', changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), notes: 'Interview cleared' },
        { status: 'Selected', changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), notes: 'Offer letter dispatched. Joining scheduled next Monday.' },
      ],
      employerNotes: 'Cleared practical soldering test with 98% accuracy. Selected for Line 2.',
    });
    createdJobs[6].totalApplications += 1;
    await createdJobs[6].save();

    // Application 4: Manish Verma applied for Welder (Applied)
    const app4 = await Application.create({
      student: createdStudents[4]._id,
      studentProfile: createdStudentProfiles[4]._id,
      job: createdJobs[2]._id,
      employer: createdJobs[2].employer,
      studentName: createdStudents[4].name,
      email: createdStudents[4].email,
      phone: createdStudents[4].phone,
      trade: 'Welder',
      qualification: 'ITI Welder',
      resumeUrl: createdStudentProfiles[4].resumeUrl,
      coverLetter: 'Certified in MIG/MAG and TIG welding. Ready to work rotational shifts in Chennai.',
      status: 'Applied',
      statusHistory: [
        { status: 'Applied', changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), notes: 'Application submitted' },
      ],
    });
    createdJobs[2].totalApplications += 1;
    await createdJobs[2].save();

    // 6. Create Saved Jobs for Rahul Sharma
    await SavedJob.create({
      student: createdStudents[0]._id,
      job: createdJobs[6]._id, // Electronics job
    });
    await SavedJob.create({
      student: createdStudents[0]._id,
      job: createdJobs[3]._id, // CNC job
    });

    // 7. Create In-App Notifications for users
    console.log('Generating in-app notifications...');
    await Notification.create([
      // For Admin
      {
        recipient: adminUser._id,
        title: 'New Employer Registration Pending Approval',
        message: 'Gujarat Heavy Haul & Fleet Maintenance (Anand Patel) registered as an employer and is awaiting approval.',
        type: 'employer_approval',
      },
      {
        recipient: adminUser._id,
        title: 'System Health & Placement Milestone',
        message: 'Platform reached active student enrollments across 10 trade disciplines in Delhi NCR and Maharashtra regions.',
        type: 'system',
      },
      // For Rahul Sharma (Student)
      {
        recipient: createdStudents[0]._id,
        title: 'Application Under Review',
        message: 'Your application for "Electrician Apprentice (NAPS Scheme)" at Bharat Precision Engineering Works is now under review by the hiring team.',
        type: 'application_update',
        relatedJob: createdJobs[0]._id,
        relatedApplication: app1._id,
        isRead: false,
      },
      {
        recipient: createdStudents[0]._id,
        title: 'New Jobs Matching Your Trade',
        message: '3 new Electrician & Electrical Technician positions have been posted in Delhi NCR.',
        type: 'job_status',
        isRead: true,
      },
      // For Amit Kumar (Student)
      {
        recipient: createdStudents[1]._id,
        title: 'Application Shortlisted!',
        message: 'Congratulations! You have been shortlisted for "Fitter Apprentice - Toolroom & Assembly" at Apex Auto Ancillaries Pvt Ltd.',
        type: 'application_update',
        relatedJob: createdJobs[1]._id,
        relatedApplication: app2._id,
        isRead: false,
      },
      // For Priya Singh (Student)
      {
        recipient: createdStudents[2]._id,
        title: 'Application Status: SELECTED',
        message: 'Exciting News! You have been marked as SELECTED for "Electronics Technician" at Metro ElectroTech Systems!',
        type: 'application_update',
        relatedJob: createdJobs[6]._id,
        relatedApplication: app3._id,
        isRead: false,
      },
      // For Bharat Precision (Employer)
      {
        recipient: createdEmployers[0]._id,
        title: 'New Application Received',
        message: 'Rahul Sharma has applied for the Electrician Apprentice position.',
        type: 'new_application',
        relatedJob: createdJobs[0]._id,
        relatedApplication: app1._id,
        isRead: false,
      },
    ]);

    console.log('--- Database Seeding Completed Successfully! ---');
    console.log('\n================ DEMO CREDENTIALS ================');
    console.log('ADMIN:');
    console.log('  Email:    admin@careerconnect.org');
    console.log('  Password: AdminPassword123!');
    console.log('\nAPPROVED EMPLOYER (Bharat Precision):');
    console.log('  Email:    rajesh.malhotra@bharatprecision.in');
    console.log('  Password: EmployerPassword123!');
    console.log('\nPENDING EMPLOYER (Awaiting Admin Approval):');
    console.log('  Email:    anand@gujaratdiesellogistics.com');
    console.log('  Password: EmployerPassword123!');
    console.log('\nSTUDENT (Rahul Sharma - Electrician):');
    console.log('  Email:    rahul.sharma@example.com');
    console.log('  Password: StudentPassword123!');
    console.log('\nSTUDENT (Amit Kumar - Fitter):');
    console.log('  Email:    amit.kumar@example.com');
    console.log('  Password: StudentPassword123!');
    console.log('===================================================\n');
};

// Standalone CLI usage: `npm run seed`
const seedDatabase = async () => {
  try {
    await connectDB();
    await seedData();
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    await disconnectDB();
    process.exit(1);
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = { seedData };
