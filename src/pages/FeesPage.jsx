import React, { useEffect, useState, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { useFeeData } from "../context/FeeDataContext";
import { jsPDF } from "jspdf";
import { dataService } from "../services/dataService";
import {
  Search,
  Filter,
  Printer,
  PiggyBank,
  Receipt,
  DollarSign,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  CreditCard,
  History,
  X,
  Plus,
  Bell
} from "lucide-react";

export const FeesPage = () => {
  const { user } = useAuth();
  const isStudent = user?.role === "student";
  const isFaculty = user?.role === "faculty";

  const { students, payments, loading, recordPayment } = useFeeData();

  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    if (isStudent && user?.rollNo) {
      dataService.getStudentReminders(user.rollNo)
        .then(data => setReminders(data))
        .catch(err => console.error("Reminders load error:", err));
    }
  }, [isStudent, user]);

  const handleDismissReminder = async (id) => {
    try {
      await dataService.dismissReminder(id);
      setReminders(prev => prev.filter(r => r.id !== id));
    } catch (e) {
      console.error("Failed to dismiss reminder:", e);
    }
  };

  // Student specific record lookup from context
  const record = useMemo(() => {
    if (!isStudent) return null;
    return students.find(
      (s) => (s.rollNo || "").trim().toLowerCase() === (user.rollNo || "").trim().toLowerCase()
    );
  }, [students, isStudent, user]);

  const studentPayments = useMemo(() => {
    if (!isStudent) return [];
    return payments.filter(
      (p) => (p.rollNo || "").trim().toLowerCase() === (user.rollNo || "").trim().toLowerCase()
    );
  }, [payments, isStudent, user]);

  // Admin/Faculty state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");

  // History Drawer State
  const [selectedHistoryStudent, setSelectedHistoryStudent] = useState(null);

  // Record Payment Form State
  const [feeType, setFeeType] = useState("Tuition Fees");
  const [amount, setAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState("Online");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0]);
  const [remarks, setRemarks] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  // Get active student inside the drawer (to get updated balances)
  const drawerStudentDetails = useMemo(() => {
    if (!selectedHistoryStudent) return null;
    return students.find((s) => s.rollNo === selectedHistoryStudent.rollNo) || selectedHistoryStudent;
  }, [students, selectedHistoryStudent]);

  // Filter payments for drawer student
  const drawerStudentPayments = useMemo(() => {
    if (!selectedHistoryStudent) return [];
    return payments.filter(
      (p) => p.rollNo.toLowerCase() === selectedHistoryStudent.rollNo.toLowerCase()
    );
  }, [payments, selectedHistoryStudent]);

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

    const feeItems = [];
    feeItems.push({ label: "Tuition Fees", val: student.tuitionFees || 0 });
    if (!isStudent) {
      feeItems.push({ label: "Uniform Fee", val: student.uniformFee || 0 });
      feeItems.push({ label: "Sports Uniform Fee", val: student.sportsUniformFee || 0 });
      feeItems.push({ label: "Exam Fee", val: student.examFee || 0 });
    } else {
      feeItems.push({ label: "Other Fees", val: student.otherFees || 0 });
    }
    feeItems.push({ label: "Bus Fee", val: student.busFee || 0 });
    feeItems.push({ label: "Activity Amount", val: student.activityAmt || 0 });
    feeItems.push({ label: "Previous Pending Ledger Balance", val: student.previousPending || 0 });
    feeItems.push({ label: "Scholarship Concession (Deducted)", val: -Math.abs(student.scholarshipAmount || 0) });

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

  // Submit recorded payment
  const handleRecordPaymentSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setFormError("Please enter a valid amount greater than 0.");
      return;
    }

    setIsSubmitting(true);
    try {
      await recordPayment({
        rollNo: drawerStudentDetails.rollNo,
        studentName: drawerStudentDetails.studentName,
        dept: drawerStudentDetails.dept,
        feeType,
        amount: parsedAmount,
        paymentDate,
        paymentMode,
        receivedBy: user.name || "Admin Office",
        remarks
      });

      // Clear Form Fields
      setAmount("");
      setRemarks("");
      setFormError("");
    } catch (err) {
      setFormError(err.message || "Failed to record payment transaction.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFeeTypeBadgeClass = (type) => {
    switch (type) {
      case "Tuition Fees":
        return "bg-blue-50 text-blue-700 border-blue-100/50";
      case "Other Fees":
        return "bg-purple-50 text-purple-700 border-purple-100/50";
      case "Bus Fee":
        return "bg-amber-50 text-amber-700 border-amber-100/50";
      case "Activity Amount":
        return "bg-teal-50 text-teal-700 border-teal-100/50";
      case "Previous Pending":
        return "bg-rose-50 text-rose-700 border-rose-100/50";
      case "Fine":
        return "bg-red-50 text-red-700 border-red-100/50";
      default:
        return "bg-gray-50 text-gray-700 border-gray-100/50";
    }
  };

  // Render Student-Specific Personal View
  if (isStudent) {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center h-64 gap-2 font-serif">
          <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-sans font-semibold text-gray-400 uppercase tracking-wider">
            Loading Financial Record...
          </span>
        </div>
      );
    }

    if (!record) {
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

    return (
      <div className="space-y-6 animate-fadeIn font-serif">
        {/* Active Due Reminders Banner */}
        {reminders.length > 0 && (
          <div className="space-y-3">
            {reminders.map((r) => (
              <div 
                key={r.id} 
                className="bg-rose-50 border border-rose-100 p-4.5 rounded-2xl shadow-sm flex items-start justify-between gap-4 animate-fadeIn"
              >
                <div className="flex gap-3">
                  <div className="p-2.5 bg-brand-maroon text-white rounded-xl shrink-0">
                    <Bell size={18} className="animate-bounce" />
                  </div>
                  <div className="font-sans text-xs">
                    <h4 className="font-bold text-brand-maroon text-sm mb-0.5 font-serif">{r.title}</h4>
                    <p className="text-gray-650 leading-relaxed font-semibold">{r.message}</p>
                    <span className="text-[10px] text-gray-400 font-bold block mt-1.5">
                      Posted: {new Date(r.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => handleDismissReminder(r.id)}
                  className="p-1 text-gray-400 hover:text-brand-maroon hover:bg-rose-100/50 rounded-lg cursor-pointer"
                  title="Dismiss alert"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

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

        {/* Payment History Section */}
        <div className="bg-white rounded-2xl border border-gray-150 shadow-sm p-6 space-y-4">
          <h3 className="font-bold text-base text-brand-darkMaroon flex items-center gap-2 pb-2 border-b border-gray-100">
            <History size={18} /> Payment History
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-maroon/5 text-brand-darkMaroon text-xs font-sans uppercase tracking-wider">
                  <th className="p-3 rounded-l-lg">Date</th>
                  <th className="p-3">Fee Type</th>
                  <th className="p-3 text-right">Amount Paid</th>
                  <th className="p-3">Mode</th>
                  <th className="p-3 rounded-r-lg">Receipt No</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-xs font-semibold text-gray-700">
                {studentPayments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-gray-400 font-sans italic">
                      No payments recorded yet.
                    </td>
                  </tr>
                ) : (
                  studentPayments.map((p) => (
                    <tr key={p.paymentId} className="hover:bg-brand-maroon/[0.01]">
                      <td className="p-3 font-mono text-gray-500">{p.paymentDate}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[9.5px] font-sans font-bold border ${getFeeTypeBadgeClass(p.feeType)}`}>
                          {p.feeType}
                        </span>
                        {p.remarks && (
                          <div className="text-[9.5px] text-gray-400 font-sans font-normal italic mt-0.5">
                            {p.remarks}
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-right font-mono font-extrabold text-emerald-700">
                        ₹{p.amount.toLocaleString()}
                      </td>
                      <td className="p-3 font-sans font-bold text-gray-500">{p.paymentMode}</td>
                      <td className="p-3 font-mono text-gray-500">{p.receiptNo}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Render Admin/Faculty Page Views
  return (
    <div className="space-y-6 animate-fadeIn font-serif relative">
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
                  <th className="p-3 rounded-r-lg text-center w-28">Actions</th>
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
                      <tr key={student.id || student.rollNo} className="hover:bg-brand-maroon/[0.02] transition-colors">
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
                          <div className="text-[11.5px] font-sans text-gray-500 leading-normal">
                            Tuition: <span className="font-bold text-gray-750 font-mono">₹{student.pendingTuition.toLocaleString()}</span>
                          </div>
                          <div className="text-[11.5px] font-sans text-gray-500 leading-normal mt-0.5">
                            Other: <span className="font-bold text-gray-750 font-mono">₹{student.pendingOther.toLocaleString()}</span>
                          </div>
                          <div className="text-[11.5px] font-sans text-gray-500 leading-normal mt-0.5">
                            Bus: <span className="font-bold text-gray-750 font-mono">₹{student.pendingBus.toLocaleString()}</span>
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => setSelectedHistoryStudent(student)}
                              title="Payment History"
                              className="p-1.5 text-brand-maroon hover:bg-rose-50 rounded-lg transition-colors inline-flex items-center justify-center cursor-pointer"
                            >
                              <History size={15} strokeWidth={2.5} />
                            </button>
                            <button
                              onClick={() => generatePDFReceipt(student)}
                              title="Generate PDF Receipt"
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors inline-flex items-center justify-center cursor-pointer"
                            >
                              <Printer size={15} strokeWidth={2.5} />
                            </button>
                          </div>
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

      {/* Slide-In Details / Record Payment Drawer */}
      {selectedHistoryStudent && drawerStudentDetails && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => {
              setSelectedHistoryStudent(null);
              setFormError("");
            }}
            className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300 cursor-pointer"
          />
          
          <div className="relative w-full max-w-lg sm:max-w-2xl bg-white h-full shadow-2xl flex flex-col z-10 animate-slideInRight border-l border-gray-100">
            
            {/* Drawer Header */}
            <div className="bg-gradient-to-r from-brand-maroon to-brand-darkMaroon text-white p-6 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/10 border border-brand-gold flex items-center justify-center text-brand-gold font-bold">
                  {drawerStudentDetails.dept || "ST"}
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg leading-tight">
                    {drawerStudentDetails.studentName} — Payment Ledger
                  </h3>
                  <p className="text-[10px] font-bold tracking-widest text-brand-gold uppercase mt-0.5">
                    Roll No: {drawerStudentDetails.rollNo} • Dept: {drawerStudentDetails.dept}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedHistoryStudent(null);
                  setFormError("");
                }}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/80 hover:text-white cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Drawer Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
              
              {/* Account Quick Status Cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl text-center">
                  <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Total Net Fee</span>
                  <span className="text-xs font-extrabold text-gray-800 block mt-1">₹{drawerStudentDetails.total.toLocaleString()}</span>
                </div>
                <div className="p-3 bg-emerald-50/30 border border-emerald-100/50 rounded-xl text-center">
                  <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider block">Total Paid</span>
                  <span className="text-xs font-extrabold text-emerald-700 block mt-1">₹{drawerStudentDetails.paidAmount.toLocaleString()}</span>
                </div>
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-center">
                  <span className="text-[9px] text-rose-600 font-bold uppercase tracking-wider block">Outstanding Due</span>
                  <span className="text-xs font-extrabold text-rose-700 block mt-1">₹{drawerStudentDetails.toBePaid.toLocaleString()}</span>
                </div>
              </div>

              {/* Record Payment Form (ADMIN ONLY) */}
              {!readOnly && !isFaculty && (
                <div className="bg-gray-50/50 border border-gray-150 rounded-2xl p-5 space-y-4">
                  <h4 className="text-xs font-bold text-brand-maroon uppercase tracking-wider border-b border-rose-100/60 pb-1.5 flex items-center gap-1.5">
                    <Plus size={13} strokeWidth={2.5} /> Record New Payment Clearance
                  </h4>

                  {formError && (
                    <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold rounded-lg flex items-center gap-2">
                      <AlertTriangle size={14} />
                      <span>{formError}</span>
                    </div>
                  )}

                  <form onSubmit={handleRecordPaymentSubmit} className="grid grid-cols-2 gap-3 text-xs font-semibold">
                    <div className="space-y-1">
                      <label className="text-gray-400">Fee Category</label>
                      <select
                        value={feeType}
                        onChange={(e) => setFeeType(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg font-bold text-gray-700 bg-white focus:outline-none focus:border-brand-maroon cursor-pointer"
                      >
                        <option value="Tuition Fees">Tuition Fees</option>
                        <option value="Uniform Fee">Uniform Fee</option>
                        <option value="Sports Uniform Fee">Sports Uniform Fee</option>
                        <option value="Exam Fee">Exam Fee</option>
                        <option value="Bus Fee">Bus Fee</option>
                        <option value="Activity Amount">Activity Amount</option>
                        <option value="Previous Pending">Previous Pending</option>
                        <option value="Fine">Fine</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-gray-400">Amount Paid (INR)</label>
                      <input
                        type="number"
                        placeholder="e.g. 5000"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg font-bold text-gray-700 bg-white focus:outline-none focus:border-brand-maroon placeholder-gray-300"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-gray-400">Payment Mode</label>
                      <select
                        value={paymentMode}
                        onChange={(e) => setPaymentMode(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg font-bold text-gray-700 bg-white focus:outline-none focus:border-brand-maroon cursor-pointer"
                      >
                        <option value="Online">Online Gateway</option>
                        <option value="UPI">UPI Payment</option>
                        <option value="Cash">Cash Counter</option>
                        <option value="Cheque">Cheque</option>
                        <option value="DD">Demand Draft (DD)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-gray-400">Clearance Date</label>
                      <input
                        type="date"
                        value={paymentDate}
                        onChange={(e) => setPaymentDate(e.target.value)}
                        required
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg font-bold text-gray-700 bg-white focus:outline-none focus:border-brand-maroon"
                      />
                    </div>

                    <div className="col-span-2 space-y-1">
                      <label className="text-gray-400">Transaction Remarks</label>
                      <input
                        type="text"
                        placeholder="e.g. Bank reference details or receipt checks"
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg font-semibold text-gray-700 bg-white focus:outline-none focus:border-brand-maroon placeholder-gray-300"
                      />
                    </div>

                    <div className="col-span-2 pt-2">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-2.5 bg-brand-maroon hover:bg-brand-darkMaroon text-white font-bold rounded-xl transition-all cursor-pointer shadow-sm text-xs flex items-center justify-center gap-1.5"
                      >
                        {isSubmitting ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <PiggyBank size={14} />
                            <span>Confirm & Record Receipt</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Drawer Transactions Timeline list */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-brand-maroon uppercase tracking-wider border-b border-rose-100 pb-1.5 flex items-center gap-1.5">
                  <History size={13} strokeWidth={2.5} /> Transaction History Logs
                </h4>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[11px] font-semibold text-gray-700">
                    <thead>
                      <tr className="bg-brand-maroon/5 text-brand-darkMaroon text-[10px] font-sans uppercase tracking-wider">
                        <th className="p-2.5 rounded-l-lg">Date</th>
                        <th className="p-2.5">Category</th>
                        <th className="p-2.5 text-right">Amount</th>
                        <th className="p-2.5">Mode</th>
                        <th className="p-2.5 rounded-r-lg">Receipt No</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-150">
                      {drawerStudentPayments.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-5 text-center text-gray-400 font-sans italic">
                            No payment history logged for this student.
                          </td>
                        </tr>
                      ) : (
                        drawerStudentPayments.map((p) => (
                          <tr key={p.paymentId} className="hover:bg-brand-maroon/[0.01]">
                            <td className="p-2.5 font-mono text-gray-500">{p.paymentDate}</td>
                            <td className="p-2.5">
                              <span className={`px-2 py-0.5 rounded text-[8.5px] font-sans font-bold border ${getFeeTypeBadgeClass(p.feeType)}`}>
                                {p.feeType}
                              </span>
                              {p.remarks && (
                                <div className="text-[8.5px] text-gray-400 font-sans font-normal italic mt-0.5">
                                  {p.remarks}
                                </div>
                              )}
                            </td>
                            <td className="p-2.5 text-right font-mono font-extrabold text-emerald-700">
                              ₹{p.amount.toLocaleString()}
                            </td>
                            <td className="p-2.5 font-sans font-bold text-gray-500">{p.paymentMode}</td>
                            <td className="p-2.5 font-mono text-gray-500">{p.receiptNo}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex gap-2 justify-end shrink-0">
              <button
                onClick={() => generatePDFReceipt(drawerStudentDetails)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Printer size={14} />
                <span>Generate PDF Receipt</span>
              </button>
              <button
                onClick={() => {
                  setSelectedHistoryStudent(null);
                  setFormError("");
                }}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-100 text-gray-600 font-bold rounded-xl text-xs transition-all cursor-pointer"
              >
                Close Drawer
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
