import React, { useState } from "react";
import {
  Users,
  Search,
  Filter,
  Download,
  GraduationCap,
  MoreVertical,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Eye,
  Edit
} from "lucide-react";
import { studentsDirectoryData } from "../data/studentsDirectoryData";

export const StudentsDirectoryPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");

  const filteredStudents = studentsDirectoryData.filter((student) => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.rollNo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = deptFilter === "All" || student.department === deptFilter;
    const matchesYear = yearFilter === "All" || student.year === yearFilter;
    return matchesSearch && matchesDept && matchesYear;
  });

  const getStatusBadge = (status) => {
    switch(status) {
      case "Active":
        return <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100"><CheckCircle2 size={12}/> Active</span>;
      case "Warning":
        return <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-orange-50 text-orange-700 text-xs font-bold border border-orange-100"><AlertTriangle size={12}/> Warning</span>;
      case "Suspended":
        return <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-red-50 text-red-700 text-xs font-bold border border-red-100"><XCircle size={12}/> Suspended</span>;
      default:
        return <span className="px-2 py-1 rounded bg-gray-50 text-gray-700 text-xs font-bold border border-gray-100">{status}</span>;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-8">
      {/* ─── Header Section ─── */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-brand-maroon to-brand-darkMaroon" />
        
        <div className="flex items-center gap-4 pl-2">
          <div className="p-3 bg-brand-maroon/10 text-brand-maroon rounded-xl">
            <Users size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Student Directory</h2>
            <p className="text-sm text-gray-500 mt-1">
              Browse, filter, and manage all student records
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search roll no, name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-maroon/20 focus:border-brand-maroon transition-all"
            />
          </div>
          
          <div className="relative">
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-maroon/20 focus:border-brand-maroon cursor-pointer"
            >
              <option value="All">All Departments</option>
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="IT">IT</option>
              <option value="MECH">MECH</option>
              <option value="CIVIL">CIVIL</option>
              <option value="AIDS">AIDS</option>
            </select>
            <Filter size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-maroon/20 focus:border-brand-maroon cursor-pointer"
            >
              <option value="All">All Years</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
            </select>
            <GraduationCap size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          <button className="flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-sm font-bold rounded-xl shadow-sm hover:shadow hover:bg-black transition-all shrink-0 cursor-pointer">
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      {/* ─── Data Table ─── */}
      <div className="bg-white border border-gray-100 shadow-sm rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest whitespace-nowrap">Roll No</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest whitespace-nowrap">Student Name</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest whitespace-nowrap">Dept / Year</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest whitespace-nowrap text-center">CGPA</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest whitespace-nowrap text-center">Attendance</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest whitespace-nowrap">Status</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest whitespace-nowrap text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="border-b border-gray-50 hover:bg-rose-50/20 transition-colors">
                    <td className="py-4 px-6 text-sm font-bold text-gray-900 whitespace-nowrap">{student.rollNo}</td>
                    <td className="py-4 px-6 text-sm font-semibold text-gray-700 whitespace-nowrap">{student.name}</td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex px-2 py-0.5 rounded bg-brand-maroon/10 text-brand-maroon text-xs font-bold">{student.department}</span>
                        <span className="text-xs font-medium text-gray-500">{student.year}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm font-bold text-gray-800 text-center whitespace-nowrap">{student.cgpa}</td>
                    <td className="py-4 px-6 text-center whitespace-nowrap">
                      <span className={`text-sm font-bold ${
                        parseInt(student.attendance) < 75 ? 'text-red-600' : 'text-gray-800'
                      }`}>
                        {student.attendance}
                      </span>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      {getStatusBadge(student.status)}
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer" title="View Profile">
                          <Eye size={16} />
                        </button>
                        <button className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer" title="More Options">
                          <MoreVertical size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <Users size={32} className="text-gray-300 mb-3" />
                      <p className="text-sm font-semibold text-gray-600">No students found matching your criteria</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
