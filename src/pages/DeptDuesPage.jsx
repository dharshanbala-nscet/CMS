import React, { useState, useEffect, useMemo } from "react";
import { studentMasterService } from "../services/studentMasterService";
import { jsPDF } from "jspdf";
import {
  Building2,
  FileDown,
  Users,
  IndianRupee,
  CheckCircle,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Search
} from "lucide-react";

export const DeptDuesPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState("CSE");
  const [searchTerm, setSearchTerm] = useState("");

  const deptsList = ["CSE", "IT", "AI&DS", "EEE", "ECE", "CIVIL", "MECH"];

  useEffect(() => {
    studentMasterService.getStudentMasterRecords()
      .then((data) => {
        setStudents(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load student master records:", err);
        setLoading(false);
      });
  }, []);

  // Compute department-wise statistics
  const deptStats = useMemo(() => {
    const stats = {};
    deptsList.forEach(dept => {
      stats[dept] = {
        totalStudents: 0,
        collected: 0,
        pending: 0,
        dueStudentsCount: 0
      };
    });

    students.forEach(s => {
      const d = s.dept;
      if (stats[d]) {
        stats[d].totalStudents += 1;
        stats[d].collected += parseFloat(s.paidAmount) || 0;
        
        const dueVal = parseFloat(s.toBePaid) || 0;
        stats[d].pending += dueVal;
        if (dueVal > 0) {
          stats[d].dueStudentsCount += 1;
        }
      }
    });

    return stats;
  }, [students]);

  // Defaulters list for selected department
  const defaulters = useMemo(() => {
    return students.filter(s => {
      const matchDept = s.dept === selectedDept;
      const matchDue = (parseFloat(s.toBePaid) || 0) > 0;
      const matchSearch = !searchTerm || 
        (s.studentName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.rollNo || "").toLowerCase().includes(searchTerm.toLowerCase());
      
      return matchDept && matchDue && matchSearch;
    });
  }, [students, selectedDept, searchTerm]);

  // Export specific department defaulters list to PDF
  const handleExportDeptPDF = () => {
    const stats = deptStats[selectedDept];
    if (!stats) return;

    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(122, 30, 30);
    doc.text(`NSCET - PENDING DUES REPORT (${selectedDept} DEPARTMENT)`, 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 26);
    doc.text(`Total Students: ${stats.totalStudents} | Dues Outstanding: Rs. ${stats.pending.toLocaleString()}`, 14, 31);
    doc.line(14, 34, 196, 34);

    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    doc.text("Roll No", 15, 42);
    doc.text("Student Name", 45, 42);
    doc.text("Quota", 110, 42);
    doc.text("Total Paid", 140, 42);
    doc.text("Pending Due", 170, 42);
    doc.line(14, 46, 196, 46);

    let y = 52;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    
    defaulters.forEach(s => {
      doc.text(s.rollNo, 15, y);
      doc.text(s.studentName, 45, y);
      doc.text(s.quota || "—", 110, y);
      doc.text(`Rs. ${(s.paidAmount || 0).toLocaleString()}`, 140, y);
      doc.text(`Rs. ${(s.toBePaid || 0).toLocaleString()}`, 170, y);
      y += 8;
    });

    if (defaulters.length === 0) {
      doc.text("No pending fee balances in this department.", 15, y);
    }

    doc.save(`Pending_Dues_${selectedDept}_${Date.now()}.pdf`);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-8 font-serif">
      {/* ─── Header ─── */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-brand-maroon to-brand-darkMaroon" />
        
        <div className="flex items-center gap-4 pl-2">
          <div className="p-3 bg-brand-maroon/10 text-brand-maroon rounded-xl">
            <Building2 size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Department-wise Pending Dues</h2>
            <p className="text-sm text-gray-500 mt-1 font-sans">
              Monitor total fee collections, student counts, and outstanding balances by department
            </p>
          </div>
        </div>
      </div>

      {/* ─── Department Cards Grid ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-sans text-xs">
        {deptsList.map((dept) => {
          const stats = deptStats[dept] || { totalStudents: 0, collected: 0, pending: 0, dueStudentsCount: 0 };
          const isSelected = selectedDept === dept;
          
          return (
            <div 
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`p-5 rounded-2xl border cursor-pointer transition-all duration-300 ${
                isSelected 
                  ? "bg-brand-maroon text-white border-brand-maroon shadow-lg -translate-y-1" 
                  : "bg-white border-gray-150 text-gray-700 hover:shadow hover:border-brand-maroon/30"
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`px-3 py-1.5 rounded-xl font-serif text-sm font-extrabold uppercase ${isSelected ? "bg-white/20 text-white" : "bg-brand-maroon/10 text-brand-maroon"}`}>
                  {dept}
                </div>
                <ChevronRight size={16} className={isSelected ? "text-white" : "text-gray-400"} />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between font-semibold">
                  <span className={isSelected ? "text-rose-100" : "text-gray-400"}>Students</span>
                  <span className="font-bold">{stats.totalStudents} total</span>
                </div>
                
                <div className="flex justify-between font-semibold">
                  <span className={isSelected ? "text-rose-100" : "text-gray-400"}>Pending Dues</span>
                  <span className={`font-mono font-bold ${isSelected ? "text-white" : "text-rose-600"}`}>
                    ₹{stats.pending.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between font-semibold">
                  <span className={isSelected ? "text-rose-100" : "text-gray-400"}>Pending Accounts</span>
                  <span className={`font-bold ${isSelected ? "text-white" : "text-gray-650"}`}>
                    {stats.dueStudentsCount} Student(s)
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── Detailed Pending List for Selected Dept ─── */}
      <div className="bg-white rounded-2xl border border-gray-150 shadow-sm p-6 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-4">
          <div className="flex items-center gap-2 pl-1">
            <AlertTriangle className="text-amber-500" size={18} />
            <h3 className="text-base font-bold text-gray-800 font-serif">
              Defaulters List ({selectedDept} Department)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto font-sans text-xs">
            <div className="relative flex-1 md:max-w-xs">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                <Search size={13} />
              </span>
              <input
                type="text"
                placeholder="Search defaulter..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8.5 pr-3 py-2 border border-gray-250 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-maroon bg-white"
              />
            </div>

            <button
              onClick={handleExportDeptPDF}
              className="flex items-center gap-1.5 px-3 py-2 border border-brand-maroon/20 hover:border-brand-maroon hover:bg-rose-50 text-brand-maroon font-bold rounded-xl transition-all cursor-pointer"
            >
              <FileDown size={14} />
              Export Pending List PDF
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2 animate-fadeIn">
            <div className="w-7 h-7 border-3 border-brand-maroon border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-sans font-semibold text-gray-400 uppercase tracking-wider">
              Loading defaulters checklist...
            </span>
          </div>
        ) : defaulters.length === 0 ? (
          <div className="text-center py-16 font-sans text-xs text-gray-400 italic">
            No active outstanding balances found for {selectedDept} department.
          </div>
        ) : (
          <div className="overflow-x-auto font-sans text-xs">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-150 text-gray-400 font-extrabold uppercase tracking-widest text-[9.5px] pb-3">
                  <th className="pb-3 pl-2">Roll No</th>
                  <th className="pb-3">Student Name</th>
                  <th className="pb-3">Quota Group</th>
                  <th className="pb-3 text-right">Tuition Dues</th>
                  <th className="pb-3 text-right">Bus Dues</th>
                  <th className="pb-3 text-right">Other Dues</th>
                  <th className="pb-3 text-right pr-4">Total Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-gray-700 font-semibold">
                {defaulters.map((s) => (
                  <tr key={s.rollNo} className="hover:bg-rose-50/10 transition-colors">
                    <td className="py-3.5 pl-2 font-mono font-bold text-gray-800">
                      {s.rollNo}
                    </td>
                    <td className="py-3.5 font-serif text-sm font-bold text-gray-800">
                      {s.studentName}
                    </td>
                    <td className="py-3.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9.5px] font-bold uppercase tracking-wide border ${
                        s.quota === "Government" 
                          ? "bg-blue-50 text-blue-700 border-blue-100" 
                          : "bg-purple-50 text-purple-700 border-purple-100"
                      }`}>
                        {s.quota}
                      </span>
                    </td>
                    <td className="py-3.5 text-right font-mono text-gray-600">
                      ₹{(s.pendingTuition || 0).toLocaleString()}
                    </td>
                    <td className="py-3.5 text-right font-mono text-gray-600">
                      ₹{(s.pendingBus || 0).toLocaleString()}
                    </td>
                    <td className="py-3.5 text-right font-mono text-gray-600">
                      ₹{(s.pendingOther || 0).toLocaleString()}
                    </td>
                    <td className="py-3.5 text-right font-mono font-extrabold text-rose-600 pr-4">
                      ₹{(s.toBePaid || 0).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
