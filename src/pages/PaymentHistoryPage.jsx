import React, { useState, useMemo } from "react";
import { useFeeData } from "../context/FeeDataContext";
import { Search, Filter, FileDown, Calendar, Receipt } from "lucide-react";

export const PaymentHistoryPage = ({ readOnly = false }) => {
  const { payments, loading } = useFeeData();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedFeeType, setSelectedFeeType] = useState("All");
  const [selectedMode, setSelectedMode] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Get filter options dynamically
  const deptOptions = useMemo(() => {
    const depts = new Set(payments.map((p) => p.dept).filter(Boolean));
    return ["All", ...Array.from(depts)].sort();
  }, [payments]);

  const feeTypeOptions = [
    "All",
    "Tuition Fees",
    "Other Fees",
    "Bus Fee",
    "Activity Amount",
    "Previous Pending",
    "Fine"
  ];

  const modeOptions = ["All", "Cash", "Online", "UPI", "Cheque", "DD"];

  // Filter payments
  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      const matchSearch =
        (p.studentName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.rollNo || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.receiptNo || "").toLowerCase().includes(searchTerm.toLowerCase());

      const matchDept = selectedDept === "All" || p.dept === selectedDept;
      const matchFeeType = selectedFeeType === "All" || p.feeType === selectedFeeType;
      const matchMode = selectedMode === "All" || p.paymentMode === selectedMode;

      let matchDate = true;
      if (startDate) {
        matchDate = matchDate && p.paymentDate >= startDate;
      }
      if (endDate) {
        matchDate = matchDate && p.paymentDate <= endDate;
      }

      return matchSearch && matchDept && matchFeeType && matchMode && matchDate;
    });
  }, [payments, searchTerm, selectedDept, selectedFeeType, selectedMode, startDate, endDate]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      "Payment ID",
      "Roll No",
      "Student Name",
      "Department",
      "Fee Type",
      "Amount",
      "Payment Date",
      "Payment Mode",
      "Received By",
      "Receipt No",
      "Remarks"
    ];

    const rows = filteredPayments.map((p) => [
      p.paymentId,
      p.rollNo,
      p.studentName,
      p.dept,
      p.feeType,
      p.amount,
      p.paymentDate,
      p.paymentMode,
      p.receivedBy,
      p.receiptNo,
      p.remarks || ""
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Payment_History_Export_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

  return (
    <div className="space-y-6 animate-fadeIn font-serif">
      {/* Filters Toolbar */}
      <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm space-y-4">
        <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
          {/* Search box */}
          <div className="relative flex-1 md:max-w-xs">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
              <Search size={14} />
            </span>
            <input
              type="text"
              placeholder="Search Name, Roll, Receipt..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-xs font-sans font-semibold focus:outline-none focus:border-brand-maroon bg-gray-50/50 hover:bg-gray-50 focus:bg-white transition-all placeholder-gray-400"
            />
          </div>

          {/* Filters row */}
          <div className="flex flex-wrap items-center gap-4 flex-1">
            <div className="flex items-center gap-1.5">
              <label className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Dept:</label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-sans font-bold text-gray-600 bg-gray-50 hover:bg-gray-50 focus:outline-none focus:border-brand-maroon cursor-pointer"
              >
                {deptOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Type:</label>
              <select
                value={selectedFeeType}
                onChange={(e) => setSelectedFeeType(e.target.value)}
                className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-sans font-bold text-gray-600 bg-gray-50 hover:bg-gray-50 focus:outline-none focus:border-brand-maroon cursor-pointer"
              >
                {feeTypeOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wider">Mode:</label>
              <select
                value={selectedMode}
                onChange={(e) => setSelectedMode(e.target.value)}
                className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-sans font-bold text-gray-600 bg-gray-50 hover:bg-gray-50 focus:outline-none focus:border-brand-maroon cursor-pointer"
              >
                {modeOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* Date Filters */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="text-gray-400"><Calendar size={12} /></span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-2 py-1.5 border border-gray-200 rounded-lg text-xs font-sans font-semibold text-gray-600 focus:outline-none focus:border-brand-maroon cursor-pointer bg-gray-50"
                />
              </div>
              <span className="text-gray-300 font-sans text-xs">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-2 py-1.5 border border-gray-200 rounded-lg text-xs font-sans font-semibold text-gray-600 focus:outline-none focus:border-brand-maroon cursor-pointer bg-gray-50"
              />
            </div>
          </div>

          {/* Export Button */}
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 border border-brand-maroon/20 hover:border-brand-maroon hover:bg-rose-50 text-brand-maroon font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer xl:ml-auto"
          >
            <FileDown size={14} />
            <span>Export to CSV</span>
          </button>
        </div>
      </div>

      {/* Main Ledger Table */}
      <div className="bg-white rounded-2xl border border-gray-150 shadow-md p-4 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 gap-2">
            <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-sans font-semibold text-gray-400 uppercase tracking-wider">
              Retrieving Payment Transactions...
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-maroon text-white text-xs font-sans uppercase tracking-wider">
                  <th className="p-3 rounded-l-lg">Date</th>
                  <th className="p-3">Student Details</th>
                  <th className="p-3">Fee Category</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3">Payment Mode</th>
                  <th className="p-3">Receipt No</th>
                  <th className="p-3 rounded-r-lg">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-xs font-semibold text-gray-700">
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-gray-400 font-sans italic">
                      No payments found matching the specified filters.
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((p) => (
                    <tr key={p.paymentId} className="hover:bg-brand-maroon/[0.02] transition-colors">
                      <td className="p-3 whitespace-nowrap font-mono text-gray-600">
                        {p.paymentDate}
                      </td>
                      <td className="p-3">
                        <div className="font-sans text-gray-900 font-bold">{p.studentName}</div>
                        <div className="text-[10px] font-sans font-bold text-gray-400 mt-0.5">
                          {p.rollNo} • <span className="text-brand-maroon">{p.dept}</span>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[9.5px] font-sans font-bold border ${getFeeTypeBadgeClass(p.feeType)}`}>
                          {p.feeType}
                        </span>
                        {p.remarks && (
                          <div className="text-[9.5px] text-gray-400 font-sans font-normal italic mt-1 max-w-[180px] truncate" title={p.remarks}>
                            {p.remarks}
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-right font-mono font-extrabold text-emerald-700">
                        ₹{p.amount.toLocaleString()}
                      </td>
                      <td className="p-3 font-sans font-bold text-gray-500">
                        {p.paymentMode}
                      </td>
                      <td className="p-3 font-mono text-gray-500">
                        {p.receiptNo}
                      </td>
                      <td className="p-3 text-gray-500">
                        {p.receivedBy}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
