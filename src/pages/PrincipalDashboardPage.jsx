import React from "react";
import {
  Users,
  GraduationCap,
  Building2,
  TrendingUp,
  Award,
  BookOpen,
  PieChart as PieChartIcon,
  BarChart3,
  Calendar,
  AlertCircle
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";

// Mock Data for Principal Dashboard
const admissionData = [
  { year: "2022", students: 1200 },
  { year: "2023", students: 1350 },
  { year: "2024", students: 1420 },
  { year: "2025", students: 1580 },
  { year: "2026", students: 1750 }
];

const feeStatusData = [
  { name: "Collected", value: 85, color: "#10b981" },
  { name: "Pending", value: 12, color: "#f59e0b" },
  { name: "Defaulters", value: 3, color: "#ef4444" }
];

const departmentPerformance = [
  { name: "CSE", passPercentage: 92, placement: 88 },
  { name: "IT", passPercentage: 94, placement: 90 },
  { name: "AI&DS", passPercentage: 88, placement: 82 },
  { name: "EEE", passPercentage: 86, placement: 80 },
  { name: "ECE", passPercentage: 89, placement: 85 },
  { name: "CIVIL", passPercentage: 82, placement: 70 },
  { name: "MECH", passPercentage: 85, placement: 78 }
];

export const PrincipalDashboardPage = () => {
  return (
    <div className="space-y-6 animate-fadeIn pb-8">
      {/* ─── Top Stats Row ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Students", value: "3,480", icon: GraduationCap, trend: "+12% YoY" },
          { label: "Total Faculty", value: "142", icon: Users, trend: "+5 this sem" },
          { label: "Total Departments", value: "6", icon: Building2, trend: "Active" },
          { label: "Placement Rate", value: "87%", icon: Award, trend: "+3% from 2025" }
        ].map((stat, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-brand-maroon to-brand-darkMaroon opacity-50 group-hover:opacity-100 transition-opacity" />
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
                <h3 className="text-3xl font-extrabold text-gray-800 mt-1">{stat.value}</h3>
              </div>
              <div className="p-3 bg-brand-maroon/10 text-brand-maroon rounded-xl">
                <stat.icon size={20} />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md inline-flex">
              <TrendingUp size={12} />
              {stat.trend}
            </div>
          </div>
        ))}
      </div>

      {/* ─── Charts Section ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Admission Trends */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <BarChart3 size={20} className="text-brand-maroon" />
              Admission Trends (5 Yrs)
            </h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={admissionData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="students" fill="#7A1E1E" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fee Collection Status */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <PieChartIcon size={20} className="text-brand-maroon" />
              Fee Collection Status
            </h3>
          </div>
          <div className="h-64 w-full flex items-center">
            <ResponsiveContainer width="50%" height="100%">
              <PieChart>
                <Pie
                  data={feeStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {feeStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="w-1/2 flex flex-col gap-4 pl-4">
              {feeStatusData.map((stat, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stat.color }} />
                    <span className="text-sm font-semibold text-gray-600">{stat.name}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900">{stat.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ─── Bottom Section: Department Performance & Alerts ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dept Performance */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <BookOpen size={20} className="text-brand-maroon" />
              Department Performance Matrix
            </h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={departmentPerformance}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} domain={[60, 100]} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Line type="monotone" name="Pass %" dataKey="passPercentage" stroke="#7A1E1E" strokeWidth={3} dot={{ r: 4, fill: '#7A1E1E' }} activeDot={{ r: 6 }} />
                <Line type="monotone" name="Placement %" dataKey="placement" stroke="#eab308" strokeWidth={3} dot={{ r: 4, fill: '#eab308' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-1 rounded bg-brand-maroon" />
              <span className="text-xs font-semibold text-gray-500">Pass Percentage</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-1 rounded bg-yellow-500" />
              <span className="text-xs font-semibold text-gray-500">Placement Percentage</span>
            </div>
          </div>
        </div>

        {/* Priority Alerts */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <AlertCircle size={20} className="text-rose-600" />
            Priority Alerts
          </h3>
          <div className="space-y-4">
            {[
              { title: "NBA Accreditation Visit", time: "in 2 weeks", type: "urgent" },
              { title: "Semester Result Approval", time: "Pending", type: "high" },
              { title: "Faculty Shortage in MECH", time: "2 Vacancies", type: "normal" }
            ].map((alert, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex gap-3 hover:bg-white hover:shadow-sm hover:border-gray-200 transition-all cursor-pointer">
                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                  alert.type === 'urgent' ? 'bg-red-500' :
                  alert.type === 'high' ? 'bg-orange-500' : 'bg-blue-500'
                }`} />
                <div>
                  <h4 className="text-sm font-bold text-gray-800">{alert.title}</h4>
                  <p className="text-xs font-semibold text-gray-500 mt-1 flex items-center gap-1">
                    <Calendar size={12} />
                    {alert.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
