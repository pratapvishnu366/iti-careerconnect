# ITI CareerConnect
### ITI Apprenticeship & Trade Job Matching Portal

> **"Connecting Skills with Opportunities."**

ITI CareerConnect is a full-stack vocational employment platform that connects certified ITI students, diploma holders, and skilled technicians with workshops, factories, manufacturing plants, and employers offering apprenticeships and technical jobs.

---

## 1. Technology Stack

- **Frontend:**
  - React.js 18 with Vite
  - Tailwind CSS 3.4
  - React Router DOM 6
  - Axios for REST API communication
  - Lucide React icons
  - Recharts for dashboard analytics and visualizations
- **Backend:**
  - Node.js & Express.js
  - RESTful APIs with centralized error handling
  - Helmet for secure HTTP headers & CORS configuration
  - Express Rate Limiting on authentication endpoints
  - Morgan for request logging
- **Database:**
  - MongoDB Atlas with Mongoose schemas
  - Auto-fallback to embedded in-memory MongoDB for instant zero-configuration local testing & grading
  - Unique compound indexes (`{ student: 1, job: 1 }`) to prevent duplicate applications
  - Fast text and compound indexes for trade, location, and salary filtering
- **Authentication & Authorization:**
  - Secure bcrypt password hashing with salt
  - JSON Web Tokens (JWT) stored securely and transmitted via Authorization headers
  - Role-Based Access Control (`STUDENT`, `EMPLOYER`, `ADMIN`) enforced strictly on the backend
  - Employer approval requirement before job postings can go live
- **File Storage:**
  - Cloudinary integration for cloud storage of resumes, certificates, and logos
  - Built-in local fallback to `/uploads` directory so file uploads always work out-of-the-box even without external Cloudinary credentials

---

## 2. User Roles & Permissions

| Feature / Action | ITI Student | Employer / Workshop | Central Admin |
| :--- | :---: | :---: | :---: |
| Browse & search active vacancies | Yes | Yes | Yes |
| Apply for jobs & apprenticeships | Yes | No | No |
| Upload trade resume & NCVT/SCVT certificates | Yes | No | No |
| Track real-time application status | Yes | No | No |
| Save / bookmark jobs | Yes | No | No |
| Post technical jobs / apprenticeships | No | Yes (When Approved) | Yes |
| Review candidate profiles & download resumes | No | Yes | Yes |
| Shortlist / Reject / Select candidates | No | Yes | Yes |
| Verify and approve employer registrations | No | No | Yes |
| Suspend / activate accounts | No | No | Yes |
| Platform moderation & analytics | No | No | Yes |

---

## 3. Project Structure

```
Job Portal/
├── backend/
│   ├── config/
│   │   ├── db.js             # MongoDB connection with in-memory fallback
│   │   └── cloudinary.js     # Cloudinary upload handler with local disk fallback
│   ├── controllers/
│   │   ├── authController.js         # Student & Employer registration, Login, JWT
│   │   ├── studentController.js      # Student profile, resume, certificates, dashboard stats
│   │   ├── employerController.js     # Employer profile, job management, candidate shortlisting
│   │   ├── jobController.js          # CRUD operations, searching, filtering, pagination
│   │   ├── applicationController.js  # 1-Click apply, duplicate check, tracking, bookmarks
│   │   ├── adminController.js        # Approvals, user management, moderation, analytics
│   │   └── notificationController.js # Real-time in-app alerts and notifications
│   ├── middleware/
│   │   ├── authMiddleware.js         # JWT verification & token decoding
│   │   ├── roleMiddleware.js         # Role authorization & employer approval enforcement
│   │   ├── uploadMiddleware.js       # Multer file validation (PDF, DOC, Images)
│   │   └── errorMiddleware.js        # Centralized 404 and Error response handler
│   ├── models/
│   │   ├── User.js                   # Base user with role and status
│   │   ├── StudentProfile.js         # ITI trade, passing year, institute, skills, certificates
│   │   ├── EmployerProfile.js        # Company profile, industry type, verification state
│   │   ├── Job.js                    # Job title, trade, stipend, deadline, vacancies
│   │   ├── Application.js            # Unique student-job link, status timeline, notes
│   │   ├── SavedJob.js               # Bookmarked jobs
│   │   └── Notification.js           # In-app notifications
│   ├── routes/                       # Express REST API routes
│   ├── scripts/
│   │   ├── seed.js                   # Database seed script with 11 realistic Indian trade jobs
│   │   └── testWorkflows.js          # Automated end-to-end workflow & security test suite
│   ├── server.js                     # Express application entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/Navbar.jsx     # Responsive navbar with notifications & auth state
│   │   │   ├── common/Footer.jsx     # Vocational footer with trade directory
│   │   │   ├── common/ProtectedRoute.jsx # Role-based route guard
│   │   │   └── jobs/                 # JobCard, ApplyJobModal
│   │   ├── context/
│   │   │   ├── AuthContext.jsx       # Global auth state, login, register, logout
│   │   │   └── NotificationContext.jsx # In-app notification polling & read state
│   │   ├── pages/
│   │   │   ├── HomePage.jsx          # Hero search, popular trades, latest jobs, testimonials
│   │   │   ├── AboutPage.jsx         # Mission & NAPS guidelines
│   │   │   ├── ContactPage.jsx       # Helpdesk & regional offices
│   │   │   ├── auth/                 # Login, StudentRegister, EmployerRegister
│   │   │   ├── jobs/                 # JobListingPage, JobDetailsPage
│   │   │   ├── student/              # Student Dashboard, Profile, Resume, Applications
│   │   │   ├── employer/             # Employer Dashboard, Post Job, Manage, Shortlist
│   │   │   └── admin/                # Admin Dashboard, Approvals, Users, Moderation, Analytics
│   │   ├── services/api.js           # Axios instance with JWT interceptor
│   │   ├── App.jsx                   # React Router routing table
│   │   ├── main.jsx                  # React DOM entry point
│   │   └── index.css                 # Tailwind CSS styles
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── .env.example
├── README.md
└── package.json                      # Root convenience scripts
```

---

## 4. Quick Start & Local Execution

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation
From the root workspace directory, install dependencies for both backend and frontend:

```bash
npm run install:all
```
*(Or navigate into `backend` and `frontend` separately and run `npm install`)*

---

### Database Seeding
To populate the database with realistic sample opportunities across Delhi NCR, Pune, Chennai, Bengaluru, Ahmedabad, etc.:

```bash
npm run seed
```

This populates:
- Central Administrator account
- Approved and Pending Employer profiles (Bharat Precision, Apex Auto, etc.)
- ITI Students with filled profiles (Electrician, Fitter, Welder, Electronics Mechanic, etc.)
- 11 Realistic Trade Jobs & Apprenticeships (Electrician, Fitter, Welder, CNC Operator, Diesel Mechanic, etc.)
- Applications in various statuses (Under Review, Shortlisted, Selected)
- In-app notification alerts

---

### Demo Login Credentials

For quick evaluation, test credentials are also available via **1-Click Quick Fill buttons** on the `/login` page:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Central Admin** | `admin@careerconnect.org` | `AdminPassword123!` | Full moderation, approvals & analytics access |
| **Approved Employer** | `rajesh.malhotra@bharatprecision.in` | `EmployerPassword123!` | Bharat Precision Engineering Works (Can post & manage jobs) |
| **Pending Employer** | `anand@gujaratdiesellogistics.com` | `EmployerPassword123!` | Gujarat Heavy Haul (Awaiting Admin review) |
| **ITI Student (Electrician)** | `rahul.sharma@example.com` | `StudentPassword123!` | Complete profile with resume and active applications |
| **ITI Student (Fitter)** | `amit.kumar@example.com` | `StudentPassword123!` | Fitter apprentice candidate |

---

### Running the Application

1. **Start Backend Server:**
   ```bash
   npm run backend
   ```
   *Runs on `http://localhost:5001` (Auto-seeds if database is empty!)*

2. **Start Frontend Development Server (in a separate terminal):**
   ```bash
   npm run frontend
   ```
   *Runs on `http://localhost:5173` with proxy configured to backend port 5001.*

Open `http://localhost:5173` in your browser.

---

## 5. Automated Testing & Verification

Run the comprehensive end-to-end workflow and security test suite:

```bash
npm test
```

Verifies:
- Password hashing with bcrypt
- Invalid password rejection
- Student registration & profile completeness calculation
- Employer registration requiring admin approval
- Job posting authorization gates
- 1-Click job application submission
- Unique compound index duplicate prevention
- Application status progression (Applied -> Under Review -> Shortlisted -> Selected)
- Automatic in-app notification dispatch to candidates
- Saved jobs bookmarking
- Automatic deadline filtering (preventing expired job applications)

---

## 6. REST API Reference

### Authentication
- `POST /api/auth/register-student` - Register student candidate
- `POST /api/auth/register-employer` - Register employer account (defaults to pending approval)
- `POST /api/auth/login` - Authenticate user & issue JWT
- `GET /api/auth/me` - Get current authenticated user profile
- `PUT /api/auth/update-password` - Update account password

### Student APIs
- `GET /api/students/profile` - Get student's vocational profile
- `PUT /api/students/profile` - Update trade, institute, education, skills
- `POST /api/students/resume` - Upload candidate resume (PDF/DOC)
- `POST /api/students/certificates` - Attach NCVT/SCVT marksheet or trade certificate
- `POST /api/students/photo` - Upload student profile picture
- `GET /api/students/dashboard-stats` - Get metrics (Applied, In Review, Shortlisted, Selected)

### Job Listings & Search
- `GET /api/jobs` - Search and filter jobs (trade, city, jobType, stipend, experience, sort, pagination)
- `GET /api/jobs/:id` - Detailed job view with related openings
- `POST /api/jobs` - Post a new vacancy (Approved Employers only)
- `PUT /api/jobs/:id` - Edit vacancy (Owner Employer or Admin)
- `DELETE /api/jobs/:id` - Close or remove vacancy (Owner Employer or Admin)

### Applications
- `POST /api/applications` - 1-Click job application submission
- `GET /api/applications/my` - Student application history & live status tracking
- `GET /api/applications/:id` - View single application details
- `POST /api/applications/save-job/:jobId` - Bookmark or remove saved job
- `GET /api/applications/saved-jobs` - Get student's bookmarked jobs

### Employer APIs
- `GET /api/employers/profile` - Company profile details
- `PUT /api/employers/profile` - Update company details & address
- `POST /api/employers/logo` - Upload company logo image
- `GET /api/employers/dashboard-stats` - Recruitment metrics & recent applications
- `GET /api/employers/my-jobs` - List all vacancies posted by employer
- `GET /api/employers/applications` - Review candidate applications with filter by job/status
- `PATCH /api/employers/applications/:id/status` - Update status (Review, Shortlist, Select, Reject)

### Admin APIs
- `GET /api/admin/dashboard` - Platform statistics & funnel analytics
- `GET /api/admin/employers` - List all employers (approved & pending)
- `PATCH /api/admin/employers/:id/approval` - Approve or reject employer registration
- `GET /api/admin/students` - List all students with search
- `PATCH /api/admin/users/:id/status` - Suspend or activate any user
- `GET /api/admin/jobs` - Moderate all platform job listings
- `PATCH /api/admin/jobs/:id/status` - Moderate / close / activate job
- `GET /api/admin/applications` - Audit all platform applications

### In-App Notifications
- `GET /api/notifications` - Get user notifications with unread count
- `PATCH /api/notifications/:id/read` - Mark notification as read
- `PATCH /api/notifications/read-all` - Mark all notifications as read

---

## 7. Production Deployment Instructions

### Database (MongoDB Atlas)
1. Create a free M0 cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and whitelist IP `0.0.0.0/0`.
3. Copy your connection string into `backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/iti_careerconnect?retryWrites=true&w=majority
   ```

### Backend (Render)
1. Push the repository to GitHub.
2. In [Render Dashboard](https://dashboard.render.com), create a new **Web Service**.
3. Set **Root Directory** to `backend`.
4. Set **Build Command** to `npm install`.
5. Set **Start Command** to `node server.js`.
6. Add Environment Variables:
   - `MONGODB_URI`: Your MongoDB Atlas URI
   - `JWT_SECRET`: A long random secret string
   - `FRONTEND_URL`: URL of your deployed frontend (e.g. `https://iti-careerconnect.vercel.app`)
   - `NODE_ENV`: `production`

### Frontend (Vercel)
1. In [Vercel Dashboard](https://vercel.com), import your repository.
2. Set **Root Directory** to `frontend`.
3. Framework Preset: **Vite**.
4. Set Build Command: `npm run build`.
5. Set Output Directory: `dist`.
6. Add Environment Variable:
   - `VITE_API_URL`: Your Render backend URL + `/api` (e.g. `https://iti-careerconnect-api.onrender.com/api`)
7. Deploy!

---

## 8. License
Developed for ITI & Vocational Employment Promotion. All rights reserved.
