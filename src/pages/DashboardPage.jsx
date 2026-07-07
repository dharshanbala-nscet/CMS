import React, { useState } from "react";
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
  feeSummaryCards,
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
  violet: {
    bg: "bg-violet-50",
    text: "text-violet-600",
    border: "border-violet-100",
    gradFrom: "from-violet-500",
    gradTo: "to-violet-600",
    ring: "ring-violet-200",
    trendBg: "bg-violet-50",
    trendText: "text-violet-600",
  },
  cyan: {
    bg: "bg-cyan-50",
    text: "text-cyan-600",
    border: "border-cyan-100",
    gradFrom: "from-cyan-500",
    gradTo: "to-cyan-600",
    ring: "ring-cyan-200",
    trendBg: "bg-cyan-50",
    trendText: "text-cyan-600",
  },
  rose: {
    bg: "bg-rose-50",
    text: "text-rose-600",
    border: "border-rose-100",
    gradFrom: "from-rose-500",
    gradTo: "to-rose-600",
    ring: "ring-rose-200",
    trendBg: "bg-rose-50",
    trendText: "text-rose-600",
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

// ═══════════════════════════════════════════════════════════════
// ███  MAIN DASHBOARD COMPONENT  ███
// ═══════════════════════════════════════════════════════════════
export const DashboardPage = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const now = new Date();
  const lastUpdated = now.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <div className="space-y-7 animate-fadeIn pb-8">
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
        {feeSummaryCards.map((card) => {
          const Icon = iconMap[card.icon];
          const colors = accentMap[card.accent];
          return (
            <div
              key={card.id}
              className="group bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden"
            >
              {/* Decorative gradient stripe */}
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
              data={departmentCollectionData}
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
              {recentTransactions.map((tx) => (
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
              {pendingFeeStudents.map((s) => {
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
                      <button className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-brand-maroon to-brand-darkMaroon text-white text-[10px] font-bold tracking-wide rounded-lg hover:from-brand-darkMaroon hover:to-brand-darkMaroon shadow-sm hover:shadow transition-all cursor-pointer">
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
                className="group flex flex-col items-center gap-3 p-4 rounded-2xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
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
          {upcomingDuePayments.map((student) => (
            <div
              key={student.id}
              className="group flex items-center gap-4 p-4 rounded-2xl border border-gray-100 bg-gray-50/30 hover:bg-white hover:shadow-md hover:border-rose-100 transition-all duration-200"
            >
              {/* Avatar */}
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-maroon to-brand-darkMaroon flex items-center justify-center text-white text-xs font-extrabold shrink-0 shadow-sm">
                {student.name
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
              label: "Total Revenue",
              value: "₹2,09,20,500",
              icon: IndianRupee,
            },
            {
              label: "Total Pending",
              value: "₹24,68,500",
              icon: Clock,
            },
            {
              label: "Total Scholarships",
              value: "₹12,35,000",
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
