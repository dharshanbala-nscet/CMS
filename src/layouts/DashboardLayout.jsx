import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { NotificationToast } from "../components/NotificationToast";
import {
  LayoutDashboard,
  User,
  Calendar,
  CheckSquare,
  GraduationCap,
  ClipboardList,
  HeartHandshake,
  KeyRound,
  Megaphone,
  BarChart3,
  UserCog,
  FileText,
  Users,
  Building2,
  BookOpen,
  CreditCard,
  LogOut,
  ChevronRight,
  FileSpreadsheet
} from "lucide-react";

// Nav items configuration and mapping for each role
const NAV_CONFIG = {
  faculty: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/faculty" },
    { label: "Profile", icon: User, path: "/faculty/profile" },
    { label: "Timetable", icon: Calendar, path: "/faculty/timetable" },
    { label: "Attendance", icon: CheckSquare, path: "/faculty/attendance" },
    { label: "Academics", icon: GraduationCap, path: "/faculty/academics" },
    { label: "Assessments", icon: ClipboardList, path: "/faculty/assessments" },
    { label: "Counseling", icon: HeartHandshake, path: "/faculty/counseling" },
    { label: "Change Password", icon: KeyRound, path: "/faculty/change-password" },
    { label: "Announcement", icon: Megaphone, path: "/faculty/announcement" },
    { label: "Reports", icon: BarChart3, path: "/faculty/reports" },
    { label: "Timetable Mgmt", icon: Calendar, path: "/faculty/timetable-mgmt" },
    { label: "Class Incharge", icon: UserCog, path: "/faculty/class-incharge" },
    { label: "Leave Management", icon: FileText, path: "/faculty/leave-management" }
  ],
  admin: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/admin" },
    { label: "Student & Fee Master", icon: FileSpreadsheet, path: "/admin/master-sheet" },
    { label: "Students", icon: Users, path: "/admin/students" },
    { label: "Faculty", icon: UserCog, path: "/admin/faculty" },
    { label: "Departments", icon: Building2, path: "/admin/departments" },
    { label: "Attendance", icon: CheckSquare, path: "/admin/attendance" },
    { label: "Exams & Results", icon: ClipboardList, path: "/admin/exams-results" },
    { label: "Fees", icon: CreditCard, path: "/admin/fees" },
    { label: "Library", icon: BookOpen, path: "/admin/library" },
    { label: "Timetable", icon: Calendar, path: "/admin/timetable" },
    { label: "Notices", icon: Megaphone, path: "/admin/notices" },
    { label: "Reports", icon: BarChart3, path: "/admin/reports" },
    { label: "Change Password", icon: KeyRound, path: "/admin/change-password" }
  ],
  student: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/student" },
    { label: "Profile", icon: User, path: "/student/profile" },
    { label: "Timetable", icon: Calendar, path: "/student/timetable" },
    { label: "Attendance", icon: CheckSquare, path: "/student/attendance" },
    { label: "Academics", icon: GraduationCap, path: "/student/academics" },
    { label: "Assessments", icon: ClipboardList, path: "/student/assessments" },
    { label: "Fees", icon: CreditCard, path: "/student/fees" },
    { label: "Library", icon: BookOpen, path: "/student/library" },
    { label: "Announcement", icon: Megaphone, path: "/student/announcement" },
    { label: "Change Password", icon: KeyRound, path: "/student/change-password" }
  ]
};

export const DashboardLayout = ({ children, pageTitle, subTitle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showToast, setShowToast] = useState(false);

  // Trigger welcome toast only on mount/first dashboard load
  useEffect(() => {
    // Check if redirect came from login (we can check session storage or a state flag)
    const justLoggedIn = sessionStorage.getItem("nexus_just_logged_in");
    if (justLoggedIn) {
      setShowToast(true);
      sessionStorage.removeItem("nexus_just_logged_in");
    }
  }, []);

  if (!user) return null;

  const role = user.role;
  const navItems = NAV_CONFIG[role] || [];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-brand-bgNeutral overflow-hidden">
      {/* Toast Notification */}
      {showToast && <NotificationToast role={role} />}

      {/* Sidebar */}
      <aside className="w-[280px] bg-gradient-to-b from-brand-maroon to-brand-darkMaroon text-white flex flex-col shrink-0 relative shadow-2xl border-r border-brand-darkMaroon/50">
        
        {/* Sidebar Header: User Info Card */}
        <div className="p-6 border-b border-white/10 flex flex-col gap-3 shrink-0">
          <div className="flex items-center gap-3">
            {/* Avatar Badge */}
            <div className="w-12 h-12 rounded-full bg-white/10 border-2 border-brand-gold flex items-center justify-center font-bold text-lg text-brand-gold tracking-wider shrink-0 shadow-inner">
              {user.initials || "U"}
            </div>
            
            {/* User Meta */}
            <div className="overflow-hidden">
              <h4 className="font-serif font-bold text-sm tracking-wide truncate">
                {user.name}
              </h4>
              <p className="text-[9.5px] font-extrabold text-brand-gold tracking-widest uppercase mt-0.5">
                {user.designation}
              </p>
              <p className="text-[10px] text-white/60 font-medium tracking-wide truncate mt-0.5">
                {user.department}
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Sidebar Nav List */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-thin">
          {navItems.map((item) => {
            const Icon = item.icon;
            // Check if current path matches item path
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.label}
                to={item.path}
                className={`flex items-center gap-3.5 px-4 py-3 text-xs font-semibold tracking-wide rounded-xl transition-all duration-150 relative group ${
                  isActive
                    ? "bg-white/10 text-white font-bold"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                {/* Active Indicator Bar */}
                {isActive && (
                  <span className="absolute left-0 top-3 bottom-3 w-[3.5px] bg-brand-gold rounded-r-md" />
                )}

                <Icon size={17} className={isActive ? "text-brand-gold" : "text-white/60 group-hover:text-white/90"} />
                <span className="flex-1">{item.label}</span>
                <ChevronRight size={12} className={`opacity-0 group-hover:opacity-40 transition-opacity ${isActive ? "opacity-30 text-brand-gold" : ""}`} />
              </Link>
            );
          })}
        </nav>

        {/* Logout Pinned at the Bottom */}
        <div className="p-3 border-t border-white/10 shrink-0 bg-brand-darkMaroon/20">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3.5 px-4 py-3 text-xs font-bold tracking-wide rounded-xl text-rose-300 hover:bg-rose-950/40 hover:text-rose-200 transition-all duration-150"
          >
            <LogOut size={17} className="rotate-180" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header of Main Area */}
        <header className="bg-white border-b border-gray-100 py-6 px-8 flex justify-between items-center shrink-0">
          <div>
            <h1 className="font-serif text-2xl font-bold text-brand-darkMaroon tracking-wide mb-1">
              {pageTitle}
            </h1>
            <p className="text-xs text-gray-400 font-medium">
              {subTitle}
            </p>
          </div>
          
          {/* Subtle System Status Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-[10px] font-bold text-emerald-700 border border-emerald-100/60 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Academic Portal Active
          </div>
        </header>

        {/* Scrollable Page Body */}
        <section className="flex-1 overflow-y-auto p-8 scrollbar-thin">
          {children}
        </section>
      </main>
    </div>
  );
};
