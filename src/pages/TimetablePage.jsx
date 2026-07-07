import React, { useState } from "react";
import { Clock, Calendar, Filter, BookOpen } from "lucide-react";

export const TimetablePage = () => {
  const [selectedDept, setSelectedDept] = useState("CSE");

  const depts = ["CSE", "ECE", "MECH", "EEE", "CIVIL", "IT"];

  const periods = [
    { name: "Period 1", time: "09:00 - 10:00" },
    { name: "Period 2", time: "10:00 - 11:00" },
    { name: "Period 3", time: "11:15 - 12:15" },
    { name: "Period 4", time: "01:00 - 02:00" },
    { name: "Period 5", time: "02:00 - 03:00" },
    { name: "Period 6", time: "03:00 - 04:00" }
  ];

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  // Mock static timetable data depending on Department
  const getSubject = (day, periodIndex, dept) => {
    const schedules = {
      CSE: [
        ["Data Structures", "Operating Systems", "Mathematics III", "S/W Engineering", "Compiler Design", "S/W Engineering Lab"],
        ["Operating Systems", "Data Structures Lab", "Data Structures Lab", "Technical Seminar", "Compiler Design", "Mathematics III"],
        ["Mathematics III", "Compiler Design", "Operating Systems", "Data Structures", "Internet IoT", "Internet IoT Lab"],
        ["S/W Engineering", "Internet IoT", "Compiler Design", "Mathematics III", "Operating Systems", "Library/Sports"],
        ["Compiler Design Lab", "Compiler Design Lab", "Data Structures", "Internet IoT", "S/W Engineering", "Placement Training"]
      ],
      ECE: [
        ["Microprocessors", "Signals & Systems", "Electromagnetics", "Digital Signal Proc.", "Analog Circuits", "DSP Lab"],
        ["Analog Circuits", "Microprocessor Lab", "Microprocessor Lab", "Technical Seminar", "Signals & Systems", "Electromagnetics"],
        ["Electromagnetics", "Signals & Systems", "Analog Circuits", "Microprocessors", "Wireless Networks", "Networks Lab"],
        ["Digital Signal Proc.", "Wireless Networks", "Microprocessors", "Electromagnetics", "Analog Circuits", "Library/Sports"],
        ["DSP Lab", "DSP Lab", "Signals & Systems", "Wireless Networks", "Digital Signal Proc.", "Placement Training"]
      ],
      MECH: [
        ["Thermodynamics", "Fluid Mechanics", "Machine Design", "Strength of Materials", "Kinematics", "Thermal Lab"],
        ["Kinematics", "Fluid Mechanics Lab", "Fluid Mechanics Lab", "Seminar", "Machine Design", "Thermodynamics"],
        ["Strength of Materials", "Thermodynamics", "Kinematics", "Machine Design", "Manufacturing Tech", "CAD Lab"],
        ["Fluid Mechanics", "Manufacturing Tech", "Thermodynamics", "Machine Design", "Strength of Materials", "Library/Sports"],
        ["CAD Lab", "CAD Lab", "Kinematics", "Manufacturing Tech", "Fluid Mechanics", "Placement Training"]
      ],
      EEE: [
        ["Electrical Machines", "Power Systems", "Control Systems", "Circuit Theory", "Power Electronics", "Machines Lab"],
        ["Power Electronics", "Control Systems Lab", "Control Systems Lab", "Seminar", "Power Systems", "Electrical Machines"],
        ["Circuit Theory", "Control Systems", "Electrical Machines", "Power Systems", "Microcontrollers", "Embedded Lab"],
        ["Control Systems", "Microcontrollers", "Power Systems", "Circuit Theory", "Electrical Machines", "Library/Sports"],
        ["Embedded Lab", "Embedded Lab", "Control Systems", "Microcontrollers", "Power Electronics", "Placement Training"]
      ],
      CIVIL: [
        ["Structural Analysis", "Soil Mechanics", "Surveying II", "Strength of Materials", "Concrete Tech", "Surveying Lab"],
        ["Concrete Tech", "Soil Mechanics Lab", "Soil Mechanics Lab", "Seminar", "Surveying II", "Structural Analysis"],
        ["Surveying II", "Structural Analysis", "Concrete Tech", "Soil Mechanics", "Environmental Eng", "Concrete Lab"],
        ["Soil Mechanics", "Environmental Eng", "Structural Analysis", "Surveying II", "Concrete Tech", "Library/Sports"],
        ["Concrete Lab", "Concrete Lab", "Surveying II", "Environmental Eng", "Soil Mechanics", "Placement Training"]
      ],
      IT: [
        ["Web Technology", "Computer Networks", "Database Systems", "Software Eng.", "Java Programming", "Web Tech Lab"],
        ["Database Systems", "Web Tech Lab", "Web Tech Lab", "Seminar", "Computer Networks", "Java Programming"],
        ["Java Programming", "Computer Networks", "Database Systems", "Web Technology", "Cloud Computing", "Cloud Lab"],
        ["Software Eng.", "Cloud Computing", "Java Programming", "Database Systems", "Computer Networks", "Library/Sports"],
        ["Cloud Lab", "Cloud Lab", "Database Systems", "Cloud Computing", "Software Eng.", "Placement Training"]
      ]
    };

    const deptSchedule = schedules[dept] || schedules["CSE"];
    const dayIndex = days.indexOf(day);
    if (dayIndex !== -1 && deptSchedule[dayIndex]) {
      return deptSchedule[dayIndex][periodIndex] || "Free Period";
    }
    return "Free Period";
  };

  return (
    <div className="space-y-6 animate-fadeIn font-serif">
      {/* Header filter controls */}
      <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-brand-maroon flex items-center justify-center shrink-0">
            <Calendar size={20} />
          </div>
          <div>
            <h4 className="text-sm font-sans font-bold text-gray-800">Master Schedule</h4>
            <p className="text-[10px] font-sans text-gray-400 font-semibold uppercase">Weekly Period Assignments</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-xs font-sans font-bold text-gray-400 flex items-center gap-1 shrink-0">
            <Filter size={12} /> Select Branch / Dept:
          </label>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-sans font-bold text-gray-600 bg-gray-50 hover:bg-gray-50 focus:outline-none focus:border-brand-maroon cursor-pointer"
          >
            {depts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Grid Card */}
      <div className="bg-white rounded-2xl border border-gray-150 shadow-md p-4 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse">
            <thead>
              <tr className="bg-brand-maroon text-white text-xs font-sans uppercase tracking-wider">
                <th className="p-3 text-left w-32 rounded-l-lg">Day / Time</th>
                {periods.map((period, idx) => (
                  <th key={idx} className="p-3 w-40 text-center border-l border-white/10">
                    <div className="font-bold">{period.name}</div>
                    <div className="text-[9px] font-normal lowercase tracking-wide flex items-center justify-center gap-1 mt-0.5 opacity-90">
                      <Clock size={8} /> {period.time}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 text-xs font-semibold text-gray-700">
              {days.map((day) => (
                <tr key={day} className="hover:bg-brand-maroon/[0.01] transition-colors">
                  <td className="p-4 text-left font-bold text-gray-800 bg-gray-50/50 border-r border-gray-100">
                    {day}
                  </td>
                  {periods.map((period, idx) => {
                    const subject = getSubject(day, idx, selectedDept);
                    const isLab = subject.toLowerCase().includes("lab");
                    const isFree = subject.toLowerCase().includes("free") || subject.toLowerCase().includes("library") || subject.toLowerCase().includes("sports");
                    
                    return (
                      <td key={idx} className="p-3">
                        <div className={`p-2.5 rounded-xl border transition-all text-[11px] leading-tight ${
                          isLab 
                            ? "bg-emerald-50/50 border-emerald-100 text-emerald-800 hover:bg-emerald-50 hover:shadow-xs" 
                            : isFree
                              ? "bg-amber-50/40 border-amber-100/60 text-amber-700 hover:bg-amber-50/80"
                              : "bg-gray-50/40 border-gray-100 text-gray-800 hover:bg-gray-50 hover:shadow-xs hover:border-gray-200"
                        }`}>
                          <div className="font-bold tracking-wide truncate" title={subject}>
                            {subject}
                          </div>
                          <div className="text-[9px] font-sans text-gray-400 mt-1 uppercase tracking-wider">
                            {isLab ? "🔬 Laboratory" : isFree ? "☕ Break/Recess" : "📖 Theory Lecture"}
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
