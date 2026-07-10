import React, { useEffect, useState, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { useFeeData } from "../context/FeeDataContext";
import { dataService } from "../services/dataService";
import {
  User,
  GraduationCap,
  MapPin,
  Phone,
  Building2,
  CreditCard,
  IndianRupee,
  Award,
  Bus,
  FileText,
  CalendarCheck,
  AlertCircle,
  Clock,
  Receipt,
  BadgeCheck,
  Bookmark,
  UserCircle,
  Home,
  Hash,
  Users,
  Shield,
  Banknote,
  CircleDollarSign,
  ArrowDownCircle,
  ArrowUpCircle,
  Wallet,
  HandCoins,
  CalendarDays,
  MessageSquareText,
  Zap,
  Bell,
  X
} from "lucide-react";

// ─── Status Badge ────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const styles = {
    Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Pending: "bg-red-50 text-red-700 border-red-200",
  };
  const dots = {
    Paid: "bg-emerald-500",
    Pending: "bg-red-500",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide border ${styles[status] || styles.Pending}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dots[status] || dots.Pending}`} />
      {status}
    </span>
  );
};

// ─── Info Row Component ──────────────────────────────────────
const InfoRow = ({ icon: Icon, label, value, highlight, iconColor = "text-gray-400" }) => (
  <div className="flex items-start gap-3 py-3 border-b border-gray-50 last:border-0 group hover:bg-rose-50/20 -mx-2 px-2 rounded-lg transition-colors">
    <div className={`p-1.5 rounded-lg bg-gray-50 border border-gray-100 ${iconColor} shrink-0 mt-0.5`}>
      <Icon size={14} />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">
        {label}
      </p>
      <p
        className={`text-sm font-semibold truncate ${
          highlight ? highlight : "text-gray-700"
        }`}
      >
        {value || "—"}
      </p>
    </div>
  </div>
);

// ─── Fee Row Component ───────────────────────────────────────
const FeeRow = ({ label, amount, type = "normal" }) => {
  const colorMap = {
    normal: "text-gray-700",
    paid: "text-emerald-600",
    pending: "text-red-600",
    scholarship: "text-violet-600",
    total: "text-gray-900",
    highlight: "text-blue-600",
  };
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0 hover:bg-rose-50/20 -mx-2 px-2 rounded-lg transition-colors">
      <span className="text-xs font-semibold text-gray-500">{label}</span>
      <span className={`text-sm font-bold ${colorMap[type]}`}>
        ₹{(amount || 0).toLocaleString("en-IN")}
      </span>
    </div>
  );
};

// ─── Section Card ────────────────────────────────────────────
const SectionCard = ({ icon: Icon, title, badge, gradient, children }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
    {/* Gradient top stripe */}
    <div className={`h-1 bg-gradient-to-r ${gradient}`} />
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div
            className={`p-2 rounded-xl bg-gradient-to-br ${gradient} text-white shadow-sm`}
          >
            <Icon size={16} />
          </div>
          <h3 className="text-sm font-bold text-gray-800 tracking-wide">
            {title}
          </h3>
        </div>
        {badge && (
          <span className="text-[9px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md uppercase tracking-wider border border-gray-200/50">
            {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  </div>
);

export const StudentProfilePage = () => {
  const { user } = useAuth();
  const { students, payments, loading: dataLoading } = useFeeData();

  const [reminders, setReminders] = useState([]);

  // Lookup actual student record
  const s = useMemo(() => {
    if (!students || !user?.rollNo) return null;
    return students.find(
      (student) => (student.rollNo || "").trim().toLowerCase() === (user.rollNo || "").trim().toLowerCase()
    );
  }, [students, user]);

  // Load reminders
  useEffect(() => {
    if (user?.rollNo) {
      dataService.getStudentReminders(user.rollNo)
        .then(data => setReminders(data))
        .catch(err => console.error("Profile page reminders error:", err));
    }
  }, [user]);

  const handleDismissReminder = async (id) => {
    try {
      await dataService.dismissReminder(id);
      setReminders(prev => prev.filter(r => r.id !== id));
    } catch (e) {
      console.error("Failed to dismiss reminder:", e);
    }
  };

  // Filter payments for this specific student
  const studentPayments = useMemo(() => {
    if (!payments || !user?.rollNo) return [];
    return payments
      .filter((p) => (p.rollNo || "").trim().toLowerCase() === (user.rollNo || "").trim().toLowerCase())
      .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));
  }, [payments, user]);

  if (dataLoading || !students.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-2 font-serif">
        <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-sans font-semibold text-gray-450 uppercase tracking-widest">
          Loading Profile Ledger...
        </span>
      </div>
    );
  }

  if (!s) {
    return (
      <div className="bg-white rounded-2xl border border-rose-100 p-8 shadow-sm flex flex-col items-center text-center justify-center min-h-[300px] animate-fadeIn font-serif">
        <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-4">
          <AlertCircle size={24} />
        </div>
        <h3 className="font-bold text-lg text-gray-800 tracking-wide mb-1">
          Profile Record Not Synced
        </h3>
        <p className="text-xs text-gray-505 font-sans font-semibold max-w-md leading-relaxed">
          We could not load your corresponding registration profile details. Please contact the administrator.
        </p>
      </div>
    );
  }

  const quotaLabel = s.quota || "Convener";
  const totalPaid = s.paidAmount || 0;
  const totalPending = s.toBePaid || 0;
  const paymentPercentage = s.total > 0 ? Math.round((totalPaid / s.total) * 100) : 0;

  return (
    <div className="space-y-7 animate-fadeIn pb-8">
      
      {/* ─── Active Due Reminders Alerts ─── */}
      {reminders.length > 0 && (
        <div className="space-y-3 font-serif">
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

      {/* ─── Profile Hero Card ─── */}
      <div className="bg-gradient-to-r from-brand-maroon via-brand-darkMaroon to-brand-darkMaroon rounded-2xl p-6 shadow-lg relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>

        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-5">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-2xl bg-white/15 backdrop-blur-sm border-2 border-white/30 flex items-center justify-center text-white text-2xl font-extrabold shadow-xl font-sans">
            {(s.studentName || "ST")
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")}
          </div>

          {/* Name & Meta */}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-extrabold text-white tracking-wide mb-1">
              {s.studentName}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mb-3 font-sans">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 text-white text-[10px] font-bold tracking-wide backdrop-blur-sm border border-white/10">
                <Hash size={10} />
                {s.rollNo}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 text-white text-[10px] font-bold tracking-wide backdrop-blur-sm border border-white/10">
                <Building2 size={10} />
                {s.dept}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-400/20 text-emerald-200 text-[10px] font-bold tracking-wide backdrop-blur-sm border border-emerald-400/20">
                <BadgeCheck size={10} />
                {quotaLabel} Quota
              </span>
            </div>
            <p className="text-xs text-rose-200 font-medium">
              {s.admissionType || "Regular"} · Community: {s.community || "—"} · Father: {s.fatherName || "—"}
            </p>
          </div>

          {/* Payment Progress Ring */}
          <div className="shrink-0 bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10 text-center font-sans">
            <div className="relative w-16 h-16 mx-auto mb-2">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="none"
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth="5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={`${(paymentPercentage / 100) * 175.93} 175.93`}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-white">
                {paymentPercentage}%
              </span>
            </div>
            <p className="text-[9px] font-bold text-rose-200 uppercase tracking-widest">
              Fee Paid
            </p>
          </div>
        </div>
      </div>

      {/* ─── Quick Stats Cards ─── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-sans">
        {[
          {
            label: "Total Fee",
            value: `₹${(s.total || 0).toLocaleString("en-IN")}`,
            icon: CircleDollarSign,
            color: "from-brand-maroon to-brand-darkMaroon",
            textColor: "text-brand-maroon",
          },
          {
            label: "Paid Amount",
            value: `₹${(s.paidAmount || 0).toLocaleString("en-IN")}`,
            icon: ArrowUpCircle,
            color: "from-emerald-500 to-emerald-600",
            textColor: "text-emerald-600",
          },
          {
            label: "Balance",
            value: `₹${(s.toBePaid || 0).toLocaleString("en-IN")}`,
            icon: ArrowDownCircle,
            color: "from-red-500 to-red-600",
            textColor: "text-red-600",
          },
          {
            label: "Scholarship",
            value: `₹${(s.scholarshipAmount || 0).toLocaleString("en-IN")}`,
            icon: Award,
            color: "from-violet-500 to-violet-600",
            textColor: "text-violet-600",
          },
        ].map((stat) => {
          const StatIcon = stat.icon;
          return (
            <div
              key={stat.label}
              className="group bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden"
            >
              <div
                className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${stat.color} opacity-80`}
              />
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-sm group-hover:scale-110 transition-transform`}
                >
                  <StatIcon size={16} strokeWidth={1.8} />
                </div>
                <div>
                  <p className="text-[9px] font-bold text-gray-405 uppercase tracking-widest">
                    {stat.label}
                  </p>
                  <p className={`text-base font-extrabold ${stat.textColor}`}>
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── Main Content Grid ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Personal Info + Address */}
        <div className="lg:col-span-5 space-y-5">
          {/* Personal Information */}
          <SectionCard
            icon={User}
            title="Personal Information"
            badge="Student"
            gradient="from-brand-maroon to-brand-darkMaroon"
          >
            <div className="space-y-0">
              <InfoRow icon={UserCircle} label="Student Name" value={s.studentName} />
              <InfoRow icon={Hash} label="Roll Number" value={s.rollNo} highlight="text-brand-maroon font-bold font-mono" />
              <InfoRow icon={Building2} label="Department" value={s.dept} />
              <InfoRow icon={Bookmark} label="Quota" value={s.quota} />
              <InfoRow icon={GraduationCap} label="Admission Type" value={s.admissionType} />
              <InfoRow icon={Shield} label="Community" value={s.community} />
              <InfoRow icon={Users} label="Father Name" value={s.fatherName} />
              <InfoRow icon={Phone} label="Phone" value={s.phone} highlight="text-brand-maroon font-semibold" />
            </div>
          </SectionCard>

          {/* Address */}
          <SectionCard
            icon={MapPin}
            title="Address Details"
            badge="Contact"
            gradient="from-cyan-500 to-cyan-600"
          >
            <div className="space-y-0">
              <InfoRow icon={Home} label="Address Line 1" value={s.address1} />
              <InfoRow icon={Home} label="Address Line 2" value={s.address2} />
              <InfoRow icon={MapPin} label="City" value={s.city} />
              <InfoRow icon={Hash} label="Pincode" value={s.pincode} />
            </div>
          </SectionCard>

          {/* Admin Fields */}
          <SectionCard
            icon={FileText}
            title="Administrative Details"
            badge="Internal"
            gradient="from-gray-500 to-gray-600"
          >
            <div className="space-y-0">
              <InfoRow
                icon={CalendarDays}
                label="Permission Date"
                value={s.permissionDate}
              />
              <InfoRow
                icon={MessageSquareText}
                label="Remarks"
                value={s.remarks}
              />
            </div>
          </SectionCard>
        </div>

        {/* Right Column: Fee Breakdown */}
        <div className="lg:col-span-7 space-y-5">
          {/* Fee Breakdown */}
          <SectionCard
            icon={IndianRupee}
            title="Fee Breakdown"
            badge="Current Year"
            gradient="from-emerald-500 to-emerald-600"
          >
            <div className="space-y-0">
              <FeeRow label="Previous Pending" amount={s.previousPending} />
              <FeeRow label="Tuition Fees" amount={s.tuitionFees} />
              <FeeRow label="Other Fees" amount={s.otherFees} />
              <FeeRow
                label="Scholarship Amount"
                amount={s.scholarshipAmount}
                type="scholarship"
              />
              <FeeRow label="Bus Fee" amount={s.busFee} />
              <FeeRow label="Activity Amount" amount={s.activityAmt} />

              {/* Divider */}
              <div className="my-2 border-t-2 border-dashed border-gray-200" />

              <div className="flex items-center justify-between py-3 -mx-2 px-2 bg-rose-50/50 rounded-xl">
                <span className="text-xs font-extrabold text-gray-800 uppercase tracking-wider">
                  Total Fee
                </span>
                <span className="text-lg font-extrabold text-gray-900">
                  ₹{(s.total || 0).toLocaleString("en-IN")}
                </span>
              </div>

              <FeeRow label="Paid Amount" amount={s.paidAmount} type="paid" />
              <FeeRow label="Fine Amount" amount={s.fineAmount} />

              {/* To Be Paid Highlight */}
              <div className="mt-2 flex items-center justify-between py-3 -mx-2 px-2 bg-red-50/60 rounded-xl border border-red-100">
                <span className="text-xs font-extrabold text-red-700 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertCircle size={13} />
                  To Be Paid
                </span>
                <span className="text-lg font-extrabold text-red-600">
                  ₹{(s.toBePaid || 0).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </SectionCard>

          {/* Pending Breakdown */}
          <SectionCard
            icon={Clock}
            title="Pending Fee Breakdown"
            badge="Outstanding"
            gradient="from-amber-500 to-amber-600"
          >
            <div className="grid grid-cols-3 gap-3 mb-4 font-sans text-xs">
              {[
                { label: "Tuition Pending", value: s.pendingTuition, color: "red" },
                { label: "Other Pending", value: s.pendingOther, color: "amber" },
                { label: "Bus Pending", value: s.pendingBus, color: "orange" },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`p-3 rounded-xl bg-${item.color}-50 border border-${item.color}-100 text-center`}
                >
                  <p className="text-base font-extrabold text-gray-800">
                    ₹{(item.value || 0).toLocaleString("en-IN")}
                  </p>
                  <p className="text-[9px] font-bold text-gray-405 uppercase tracking-wider mt-0.5">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
            {/* Total Pending */}
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-200">
              <span className="text-xs font-extrabold text-amber-800 uppercase tracking-wider">
                Total Pending
              </span>
              <span className="text-lg font-extrabold text-amber-700">
                ₹{(totalPending || 0).toLocaleString("en-IN")}
              </span>
            </div>
          </SectionCard>

          {/* Payment History */}
          <SectionCard
            icon={Receipt}
            title="Payment History"
            badge={`${studentPayments.length} Records`}
            gradient="from-violet-500 to-violet-600"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs">
                <thead>
                  <tr className="border-b border-gray-100">
                    {["Receipt No", "Date", "Description", "Amount", "Mode", "Status"].map(
                      (h) => (
                        <th
                          key={h}
                          className="pb-3 pr-3 text-[9px] font-extrabold text-gray-400 uppercase tracking-widest whitespace-nowrap"
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 font-semibold">
                  {studentPayments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-gray-450 italic font-sans">
                        No payments recorded yet.
                      </td>
                    </tr>
                  ) : (
                    studentPayments.map((tx) => (
                      <tr
                        key={tx.paymentId}
                        className="group hover:bg-rose-50/20 transition-colors"
                      >
                        <td className="py-2.5 pr-3 text-[11px] font-bold text-brand-maroon tracking-wide">
                          {tx.receiptNo}
                        </td>
                        <td className="py-2.5 pr-3 text-[11px] font-medium text-gray-550">
                          {tx.paymentDate}
                        </td>
                        <td className="py-2.5 pr-3 text-[11px] font-semibold text-gray-700 max-w-[180px] truncate">
                          {tx.feeType}
                        </td>
                        <td className="py-2.5 pr-3 text-[11px] font-bold text-emerald-600">
                          ₹{tx.amount.toLocaleString("en-IN")}
                        </td>
                        <td className="py-2.5 pr-3">
                          <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded uppercase">
                            {tx.paymentMode}
                          </span>
                        </td>
                        <td className="py-2.5">
                          <StatusBadge status="Paid" />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
};
