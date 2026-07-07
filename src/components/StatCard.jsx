import React from "react";
import {
  Users,
  UserCheck,
  DollarSign,
  TrendingUp,
  BookOpen,
  Calendar,
  Award,
  Clock,
  Percent,
  CreditCard,
  FileText,
  HelpCircle
} from "lucide-react";

// Icon mapping to safely load icons from strings
const iconMap = {
  Users,
  UserCheck,
  DollarSign,
  TrendingUp,
  BookOpen,
  Calendar,
  Award,
  Clock,
  Percent,
  CreditCard,
  FileText
};

export const StatCard = ({ label, value, caption, type = "blue", iconName }) => {
  const IconComponent = iconMap[iconName] || HelpCircle;

  // Determine Chip Color Style based on type
  let chipStyles = "bg-blue-50 text-blue-600 border border-blue-100";
  if (type === "green") {
    chipStyles = "bg-emerald-50 text-emerald-600 border border-emerald-100";
  } else if (type === "amber" || type === "gold") {
    chipStyles = "bg-amber-50 text-amber-600 border border-amber-100";
  } else if (type === "red" || type === "rose") {
    chipStyles = "bg-rose-50 text-rose-600 border border-rose-100";
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow duration-200 flex justify-between items-start">
      <div className="flex-1">
        {/* Metric Label */}
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-2">
          {label}
        </p>
        
        {/* Metric Value */}
        <h3 className="text-3xl font-extrabold text-gray-800 tracking-tight leading-none mb-1.5 font-sans">
          {value}
        </h3>

        {/* Metric Caption */}
        <p className="text-xs text-gray-400 font-medium">
          {caption}
        </p>
      </div>

      {/* Metric Icon Chip */}
      <div className={`p-2.5 rounded-xl flex items-center justify-center shrink-0 ${chipStyles}`}>
        <IconComponent size={20} strokeWidth={2} />
      </div>
    </div>
  );
};
