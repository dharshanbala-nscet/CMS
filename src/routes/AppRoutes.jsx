import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoginPage } from "../pages/LoginPage";
import { DashboardPage } from "../pages/DashboardPage";
import { PlaceholderPage } from "../pages/PlaceholderPage";
import { FacultyProfilePage } from "../pages/FacultyProfilePage";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { StudentMasterPage } from "../pages/StudentMasterPage";
import { AttendancePage } from "../pages/AttendancePage";
import { TimetablePage } from "../pages/TimetablePage";
import { ExamsResultsPage } from "../pages/ExamsResultsPage";
import { FeesPage } from "../pages/FeesPage";
import { AcademicsPage } from "../pages/AcademicsPage";
import { StudentProfilePage } from "../pages/StudentProfilePage";
import { AnnouncementsPage } from "../pages/AnnouncementsPage";
import { DepartmentsPage } from "../pages/DepartmentsPage";
import { ReportsPage } from "../pages/ReportsPage";
import { PrincipalDashboardPage } from "../pages/PrincipalDashboardPage";
import { StudentsDirectoryPage } from "../pages/StudentsDirectoryPage";
import { AdminProfilePage } from "../pages/AdminProfilePage";
import { PrincipalProfilePage } from "../pages/PrincipalProfilePage";
import { PaymentHistoryPage } from "../pages/PaymentHistoryPage";
import { FeeStructuresPage } from "../pages/FeeStructuresPage";
import { StudentLedgerPage } from "../pages/StudentLedgerPage";
import { DeptDuesPage } from "../pages/DeptDuesPage";
import { RemindersPage } from "../pages/RemindersPage";

// Protected Route wrapper component
const ProtectedRoute = ({ allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-brand-bgNeutral">
        <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={`/${user.role}`} replace />;
  }

  return <RoutesWrapper />;
};

// Sub-router output
const RoutesWrapper = () => {
  return <React.Fragment />;
};

export const AppRoutes = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      {/* Public Login Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Faculty Protected Routes */}
      <Route
        path="/faculty/*"
        element={
          <ProtectedRouteWrapper allowedRoles={["faculty"]}>
            <Routes>
              <Route
                path="/"
                element={
                  <DashboardLayout
                    pageTitle="Faculty Dashboard"
                    subTitle="Welcome back! Here's your academic overview for today"
                  >
                    <DashboardPage />
                  </DashboardLayout>
                }
              />
              
              <Route
                path="profile"
                element={
                  <DashboardLayout
                    pageTitle="Faculty Profile"
                    subTitle="View and edit your personal details"
                  >
                    <FacultyProfilePage />
                  </DashboardLayout>
                }
              />
              <Route
                path="announcement"
                element={
                  <DashboardLayout
                    pageTitle="Announcements & Circulars"
                    subTitle="Publish and review notifications"
                  >
                    <AnnouncementsPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="reports"
                element={
                  <DashboardLayout
                    pageTitle="Academic Reports"
                    subTitle="Generate statistical student metrics"
                  >
                    <ReportsPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="payment-history"
                element={
                  <DashboardLayout
                    pageTitle="Payment History"
                    subTitle="Global student transaction registry"
                  >
                    <PaymentHistoryPage readOnly={true} />
                  </DashboardLayout>
                }
              />
              <Route
                path="reminders"
                element={
                  <DashboardLayout
                    pageTitle="Send Reminders"
                    subTitle="Post due balance notifications to student portals"
                  >
                    <RemindersPage />
                  </DashboardLayout>
                }
              />
              
              {/* Fallback under /faculty */}
              <Route path="*" element={<Navigate to="/faculty" replace />} />
            </Routes>
          </ProtectedRouteWrapper>
        }
      />
      {/* Principal Protected Routes */}
      <Route
        path="/principal/*"
        element={
          <ProtectedRouteWrapper allowedRoles={["principal"]}>
            <Routes>
              <Route
                path="/"
                element={
                  <DashboardLayout
                    pageTitle="Principal Dashboard"
                    subTitle="Executive overview of institution metrics"
                  >
                    <PrincipalDashboardPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="profile"
                element={
                  <DashboardLayout
                    pageTitle="Principal Profile"
                    subTitle="View and edit your personal details"
                  >
                    <PrincipalProfilePage />
                  </DashboardLayout>
                }
              />
              <Route
                path="departments"
                element={
                  <DashboardLayout
                    pageTitle="Departments Overview"
                    subTitle="Academic branch metrics and status"
                  >
                    <DepartmentsPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="faculty"
                element={
                  <DashboardLayout
                    pageTitle="Faculty Analytics"
                    subTitle="Staff distribution and performance"
                  >
                    <PlaceholderPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="students"
                element={
                  <DashboardLayout
                    pageTitle="Student Analytics"
                    subTitle="Enrollment and demographic metrics"
                  >
                    <StudentsDirectoryPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="reports"
                element={
                  <DashboardLayout
                    pageTitle="Executive Reports"
                    subTitle="Institution-wide analytics and audits"
                  >
                    <ReportsPage />
                  </DashboardLayout>
                }
              />
              {/* Fallback under /principal */}
              <Route path="*" element={<Navigate to="/principal" replace />} />
            </Routes>
          </ProtectedRouteWrapper>
        }
      />

      {/* Admin Protected Routes */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRouteWrapper allowedRoles={["admin"]}>
            <Routes>
              <Route
                path="/"
                element={
                  <DashboardLayout
                    pageTitle="Admin Dashboard"
                    subTitle="Welcome back! Here's your administrative overview for today"
                  >
                    <DashboardPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="profile"
                element={
                  <DashboardLayout
                    pageTitle="Admin Profile"
                    subTitle="View and manage system administrator details"
                  >
                    <AdminProfilePage />
                  </DashboardLayout>
                }
              />
              <Route
                path="master-sheet"
                element={
                  <DashboardLayout
                    pageTitle="Student & Fee Master"
                    subTitle="Comprehensive spreadsheet for student fee ledger tracking"
                  >
                    <StudentMasterPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="students"
                element={
                  <DashboardLayout
                    pageTitle="Student Directory"
                    subTitle="Manage admissions and student records"
                  >
                    <PlaceholderPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="faculty"
                element={
                  <DashboardLayout
                    pageTitle="Faculty Directory"
                    subTitle="Manage faculty registers and teaching slots"
                  >
                    <PlaceholderPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="departments"
                element={
                  <DashboardLayout
                    pageTitle="Departments & Courses"
                    subTitle="Configure departments and active syllabi"
                  >
                    <DepartmentsPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="attendance"
                element={
                  <DashboardLayout
                    pageTitle="Attendance Logs"
                    subTitle="Monitor campus-wide attendance stats"
                  >
                    <AttendancePage />
                  </DashboardLayout>
                }
              />
              <Route
                path="exams-results"
                element={
                  <DashboardLayout
                    pageTitle="Exams & Grading"
                    subTitle="Publish exam blocks and compile marks"
                  >
                    <ExamsResultsPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="fees"
                element={
                  <DashboardLayout
                    pageTitle="Fees Desk"
                    subTitle="Tuition invoices, templates, and balance sheets"
                  >
                    <FeesPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="fee-structures"
                element={
                  <DashboardLayout
                    pageTitle="Fee Structures"
                    subTitle="Define standard courses template fees"
                  >
                    <FeeStructuresPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="student-ledger"
                element={
                  <DashboardLayout
                    pageTitle="Student Ledger"
                    subTitle="Detailed individual student transaction history"
                  >
                    <StudentLedgerPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="dept-dues"
                element={
                  <DashboardLayout
                    pageTitle="Department Dues"
                    subTitle="Department-wise pending dues summary list"
                  >
                    <DeptDuesPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="reminders"
                element={
                  <DashboardLayout
                    pageTitle="Send Reminders"
                    subTitle="Post due balance notifications to student portals"
                  >
                    <RemindersPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="payment-history"
                element={
                  <DashboardLayout
                    pageTitle="Payment History"
                    subTitle="Global student transaction registry"
                  >
                    <PaymentHistoryPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="library"
                element={
                  <DashboardLayout
                    pageTitle="Digital Library"
                    subTitle="Manage book inventory and checkouts"
                  >
                    <PlaceholderPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="timetable"
                element={
                  <DashboardLayout
                    pageTitle="Timetable Config"
                    subTitle="Configure master slot schedules"
                  >
                    <TimetablePage />
                  </DashboardLayout>
                }
              />
              <Route
                path="notices"
                element={
                  <DashboardLayout
                    pageTitle="Notice Board"
                    subTitle="Publish and broadcast circular letters"
                  >
                    <AnnouncementsPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="reports"
                element={
                  <DashboardLayout
                    pageTitle="System Audits & Reports"
                    subTitle="Generate analytics and database logs"
                  >
                    <ReportsPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="change-password"
                element={
                  <DashboardLayout
                    pageTitle="Security Settings"
                    subTitle="Update administrative password"
                  >
                    <PlaceholderPage />
                  </DashboardLayout>
                }
              />
              {/* Fallback under /admin */}
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </ProtectedRouteWrapper>
        }
      />

      {/* Student Protected Routes */}
      <Route
        path="/student/*"
        element={
          <ProtectedRouteWrapper allowedRoles={["student"]}>
            <Routes>
              <Route
                path="/"
                element={<Navigate to="/student/profile" replace />}
              />
              <Route
                path="profile"
                element={
                  <DashboardLayout
                    pageTitle="My Profile"
                    subTitle="Personal information and fee details"
                  >
                    <StudentProfilePage />
                  </DashboardLayout>
                }
              />
              <Route
                path="timetable"
                element={
                  <DashboardLayout
                    pageTitle="Class Timetable"
                    subTitle="Weekly scheduled classes and locations"
                  >
                    <TimetablePage />
                  </DashboardLayout>
                }
              />
              <Route
                path="attendance"
                element={
                  <DashboardLayout
                    pageTitle="Attendance Summary"
                    subTitle="Check subject-wise attendance logs"
                  >
                    <AttendancePage />
                  </DashboardLayout>
                }
              />
              <Route
                path="academics"
                element={
                  <DashboardLayout
                    pageTitle="Academics & Syllabus"
                    subTitle="Check course materials and milestones"
                  >
                    <AcademicsPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="assessments"
                element={
                  <DashboardLayout
                    pageTitle="Assessments & Grades"
                    subTitle="View test grades and assignments"
                  >
                    <ExamsResultsPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="fees"
                element={
                  <DashboardLayout
                    pageTitle="Fees Desk"
                    subTitle="Tuition invoices and payments history"
                  >
                    <FeesPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="library"
                element={
                  <DashboardLayout
                    pageTitle="Digital Library"
                    subTitle="Search book inventory and current hold statuses"
                  >
                    <PlaceholderPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="announcement"
                element={
                  <DashboardLayout
                    pageTitle="Announcements & Circulars"
                    subTitle="Notice boards and official broadcasts"
                  >
                    <AnnouncementsPage />
                  </DashboardLayout>
                }
              />
              <Route
                path="change-password"
                element={
                  <DashboardLayout
                    pageTitle="Security Settings"
                    subTitle="Update student account password"
                  >
                    <PlaceholderPage />
                  </DashboardLayout>
                }
              />
              {/* Fallback under /student */}
              <Route path="*" element={<Navigate to="/student" replace />} />
            </Routes>
          </ProtectedRouteWrapper>
        }
      />

      {/* Root/Index routing redirects */}
      <Route
        path="/"
        element={
          isAuthenticated && user ? (
            <Navigate to={`/${user.role}`} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Fallback redirect to index */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

// Route security gate component
const ProtectedRouteWrapper = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-brand-bgNeutral">
        <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={`/${user.role}`} replace />;
  }

  return children;
};
