import React, { useState } from "react";
import {
  FileBarChart,
  Download,
  Filter,
  Calendar,
  Users,
  IndianRupee,
  Building2,
  FileSpreadsheet,
  FileDown,
  Printer
} from "lucide-react";

// Mock Data for Reports
const reportCategories = [
  {
    id: "fee-reports",
    title: "Fee & Financial Reports",
    icon: IndianRupee,
    description: "Generate statements for fee collection, dues, and department-wise revenue.",
    reports: [
      { id: "f1", name: "Daily Fee Collection Report", format: "Excel" },
      { id: "f2", name: "Department-wise Pending Dues", format: "PDF" },
      { id: "f3", name: "Scholarship Disbursement Log", format: "Excel" },
      { id: "f4", name: "Defaulters List (Tuition & Bus)", format: "PDF" }
    ]
  },
  {
    id: "academic-reports",
    title: "Academic & Student Reports",
    icon: Users,
    description: "Export student master data, attendance summaries, and result analytics.",
    reports: [
      { id: "a1", name: "Student Master Sheet (All Details)", format: "Excel" },
      { id: "a2", name: "Monthly Attendance Summary", format: "PDF" },
      { id: "a3", name: "Semester Results Analysis", format: "Excel" },
      { id: "a4", name: "Category-wise Admission Stats", format: "PDF" }
    ]
  },
  {
    id: "faculty-reports",
    title: "Faculty & Staff Reports",
    icon: Building2,
    description: "View staff workload, leave balances, and departmental metrics.",
    reports: [
      { id: "s1", name: "Faculty Workload & Timetable", format: "PDF" },
      { id: "s2", name: "Staff Leave Balance Summary", format: "Excel" },
      { id: "s3", name: "Department Performance Metrics", format: "PDF" }
    ]
  }
];

export const ReportsPage = () => {
  const [activeCategory, setActiveCategory] = useState("fee-reports");
  const [dateRange, setDateRange] = useState("this-month");
  
  // Dummy generate handler
  const handleGenerate = (reportName) => {
    alert(`Generating ${reportName}... This will download shortly.`);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-8">
      {/* ─── Header & Filters ─── */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-brand-maroon to-brand-darkMaroon" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4 pl-2">
            <div className="p-3 bg-brand-maroon/10 text-brand-maroon rounded-xl">
              <FileBarChart size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">System Reports</h2>
              <p className="text-sm text-gray-500 mt-1">
                Generate, download, and analyze institutional data
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="appearance-none pl-10 pr-10 py-2.5 text-sm font-semibold text-gray-700 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-maroon/20 focus:border-brand-maroon cursor-pointer"
              >
                <option value="today">Today</option>
                <option value="this-week">This Week</option>
                <option value="this-month">This Month</option>
                <option value="this-semester">Current Semester</option>
                <option value="custom">Custom Date Range</option>
              </select>
              <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <Filter size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            <button className="flex items-center gap-1.5 px-4 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-xl shadow-sm hover:shadow hover:bg-black transition-all shrink-0 cursor-pointer">
              <Printer size={16} />
              Print All
            </button>
          </div>
        </div>
      </div>

      {/* ─── Main Content ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Sidebar: Categories */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-2 mb-2">
            Report Categories
          </h3>
          {reportCategories.map((category) => {
            const Icon = category.icon;
            const isActive = activeCategory === category.id;
            
            return (
              <div 
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 ${
                  isActive 
                  ? 'bg-brand-maroon text-white border-brand-maroon shadow-md' 
                  : 'bg-white border-gray-100 text-gray-700 hover:border-brand-maroon/30 hover:shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2 rounded-lg ${isActive ? 'bg-white/20' : 'bg-gray-100'}`}>
                    <Icon size={18} className={isActive ? 'text-white' : 'text-brand-maroon'} />
                  </div>
                  <h4 className={`font-bold ${isActive ? 'text-white' : 'text-gray-800'}`}>
                    {category.title}
                  </h4>
                </div>
                <p className={`text-xs pl-[46px] ${isActive ? 'text-rose-100' : 'text-gray-500'}`}>
                  {category.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Right Section: Available Reports */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
              Available Reports
              <span className="text-xs font-semibold bg-gray-100 text-gray-500 px-2.5 py-1 rounded-lg">
                {dateRange.replace('-', ' ')}
              </span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reportCategories.find(c => c.id === activeCategory)?.reports.map((report) => {
                const isExcel = report.format === "Excel";
                const FormatIcon = isExcel ? FileSpreadsheet : FileDown;
                
                return (
                  <div 
                    key={report.id}
                    className="group border border-gray-100 rounded-xl p-4 hover:border-brand-maroon/30 hover:shadow-md hover:bg-rose-50/10 transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2.5 rounded-xl shrink-0 ${isExcel ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                        <FormatIcon size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-gray-800 mb-1 leading-tight group-hover:text-brand-maroon transition-colors">
                          {report.name}
                        </h4>
                        <span className={`inline-block text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded ${
                          isExcel ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          .{isExcel ? 'XLSX' : 'PDF'}
                        </span>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => handleGenerate(report.name)}
                      className="w-full mt-4 flex items-center justify-center gap-2 py-2 bg-gray-50 hover:bg-brand-maroon hover:text-white text-gray-600 text-xs font-bold rounded-lg border border-gray-100 hover:border-brand-maroon transition-all cursor-pointer"
                    >
                      <Download size={14} />
                      Generate & Download
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
