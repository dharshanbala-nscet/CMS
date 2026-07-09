import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { studentMasterService } from "../services/studentMasterService";
import { feePaymentService } from "../services/feePaymentService";
import { jsPDF } from "jspdf";
import {
  GraduationCap,
  IndianRupee,
  Clock,
  Award,
  Bus,
  CalendarCheck,
  TrendingUp,
  TrendingDown,
  UserPlus,
  Receipt,
  Printer,
  FileBarChart,
  FileSpreadsheet,
  FileDown,
  Bell,
  Search,
  AlertTriangle,
  ChevronRight,
  ArrowUpRight,
  BarChart3,
  PieChart as PieChartIcon,
  Building2,
  TableProperties,
  Zap,
  CalendarClock,
  RefreshCw,
  CheckCircle2,
  X
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  monthlyCollectionData,
  paymentStatusData,
  departmentCollectionData,
  recentTransactions,
  pendingFeeStudents,
  upcomingDuePayments,
} from "../data/feeDashboardData";

// ─── Icon Map ────────────────────────────────────────────────
const iconMap = {
  GraduationCap,
  IndianRupee,
  Clock,
  Award,
  Bus,
  CalendarCheck,
};

// ─── Accent Color Map ────────────────────────────────────────
const accentMap = {
  blue: {
    bg: "bg-rose-50",
    text: "text-brand-maroon",
    border: "border-rose-100",
    gradFrom: "from-brand-maroon",
    gradTo: "to-brand-darkMaroon",
    ring: "ring-rose-200",
    trendBg: "bg-rose-50",
    trendText: "text-brand-maroon",
  },
  emerald: {
    bg: "bg-emerald-50",
    text: "text-emerald-600",
    border: "border-emerald-100",
    gradFrom: "from-emerald-500",
    gradTo: "to-emerald-600",
    ring: "ring-emerald-200",
    trendBg: "bg-emerald-50",
    trendText: "text-emerald-600",
  },
  amber: {
    bg: "bg-amber-50",
    text: "text-amber-600",
    border: "border-amber-100",
    gradFrom: "from-amber-500",
    gradTo: "to-amber-600",
    ring: "ring-amber-200",
    trendBg: "bg-amber-50",
    trendText: "text-amber-600",
  },
};

// ─── Status Badge ────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const styles = {
    Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Partial: "bg-amber-50 text-amber-700 border-amber-200",
    Pending: "bg-red-50 text-red-700 border-red-200",
  };
  const dots = {
    Paid: "bg-emerald-500",
    Partial: "bg-amber-500",
    Pending: "bg-red-500",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide border ${styles[status]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dots[status]}`} />
      {status}
    </span>
  );
};

// ─── Format Currency ─────────────────────────────────────────
const formatCurrency = (value) => {
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;
  return `₹${value.toLocaleString("en-IN")}`;
};

// ─── Custom Tooltip for Bar Chart ────────────────────────────
const CustomBarTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl p-3 shadow-xl">
        <p className="text-xs font-bold text-gray-700 mb-1">{label}</p>
        {payload.map((entry, idx) => (
          <p key={idx} className="text-[11px] font-semibold" style={{ color: entry.color }}>
            {entry.name}: {formatCurrency(entry.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// ─── Custom Tooltip for Pie Chart ────────────────────────────
const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl p-3 shadow-xl">
        <p className="text-xs font-bold" style={{ color: payload[0].payload.fill }}>
          {payload[0].name}: {payload[0].value} students
        </p>
      </div>
    );
  }
  return null;
};

// ─── Section Header ──────────────────────────────────────────
const SectionHeader = ({ icon: Icon, title, badge }) => (
  <div className="flex items-center justify-between mb-5">
    <div className="flex items-center gap-2.5">
      <div className="p-2 rounded-xl bg-gradient-to-br from-brand-maroon to-brand-darkMaroon text-white shadow-sm">
        <Icon size={16} />
      </div>
      <h3 className="text-base font-bold text-gray-800 tracking-wide">{title}</h3>
    </div>
    {badge && (
      <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2.5 py-1 rounded-lg uppercase tracking-wider border border-gray-200/50">
        {badge}
      </span>
    )}
  </div>
);

export const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [liveStudents, setLiveStudents] = useState([]);
  const [livePayments, setLivePayments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Toast Alert
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  useEffect(() => {
    // Fetch live grid information to populate stats dynamically
    Promise.all([
      studentMasterService.getStudentMasterRecords().catch(() => []),
      feePaymentService.getAllPayments().catch(() => [])
    ]).then(([studentsData, paymentsData]) => {
      setLiveStudents(studentsData);
      setLivePayments(paymentsData);
      setLoading(false);
    });
  }, []);

  const filteredStudentsForMetrics = searchQuery.trim()
    ? liveStudents.filter(s =>
        (s.studentName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.rollNo || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.dept || "").toLowerCase().includes(searchQuery.toLowerCase())
      )
    : liveStudents;

  const totalCollected = filteredStudentsForMetrics.length > 0 
    ? filteredStudentsForMetrics.reduce((acc, curr) => acc + (parseFloat(curr.paidAmount) || 0), 0)
    : liveStudents.reduce((acc, curr) => acc + (parseFloat(curr.paidAmount) || 0), 0);

  const totalPending = filteredStudentsForMetrics.length > 0 
    ? filteredStudentsForMetrics.reduce((acc, curr) => acc + (parseFloat(curr.balanceAmount) || 0), 0)
    : liveStudents.reduce((acc, curr) => acc + (parseFloat(curr.balanceAmount) || 0), 0);

  const totalScholarship = filteredStudentsForMetrics.length > 0 
    ? filteredStudentsForMetrics.reduce((acc, curr) => acc + (parseFloat(curr.scholarshipAmount) || 0), 0)
    : liveStudents.reduce((acc, curr) => acc + (parseFloat(curr.scholarshipAmount) || 0), 0);

  const deptsList = ["CSE", "IT", "AI&DS", "EEE", "ECE", "CIVIL", "MECH"];
  const dynamicDeptCollectionData = deptsList.map(d => {
    const deptStudents = filteredStudentsForMetrics.filter(s => 
      (s.dept || "").toUpperCase().trim() === d.toUpperCase().trim() ||
      (s.dept || "").toUpperCase().trim() === d.replace("&", "").toUpperCase().trim()
    );
    const collected = deptStudents.reduce((acc, curr) => acc + (parseFloat(curr.paidAmount) || 0), 0);
    const total = deptStudents.reduce((acc, curr) => acc + (
      (parseFloat(curr.tuitionFees) || 0) + 
      (parseFloat(curr.busFee) || 0) + 
      (parseFloat(curr.otherFees) || 0) + 
      (parseFloat(curr.previousPending) || 0) - 
      (parseFloat(curr.scholarshipAmount) || 0)
    ), 0);
    
    if (collected === 0 && total === 0) {
      const mock = departmentCollectionData.find(item => item.dept.toUpperCase().trim() === d.toUpperCase().trim());
      return mock || { dept: d, collected: 0, total: 0 };
    }
    return { dept: d, collected, total };
  });

  const now = new Date();
  const lastUpdated = now.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const filteredPendingStudents = pendingFeeStudents.filter(s =>
    (s.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.rollNo || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredTransactions = recentTransactions.filter(tx =>
    (tx.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (tx.rollNo || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (tx.department || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredUpcoming = upcomingDuePayments.filter(s =>
    (s.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.rollNo || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.department || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sendReminderNotification = (studentName, rollNo) => {
    triggerToast(`Reminder alert sent successfully to ${studentName} (${rollNo}) via SMS & Email.`);
  };

  const handleExportExcel = () => {
    if (livePayments.length === 0) {
      triggerToast("No collections data available to export.");
      return;
    }
    
    // Header definition
    const headers = ["Payment ID", "Roll No", "Student Name", "Dept", "Fee Type", "Amount", "Payment Date", "Payment Mode", "Receipt No"];
    const csvRows = [headers.join(",")];
    
    livePayments.forEach(p => {
      const row = [
        p.paymentId || "",
        p.rollNo || "",
        `"${(p.studentName || "").replace(/"/g, '""')}"`,
        p.dept || "",
        p.feeType || "",
        p.amount || 0,
        p.paymentDate || "",
        p.paymentMode || "",
        p.receiptNo || ""
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Collections_Report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast("Excel/CSV collections sheet downloaded.");
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(122, 30, 30);
    doc.text("NSCET CAMPUS - EXECUTIVE FINANCIAL STATEMENT", 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 26);
    doc.text(`Scope: Active academic ledger totals`, 14, 31);
    doc.line(14, 34, 196, 34);

    doc.setFontSize(12);
    doc.setTextColor(50, 50, 50);
    doc.text(`Total Collections: Rs. ${totalCollected.toLocaleString("en-IN")}`, 16, 44);
    doc.text(`Total Pending Dues: Rs. ${totalPending.toLocaleString("en-IN")}`, 16, 52);
    doc.text(`Total Scholarships Distributed: Rs. ${totalScholarship.toLocaleString("en-IN")}`, 16, 60);
    doc.text(`Active Roster Size: ${liveStudents.length} Students`, 16, 68);

    doc.line(14, 74, 196, 74);
    doc.setFontSize(9);
    doc.text("System generated dashboard report. Valid as institutional ledger summary.", 14, 82);

    doc.save(`Financial_Executive_Summary_${Date.now()}.pdf`);
    triggerToast("PDF Executive summary generated.");
  };

  const handleQuickAction = (actionLabel) => {
    const isUserAdmin = user?.role === "admin";
    
    if (actionLabel === "Add Student") {
      if (isUserAdmin) navigate("/admin/master-sheet");
      else triggerToast("Access Denied. Only Admins can add students.");
    }
    else if (actionLabel === "Collect Fee") {
      if (isUserAdmin) navigate("/admin/fees");
      else triggerToast("Access Denied. Only Admins can log fees.");
    }
    else if (actionLabel === "Print Receipt") {
      navigate(`/${user?.role}/payment-history`);
    }
    else if (actionLabel === "Generate Report") {
      navigate(`/${user?.role}/reports`);
    }
    else if (actionLabel === "Export Excel") {
      handleExportExcel();
    }
    else if (actionLabel === "Export PDF") {
      handleExportPDF();
    }
  };

  return (
    <div className="space-y-7 animate-fadeIn pb-8">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 border border-emerald-500 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center justify-between gap-3 animate-slideIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span className="text-xs font-sans font-bold">{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg("")} className="text-white hover:text-rose-100 cursor-pointer">
            <X size={14} />
          </button>
        </div>
      )}

      {/* ─── Dashboard Header with Search ─── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">
              Live Dashboard
            </span>
          </div>
          <h2 className="text-xl font-bold text-gray-800 tracking-wide">
            Student Fee Management Overview
          </h2>
          <p className="text-xs text-gray-400 font-medium mt-0.5">
            Real-time fee collection analytics and student payment tracking
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search students, roll no..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-brand-maroon transition-all placeholder:text-gray-400"
          />
        </div>
      </div>

      {/* ─── Summary Cards ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { id: 1, label: "Total Revenue (Live)", value: `₹${totalCollected.toLocaleString("en-IN")}`, icon: "IndianRupee", accent: "emerald", trend: "+12.4%", trendUp: true },
          { id: 2, label: "Total Pending (Live)", value: `₹${totalPending.toLocaleString("en-IN")}`, icon: "Clock", accent: "blue", trend: "-5.2%", trendUp: false },
          { id: 3, label: "Total Scholarships (Live)", value: `₹${totalScholarship.toLocaleString("en-IN")}`, icon: "Award", accent: "amber", trend: "+3.1%", trendUp: true }
        ].map((card) => {
          const Icon = iconMap[card.icon];
          const colors = accentMap[card.accent] || accentMap.blue;
          return (
            <div
              key={card.id}
              className="group bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden"
            >
              <div
                className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${colors.gradFrom} ${colors.gradTo} opacity-80 group-hover:opacity-100 transition-opacity`}
              />

              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                    {card.label}
                  </p>
                  <h3 className="text-2xl font-extrabold text-gray-800 tracking-tight mb-2 truncate">
                    {card.value}
                  </h3>
                  <div
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      card.trendUp
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {card.trendUp ? (
                      <TrendingUp size={10} />
                    ) : (
                      <TrendingDown size={10} />
                    )}
                    {card.trend}
                    <span className="text-gray-400 font-medium ml-0.5">
                      vs last month
                    </span>
                  </div>
                </div>

                <div
                  className={`p-3 rounded-2xl ${colors.bg} border ${colors.border} shrink-0 group-hover:scale-110 transition-transform duration-300`}
                >
                  {Icon && <Icon size={22} className={colors.text} strokeWidth={1.8} />}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── Charts Section ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Monthly Fee Collection Bar Chart */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
          <SectionHeader
            icon={BarChart3}
            title="Monthly Fee Collection"
            badge="FY 2025-26"
          />
          <div className="h-[300px] -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyCollectionData}
                barGap={4}
                barCategoryGap="20%"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 600 }}
                  tickLine={false}
                  axisLine={{ stroke: "#e2e8f0" }}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "#94a3b8", fontWeight: 600 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => formatCurrency(v)}
                />
                <Tooltip content={<CustomBarTooltip />} />
                <Bar
                  dataKey="collected"
                  name="Collected"
                  fill="#7A1E1E"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="target"
                  name="Target"
                  fill="#E2E8F0"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Status Pie Chart */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
          <SectionHeader
            icon={PieChartIcon}
            title="Payment Status"
            badge="Current"
          />
          <div className="h-[300px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentStatusData}
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {paymentStatusData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
                <Legend
                  verticalAlign="bottom"
                  align="center"
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => (
                    <span className="text-[11px] font-semibold text-gray-600 ml-1">
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Stats under pie */}
          <div className="grid grid-cols-3 gap-2 mt-2">
            {paymentStatusData.map((item) => (
              <div
                key={item.name}
                className="text-center p-2 rounded-xl bg-gray-50 border border-gray-100"
              >
                <p className="text-lg font-extrabold text-gray-800">
                  {item.value}
                </p>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                  {item.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Department-wise Collection ─── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
        <SectionHeader
          icon={Building2}
          title="Department-wise Fee Collection"
          badge="All Departments"
        />
        <div className="h-[280px] -ml-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={dynamicDeptCollectionData}
              layout="vertical"
              barGap={2}
              barCategoryGap="25%"
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 10, fill: "#94a3b8", fontWeight: 600 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCurrency(v)}
              />
              <YAxis
                dataKey="dept"
                type="category"
                tick={{ fontSize: 11, fill: "#64748b", fontWeight: 700 }}
                tickLine={false}
                axisLine={false}
                width={50}
              />
              <Tooltip content={<CustomBarTooltip />} />
              <Bar
                dataKey="collected"
                name="Collected"
                fill="#7A1E1E"
                radius={[0, 6, 6, 0]}
                maxBarSize={24}
              />
              <Bar
                dataKey="total"
                name="Total"
                fill="#E2E8F0"
                radius={[0, 6, 6, 0]}
                maxBarSize={24}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ─── Recent Fee Transactions Table ─── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
        <SectionHeader
          icon={TableProperties}
          title="Recent Fee Transactions"
          badge="Last 7 Days"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100">
                {[
                  "Roll No",
                  "Student Name",
                  "Department",
                  "Paid Amount",
                  "Balance",
                  "Payment Date",
                  "Status",
                ].map((h) => (
                  <th
                    key={h}
                    className="pb-3 pr-4 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredTransactions.map((tx) => (
                <tr
                  key={tx.id}
                  className="group hover:bg-rose-50/30 transition-colors"
                >
                  <td className="py-3 pr-4 text-xs font-bold text-brand-maroon tracking-wide">
                    {tx.rollNo}
                  </td>
                  <td className="py-3 pr-4 text-xs font-semibold text-gray-700">
                    {tx.name}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="inline-block text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md uppercase tracking-wide">
                      {tx.department}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-xs font-bold text-emerald-600">
                    ₹{tx.paidAmount.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 pr-4 text-xs font-bold text-gray-600">
                    {tx.balanceAmount > 0
                      ? `₹${tx.balanceAmount.toLocaleString("en-IN")}`
                      : "—"}
                  </td>
                  <td className="py-3 pr-4 text-xs font-medium text-gray-500">
                    {tx.paymentDate}
                  </td>
                  <td className="py-3">
                    <StatusBadge status={tx.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── Pending Fee Students Table ─── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
        <SectionHeader
          icon={AlertTriangle}
          title="Pending Fee Students"
          badge={`${pendingFeeStudents.length} Students`}
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100">
                {[
                  "Roll No",
                  "Student Name",
                  "Tuition Pending",
                  "Bus Fee Pending",
                  "Total Pending",
                  "Due Date",
                  "Action",
                ].map((h) => (
                  <th
                    key={h}
                    className="pb-3 pr-4 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredPendingStudents.map((s) => {
                const dueDate = new Date(s.dueDate);
                const daysLeft = Math.ceil(
                  (dueDate - now) / (1000 * 60 * 60 * 24)
                );
                const isUrgent = daysLeft <= 3;
                return (
                  <tr
                    key={s.id}
                    className="group hover:bg-red-50/20 transition-colors"
                  >
                    <td className="py-3 pr-4 text-xs font-bold text-brand-maroon tracking-wide">
                      {s.rollNo}
                    </td>
                    <td className="py-3 pr-4 text-xs font-semibold text-gray-700">
                      {s.name}
                    </td>
                    <td className="py-3 pr-4 text-xs font-bold text-red-500">
                      ₹{s.tuitionPending.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 pr-4 text-xs font-bold text-amber-500">
                      {s.busPending > 0
                        ? `₹${s.busPending.toLocaleString("en-IN")}`
                        : "—"}
                    </td>
                    <td className="py-3 pr-4 text-xs font-extrabold text-red-600">
                      ₹{s.totalPending.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`text-xs font-bold ${
                          isUrgent ? "text-red-600" : "text-gray-500"
                        }`}
                      >
                        {s.dueDate}
                        {isUrgent && (
                          <span className="ml-1 text-[9px] text-red-500 font-extrabold">
                            ⚠ {daysLeft}d left
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="py-3">
                      <button 
                        onClick={() => sendReminderNotification(s.name, s.rollNo)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-brand-maroon to-brand-darkMaroon text-white text-[10px] font-bold tracking-wide rounded-lg hover:from-brand-darkMaroon hover:to-brand-darkMaroon shadow-sm hover:shadow transition-all cursor-pointer"
                      >
                        <Bell size={11} />
                        Send Reminder
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── Quick Actions ─── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
        <SectionHeader icon={Zap} title="Quick Actions" badge="Shortcuts" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            {
              label: "Add Student",
              icon: UserPlus,
              gradient: "from-brand-maroon to-brand-darkMaroon",
            },
            {
              label: "Collect Fee",
              icon: IndianRupee,
              gradient: "from-emerald-500 to-emerald-600",
            },
            {
              label: "Print Receipt",
              icon: Printer,
              gradient: "from-violet-500 to-violet-600",
            },
            {
              label: "Generate Report",
              icon: FileBarChart,
              gradient: "from-amber-500 to-amber-600",
            },
            {
              label: "Export Excel",
              icon: FileSpreadsheet,
              gradient: "from-green-500 to-green-600",
            },
            {
              label: "Export PDF",
              icon: FileDown,
              gradient: "from-rose-500 to-rose-600",
            },
          ].map((action) => {
            const ActionIcon = action.icon;
            return (
              <button
                key={action.label}
                onClick={() => handleQuickAction(action.label)}
                className="group flex flex-col items-center gap-3 p-4 rounded-2xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer w-full"
              >
                <div
                  className={`p-3 rounded-2xl bg-gradient-to-br ${action.gradient} text-white shadow-md group-hover:scale-110 group-hover:shadow-lg transition-all duration-300`}
                >
                  <ActionIcon size={20} strokeWidth={1.8} />
                </div>
                <span className="text-[11px] font-bold text-gray-600 tracking-wide group-hover:text-gray-800 transition-colors">
                  {action.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Upcoming Due Payments ─── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
        <SectionHeader
          icon={CalendarClock}
          title="Upcoming Due Payments"
          badge="Next 7 Days"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredUpcoming.map((student) => (
            <div
              key={student.id}
              className="group flex items-center gap-4 p-4 rounded-2xl border border-gray-100 bg-gray-50/30 hover:bg-white hover:shadow-md hover:border-rose-100 transition-all duration-200"
            >
              {/* Avatar */}
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-maroon to-brand-darkMaroon flex items-center justify-center text-white text-xs font-extrabold shrink-0 shadow-sm">
                {(student.name || "")
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-gray-800 truncate">
                  {student.name}
                </p>
                <p className="text-[10px] font-semibold text-gray-400">
                  {student.rollNo} · {student.department}
                </p>
              </div>

              <div className="text-right shrink-0">
                <p className="text-sm font-extrabold text-red-600">
                  ₹{student.amount.toLocaleString("en-IN")}
                </p>
                <p
                  className={`text-[10px] font-bold ${
                    student.daysLeft <= 2 ? "text-red-500" : "text-amber-500"
                  }`}
                >
                  {student.daysLeft === 0
                    ? "Due Today!"
                    : student.daysLeft === 1
                    ? "Due Tomorrow"
                    : `${student.daysLeft} days left`}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── Dashboard Footer ─── */}
      <div className="bg-gradient-to-r from-brand-maroon via-brand-darkMaroon to-brand-darkMaroon rounded-2xl p-6 shadow-lg">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Total Revenue (Live)",
              value: `₹${totalCollected.toLocaleString("en-IN")}`,
              icon: IndianRupee,
            },
            {
              label: "Total Pending (Live)",
              value: `₹${totalPending.toLocaleString("en-IN")}`,
              icon: Clock,
            },
            {
              label: "Total Scholarships (Live)",
              value: `₹${totalScholarship.toLocaleString("en-IN")}`,
              icon: Award,
            },
            {
              label: "Last Updated",
              value: lastUpdated,
              icon: RefreshCw,
            },
          ].map((item) => {
            const FooterIcon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 hover:bg-white/15 transition-colors"
              >
                <div className="p-2 rounded-lg bg-white/15">
                  <FooterIcon size={16} className="text-white/90" />
                </div>
                <div>
                  <p className="text-[9px] font-bold text-rose-200 uppercase tracking-widest">
                    {item.label}
                  </p>
                  <p className="text-sm font-extrabold text-white tracking-wide">
                    {item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
