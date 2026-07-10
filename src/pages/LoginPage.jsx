import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { CampusLogo } from "../components/CampusLogo";
import { authService } from "../services/authService";
import {
  Users,
  Mail,
  Lock,
  User,
  Briefcase,
  Building,
  Loader2,
  AlertCircle
} from "lucide-react";

export const LoginPage = () => {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState("Faculty");
  const [email, setEmail] = useState("faculty@nscet.org");
  const [password, setPassword] = useState("password123");
  const [previewUser, setPreviewUser] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(`/${user.role}`);
    }
  }, [isAuthenticated, user, navigate]);

  // Fetch preview details and pre-fill email based on role selection
  useEffect(() => {
    let lowerRole = role.toLowerCase();
    
    // Set email pre-fills
    if (lowerRole === "admin") {
      setEmail("admin@nscet.org");
    } else if (lowerRole === "principal") {
      setEmail("principal@nscet.org");
    } else if (lowerRole === "faculty") {
      setEmail("faculty@nscet.org");
    } else if (lowerRole === "student") {
      setEmail("student@nscet.org");
    }
    
    // Fetch preview user details for the preview card
    authService.getPreviewDetails(lowerRole).then((data) => {
      setPreviewUser(data);
    });

    // Reset error when switching role
    setError("");
  }, [role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Call AuthContext login method
      await login(role, email, password);
      // Set session storage flag to trigger welcome toast
      sessionStorage.setItem("nexus_just_logged_in", "true");
      navigate(`/${role.toLowerCase()}`);
    } catch (err) {
      setError(err.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-white">
      
      {/* Left Panel: Maroon Gradient (approx 45% width on desktop) */}
      <div className="w-full lg:w-[45%] bg-gradient-to-b from-brand-maroon to-brand-darkMaroon flex flex-col justify-center items-center text-center p-12 text-white relative shadow-inner shrink-0">
        
        {/* Subtle background grids/patterns */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#C9A24B_1px,transparent_1px)] [background-size:16px_16px]" />
        
        {/* Campus Shield Emblem */}
        <div className="relative z-10">
          <CampusLogo size={145} />
        </div>

        {/* Brand Header */}
        <div className="relative z-10 mt-6 max-w-sm">
          <h2 className="font-serif text-4.5xl font-bold tracking-wide text-white drop-shadow-sm">
            Campus Nexus
          </h2>
          <div className="h-[2px] w-16 bg-brand-gold mx-auto my-3 rounded-full opacity-80" />
          <p className="text-white/70 text-[13px] leading-relaxed font-sans px-4">
            Education management system for students and faculty.
          </p>
        </div>
      </div>

      {/* Right Panel: Login Form (approx 55% width on desktop) */}
      <div className="w-full lg:w-[55%] flex flex-col justify-center items-center p-8 sm:p-12 lg:p-20 bg-brand-bgNeutral">
        {/* NSCET Header Banner */}
        <div className="mb-6 bg-white border border-gray-150 rounded-2xl p-2.5 shadow-md w-full max-w-[420px] flex justify-center">
          <img 
            src="/nscet-header.png" 
            alt="NSCET Header Banner" 
            className="w-full h-auto max-h-28 object-contain"
          />
        </div>

        <div className="w-full max-w-[420px] bg-white rounded-2xl border border-gray-100 p-8 sm:p-10 shadow-lg hover:shadow-xl transition-all duration-300">
          
          {/* Header */}
          <div className="mb-6">
            <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-gray-800 tracking-wide mb-1.5">
              Sign in to your account
            </h3>
            <p className="text-xs text-gray-400 font-semibold leading-relaxed">
              Select your role and enter your credentials.
            </p>
          </div>

          {/* Error Message banner */}
          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl flex items-start gap-2.5 text-xs font-semibold animate-shake">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Select Role */}
            <div className="space-y-1.5">
              <label htmlFor="role-select" className="text-xs font-bold text-gray-500 flex items-center gap-1.5">
                <Users size={14} className="text-gray-400" />
                Select Role
              </label>
              <div className="relative">
                <select
                  id="role-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  disabled={loading}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 bg-gray-50/50 hover:bg-gray-50 focus:border-brand-maroon focus:bg-white focus:outline-none transition-all duration-150 appearance-none cursor-pointer"
                >
                  <option value="Admin">Admin</option>
                  <option value="Principal">Principal</option>
                  <option value="Faculty">Faculty</option>
                  <option value="Student">Student</option>
                </select>
                {/* Custom Chevron icon */}
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                  </svg>
                </div>
              </div>
            </div>

            {/* Dynamic Preview Card */}
            {previewUser && (
              <div className="p-4 bg-[#FAF4F4] border border-[#F0E4E4] rounded-xl space-y-2.5 transition-all duration-300">
                <h4 className="text-[10px] font-extrabold text-brand-maroon tracking-wider uppercase flex items-center gap-1.5">
                  <User size={11} strokeWidth={2.5} />
                  User Details
                </h4>
                
                <div className="grid grid-cols-1 gap-1.5 text-[11px] font-semibold text-gray-700">
                  <div className="flex items-center gap-2">
                    <User size={13} className="text-gray-400 shrink-0" />
                    <span>Name: <strong className="text-gray-800">{previewUser.name}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail size={13} className="text-gray-400 shrink-0" />
                    <span>Email/ID: <strong className="text-gray-800">{previewUser.id}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Briefcase size={13} className="text-gray-400 shrink-0" />
                    <span>Designation: <strong className="text-gray-800">{previewUser.designation}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building size={13} className="text-gray-400 shrink-0" />
                    <span>Department: <strong className="text-gray-800">{previewUser.department}</strong></span>
                  </div>
                </div>
              </div>
            )}

            {/* Email Address */}
            <div className="space-y-1.5">
              <label htmlFor="email-input" className="text-xs font-bold text-gray-500 flex items-center gap-1.5">
                <Mail size={14} className="text-gray-400" />
                Email Address
              </label>
              <input
                id="email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 bg-gray-50/50 hover:bg-gray-50 focus:border-brand-maroon focus:bg-white focus:outline-none transition-all duration-150"
                placeholder={`${role.toLowerCase()}@nscet.org`}
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="password-input" className="text-xs font-bold text-gray-500 flex items-center gap-1.5">
                <Lock size={14} className="text-gray-400" />
                Password
              </label>
              <input
                id="password-input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 bg-gray-50/50 hover:bg-gray-50 focus:border-brand-maroon focus:bg-white focus:outline-none transition-all duration-150"
                placeholder="••••••••"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-brand-maroon hover:bg-brand-darkMaroon text-white font-bold rounded-xl text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 focus:outline-none disabled:opacity-85 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>

          </form>
        </div>
      </div>
      
    </div>
  );
};
