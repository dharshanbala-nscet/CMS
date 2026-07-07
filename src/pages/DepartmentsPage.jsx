import React, { useState } from "react";
import {
  Building2,
  Search,
  Plus,
  Users,
  GraduationCap,
  CalendarDays,
  MoreVertical,
  Edit2,
  Trash2
} from "lucide-react";
import { departmentsData } from "../data/departmentsData";

export const DepartmentsPage = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDepts = departmentsData.filter((dept) =>
    dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dept.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dept.hod.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fadeIn pb-8">
      {/* ─── Header Section ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-brand-maroon to-brand-darkMaroon" />
        
        <div className="flex items-center gap-4 pl-2">
          <div className="p-3 bg-brand-maroon/10 text-brand-maroon rounded-xl">
            <Building2 size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Departments</h2>
            <p className="text-sm text-gray-500 mt-1">
              Manage academic departments, HODs, and course structures
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search departments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-maroon/20 focus:border-brand-maroon transition-all"
            />
          </div>
          <button className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-brand-maroon to-brand-darkMaroon text-white text-sm font-bold rounded-xl shadow-sm hover:shadow transition-all shrink-0 cursor-pointer">
            <Plus size={16} />
            Add Department
          </button>
        </div>
      </div>

      {/* ─── Quick Stats ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Departments", value: departmentsData.length, icon: Building2 },
          { label: "Total Students", value: departmentsData.reduce((acc, curr) => acc + curr.studentCount, 0), icon: GraduationCap },
          { label: "Total Faculty", value: departmentsData.reduce((acc, curr) => acc + curr.facultyCount, 0), icon: Users }
        ].map((stat, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-brand-maroon/10 text-brand-maroon rounded-xl">
              <stat.icon size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-2xl font-extrabold text-gray-800">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* ─── Departments Grid ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredDepts.length > 0 ? (
          filteredDepts.map((dept) => (
            <div key={dept.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-brand-maroon/30 transition-all p-6 group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-maroon to-brand-darkMaroon flex items-center justify-center text-white font-extrabold shadow-sm">
                    {dept.code}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{dept.name}</h3>
                    <p className="text-xs font-semibold text-gray-500">HOD: <span className="text-gray-700">{dept.hod}</span></p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-gray-700 p-1 cursor-pointer">
                  <MoreVertical size={18} />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 py-4 border-t border-b border-gray-50 mb-4">
                <div className="text-center">
                  <p className="text-lg font-extrabold text-gray-800">{dept.facultyCount}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center justify-center gap-1 mt-0.5"><Users size={10}/> Faculty</p>
                </div>
                <div className="text-center border-l border-r border-gray-50">
                  <p className="text-lg font-extrabold text-gray-800">{dept.studentCount}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center justify-center gap-1 mt-0.5"><GraduationCap size={10}/> Students</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-extrabold text-gray-800">{dept.established}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center justify-center gap-1 mt-0.5"><CalendarDays size={10}/> Since</p>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wide uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {dept.status}
                </span>
                <div className="flex gap-2">
                  <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer" title="Edit">
                    <Edit2 size={16} />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer" title="Delete">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-1 lg:col-span-2 text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <Building2 size={32} className="mx-auto text-gray-300 mb-3" />
            <h3 className="text-lg font-bold text-gray-700">No departments found</h3>
            <p className="text-sm text-gray-400">Try adjusting your search query.</p>
          </div>
        )}
      </div>
    </div>
  );
};
