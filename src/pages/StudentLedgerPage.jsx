import React, { useState, useEffect, useMemo } from "react";
import { studentMasterService } from "../services/studentMasterService";
import { feePaymentService } from "../services/feePaymentService";
import { jsPDF } from "jspdf";
import {
  Users,
  Search,
  IndianRupee,
  Clock,
  Calendar,
  Receipt,
  ArrowRight,
  TrendingUp,
  FileDown,
  Filter
} from "lucide-react";

export const StudentLedgerPage = () => {
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedQuota, setSelectedQuota] = useState("All");
  const [selectedReg, setSelectedReg] = useState("All");
  
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    Promise.all([
      studentMasterService.getStudentMasterRecords().catch(() => []),
      feePaymentService.getAllPayments().catch(() => [])
    ]).then(([studentsData, paymentsData]) => {
      setStudents(studentsData);
      setPayments(paymentsData);
      setLoading(false);
      
      if (studentsData.length > 0) {
        setSelectedStudent(studentsData[0]);
      }
    });
  }, []);

  // Filter students based on sidebar options
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchSearch =
        !searchTerm ||
        (s.studentName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.rollNo || "").toLowerCase().includes(searchTerm.toLowerCase());

      const matchDept = selectedDept === "All" || s.dept === selectedDept;
      const matchQuota = selectedQuota === "All" || s.quota === selectedQuota;
      const matchReg = selectedReg === "All" || s.regulation === selectedReg;

      return matchSearch && matchDept && matchQuota && matchReg;
    });
  }, [students, searchTerm, selectedDept, selectedQuota, selectedReg]);

  // Find payments for the active student
  const studentPayments = useMemo(() => {
    if (!selectedStudent) return [];
    return payments
      .filter((p) => p.rollNo === selectedStudent.rollNo)
      .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));
  }, [payments, selectedStudent]);

  // Individual Student Statement PDF Exporter
  const handleExportSinglePDF = () => {
    if (!selectedStudent) return;
    
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(122, 30, 30);
    doc.text("NSCET CAMPUS - INDIVIDUAL STUDENT FEE LEDGER", 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    doc.text(`Student Name: ${selectedStudent.studentName}`, 14, 30);
    doc.text(`Roll No: ${selectedStudent.rollNo}`, 14, 35);
    doc.text(`Department: ${selectedStudent.dept}`, 14, 40);
    doc.text(`Quota Group: ${selectedStudent.quota || "—"}`, 14, 45);
    doc.text(`Regulation: ${selectedStudent.regulation || "—"}`, 14, 50);

    doc.line(14, 54, 196, 54);
    doc.text("LEDGER ACCOUNTS STATEMENT", 14, 61);
    
    doc.setFont("helvetica", "normal");
    doc.text(`Tuition Fees (Annual): Rs. ${(selectedStudent.tuitionFees || 0).toLocaleString()}`, 14, 69);
    doc.text(`Bus Fee: Rs. ${(selectedStudent.busFee || 0).toLocaleString()}`, 14, 74);
    doc.text(`Uniform Fee: Rs. ${(selectedStudent.uniformFee || 0).toLocaleString()}`, 14, 79);
    doc.text(`Sports Uniform Fee: Rs. ${(selectedStudent.sportsUniformFee || 0).toLocaleString()}`, 14, 84);
    doc.text(`Exam Fee: Rs. ${(selectedStudent.examFee || 0).toLocaleString()}`, 14, 89);
    doc.text(`Total Paid: Rs. ${(selectedStudent.paidAmount || 0).toLocaleString()}`, 14, 94);
    
    doc.setFont("helvetica", "bold");
    doc.text(`Pending Due Balance: Rs. ${(selectedStudent.toBePaid || 0).toLocaleString()}`, 14, 99);
    
    doc.line(14, 104, 196, 104);
    doc.text("PAYMENT LOGS TRANSACTION HISTORICAL TIMELINE", 14, 112);
    
    doc.setFontSize(9);
    doc.text("Date / Time", 15, 120);
    doc.text("Fee Category", 50, 120);
    doc.text("Receipt No", 100, 120);
    doc.text("Mode", 140, 120);
    doc.text("Amount Paid", 165, 120);
    doc.line(14, 123, 196, 123);

    let y = 129;
    doc.setFont("helvetica", "normal");
    
    studentPayments.forEach((p) => {
      doc.text(`${p.paymentDate} ${p.paymentTime || ""}`, 15, y);
      doc.text(String(p.feeType), 50, y);
      doc.text(String(p.receiptNo || "—"), 100, y);
      doc.text(String(p.paymentMode), 140, y);
      doc.text(`Rs. ${(p.amount || 0).toLocaleString()}`, 165, y);
      y += 8;
    });

    if (studentPayments.length === 0) {
      doc.text("No transactions recorded on account ledger.", 15, y);
    }

    doc.save(`Student_Ledger_${selectedStudent.rollNo}.pdf`);
  };

  // Whole/Filtered Students Summary Exporter
  const handleExportAllPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.setTextColor(122, 30, 30);
    doc.text("NSCET - CAMPUS LEDGER ACCOUNTS SUMMARY", 14, 20);
    
    doc.setFontSize(9.5);
    doc.setTextColor(100, 100, 100);
    doc.text(`Scope: Filtered Student Ledger`, 14, 26);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 31);
    doc.line(14, 34, 196, 34);

    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    doc.text("Roll No", 15, 42);
    doc.text("Student Name", 45, 42);
    doc.text("Dept", 110, 42);
    doc.text("Total Paid", 140, 42);
    doc.text("Pending Due", 170, 42);
    doc.line(14, 46, 196, 46);

    let y = 52;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    
    filteredStudents.slice(0, 28).forEach((s) => {
      doc.text(String(s.rollNo), 15, y);
      doc.text(String(s.studentName), 45, y);
      doc.text(String(s.dept), 110, y);
      doc.text(`Rs. ${(s.paidAmount || 0).toLocaleString()}`, 140, y);
      doc.text(`Rs. ${(s.toBePaid || 0).toLocaleString()}`, 170, y);
      y += 7.5;
    });

    if (filteredStudents.length > 28) {
      doc.setFont("helvetica", "italic");
      doc.text(`... and ${filteredStudents.length - 28} other student entries truncated due to print dimensions.`, 14, y + 5);
    }

    doc.save("Campus_Master_Ledger_Summary.pdf");
  };

  const getFeeTypeColor = (type) => {
    switch (type) {
      case "Tuition Fees":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "Other Fees":
        return "bg-purple-50 text-purple-700 border-purple-100";
      case "Bus Fee":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "Activity Amount":
        return "bg-teal-50 text-teal-700 border-teal-100";
      default:
        return "bg-gray-50 text-gray-700 border-gray-250";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn pb-8 font-serif">
      
      {/* ─── Left Panel: Filter Controls & Directory Checklist ─── */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-150 p-5 shadow-sm space-y-4 flex flex-col h-[780px]">
        <div className="flex items-center justify-between mb-1 pl-1">
          <div className="flex items-center gap-2">
            <Users className="text-brand-maroon" size={20} />
            <h3 className="text-base font-bold text-gray-800">Student Directory</h3>
          </div>
          <button 
            onClick={handleExportAllPDF}
            title="Export Selected Group to PDF"
            className="p-2 border border-brand-maroon/20 hover:border-brand-maroon hover:bg-rose-50 text-brand-maroon rounded-xl transition-all cursor-pointer"
          >
            <FileDown size={14} />
          </button>
        </div>

        {/* Directory Filter System */}
        <div className="space-y-2.5 bg-gray-50/50 p-3 rounded-xl border border-gray-200/50 font-sans text-xs">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
              <Search size={13} />
            </span>
            <input
              type="text"
              placeholder="Search by Name or Roll No..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8.5 pr-3 py-2 border border-gray-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-brand-maroon bg-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wide mb-1">Dept</label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-[10px] font-bold text-gray-600 bg-white"
              >
                <option value="All">All</option>
                <option value="CSE">CSE</option>
                <option value="IT">IT</option>
                <option value="AI&DS">AI&DS</option>
                <option value="EEE">EEE</option>
                <option value="ECE">ECE</option>
                <option value="CIVIL">CIVIL</option>
                <option value="MECH">MECH</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wide mb-1">Quota</label>
              <select
                value={selectedQuota}
                onChange={(e) => setSelectedQuota(e.target.value)}
                className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-[10px] font-bold text-gray-600 bg-white"
              >
                <option value="All">All</option>
                <option value="Government">Govt</option>
                <option value="Management">Mgmt</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wide mb-1">Reg</label>
              <select
                value={selectedReg}
                onChange={(e) => setSelectedReg(e.target.value)}
                className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-[10px] font-bold text-gray-600 bg-white"
              >
                <option value="All">All</option>
                <option value="R2021">R2021</option>
                <option value="R2025">R2025</option>
              </select>
            </div>
          </div>
        </div>

        {/* Directory Checklist Scroll list */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-50 pr-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-2">
              <div className="w-6 h-6 border-3 border-brand-maroon border-t-transparent rounded-full animate-spin" />
              <span className="text-[10px] font-sans font-semibold text-gray-400 uppercase tracking-widest">
                Loading Directory...
              </span>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-20 text-xs text-gray-450 font-sans italic">
              No matching records.
            </div>
          ) : (
            filteredStudents.map((s) => (
              <div
                key={s.rollNo}
                onClick={() => setSelectedStudent(s)}
                className={`p-3 rounded-xl cursor-pointer transition-all flex items-center justify-between border mt-1.5 ${
                  selectedStudent?.rollNo === s.rollNo
                    ? "bg-brand-maroon/5 border-brand-maroon text-brand-maroon font-bold"
                    : "bg-white border-transparent text-gray-700 hover:bg-gray-50"
                }`}
              >
                <div className="font-sans text-xs">
                  <p className="font-bold text-gray-900 leading-tight">
                    {s.studentName}
                  </p>
                  <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                    {s.rollNo} • <span className="text-brand-maroon font-extrabold">{s.dept}</span>
                  </p>
                </div>
                <ArrowRight size={13} className="text-gray-400 shrink-0" />
              </div>
            ))
          )}
        </div>
      </div>

      {/* ─── Right Panel: Timestamps Timeline & Accounts Summary ─── */}
      <div className="lg:col-span-8 space-y-6">
        {selectedStudent ? (
          <>
            {/* Accounts Summary Card */}
            <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-brand-maroon" />
              
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{selectedStudent.studentName}</h2>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-sans font-bold text-gray-500 mt-2">
                    <span className="bg-gray-100 px-2.5 py-1 rounded-lg">Roll No: {selectedStudent.rollNo}</span>
                    <span className="bg-red-50 text-brand-maroon px-2.5 py-1 rounded-lg border border-red-100">
                      Dept: {selectedStudent.dept}
                    </span>
                    {selectedStudent.quota && (
                      <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg border border-blue-100">
                        {selectedStudent.quota} Quota
                      </span>
                    )}
                    {selectedStudent.regulation && (
                      <span className="bg-gray-100 text-gray-700 px-2.5 py-1 rounded-lg border border-gray-200">
                        Reg: {selectedStudent.regulation}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <button
                    onClick={handleExportSinglePDF}
                    className="flex items-center gap-1.5 px-3 py-2 border border-brand-maroon/20 hover:border-brand-maroon hover:bg-rose-50 text-brand-maroon font-bold rounded-xl text-xs transition-all cursor-pointer font-sans"
                  >
                    <FileDown size={14} />
                    Export Ledger Statement
                  </button>
                  
                  <div className="text-right sm:text-right font-sans mt-2">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pending Due</p>
                    <p className="text-2xl font-extrabold text-rose-600 mt-0.5">
                      ₹{(parseFloat(selectedStudent.toBePaid) || 0).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Fee summary columns */}
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 mt-6 pt-6 border-t border-gray-100 font-sans text-xs">
                <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-200/50">
                  <p className="text-gray-405 font-bold mb-1 text-[10px]">Tuition Fees</p>
                  <p className="font-mono font-bold text-gray-700">₹{(selectedStudent.tuitionFees || 0).toLocaleString()}</p>
                </div>
                <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-200/50">
                  <p className="text-gray-455 font-bold mb-1 text-[10px]">Bus Fee</p>
                  <p className="font-mono font-bold text-gray-700">₹{(selectedStudent.busFee || 0).toLocaleString()}</p>
                </div>
                <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-200/50">
                  <p className="text-gray-450 font-bold mb-1 text-[10px]">Uniform</p>
                  <p className="font-mono font-bold text-gray-700">₹{(selectedStudent.uniformFee || 0).toLocaleString()}</p>
                </div>
                <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-200/50">
                  <p className="text-gray-450 font-bold mb-1 text-[10px]">Sports Uni</p>
                  <p className="font-mono font-bold text-gray-700">₹{(selectedStudent.sportsUniformFee || 0).toLocaleString()}</p>
                </div>
                <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-200/50">
                  <p className="text-gray-450 font-bold mb-1 text-[10px]">Exam Fee</p>
                  <p className="font-mono font-bold text-gray-700">₹{(selectedStudent.examFee || 0).toLocaleString()}</p>
                </div>
                <div className="bg-gray-50/50 p-2.5 rounded-xl border border-gray-200/50">
                  <p className="text-gray-450 font-bold mb-1 text-[10px]">Total Paid</p>
                  <p className="font-mono font-bold text-emerald-700">₹{(selectedStudent.paidAmount || 0).toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Individual Timeline Logs */}
            <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm">
              <h3 className="text-base font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Clock size={18} className="text-brand-maroon" />
                Detailed Payment History (All Years)
              </h3>

              {studentPayments.length === 0 ? (
                <div className="text-center py-16 text-xs text-gray-450 font-sans italic border border-dashed border-gray-200 rounded-xl">
                  No payment transactions recorded for this student.
                </div>
              ) : (
                <div className="relative border-l border-gray-150 ml-3 pl-6 space-y-6">
                  {studentPayments.map((p) => (
                    <div key={p.paymentId} className="relative group">
                      
                      <span className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-brand-maroon ring-4 ring-rose-50" />
                      
                      <div className="p-4 bg-gray-50/30 border border-gray-150 rounded-2xl hover:border-brand-maroon/20 hover:bg-white hover:shadow-md transition-all duration-200">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
                          <div className="flex items-center gap-2">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-sans font-bold border ${getFeeTypeColor(p.feeType)}`}>
                              {p.feeType}
                            </span>
                            <span className="text-[10px] font-sans font-semibold text-gray-450 bg-gray-100 px-2 py-0.5 rounded">
                              {p.paymentMode}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-1 text-[10px] font-sans font-bold text-gray-450">
                            <Calendar size={11} />
                            <span>
                              {p.paymentDate} {p.paymentTime || "—"}
                            </span>
                          </div>
                        </div>

                        <div className="flex justify-between items-end">
                          <div>
                            <div className="flex items-center gap-1.5 text-[10px] font-sans font-bold text-gray-500">
                              <Receipt size={11} />
                              <span>Receipt No: <strong className="text-gray-800 font-mono">{p.receiptNo || "—"}</strong></span>
                            </div>
                            {p.remarks && (
                              <p className="text-[10.5px] text-gray-450 font-sans italic font-normal mt-1.5">
                                Remarks: "{p.remarks}"
                              </p>
                            )}
                          </div>

                          <div className="text-right">
                            <span className="text-[10px] font-sans font-bold text-gray-400 block uppercase tracking-wide">Paid Amount</span>
                            <span className="text-base font-extrabold text-emerald-750 font-mono">
                              +₹{p.amount.toLocaleString()}
                            </span>
                          </div>
                        </div>

                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-150 p-16 text-center shadow-sm">
            <Users size={48} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-base font-bold text-gray-600 mb-1">Select a Student</h3>
            <p className="text-xs text-gray-450 font-sans font-semibold">
              Select a student from the directory checklist to inspect their account transactions history.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
