import React from "react";
import { useAuth } from "../context/AuthContext";
import { 
  User, 
  Mail, 
  Building2, 
  ShieldCheck, 
  Phone, 
  Calendar,
  MapPin
} from "lucide-react";

export const AdminProfilePage = () => {
  const { user } = useAuth();

  const adminData = {
    employeeId: "ADM-001",
    joiningDate: "01 Jan, 2015",
    phone: "+91 98765 11111",
    email: user?.email || "admin@nscet.org",
    address: "Administrative Block, NSCET Campus, Theni, Tamil Nadu",
    roleDetails: "System Administrator",
    accessLevel: "Super Admin",
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-8">
      {/* ─── Profile Header ─── */}
      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-maroon/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start relative z-10">
          <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-brand-maroon to-brand-darkMaroon text-white flex items-center justify-center text-5xl font-bold shadow-xl border-4 border-white shrink-0">
            {user?.initials || "A"}
          </div>
          
          <div className="flex-1 text-center md:text-left space-y-3">
            <h1 className="text-3xl font-serif font-bold text-gray-900">{user?.name || "System Admin"}</h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-gold/20 text-yellow-800 text-sm font-bold rounded-lg border border-brand-gold/30">
                <ShieldCheck size={14} />
                {adminData.roleDetails}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-700 text-sm font-semibold rounded-lg border border-gray-200">
                <Building2 size={14} />
                Administration
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-700 text-sm font-semibold rounded-lg border border-gray-200">
                <User size={14} />
                ID: {adminData.employeeId}
              </span>
            </div>
            <p className="text-gray-500 max-w-2xl leading-relaxed mt-2 text-sm">
              Manages IT infrastructure, user accounts, and platform administration. Ensures smooth digital operations across the campus.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ─── Contact Information ─── */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col gap-6">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Mail className="text-brand-maroon" size={20} />
            Contact Details
          </h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-gray-50 rounded-lg text-gray-400">
                <Mail size={16} />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-semibold mb-0.5">Email Address</p>
                <p className="text-sm font-medium text-gray-900">{adminData.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 bg-gray-50 rounded-lg text-gray-400">
                <Phone size={16} />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-semibold mb-0.5">Phone Number</p>
                <p className="text-sm font-medium text-gray-900">{adminData.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 bg-gray-50 rounded-lg text-gray-400">
                <MapPin size={16} />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-semibold mb-0.5">Office Address</p>
                <p className="text-sm font-medium text-gray-900 leading-snug">{adminData.address}</p>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Role Information ─── */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col gap-6">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <ShieldCheck className="text-brand-maroon" size={20} />
            System Role Details
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-4 border border-gray-100 rounded-2xl bg-gray-50/50">
              <p className="text-xs text-gray-500 font-semibold mb-1">Access Level</p>
              <p className="text-base font-bold text-brand-maroon">{adminData.accessLevel}</p>
            </div>
            
            <div className="p-4 border border-gray-100 rounded-2xl bg-gray-50/50">
              <p className="text-xs text-gray-500 font-semibold mb-1">Date of Joining</p>
              <div className="flex items-center gap-2 text-gray-900 font-bold">
                <Calendar size={16} className="text-gray-400" />
                {adminData.joiningDate}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
