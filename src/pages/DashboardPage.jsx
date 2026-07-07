import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { dataService } from "../services/dataService";
import { StatCard } from "../components/StatCard";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle,
  AlertCircle,
  Megaphone,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Award,
  ChevronRight,
  FileText,
  FileCheck2,
  CalendarCheck
} from "lucide-react";

const DAYS_OF_WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
];

export const DashboardPage = () => {
  const { user } = useAuth();
  const role = user?.role || "faculty";

  const [kpis, setKpis] = useState([]);
  const [schedule, setSchedule] = useState(null);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Allow simulating different days of the week to show both filled and empty states
  const currentDayIndex = new Date().getDay();
  const [selectedDay, setSelectedDay] = useState(
    currentDayIndex === 0 || currentDayIndex === 6 ? 1 : currentDayIndex // default to Monday if weekend, else current weekday
  );

  // Load KPIs, Notices, and Schedule
  useEffect(() => {
    if (!role) return;

    setLoading(true);
    const fetchData = async () => {
      try {
        const [kpiRes, noticeRes, scheduleRes] = await Promise.all([
          dataService.getKPIs(role),
          dataService.getNotices(role),
          dataService.getSchedule(role, selectedDay)
        ]);
        setKpis(kpiRes);
        setNotices(noticeRes);
        setSchedule(scheduleRes);
      } catch (err) {
        console.error("Error loading dashboard data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [role, selectedDay]);

  if (loading && kpis.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-semibold text-gray-500">Loading dashboard...</span>
      </div>
    );
  }

  // Get current day name
  const dayName = DAYS_OF_WEEK[selectedDay];

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Simulation Controls - Day Selector */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-gold animate-ping" />
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Simulate Day of Timetable:
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 justify-center">
          {DAYS_OF_WEEK.map((day, idx) => {
            const isToday = idx === currentDayIndex;
            const isSelected = idx === selectedDay;
            return (
              <button
                key={day}
                onClick={() => setSelectedDay(idx)}
                className={`px-3 py-1.5 text-[10px] font-bold rounded-lg tracking-wide transition-all cursor-pointer ${
                  isSelected
                    ? "bg-brand-maroon text-white shadow-sm"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                } ${isToday ? "border border-brand-gold/50" : ""}`}
              >
                {day.substring(0, 3)} {isToday ? "(Today)" : ""}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => (
          <StatCard
            key={idx}
            label={kpi.label}
            value={kpi.value}
            caption={kpi.caption}
            type={kpi.type}
            iconName={kpi.iconName}
          />
        ))}
      </div>

      {/* Two-Column Feature Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Panel: Wider Schedule Card (8 cols) */}
        <div className="lg:col-span-8 flex">
          {schedule ? (
            /* FILLED STATE: Render next session details */
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow duration-200 w-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
                  <span className="text-[10px] font-extrabold text-brand-maroon bg-rose-50 border border-rose-100 px-2.5 py-1 rounded-md tracking-wider uppercase">
                    Next Scheduled Session
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 font-semibold">
                    <Calendar size={14} className="text-gray-400" />
                    <span>{dayName}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-gray-800 tracking-wide mb-1">
                      {schedule.subject}
                    </h2>
                    <span className="inline-block text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded uppercase tracking-widest">
                      Code: {schedule.code}
                    </span>
                  </div>

                  {/* Course specifics grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="flex items-center gap-3 text-xs text-gray-600 font-medium">
                      <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100/60 flex items-center justify-center text-gray-500 shrink-0">
                        <Clock size={16} />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Timing</p>
                        <p className="font-semibold text-gray-700">{schedule.time}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-600 font-medium">
                      <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100/60 flex items-center justify-center text-gray-500 shrink-0">
                        <MapPin size={16} />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Location</p>
                        <p className="font-semibold text-gray-700">{schedule.room}</p>
                      </div>
                    </div>

                    {role !== "student" ? (
                      <div className="flex items-center gap-3 text-xs text-gray-600 font-medium">
                        <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100/60 flex items-center justify-center text-gray-500 shrink-0">
                          <Users size={16} />
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Target Batch</p>
                          <p className="font-semibold text-gray-700">{schedule.batch}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 text-xs text-gray-600 font-medium">
                        <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100/60 flex items-center justify-center text-gray-500 shrink-0">
                          <Users size={16} />
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Instructor</p>
                          <p className="font-semibold text-gray-700">{schedule.instructor}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-3 text-xs text-gray-600 font-medium">
                      <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100/60 flex items-center justify-center text-gray-500 shrink-0">
                        {role === "faculty" ? <FileCheck2 size={16} /> : <BookOpen size={16} />}
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                          {role === "faculty" ? "Attendance" : "Today's Topic"}
                        </p>
                        <p className="font-semibold text-gray-700 truncate max-w-[200px]">
                          {role === "faculty"
                            ? schedule.attendanceMarked
                              ? "Marked (Completed)"
                              : "Not Marked"
                            : schedule.topics || "General Lecture"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action row at bottom */}
              <div className="border-t border-gray-100 pt-5 mt-6 flex justify-between items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${schedule.attendanceMarked || role === "student" ? "bg-emerald-500" : "bg-amber-500 animate-pulse"}`} />
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    {role === "faculty"
                      ? schedule.attendanceMarked
                        ? "Session Completed"
                        : "Requires Action"
                      : "Syllabus Tracked"}
                  </span>
                </div>
                
                {role === "faculty" && !schedule.attendanceMarked && (
                  <button className="px-4 py-2 bg-brand-maroon hover:bg-brand-darkMaroon text-white font-bold rounded-lg text-xs tracking-wide shadow-sm hover:shadow transition-all flex items-center gap-1.5 cursor-pointer">
                    <span>Mark Attendance</span>
                    <ArrowRight size={13} />
                  </button>
                )}
                
                {role === "student" && (
                  <button className="px-4 py-2 border border-brand-maroon/20 hover:border-brand-maroon hover:bg-rose-50 text-brand-maroon font-bold rounded-lg text-xs tracking-wide transition-all flex items-center gap-1.5 cursor-pointer">
                    <span>View Materials</span>
                    <ChevronRight size={13} />
                  </button>
                )}

                {role === "admin" && (
                  <button className="px-4 py-2 bg-brand-maroon hover:bg-brand-darkMaroon text-white font-bold rounded-lg text-xs tracking-wide shadow-sm hover:shadow transition-all flex items-center gap-1.5 cursor-pointer">
                    <span>Log Audit Details</span>
                    <ArrowRight size={13} />
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* EMPTY STATE: No classes today layout */
            <div className="bg-gradient-to-br from-[#FAF5F5] to-[#FAFAF8] rounded-2xl border-2 border-dashed border-rose-200/60 p-8 shadow-sm flex flex-col justify-center items-center text-center w-full min-h-[300px]">
              {/* Badge Icon Circle */}
              <div className="relative mb-4">
                <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center border border-rose-100 shadow-md">
                  <Calendar size={28} className="text-[#A25F5F]" />
                </div>
                {/* Green Status dot badge */}
                <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow" />
              </div>

              <h3 className="font-serif text-xl font-bold text-gray-800 tracking-wide mb-1">
                No Class Today
              </h3>
              <p className="text-xs text-gray-500 font-medium max-w-sm mb-4">
                You have a free day! No classes scheduled for <span className="font-semibold text-brand-maroon">{dayName}</span>.
              </p>

              {/* Divider */}
              <hr className="w-1/3 border-gray-200/80 my-4" />

              {/* Muted Tip Line */}
              <p className="text-[11px] text-gray-400 font-semibold tracking-wide italic">
                Use this time for preparation, grading, or administrative tasks.
              </p>
            </div>
          )}
        </div>

        {/* Right Panel: Narrower Class Details Card (4 cols) */}
        <div className="lg:col-span-4 flex">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow duration-200 w-full flex flex-col justify-between">
            <h3 className="font-serif text-lg font-bold text-brand-darkMaroon border-b border-gray-100 pb-3 mb-4">
              Class Details
            </h3>

            {schedule ? (
              /* FILLED STATE: Render specific course analytics/progress */
              <div className="space-y-5 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Current Classroom</p>
                    <p className="text-sm font-bold text-gray-700">{schedule.room}</p>
                    <p className="text-[10px] text-gray-500 font-medium mt-0.5">Equipped with Smartboard & LAN</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-gray-600">
                      <span>Course Progress</span>
                      <span className="text-brand-maroon">62% Completed</span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-maroon rounded-full" style={{ width: "62%" }} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center text-xs font-semibold">
                    <div className="p-2.5 bg-[#FAF7F2] border border-[#F2EDE1] rounded-lg">
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wide">Avg. Grade</p>
                      <p className="text-sm font-bold text-brand-gold mt-0.5">A- (8.4/10)</p>
                    </div>
                    <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-lg">
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wide">Active Rate</p>
                      <p className="text-sm font-bold text-emerald-700 mt-0.5">91% Present</p>
                    </div>
                  </div>
                </div>

                <div className="text-[10.5px] text-gray-400 font-medium bg-gray-50/50 p-2.5 rounded-lg border border-gray-100/50">
                  ⚠️ <strong>Disclaimer:</strong> Analytics are compiled from the last 7 calendar days and are purely illustrative mock values.
                </div>
              </div>
            ) : (
              /* EMPTY STATE: Mirror left panel style but simpler */
              <div className="flex-1 flex flex-col justify-center items-center text-center py-8">
                <div className="w-12 h-12 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center mb-3">
                  <CalendarCheck size={20} className="text-gray-400" />
                </div>
                <h4 className="text-sm font-bold text-gray-700 mb-1">
                  No Classes Today
                </h4>
                <p className="text-[11px] text-gray-400 font-semibold max-w-[200px]">
                  Your schedule is clear. Enjoy the day off!
                </p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Announcements & Circulars Section */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-rose-50 text-brand-maroon border border-rose-100">
              <Megaphone size={16} />
            </div>
            <h3 className="font-serif text-lg font-bold text-brand-darkMaroon">
              Announcements & Circulars
            </h3>
          </div>
          <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded uppercase tracking-wider">
            Feed Updates
          </span>
        </div>

        {/* Notices Feed */}
        {notices.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {notices.map((notice) => (
              <div key={notice.id} className="py-4 first:pt-0 last:pb-0 group hover:bg-gray-50/30 px-2 rounded-lg transition-colors">
                <div className="flex items-start gap-4">
                  {/* Category Circle */}
                  <div className="w-8 h-8 rounded-full bg-brand-bgNeutral border border-gray-100 flex items-center justify-center shrink-0">
                    <Megaphone size={14} className="text-brand-maroon/70" />
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h4 className="text-sm font-bold text-gray-800 tracking-wide hover:text-brand-maroon transition-colors cursor-pointer flex items-center gap-1.5">
                        {notice.title}
                        <span className="inline-block text-[8.5px] font-extrabold uppercase tracking-wider px-1.5 py-0.2 bg-gray-100 text-gray-500 rounded border border-gray-200">
                          {notice.category}
                        </span>
                      </h4>
                      <span className="text-[10px] font-bold text-gray-400 shrink-0 sm:ml-2">
                        {notice.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 font-medium leading-relaxed">
                      {notice.excerpt}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-gray-400 font-semibold italic">
            No active announcements found for your role.
          </div>
        )}
      </div>

    </div>
  );
};
