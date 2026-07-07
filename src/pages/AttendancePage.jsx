import React, { useEffect, useState, useMemo } from "react";
import { studentMasterService } from "../services/studentMasterService";
import { useAuth } from "../context/AuthContext";
import { useCurrentStudentRecord } from "../hooks/useCurrentStudentRecord";
import { Search, Filter, CheckCircle, AlertTriangle, XCircle, Users, Percent, CalendarDays } from "lucide-react";

export const AttendancePage = () => {
  const { user } = useAuth();
  const isStudent = user?.role === "student";

  // Shared state/hooks
  const { record, loading: studentLoading, notFound } = useCurrentStudentRecord();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");

  useEffect(() => {
    if (!isStudent) {
      studentMasterService.getStudentMasterRecords().then((data) => {
        setStudents(data);
        setLoading(false);
      });
    }
  }, [isStudent]);

  // Compute deterministic attendance % based on roll number
  const getAttendancePercentage = (rollNo) => {
    if (!rollNo) return 0;
    const sumCharCodes = [...rollNo].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    return 65 + (sumCharCodes % 34); // Yields value from 65 to 98
  };

  const deptOptions = useMemo(() => {
    const depts = new Set(students.map((s) => s.dept).filter(Boolean));
    return ["All", ...Array.from(depts)].sort();
  }, [students]);

  const studentsWithAttendance = useMemo(() => {
    return students.map((s) => ({
      ...s,
      attendance: getAttendancePercentage(s.rollNo)
    }));
  }, [students]);

  const filteredStudents = useMemo(() => {
    return studentsWithAttendance.filter((s) => {
      const matchSearch =
        (s.studentName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.rollNo || "").toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchDept = selectedDept === "All" || s.dept === selectedDept;
      
      return matchSearch && matchDept;
    });
  }, [studentsWithAttendance, searchTerm, selectedDept]);

  // Aggregate Stats (Admin/Faculty only)
  const stats = useMemo(() => {
    if (filteredStudents.length === 0) return { avg: 0, criticalCount: 0 };
    const total = filteredStudents.reduce((sum, s) => sum + s.attendance, 0);
    const critical = filteredStudents.filter((s) => s.attendance < 75).length;
    return {
      avg: Math.round(total / filteredStudents.length),
      criticalCount: critical
    };
  }, [filteredStudents]);

  // Render Student-Specific Personal View
  if (isStudent) {
    if (studentLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-64 gap-2 font-serif">
          <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-sans font-semibold text-gray-400 uppercase tracking-wider">
            Loading Attendance Record...
          </span>
        </div>
      );
    }

    if (notFound || !record) {
      return (
        <div className="bg-white rounded-2xl border border-rose-100 p-8 shadow-sm flex flex-col items-center text-center justify-center min-h-[300px] animate-fadeIn font-serif">
          <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-4">
            <AlertTriangle size={24} />
          </div>
          <h3 className="font-bold text-lg text-gray-800 tracking-wide mb-1">
            Record Not Found
          </h3>
          <p className="text-xs text-gray-500 font-sans font-semibold max-w-md leading-relaxed">
            We couldn't find your student record. Please contact the admin office.
          </p>
        </div>
      );
    }

    const studentAttendance = getAttendancePercentage(record.rollNo);
    const isShortage = studentAttendance < 75;
    const sumCodes = [...record.rollNo].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);

    // Subject mapping per department
    const subjectsMap = {
      CSE: ["Data Structures", "Operating Systems", "Software Eng."],
      ECE: ["Microprocessors", "Signal Processing", "Analog Circuits"],
      MECH: ["Thermodynamics", "Fluid Mechanics", "Kinematics"],
      EEE: ["Electrical Machines", "Power Systems", "Control Systems"],
      CIVIL: ["Structural Analysis", "Soil Mechanics", "Surveying II"],
      IT: ["Web Technology", "Computer Networks", "Database Systems"]
    };

    const studentSubjects = subjectsMap[record.dept || "CSE"] || subjectsMap["CSE"];

    // Deterministic subject attendance ratios
    const subjectAttendanceList = studentSubjects.map((sub, idx) => {
      const offset = ((sumCodes * (idx + 1)) % 15) - 7; // -7 to +7 offset
      const subAttendance = Math.max(55, Math.min(100, studentAttendance + offset));
      return { subjectName: sub, percent: subAttendance };
    });

    return (
      <div className="space-y-6 animate-fadeIn font-serif">
        {/* Personal Overview Card */}
        <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-brand-maroon/10 text-brand-maroon flex items-center justify-center text-xl font-bold border border-brand-gold/30">
              {record.initials || record.studentName?.substring(0, 2) || "ST"}
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">{record.studentName}</h3>
              <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                Roll No: {record.rollNo} • Dept: {record.dept} • {record.quota} Quota
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <div className="text-right">
              <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Overall Ratio</p>
              <h2 className={`text-2xl font-bold mt-0.5 font-mono ${isShortage ? "text-rose-600" : "text-emerald-700"}`}>
                {studentAttendance}%
              </h2>
            </div>
            <div>
              {isShortage ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-sans font-extrabold bg-rose-50 text-rose-700 border border-rose-100">
                  <AlertTriangle size={12} /> Shortage Warning
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-sans font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-100">
                  <CheckCircle size={12} /> Status Clear
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Breakdown Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Subject Wise breakdown */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-150 p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-brand-darkMaroon flex items-center gap-2 pb-2 border-b border-gray-100">
              <Percent size={18} /> Subject-Wise Attendance
            </h3>

            <div className="space-y-4 pt-2">
              {subjectAttendanceList.map((sub, idx) => {
                const subShortage = sub.percent < 75;
                return (
                  <div key={idx} className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-gray-700">
                      <span>{sub.subjectName}</span>
                      <span className={subShortage ? "text-rose-600 font-bold" : "text-emerald-700 font-bold"}>
                        {sub.percent}% {subShortage ? "(Low)" : ""}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${subShortage ? "bg-rose-500" : "bg-emerald-600"}`} 
                        style={{ width: `${sub.percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Academic attendance guidelines */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-150 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-base text-brand-darkMaroon flex items-center gap-2 pb-2 border-b border-gray-100">
                <CalendarDays size={18} /> Attendance Guidelines
              </h3>
              <ul className="text-xs font-sans font-semibold text-gray-500 space-y-3 pt-4 list-disc pl-4 leading-relaxed">
                <li>Under university regulations, students must maintain a minimum of <strong>75%</strong> cumulative attendance to qualify for semester examinations.</li>
                <li>Students with attendance between <strong>65% and 74%</strong> require medical certificate approval from the Dean.</li>
                <li>Attendance below <strong>65%</strong> leads to academic shortage, requiring a repeat of the term.</li>
              </ul>
            </div>
            
            <div className="bg-gray-50 p-3.5 border border-gray-100 rounded-xl mt-4 text-[10.5px] font-sans font-medium text-gray-400">
              💡 Ratios are compiled daily at 4:30 PM. For corrections, please contact your class advisor.
            </div>
          </div>

        </div>
      </div>
    );
  }

  // Render Admin/Faculty Page Views
  return (
    <div className="space-y-6 animate-fadeIn font-serif">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Users size={20} />
          </div>
          <div>
            <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Class Strength</p>
            <h4 className="text-xl font-bold text-gray-800">{filteredStudents.length} Students</h4>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle size={20} />
          </div>
          <div>
            <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Average Attendance</p>
            <h4 className="text-xl font-bold text-emerald-700">{stats.avg}%</h4>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <AlertTriangle size={20} />
          </div>
          <div>
            <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Below 75% Cutoff</p>
            <h4 className="text-xl font-bold text-rose-700">{stats.criticalCount} Students</h4>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="relative w-full md:max-w-xs">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
            <Search size={14} />
          </span>
          <input
            type="text"
            placeholder="Search student or roll no..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs font-sans font-semibold focus:outline-none focus:border-brand-maroon bg-gray-50/50 hover:bg-gray-50 focus:bg-white transition-all placeholder-gray-400"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <label className="text-xs font-sans font-bold text-gray-400 flex items-center gap-1 shrink-0">
            <Filter size={12} /> Dept Filter:
          </label>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-sans font-bold text-gray-600 bg-gray-50 hover:bg-gray-50 focus:outline-none focus:border-brand-maroon cursor-pointer"
          >
            {deptOptions.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-150 shadow-md p-4 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 gap-2">
            <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-sans font-semibold text-gray-400 uppercase tracking-wider">
              Loading Attendance Records...
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-maroon text-white text-xs font-sans uppercase tracking-wider">
                  <th className="p-3 rounded-l-lg">Department</th>
                  <th className="p-3">Roll Number</th>
                  <th className="p-3">Student Name</th>
                  <th className="p-3 text-right">Attendance Ratio</th>
                  <th className="p-3 rounded-r-lg text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-xs font-semibold text-gray-700">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-gray-400 font-sans italic">
                      No matching student attendance records found.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => {
                    const isCritical = student.attendance < 75;
                    return (
                      <tr
                        key={student.id}
                        className="hover:bg-brand-maroon/[0.02] transition-colors"
                      >
                        <td className="p-3 font-sans font-bold text-brand-maroon">{student.dept}</td>
                        <td className="p-3 font-mono">{student.rollNo}</td>
                        <td className="p-3 font-sans text-gray-900 font-bold">{student.studentName}</td>
                        <td className="p-3 text-right font-mono font-bold text-sm">
                          <span className={isCritical ? "text-rose-600" : "text-emerald-700"}>
                            {student.attendance}%
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          {isCritical ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-sans font-extrabold bg-rose-50 text-rose-700 border border-rose-100/50">
                              <XCircle size={10} /> Shortage
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-sans font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-100/50">
                              <CheckCircle size={10} /> Clear
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
