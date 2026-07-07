import React, { useEffect, useState, useMemo } from "react";
import { studentMasterService } from "../services/studentMasterService";
import { useAuth } from "../context/AuthContext";
import { useCurrentStudentRecord } from "../hooks/useCurrentStudentRecord";
import { Search, Filter, Award, AlertCircle, FileSpreadsheet, CheckCircle, FileText } from "lucide-react";

export const ExamsResultsPage = () => {
  const { user } = useAuth();
  const isStudent = user?.role === "student";

  // Student specific hook
  const { record, loading: studentLoading, notFound } = useCurrentStudentRecord();

  // Admin/Faculty state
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

  // Subject mapping per department
  const subjectsMap = {
    CSE: ["Data Structures", "Operating Systems", "Software Eng."],
    ECE: ["Microprocessors", "Signal Processing", "Analog Circuits"],
    MECH: ["Thermodynamics", "Fluid Mechanics", "Kinematics"],
    EEE: ["Electrical Machines", "Power Systems", "Control Systems"],
    CIVIL: ["Structural Analysis", "Soil Mechanics", "Surveying II"],
    IT: ["Web Technology", "Computer Networks", "Database Systems"]
  };

  // Compute mock marks deterministically
  const calculateSubjectMark = (rollNo, subIndex) => {
    if (!rollNo) return 0;
    const sumCharCodes = [...rollNo].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    return 40 + ((sumCharCodes * (subIndex + 3)) % 56); // 40 to 95
  };

  const studentsWithMarks = useMemo(() => {
    return students.map((s) => {
      const deptCode = s.dept || "CSE";
      const subjects = subjectsMap[deptCode] || subjectsMap["CSE"];
      
      const m1 = calculateSubjectMark(s.rollNo, 0);
      const m2 = calculateSubjectMark(s.rollNo, 1);
      const m3 = calculateSubjectMark(s.rollNo, 2);
      
      const totalMarks = m1 + m2 + m3;
      const averageMark = Math.round((totalMarks / 3) * 10) / 10;
      const isPass = m1 >= 50 && m2 >= 50 && m3 >= 50;

      return {
        ...s,
        subjects,
        marks: [m1, m2, m3],
        totalMarks,
        averageMark,
        status: isPass ? "Pass" : "Reappear"
      };
    });
  }, [students]);

  const deptOptions = useMemo(() => {
    const depts = new Set(students.map((s) => s.dept).filter(Boolean));
    return ["All", ...Array.from(depts)].sort();
  }, [students]);

  const filteredStudents = useMemo(() => {
    return studentsWithMarks.filter((s) => {
      const matchSearch =
        (s.studentName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.rollNo || "").toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchDept = selectedDept === "All" || s.dept === selectedDept;
      
      return matchSearch && matchDept;
    });
  }, [studentsWithMarks, searchTerm, selectedDept]);

  // Aggregate stats (Admin/Faculty only)
  const stats = useMemo(() => {
    if (filteredStudents.length === 0) return { passRate: 0, highestAverage: 0 };
    const passed = filteredStudents.filter((s) => s.status === "Pass").length;
    const passRate = Math.round((passed / filteredStudents.length) * 100);
    const highestAverage = Math.max(...filteredStudents.map((s) => s.averageMark));
    return { passRate, highestAverage };
  }, [filteredStudents]);

  // Render Student-Specific Personal View
  if (isStudent) {
    if (studentLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-64 gap-2 font-serif">
          <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-sans font-semibold text-gray-400 uppercase tracking-wider">
            Loading Assessment Record...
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

    const deptCode = record.dept || "CSE";
    const studentSubjects = subjectsMap[deptCode] || subjectsMap["CSE"];
    
    const m1 = calculateSubjectMark(record.rollNo, 0);
    const m2 = calculateSubjectMark(record.rollNo, 1);
    const m3 = calculateSubjectMark(record.rollNo, 2);
    
    const totalMarks = m1 + m2 + m3;
    const averageMark = Math.round((totalMarks / 3) * 10) / 10;
    const isPass = m1 >= 50 && m2 >= 50 && m3 >= 50;

    return (
      <div className="space-y-6 animate-fadeIn font-serif">
        {/* Profile and GPA Summary Header */}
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
              <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Average Score</p>
              <h2 className="text-2xl font-bold mt-0.5 font-mono text-gray-800">
                {averageMark}%
              </h2>
            </div>
            <div>
              {isPass ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-sans font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-100">
                  <CheckCircle size={12} /> Passed All Subjects
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-sans font-extrabold bg-rose-50 text-rose-700 border border-rose-100">
                  <AlertCircle size={12} /> Reappear Required
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Marks Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Marks details */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-150 shadow-md p-5 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-base text-brand-darkMaroon flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
                <FileText size={18} /> Semester Assessment Marks
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-semibold text-gray-700">
                  <thead>
                    <tr className="bg-brand-maroon text-white font-sans uppercase tracking-wider text-[10px]">
                      <th className="p-2.5 rounded-l-lg">Subject Name</th>
                      <th className="p-2.5 text-right">Max Marks</th>
                      <th className="p-2.5 text-right">Obtained Marks</th>
                      <th className="p-2.5 rounded-r-lg text-center w-32">Result Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150">
                    <tr className="hover:bg-brand-maroon/[0.01]">
                      <td className="p-3 font-bold text-gray-900">{studentSubjects[0]}</td>
                      <td className="p-3 text-right font-mono">100</td>
                      <td className={`p-3 text-right font-mono text-sm font-bold ${m1 < 50 ? "text-rose-600" : "text-gray-800"}`}>
                        {m1}
                      </td>
                      <td className="p-3 text-center">
                        {m1 >= 50 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-sans font-extrabold bg-emerald-50 text-emerald-700">
                            Pass
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-sans font-extrabold bg-rose-50 text-rose-700">
                            Reappear
                          </span>
                        )}
                      </td>
                    </tr>
                    <tr className="hover:bg-brand-maroon/[0.01]">
                      <td className="p-3 font-bold text-gray-900">{studentSubjects[1]}</td>
                      <td className="p-3 text-right font-mono">100</td>
                      <td className={`p-3 text-right font-mono text-sm font-bold ${m2 < 50 ? "text-rose-600" : "text-gray-800"}`}>
                        {m2}
                      </td>
                      <td className="p-3 text-center">
                        {m2 >= 50 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-sans font-extrabold bg-emerald-50 text-emerald-700">
                            Pass
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-sans font-extrabold bg-rose-50 text-rose-700">
                            Reappear
                          </span>
                        )}
                      </td>
                    </tr>
                    <tr className="hover:bg-brand-maroon/[0.01]">
                      <td className="p-3 font-bold text-gray-900">{studentSubjects[2]}</td>
                      <td className="p-3 text-right font-mono">100</td>
                      <td className={`p-3 text-right font-mono text-sm font-bold ${m3 < 50 ? "text-rose-600" : "text-gray-800"}`}>
                        {m3}
                      </td>
                      <td className="p-3 text-center">
                        {m3 >= 50 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-sans font-extrabold bg-emerald-50 text-emerald-700">
                            Pass
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-sans font-extrabold bg-rose-50 text-rose-700">
                            Reappear
                          </span>
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-150 flex items-center justify-between text-[10px] text-gray-400 font-semibold tracking-wide">
              <span>Total Accrued Marks: {totalMarks} / 300</span>
              <span>Semester Grade Average: {(averageMark / 10).toFixed(2)} GPA equivalent</span>
            </div>
          </div>

          {/* Academic standing card */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-150 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-base text-brand-darkMaroon flex items-center gap-2 pb-2 border-b border-gray-100 mb-4">
                <Award size={18} /> Academic Status
              </h3>
              
              <div className="p-4 bg-gray-50/70 border border-gray-100 rounded-xl space-y-2 text-xs font-semibold text-gray-700">
                <div className="flex justify-between">
                  <span className="text-gray-500">Exams Completed:</span>
                  <span>3 / 3 Theory</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Pass Cutoff Limit:</span>
                  <span>50 / 100 per paper</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Arrear backlogs:</span>
                  <span className={isPass ? "text-emerald-700" : "text-rose-700"}>{isPass ? "Nil" : "1 Subject Pending"}</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl mt-4 text-[10.5px] font-sans font-medium text-rose-700">
              💡 Reappear examinations for internal assessment failures will be scheduled on July 28. Apply before July 15.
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
            <FileSpreadsheet size={20} />
          </div>
          <div>
            <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Total Grades Logged</p>
            <h4 className="text-xl font-bold text-gray-800">{filteredStudents.length} Students</h4>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle size={20} />
          </div>
          <div>
            <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Pass Percentage</p>
            <h4 className="text-xl font-bold text-emerald-700">{stats.passRate}% Pass Rate</h4>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-brand-gold flex items-center justify-center shrink-0">
            <Award size={20} />
          </div>
          <div>
            <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Top Class Average</p>
            <h4 className="text-xl font-bold text-amber-700">{stats.highestAverage || 0}% Mark</h4>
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
            placeholder="Search student marks..."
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
              Compiling Grading Sheets...
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-maroon text-white text-xs font-sans uppercase tracking-wider">
                  <th className="p-3 rounded-l-lg">Student Details</th>
                  <th className="p-3">Subject 1 (Marks)</th>
                  <th className="p-3">Subject 2 (Marks)</th>
                  <th className="p-3">Subject 3 (Marks)</th>
                  <th className="p-3 text-right">Avg %</th>
                  <th className="p-3 rounded-r-lg text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-xs font-semibold text-gray-700">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-gray-400 font-sans italic">
                      No matching student grading reports found.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => {
                    const isFail = student.status === "Reappear";
                    return (
                      <tr key={student.id} className="hover:bg-brand-maroon/[0.02] transition-colors">
                        <td className="p-3">
                          <div className="font-sans text-gray-900 font-bold">{student.studentName}</div>
                          <div className="text-[10px] font-sans font-bold text-gray-400 mt-0.5">
                            {student.rollNo} • <span className="text-brand-maroon">{student.dept}</span>
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="text-gray-500 font-sans text-[10px]">{student.subjects[0]}</div>
                          <div className={`font-mono text-sm font-bold ${student.marks[0] < 50 ? "text-rose-600" : "text-gray-800"}`}>
                            {student.marks[0]} / 100
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="text-gray-500 font-sans text-[10px]">{student.subjects[1]}</div>
                          <div className={`font-mono text-sm font-bold ${student.marks[1] < 50 ? "text-rose-600" : "text-gray-800"}`}>
                            {student.marks[1]} / 100
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="text-gray-500 font-sans text-[10px]">{student.subjects[2]}</div>
                          <div className={`font-mono text-sm font-bold ${student.marks[2] < 50 ? "text-rose-600" : "text-gray-800"}`}>
                            {student.marks[2]} / 100
                          </div>
                        </td>
                        <td className="p-3 text-right">
                          <div className="font-mono text-sm font-bold text-gray-800">{student.averageMark}%</div>
                          <div className="text-[9px] font-sans text-gray-400">Total: {student.totalMarks}</div>
                        </td>
                        <td className="p-3 text-center">
                          {isFail ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-sans font-extrabold bg-rose-50 text-rose-700 border border-rose-100/50">
                              <AlertCircle size={10} /> Reappear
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
