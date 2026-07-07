import React from "react";
import { useAuth } from "../context/AuthContext";
import { useCurrentStudentRecord } from "../hooks/useCurrentStudentRecord";
import { BookOpen, GraduationCap, Award, Calendar, AlertTriangle, CheckCircle2 } from "lucide-react";

export const AcademicsPage = () => {
  const { user } = useAuth();
  const isStudent = user?.role === "student";

  const { record, loading, notFound } = useCurrentStudentRecord();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-2 font-serif">
        <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-sans font-semibold text-gray-400 uppercase tracking-wider">
          Loading Academic Record...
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

  // Derive Semester/Year from rollNo
  const getSemesterAndYear = (rollNo) => {
    if (!rollNo) return { semester: "N/A", year: "N/A" };
    const prefix = rollNo.substring(0, 2);
    if (prefix === "25") {
      return { semester: "1st Semester", year: "1st Year (Freshman)" };
    } else if (prefix === "24") {
      return { semester: "3rd Semester", year: "2nd Year (Sophomore)" };
    } else if (prefix === "23") {
      return { semester: "5th Semester", year: "3rd Year (Junior)" };
    } else if (prefix === "22") {
      return { semester: "7th Semester", year: "4th Year (Senior)" };
    }
    return { semester: "3rd Semester", year: "2nd Year" };
  };

  const { semester, year } = getSemesterAndYear(record.rollNo);

  const subjectsMap = {
    CSE: [
      { code: "CS301", name: "Data Structures", credits: 4, type: "Core Theory", instructor: "Prof. Faculty" },
      { code: "CS302", name: "Operating Systems", credits: 3, type: "Core Theory", instructor: "Dr. Tech" },
      { code: "CS303", name: "Software Engineering", credits: 3, type: "Elective", instructor: "Mrs. Analyst" }
    ],
    ECE: [
      { code: "EC301", name: "Microprocessors", credits: 4, type: "Core Theory", instructor: "Mr. Chip" },
      { code: "EC302", name: "Signal Processing", credits: 3, type: "Core Theory", instructor: "Dr. Waves" },
      { code: "EC303", name: "Analog Circuits", credits: 3, type: "Core Theory", instructor: "Mrs. Voltage" }
    ],
    MECH: [
      { code: "ME301", name: "Thermodynamics", credits: 4, type: "Core Theory", instructor: "Mr. Heat" },
      { code: "ME302", name: "Fluid Mechanics", credits: 3, type: "Core Theory", instructor: "Dr. Flow" },
      { code: "ME303", name: "Kinematics", credits: 3, type: "Core Theory", instructor: "Mrs. Gears" }
    ],
    EEE: [
      { code: "EE301", name: "Electrical Machines", credits: 4, type: "Core Theory", instructor: "Mr. Motor" },
      { code: "EE302", name: "Power Systems", credits: 3, type: "Core Theory", instructor: "Dr. grid" },
      { code: "EE303", name: "Control Systems", credits: 3, type: "Core Theory", instructor: "Mrs. Loop" }
    ],
    CIVIL: [
      { code: "CE301", name: "Structural Analysis", credits: 4, type: "Core Theory", instructor: "Mr. Beam" },
      { code: "CE302", name: "Soil Mechanics", credits: 3, type: "Core Theory", instructor: "Dr. Earth" },
      { code: "CE303", name: "Surveying II", credits: 3, type: "Core Theory", instructor: "Mrs. Map" }
    ],
    IT: [
      { code: "IT301", name: "Web Technology", credits: 4, type: "Core Theory", instructor: "Mr. Stack" },
      { code: "IT302", name: "Computer Networks", credits: 3, type: "Core Theory", instructor: "Dr. Router" },
      { code: "IT303", name: "Database Systems", credits: 3, type: "Core Theory", instructor: "Mrs. Query" }
    ]
  };

  const activeSubjects = subjectsMap[record.dept || "CSE"] || subjectsMap["CSE"];

  return (
    <div className="space-y-6 animate-fadeIn font-serif">
      {/* Student Enrollment Card */}
      <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-gray-100 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-rose-50 text-brand-maroon border border-rose-100 flex items-center justify-center shrink-0">
              <GraduationCap size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Academic Registration</h3>
              <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider mt-0.5">
                University Enrollment Card Details
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-sans font-bold text-gray-500 uppercase tracking-widest bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">
              Active Registration
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-semibold text-gray-700">
          <div className="p-3 bg-gray-50/70 border border-gray-100 rounded-xl">
            <p className="text-[9px] text-gray-400 font-bold uppercase">Anna Univ Reg No</p>
            <p className="mt-0.5 text-gray-900 font-mono text-sm">{record.annaUnivRegNo || "Registration Pending"}</p>
          </div>
          <div className="p-3 bg-gray-50/70 border border-gray-100 rounded-xl">
            <p className="text-[9px] text-gray-400 font-bold uppercase">Current Term / Sem</p>
            <p className="mt-0.5 text-gray-900 text-sm">{semester} ({year})</p>
          </div>
          <div className="p-3 bg-gray-50/70 border border-gray-100 rounded-xl">
            <p className="text-[9px] text-gray-400 font-bold uppercase">Admission Category</p>
            <p className="mt-0.5 text-gray-900 text-sm">{record.admissionType} — {record.quota} Quota</p>
          </div>
          <div className="p-3 bg-gray-50/70 border border-gray-100 rounded-xl">
            <p className="text-[9px] text-gray-400 font-bold uppercase">Community & Group</p>
            <p className="mt-0.5 text-gray-900 text-sm">{record.community} (Group ID: {record.quotaGroupId})</p>
          </div>
        </div>
      </div>

      {/* Curriculum & Timeline Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Active Subjects List (7 cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-150 shadow-md p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-brand-darkMaroon flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
              <BookOpen size={18} /> Active Curriculum Semesters
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-semibold text-gray-700">
                <thead>
                  <tr className="bg-brand-maroon text-white font-sans uppercase tracking-wider text-[10px]">
                    <th className="p-2.5 rounded-l-lg">Code</th>
                    <th className="p-2.5">Course Title</th>
                    <th className="p-2.5 text-center">Credits</th>
                    <th className="p-2.5">Category</th>
                    <th className="p-2.5 rounded-r-lg">Instructor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150">
                  {activeSubjects.map((sub, idx) => (
                    <tr key={idx} className="hover:bg-brand-maroon/[0.01]">
                      <td className="p-3 font-mono font-bold text-brand-maroon">{sub.code}</td>
                      <td className="p-3 text-gray-900 font-bold">{sub.name}</td>
                      <td className="p-3 text-center font-mono">{sub.credits}</td>
                      <td className="p-3">{sub.type}</td>
                      <td className="p-3 text-gray-600">{sub.instructor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-[10px] font-sans font-medium text-gray-400 bg-gray-50/70 border border-gray-100 rounded-lg p-2.5 mt-4">
            💡 Syllabus credits are verified under Anna University regulation. Students require 68 credits for promotion.
          </p>
        </div>

        {/* Syllabus Milestones (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-150 p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-bold text-base text-brand-darkMaroon flex items-center gap-2 pb-2 border-b border-gray-100">
              <Award size={18} /> Syllabus Milestones
            </h3>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100 mt-0.5">
                  <CheckCircle2 size={12} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-800">Unit I & II Syllabus Complete</h4>
                  <p className="text-[10px] font-sans text-gray-400 font-semibold mt-0.5">Verified by Academics Head</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100 mt-0.5">
                  <CheckCircle2 size={12} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-800">Internal Assessment 1 Done</h4>
                  <p className="text-[10px] font-sans text-gray-400 font-semibold mt-0.5">Marks published on desk</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-amber-50 text-brand-gold flex items-center justify-center shrink-0 border border-amber-100 mt-0.5">
                  <Calendar size={12} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-800">Internal Assessment 2 Upcoming</h4>
                  <p className="text-[10px] font-sans text-gray-400 font-semibold mt-0.5">Syllabus: Unit III & IV. Scheduled July 12.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl mt-4 text-[10.5px] font-sans font-medium text-rose-700">
            ⚠️ Final year project title submission deadline is July 22, 2026. Contact HOD.
          </div>
        </div>

      </div>
    </div>
  );
};
