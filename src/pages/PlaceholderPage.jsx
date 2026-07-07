import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Hammer, ArrowLeft } from "lucide-react";

export const PlaceholderPage = () => {
  const { user } = useAuth();
  const location = useLocation();

  // Extract path segment to display which module is coming soon
  const pathParts = location.pathname.split("/");
  const lastSegment = pathParts[pathParts.length - 1];
  
  // Format the segment for reading (e.g. "timetable-mgmt" -> "Timetable Mgmt")
  const moduleName = lastSegment
    ? lastSegment
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    : "Module";

  const homePath = user ? `/${user.role}` : "/login";

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-12 shadow-sm flex flex-col items-center text-center justify-center min-h-[400px] animate-fadeIn">
      {/* Icon Chip */}
      <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-brand-gold mb-6 shadow-sm">
        <Hammer size={32} className="animate-bounce" />
      </div>

      {/* Main headings */}
      <h3 className="font-serif text-2xl font-bold text-gray-800 tracking-wide mb-2">
        {moduleName} Module Coming Soon
      </h3>
      <p className="text-xs text-gray-400 font-semibold max-w-md leading-relaxed mb-8">
        This screen is currently under active development. Our teams are building the data linkages for {moduleName} to provide a seamless campus administration experience.
      </p>

      {/* Action Button */}
      <Link
        to={homePath}
        className="px-5 py-3 bg-brand-maroon hover:bg-brand-darkMaroon text-white font-bold rounded-xl text-xs tracking-wide shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2 cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  );
};
