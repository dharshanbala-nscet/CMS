import React, { useEffect, useState, useMemo } from "react";
import { studentMasterService } from "../services/studentMasterService";
import { useAuth } from "../context/AuthContext";
import { useCurrentStudentRecord } from "../hooks/useCurrentStudentRecord";
import { jsPDF } from "jspdf";
import { Search, Filter, Printer, PiggyBank, Receipt, DollarSign, CheckCircle, HelpCircle, AlertTriangle, CreditCard } from "lucide-react";

export const FeesPage = () => {
  const { user } = useAuth();
  const isStudent = user?.role === "student";

  // Student specific hook lookup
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

  const deptOptions = useMemo(() => {
    const depts = new Set(students.map((s) => s.dept).filter(Boolean));
    return ["All", ...Array.from(depts)].sort();
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchSearch =
        (s.studentName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.rollNo || "").toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchDept = selectedDept === "All" || s.dept === selectedDept;
      
      return matchSearch && matchDept;
    });
  }, [students, searchTerm, selectedDept]);

  // Aggregate Metrics (Admin/Faculty only)
  const stats = useMemo(() => {
    if (filteredStudents.length === 0) return { totalRequired: 0, totalPaid: 0, outstanding: 0, rate: 0 };
    
    const totalRequired = filteredStudents.reduce((sum, s) => sum + (parseFloat(s.total) || 0), 0);
    const totalPaid = filteredStudents.reduce((sum, s) => sum + (parseFloat(s.paidAmount) || 0), 0);
    const outstanding = filteredStudents.reduce((sum, s) => sum + (parseFloat(s.toBePaid) || 0), 0);
    const rate = totalRequired > 0 ? Math.round((totalPaid / totalRequired) * 100) : 0;
    
    return { totalRequired, totalPaid, outstanding, rate };
  }, [filteredStudents]);

  // Dynamic receipt printer helper
  const generatePDFReceipt = (student) => {
    const doc = new jsPDF();
    const today = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });

    // Border
    doc.setDrawColor(180, 180, 180);
    doc.rect(10, 10, 190, 277);

    // Header maroon band
    doc.setFillColor(122, 30, 30);
    doc.rect(10, 10, 190, 30, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("CAMPUS NEXUS ACADEMICS", 18, 26);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("NSCET Engineering College - Official Student Fee Ledger Receipt", 18, 33);

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("FEE RECEIPT", 150, 23);
    doc.setFont("helvetica", "normal");
    doc.text(`Date: ${today}`, 150, 28);
    doc.text(`Ref: CN-${student.rollNo || "RECPT"}`, 150, 33);

    doc.setTextColor(50, 50, 50);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Student Details:", 20, 58);
    
    doc.setFont("helvetica", "normal");
    doc.text(`Student Name : ${student.studentName || "N/A"}`, 20, 66);
    doc.text(`Roll Number  : ${student.rollNo || "N/A"}`, 20, 73);
    doc.text(`Department   : ${student.dept || "N/A"}`, 20, 80);
    doc.text(`Father Name  : ${student.fatherName || "N/A"}`, 20, 87);

    doc.setFont("helvetica", "bold");
    doc.text("Admission Details:", 115, 58);

    doc.setFont("helvetica", "normal");
    doc.text(`Quota Type   : ${student.quota || "N/A"}`, 115, 66);
    doc.text(`Adm. Group   : ${student.quotaGroupId === 1 ? "1 (Government)" : student.quotaGroupId === 2 ? "2 (Management)" : "N/A"}`, 115, 73);
    doc.text(`Admission    : ${student.admissionType || "N/A"}`, 115, 80);
    doc.text(`Community    : ${student.community || "N/A"}`, 115, 87);

    doc.setFillColor(245, 245, 245);
    doc.rect(20, 102, 170, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.text("Fee Category Details", 25, 107);
    doc.text("Ledger Amount (INR)", 145, 107);
    doc.line(20, 110, 190, 110);

    const feeItems = [
      { label: "Tuition Fees", val: student.tuitionFees },
      { label: "Other Fees", val: student.otherFees },
      { label: "Bus Fee", val: student.busFee },
      { label: "Activity Amount", val: student.activityAmt },
      { label: "Previous Pending Ledger Balance", val: student.previousPending },
      { label: "Scholarship Concession (Deducted)", val: -Math.abs(student.scholarshipAmount || 0) }
    ];

    let rowY = 118;
    feeItems.forEach((item) => {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 80);
      doc.text(item.label, 25, rowY);
      
      const formattedVal = (item.val || 0).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
      if (item.val < 0) {
        doc.setTextColor(16, 122, 60);
      }
      doc.text(formattedVal, 150, rowY);
      doc.line(20, rowY + 3, 190, rowY + 3);
      rowY += 10;
    });

    rowY += 2;
    doc.setFillColor(252, 248, 248);
    doc.rect(20, rowY, 170, 36, "F");

    doc.setFont("helvetica", "bold");
    doc.setTextColor(50, 50, 50);
    doc.text("Total Accrued Ledger Fee (Net):", 25, rowY + 8);
    doc.text(`Rs. ${(student.total || 0).toLocaleString()}`, 150, rowY + 8);

    doc.setTextColor(16, 122, 60);
    doc.text("Total Paid Amount:", 25, rowY + 16);
    doc.text(`Rs. ${(student.paidAmount || 0).toLocaleString()}`, 150, rowY + 16);

    doc.setTextColor(122, 30, 30);
    doc.text("Fine Accumulations:", 25, rowY + 24);
    doc.text(`Rs. ${(student.fineAmount || 0).toLocaleString()}`, 150, rowY + 24);

    doc.setFillColor(122, 30, 30);
    doc.rect(20, rowY + 28, 170, 8, "F");
    doc.setTextColor(255, 255, 255);
    doc.text("NET PAYABLE DUE BALANCE (To Be Paid):", 25, rowY + 33);
    doc.text(`Rs. ${(student.toBePaid || 0).toLocaleString()}`, 150, rowY + 33);

    doc.setTextColor(100, 100, 100);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.text("Important: This document is a system-generated student fee master balance report printed directly", 20, rowY + 54);
    doc.text("from the Campus Nexus portal. Values are indicative and serve as official receipt records of payment clearances.", 20, rowY + 59);

    doc.line(140, rowY + 80, 185, rowY + 80);
    doc.setFont("helvetica", "bold");
    doc.text("Authorized Signature", 145, rowY + 85);

    const filename = `Receipt_${student.rollNo || "RECPT"}_${(student.studentName || "Student").replace(/\s+/g, "_")}.pdf`;
    doc.save(filename);
  };

  // Render Student-Specific Personal View
  if (isStudent) {
    if (studentLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-64 gap-2 font-serif">
          <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-sans font-semibold text-gray-400 uppercase tracking-wider">
            Loading Financial Record...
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

    const isDue = record.toBePaid > 0;

    return (
      <div className="space-y-6 animate-fadeIn font-serif">
        {/* Personal Financial Summary cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-gray-150 p-4 shadow-sm flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
              <DollarSign size={20} />
            </div>
            <div>
              <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Total Net Fee</p>
              <h4 className="text-base font-bold text-gray-800">₹{(record.total || 0).toLocaleString()}</h4>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-150 p-4 shadow-sm flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <PiggyBank size={20} />
            </div>
            <div>
              <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Total Paid</p>
              <h4 className="text-base font-bold text-emerald-700">₹{(record.paidAmount || 0).toLocaleString()}</h4>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-150 p-4 shadow-sm flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-brand-gold flex items-center justify-center shrink-0">
              <HelpCircle size={20} />
            </div>
            <div>
              <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Fine Accruals</p>
              <h4 className="text-base font-bold text-amber-700 font-mono">₹{(record.fineAmount || 0).toLocaleString()}</h4>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-150 p-4 shadow-sm flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <Receipt size={20} />
            </div>
            <div>
              <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Total Due Balance</p>
              <h4 className="text-base font-extrabold text-rose-700">₹{(record.toBePaid || 0).toLocaleString()}</h4>
            </div>
          </div>
        </div>

        {/* Detailed Itemized Ledger breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Main ledger list */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-150 shadow-md p-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-100 mb-2">
                <h3 className="font-bold text-base text-brand-darkMaroon flex items-center gap-2">
                  <CreditCard size={18} /> Detailed Ledger Breakdown
                </h3>
                <button
                  onClick={() => generatePDFReceipt(record)}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[10px] font-sans flex items-center gap-1 shadow-sm transition-all cursor-pointer"
                >
                  <Printer size={11} strokeWidth={2.5} />
                  <span>Print Receipt</span>
                </button>
              </div>

              <div className="space-y-2 text-xs font-semibold text-gray-700">
                <div className="flex justify-between pb-1.5 border-b border-gray-200/50">
                  <span className="text-gray-400 font-sans">Tuition Fees</span>
                  <span>₹{(record.tuitionFees || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between pb-1.5 border-b border-gray-200/50">
                  <span className="text-gray-400 font-sans">Other Fees</span>
                  <span>₹{(record.otherFees || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between pb-1.5 border-b border-gray-200/50">
                  <span className="text-gray-400 font-sans">Bus Fee</span>
                  <span>₹{(record.busFee || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between pb-1.5 border-b border-gray-200/50">
                  <span className="text-gray-400 font-sans">Activity Amt</span>
                  <span>₹{(record.activityAmt || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between pb-1.5 border-b border-gray-200/50">
                  <span className="text-gray-400 font-sans">Previous Outstanding Ledger</span>
                  <span>₹{(record.previousPending || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between pb-1.5 border-b border-gray-200/50 text-emerald-700">
                  <span className="font-sans">Scholarship Deduction (-)</span>
                  <span>-₹{(record.scholarshipAmount || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between pt-1 pb-1.5 border-b border-gray-300 font-bold text-gray-800">
                  <span className="font-sans">Total Net Fee</span>
                  <span>₹{(record.total || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between pb-1.5 border-b border-gray-200/50 text-emerald-700 font-bold">
                  <span className="font-sans">Paid Amount</span>
                  <span>₹{(record.paidAmount || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between pb-1.5 border-b border-gray-200/50 font-bold text-rose-700">
                  <span className="font-sans">Fine Accumulations (+)</span>
                  <span>₹{(record.fineAmount || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between p-2.5 bg-rose-50 border border-rose-100 rounded-lg font-extrabold text-rose-800 text-sm">
                  <span className="font-sans">NET PAYABLE DUE BALANCE</span>
                  <span>₹{(record.toBePaid || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Outstanding details categories */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-150 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-base text-brand-darkMaroon flex items-center gap-2 pb-2 border-b border-gray-100 mb-4">
                <Receipt size={18} /> Outstanding Allocation
              </h3>

              <div className="grid grid-cols-1 gap-2.5 text-xs font-semibold text-gray-700">
                <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Pending Tuition Portion</p>
                    <p className="mt-0.5 text-gray-800 font-bold text-sm">₹{(record.pendingTuition || 0).toLocaleString()}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-sans font-bold uppercase tracking-wider ${record.pendingTuition > 0 ? "bg-rose-50 text-rose-700 border border-rose-100/50" : "bg-emerald-50 text-emerald-700 border border-emerald-100/50"}`}>
                    {record.pendingTuition > 0 ? "Dues" : "Paid"}
                  </span>
                </div>

                <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Pending Other Fees Portion</p>
                    <p className="mt-0.5 text-gray-800 font-bold text-sm">₹{(record.pendingOther || 0).toLocaleString()}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-sans font-bold uppercase tracking-wider ${record.pendingOther > 0 ? "bg-rose-50 text-rose-700 border border-rose-100/50" : "bg-emerald-50 text-emerald-700 border border-emerald-100/50"}`}>
                    {record.pendingOther > 0 ? "Dues" : "Paid"}
                  </span>
                </div>

                <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Pending Bus Fee Portion</p>
                    <p className="mt-0.5 text-gray-800 font-bold text-sm">₹{(record.pendingBus || 0).toLocaleString()}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-sans font-bold uppercase tracking-wider ${record.pendingBus > 0 ? "bg-rose-50 text-rose-700 border border-rose-100/50" : "bg-emerald-50 text-emerald-700 border border-emerald-100/50"}`}>
                    {record.pendingBus > 0 ? "Dues" : "Paid"}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-gray-50 text-[10.5px] font-sans font-medium text-gray-400 border border-gray-100/50 rounded-xl mt-4">
              💡 <strong>Online Payments:</strong> Online gateway payments will settle instantly. Outstanding fines must be paid at the main office desk.
            </div>
          </div>

        </div>
      </div>
    );
  }

  // Render Admin/Faculty Page Views
  return (
    <div className="space-y-6 animate-fadeIn font-serif">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-150 p-4 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <DollarSign size={20} />
          </div>
          <div>
            <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Total Bills</p>
            <h4 className="text-base font-bold text-gray-800">₹{stats.totalRequired.toLocaleString()}</h4>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-150 p-4 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <PiggyBank size={20} />
          </div>
          <div>
            <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Collections</p>
            <h4 className="text-base font-bold text-emerald-700">₹{stats.totalPaid.toLocaleString()}</h4>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-150 p-4 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <Receipt size={20} />
          </div>
          <div>
            <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Total Outstanding</p>
            <h4 className="text-base font-bold text-rose-700">₹{stats.outstanding.toLocaleString()}</h4>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-150 p-4 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <CheckCircle size={20} />
          </div>
          <div>
            <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Collection Rate</p>
            <h4 className="text-base font-bold text-purple-700">{stats.rate}% Saved</h4>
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
            placeholder="Search student ledger..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-xs font-sans font-semibold focus:outline-none focus:border-brand-maroon bg-gray-50/50 hover:bg-gray-50 focus:bg-white transition-all placeholder-gray-400"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <label className="text-xs font-sans font-bold text-gray-400 flex items-center gap-1 shrink-0">
            <Filter size={12} /> Dept:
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
              Syncing Financial Ledger Desk...
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-maroon text-white text-xs font-sans uppercase tracking-wider">
                  <th className="p-3 rounded-l-lg">Student Details</th>
                  <th className="p-3 text-right">Net Fee (INR)</th>
                  <th className="p-3 text-right">Paid (INR)</th>
                  <th className="p-3 text-right">Due (INR)</th>
                  <th className="p-3 text-right">Pending categories</th>
                  <th className="p-3 rounded-r-lg text-center w-24">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-xs font-semibold text-gray-700">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-gray-400 font-sans italic">
                      No matching student financial statements found.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => {
                    const isDue = student.toBePaid > 0;
                    return (
                      <tr key={student.id} className="hover:bg-brand-maroon/[0.02] transition-colors">
                        <td className="p-3">
                          <div className="font-sans text-gray-900 font-bold">{student.studentName}</div>
                          <div className="text-[10px] font-sans font-bold text-gray-400 mt-0.5">
                            {student.rollNo} • <span className="text-brand-maroon">{student.dept}</span> • {student.quota}
                          </div>
                        </td>
                        <td className="p-3 text-right font-mono font-bold">
                          ₹{student.total.toLocaleString()}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-emerald-700">
                          ₹{student.paidAmount.toLocaleString()}
                        </td>
                        <td className={`p-3 text-right font-mono font-extrabold ${isDue ? "text-rose-700 bg-rose-50/20" : "text-emerald-700"}`}>
                          ₹{student.toBePaid.toLocaleString()}
                        </td>
                        <td className="p-3 text-right">
                          <div className="text-[9px] font-sans text-gray-400 leading-tight">
                            Tuition: <span className="font-bold text-gray-700 font-mono">₹{student.pendingTuition.toLocaleString()}</span>
                          </div>
                          <div className="text-[9px] font-sans text-gray-400 leading-tight mt-0.5">
                            Other: <span className="font-bold text-gray-700 font-mono">₹{student.pendingOther.toLocaleString()}</span>
                          </div>
                          <div className="text-[9px] font-sans text-gray-400 leading-tight mt-0.5">
                            Bus: <span className="font-bold text-gray-700 font-mono">₹{student.pendingBus.toLocaleString()}</span>
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => generatePDFReceipt(student)}
                            title="Generate PDF Receipt"
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors inline-flex items-center justify-center cursor-pointer"
                          >
                            <Printer size={15} strokeWidth={2.5} />
                          </button>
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
