import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public Pages
import HomePage from './pages/HomePage';
import JobListingPage from './pages/jobs/JobListingPage';
import JobDetailsPage from './pages/jobs/JobDetailsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import StudentRegisterPage from './pages/auth/StudentRegisterPage';
import EmployerRegisterPage from './pages/auth/EmployerRegisterPage';

// Student Dashboard Pages
import StudentDashboardLayout from './pages/student/StudentDashboardLayout';
import StudentOverview from './pages/student/StudentOverview';
import StudentProfilePage from './pages/student/StudentProfilePage';
import StudentResumePage from './pages/student/StudentResumePage';
import StudentApplicationsPage from './pages/student/StudentApplicationsPage';
import StudentSavedJobsPage from './pages/student/StudentSavedJobsPage';
import StudentNotificationsPage from './pages/student/StudentNotificationsPage';

// Employer Dashboard Pages
import EmployerDashboardLayout from './pages/employer/EmployerDashboardLayout';
import EmployerOverview from './pages/employer/EmployerOverview';
import EmployerProfilePage from './pages/employer/EmployerProfilePage';
import EmployerPostJobPage from './pages/employer/EmployerPostJobPage';
import EmployerManageJobsPage from './pages/employer/EmployerManageJobsPage';
import EmployerApplicationsPage from './pages/employer/EmployerApplicationsPage';
import EmployerShortlistedPage from './pages/employer/EmployerShortlistedPage';

// Admin Dashboard Pages
import AdminDashboardLayout from './pages/admin/AdminDashboardLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminApprovalsPage from './pages/admin/AdminApprovalsPage';
import AdminEmployersPage from './pages/admin/AdminEmployersPage';
import AdminStudentsPage from './pages/admin/AdminStudentsPage';
import AdminJobsPage from './pages/admin/AdminJobsPage';
import AdminApplicationsPage from './pages/admin/AdminApplicationsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <Navbar />

      <main className="flex-grow">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/jobs" element={<JobListingPage />} />
          <Route path="/jobs/:id" element={<JobDetailsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Authentication */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register-student" element={<StudentRegisterPage />} />
          <Route path="/register-employer" element={<EmployerRegisterPage />} />

          {/* Student Protected Portal */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentDashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentOverview />} />
            <Route path="dashboard" element={<StudentOverview />} />
            <Route path="profile" element={<StudentProfilePage />} />
            <Route path="resume" element={<StudentResumePage />} />
            <Route path="applications" element={<StudentApplicationsPage />} />
            <Route path="saved-jobs" element={<StudentSavedJobsPage />} />
            <Route path="notifications" element={<StudentNotificationsPage />} />
          </Route>

          {/* Employer Protected Portal */}
          <Route
            path="/employer"
            element={
              <ProtectedRoute allowedRoles={['EMPLOYER']}>
                <EmployerDashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<EmployerOverview />} />
            <Route path="dashboard" element={<EmployerOverview />} />
            <Route path="profile" element={<EmployerProfilePage />} />
            <Route path="post-job" element={<EmployerPostJobPage />} />
            <Route path="manage-jobs" element={<EmployerManageJobsPage />} />
            <Route path="applications" element={<EmployerApplicationsPage />} />
            <Route path="shortlisted" element={<EmployerShortlistedPage />} />
          </Route>

          {/* Admin Protected Portal */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="dashboard" element={<AdminOverview />} />
            <Route path="approvals" element={<AdminApprovalsPage />} />
            <Route path="employers" element={<AdminEmployersPage />} />
            <Route path="students" element={<AdminStudentsPage />} />
            <Route path="jobs" element={<AdminJobsPage />} />
            <Route path="applications" element={<AdminApplicationsPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
          </Route>

          {/* 404 Catch-All */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
