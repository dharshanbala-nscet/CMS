import React, { useState, useEffect, useMemo } from "react";
import { studentMasterService } from "../services/studentMasterService";
import { dataService } from "../services/dataService";
import {
  Bell,
  Search,
  Filter,
  X,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Send,
  Building2
} from "lucide-react";

export const RemindersPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");

  // Send Modal state
  const [activeStudent, setActiveStudent] = useState(null);
  const [reminderTitle, setReminderTitle] = useState("");
  const [reminderMsg, setReminderMsg] = useState("");
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");

  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 4000);
  };

  const loadDefaulters = () => {
    setLoading(true);
    studentMasterService.getStudentMasterRecords()
      .then((data) => {
        // Only keep students with active dues
        setStudents(data.filter(s => (parseFloat(s.toBePaid) || 0) > 0));
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load defaulters:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadDefaulters();
  }, []);

  const deptOptions = useMemo(() => {
    const depts = new Set(students.map((s) => s.dept).filter(Boolean));
    return ["All", ...Array.from(depts)].sort();
  }, [students]);

  // Filter local rows
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchSearch =
        (s.studentName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.rollNo || "").toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchDept = selectedDept === "All" || s.dept === selectedDept;
      
      return matchSearch && matchDept;
    });
  }, [students, searchTerm, selectedDept]);

  const handleOpenModal = (student) => {
    setActiveStudent(student);
    setReminderTitle("Fee Dues Reminder Notice");
    setReminderMsg(
      `Dear ${student.studentName}, this is to inform you that you have an outstanding fee balance of Rs. ${student.toBePaid.toLocaleString()} remaining in your student ledger profile. Kindly settle this amount at the fees desk immediately to avoid further registration blocks.`
    );
    setModalError("");
    setModalLoading(false);
  };

  const handleSendReminder = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError("");

    try {
      await dataService.sendReminder(activeStudent.rollNo, reminderTitle, reminderMsg);
      setActiveStudent(null);
      triggerToast(`Due reminder notification successfully posted to ${activeStudent.studentName}'s dashboard.`);
    } catch (err) {
      setModalError(err.message || "Failed to post reminder.");
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-8 font-serif">
      {/* Toast Alerts */}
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

      {/* ─── Header ─── */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-brand-maroon to-brand-darkMaroon" />
        
        <div className="flex items-center gap-4 pl-2">
          <div className="p-3 bg-brand-maroon/10 text-brand-maroon rounded-xl">
            <Bell size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Send Fee Reminders</h2>
            <p className="text-sm text-gray-500 mt-1 font-sans">
              Post individual outstanding balance notices directly to student portals and dashboards
            </p>
          </div>
        </div>
      </div>

      {/* ─── Toolbar Filters ─── */}
      <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex flex-col md:flex-row items-center gap-4 justify-between font-sans text-xs">
        <div className="relative w-full md:max-w-xs">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
            <Search size={14} />
          </span>
          <input
            type="text"
            placeholder="Search roll number or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-maroon bg-gray-50/50 hover:bg-gray-50 focus:bg-white transition-all placeholder-gray-400"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <label className="text-xs font-bold text-gray-400 flex items-center gap-1 shrink-0">
            <Filter size={12} /> Dept:
          </label>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-650 bg-gray-50 hover:bg-gray-50 focus:outline-none cursor-pointer"
          >
            {deptOptions.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ─── Students Defaulters List ─── */}
      <div className="bg-white rounded-2xl border border-gray-150 shadow-md p-4 overflow-x-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-2">
            <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-sans font-semibold text-gray-400 tracking-wider uppercase">
              Retrieving pending balances...
            </span>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-20 font-sans text-xs text-gray-400 italic">
            No pending balances or matches found.
          </div>
        ) : (
          <table className="w-full text-left border-collapse font-sans text-xs">
            <thead>
              <tr className="border-b border-gray-150 text-gray-400 font-extrabold uppercase tracking-widest text-[9.5px] pb-3">
                <th className="pb-3 pl-2">Roll No</th>
                <th className="pb-3">Student Name</th>
                <th className="pb-3">Dept</th>
                <th className="pb-3">Quota</th>
                <th className="pb-3 text-right">Pending Balance</th>
                <th className="pb-3 text-right pr-4">Reminder Portal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-gray-700 font-semibold">
              {filteredStudents.map((s) => (
                <tr key={s.rollNo} className="hover:bg-rose-50/10 transition-colors">
                  <td className="py-3.5 pl-2 font-mono font-bold text-gray-800">
                    {s.rollNo}
                  </td>
                  <td className="py-3.5 font-serif text-sm font-bold text-gray-800">
                    {s.studentName}
                  </td>
                  <td className="py-3.5 font-serif text-brand-maroon text-[11px] font-extrabold">
                    {s.dept}
                  </td>
                  <td className="py-3.5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-gray-100 text-gray-650 border border-gray-200">
                      {s.quota}
                    </span>
                  </td>
                  <td className="py-3.5 text-right font-mono font-extrabold text-rose-600">
                    ₹{s.toBePaid.toLocaleString()}
                  </td>
                  <td className="py-3.5 text-right pr-4">
                    <button
                      onClick={() => handleOpenModal(s)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-brand-maroon to-brand-darkMaroon text-white font-bold rounded-xl shadow-sm hover:shadow transition-all cursor-pointer text-[10.5px]"
                    >
                      <Bell size={12} />
                      Send Due Reminder
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ─── Send Reminder Modal ─── */}
      {activeStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-gray-100 w-full max-w-md p-6 shadow-2xl relative font-sans text-xs">
            <button 
              onClick={() => setActiveStudent(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X size={20} />
            </button>

            <h3 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2 font-serif">
              <Bell className="text-brand-maroon animate-bounce" size={20} />
              Compose Due Notice
            </h3>
            <p className="text-xs text-gray-450 font-semibold mb-4">
              Write a personalized dashboard alert for <strong className="text-gray-700">{activeStudent.studentName} ({activeStudent.rollNo})</strong>.
            </p>

            {modalError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl flex items-start gap-2 font-semibold">
                <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSendReminder} className="space-y-4">
              <div>
                <label className="block text-gray-500 font-bold mb-1">Notice Title</label>
                <input 
                  type="text"
                  required
                  value={reminderTitle}
                  onChange={(e) => setReminderTitle(e.target.value)}
                  disabled={modalLoading}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-750 bg-gray-50 focus:border-brand-maroon focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-gray-500 font-bold mb-1">Alert Message</label>
                <textarea 
                  rows={4}
                  required
                  value={reminderMsg}
                  onChange={(e) => setReminderMsg(e.target.value)}
                  disabled={modalLoading}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 bg-gray-50 focus:border-brand-maroon focus:bg-white focus:outline-none transition-all resize-none leading-relaxed"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button 
                  type="button"
                  onClick={() => setActiveStudent(null)}
                  disabled={modalLoading}
                  className="w-1/2 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-600 font-bold rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={modalLoading}
                  className="w-1/2 py-2.5 bg-gradient-to-r from-brand-maroon to-brand-darkMaroon text-white font-bold rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {modalLoading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Sending Alert...</span>
                    </>
                  ) : (
                    <>
                      <Send size={13} />
                      <span>Post Notice</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
