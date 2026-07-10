import React, { useState, useEffect, useMemo } from "react";
import { dataService } from "../services/dataService";
import {
  FileText,
  IndianRupee,
  CheckCircle2,
  X,
  Loader2,
  AlertCircle,
  Building2,
  ChevronDown,
  ChevronUp,
  Save,
  Check,
  Zap,
  ArrowRight
} from "lucide-react";

export const FeeStructuresPage = () => {
  const [structures, setStructures] = useState([]);
  const [loading, setLoading] = useState(true);

  // Layout UI states
  const [selectedDept, setSelectedDept] = useState("CSE");
  const [expandedYear, setExpandedYear] = useState(1); // 1, 2, 3, 4

  // Active form values (bound to the active dept, year, and quota)
  const [formData, setFormData] = useState({
    // GQ
    gqId: null,
    gqBatch: "2025",
    gqReg: "R2025",
    gqTuition: "0",
    gqBus: "0",
    gqUniform: "0",
    gqSports: "0",
    gqExam: "0",
    gqActivity: "0",
    // MQ
    mqId: null,
    mqBatch: "2025",
    mqReg: "R2025",
    mqTuition: "0",
    mqBus: "0",
    mqUniform: "0",
    mqSports: "0",
    mqExam: "0",
    mqActivity: "0"
  });

  const [savingLoading, setSavingLoading] = useState(false);
  const [applyLoadingId, setApplyLoadingId] = useState(null);
  const [toastMsg, setToastMsg] = useState("");

  const deptsList = ["CSE", "IT", "AI&DS", "EEE", "ECE", "CIVIL", "MECH"];
  const yearsList = [
    { label: "1st Year", val: 1, defaultBatch: "2025", defaultReg: "R2025" },
    { label: "2nd Year", val: 2, defaultBatch: "2024", defaultReg: "R2021" },
    { label: "3rd Year", val: 3, defaultBatch: "2023", defaultReg: "R2021" },
    { label: "4th Year", val: 4, defaultBatch: "2022", defaultReg: "R2021" }
  ];

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 4000);
  };

  const loadStructures = () => {
    setLoading(true);
    dataService.getFeeStructures()
      .then((data) => {
        setStructures(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load structures:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadStructures();
  }, []);

  // Update active form values whenever selectedDept or expandedYear changes
  useEffect(() => {
    if (loading) return;

    // Find GQ structure matching active dept and year of study
    const gq = structures.find(s => s.dept === selectedDept && s.yearOfStudy === expandedYear && s.quota === "Government");
    // Find MQ structure
    const mq = structures.find(s => s.dept === selectedDept && s.yearOfStudy === expandedYear && s.quota === "Management");

    const activeYearInfo = yearsList.find(y => y.val === expandedYear);

    setFormData({
      // GQ
      gqId: gq ? gq.id : null,
      gqBatch: gq ? gq.batchYear : (activeYearInfo ? activeYearInfo.defaultBatch : "2025"),
      gqReg: gq ? gq.regulation : (activeYearInfo ? activeYearInfo.defaultReg : "R2025"),
      gqTuition: gq ? String(gq.tuitionFees) : "0",
      gqBus: gq ? String(gq.busFee) : "0",
      gqUniform: gq ? String(gq.uniformFee) : "0",
      gqSports: gq ? String(gq.sportsUniformFee) : "0",
      gqExam: gq ? String(gq.examFee) : "0",
      gqActivity: gq ? String(gq.activityAmt) : "0",
      // MQ
      mqId: mq ? mq.id : null,
      mqBatch: mq ? mq.batchYear : (activeYearInfo ? activeYearInfo.defaultBatch : "2025"),
      mqReg: mq ? mq.regulation : (activeYearInfo ? activeYearInfo.defaultReg : "R2025"),
      mqTuition: mq ? String(mq.tuitionFees) : "0",
      mqBus: mq ? String(mq.busFee) : "0",
      mqUniform: mq ? String(mq.uniformFee) : "0",
      mqSports: mq ? String(mq.sportsUniformFee) : "0",
      mqExam: mq ? String(mq.examFee) : "0",
      mqActivity: mq ? String(mq.activityAmt) : "0"
    });
  }, [selectedDept, expandedYear, structures, loading]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveQuota = async (quotaType) => {
    setSavingLoading(true);
    const isGQ = quotaType === "Government";

    const payload = {
      dept: selectedDept,
      quota: quotaType,
      batchYear: isGQ ? formData.gqBatch : formData.mqBatch,
      regulation: isGQ ? formData.gqReg : formData.mqReg,
      yearOfStudy: expandedYear,
      tuitionFees: parseFloat(isGQ ? formData.gqTuition : formData.mqTuition) || 0,
      busFee: parseFloat(isGQ ? formData.gqBus : formData.mqBus) || 0,
      activityAmt: parseFloat(isGQ ? formData.gqActivity : formData.mqActivity) || 0,
      uniformFee: parseFloat(isGQ ? formData.gqUniform : formData.mqUniform) || 0,
      sportsUniformFee: parseFloat(isGQ ? formData.gqSports : formData.mqSports) || 0,
      examFee: parseFloat(isGQ ? formData.gqExam : formData.mqExam) || 0
    };

    try {
      await dataService.saveFeeStructure(payload);
      triggerToast(`Saved ${quotaType} quota template for ${selectedDept} (${expandedYear} Year).`);
      
      // Reload templates to sync states
      dataService.getFeeStructures().then(data => {
        setStructures(data);
        setSavingLoading(false);
      });
    } catch (error) {
      alert(error.message || "Failed to save fee structure.");
      setSavingLoading(false);
    }
  };

  const handleApplyQuota = async (quotaType) => {
    const isGQ = quotaType === "Government";
    const structId = isGQ ? formData.gqId : formData.mqId;

    if (!structId) {
      alert("Please save the configuration template first before applying it to students.");
      return;
    }

    setApplyLoadingId(structId);
    try {
      const res = await dataService.applyFeeStructure(structId);
      triggerToast(res.message || "Template successfully synced to matching students ledger sheets.");
    } catch (error) {
      alert(error.message || "Failed to apply templates.");
    } finally {
      setApplyLoadingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-8 font-serif">
      {/* Toast Notification */}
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
            <FileText size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Fee Structures Configurator</h2>
            <p className="text-sm text-gray-500 mt-1 font-sans">
              Define standard course fees by department, quota, and study year
            </p>
          </div>
        </div>
      </div>

      {/* ─── Configurator Grid ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: Department Selector */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-150 p-4 shadow-sm space-y-2 flex flex-col">
          <h3 className="text-xs font-sans font-bold text-gray-400 uppercase tracking-widest pl-1.5 mb-2">
            1. Select College Department
          </h3>
          <div className="space-y-1.5 flex-1 overflow-y-auto">
            {deptsList.map((dept) => {
              const isSelected = selectedDept === dept;
              return (
                <div 
                  key={dept}
                  onClick={() => setSelectedDept(dept)}
                  className={`p-3.5 rounded-xl cursor-pointer transition-all border flex items-center justify-between ${
                    isSelected 
                      ? "bg-brand-maroon border-brand-maroon text-white font-bold" 
                      : "bg-white border-transparent hover:bg-gray-50 text-gray-850"
                  }`}
                >
                  <span className="font-sans text-xs uppercase tracking-wider font-extrabold">{dept}</span>
                  <ArrowRight size={13} className={isSelected ? "text-white" : "text-gray-400"} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Accordion for 4 Years */}
        <div className="lg:col-span-9 space-y-4">
          <h3 className="text-xs font-sans font-bold text-gray-400 uppercase tracking-widest pl-1">
            2. Configure Year & Quotas ({selectedDept})
          </h3>

          <div className="space-y-3.5">
            {yearsList.map((yr) => {
              const isExpanded = expandedYear === yr.val;
              return (
                <div 
                  key={yr.val}
                  className="bg-white rounded-2xl border border-gray-150 shadow-sm overflow-hidden"
                >
                  {/* Accordion Trigger Header */}
                  <div 
                    onClick={() => setExpandedYear(isExpanded ? null : yr.val)}
                    className="p-4.5 bg-gray-50/50 hover:bg-gray-50 flex items-center justify-between cursor-pointer border-b border-gray-100"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${isExpanded ? "bg-brand-maroon" : "bg-gray-300"}`} />
                      <span className="text-sm font-bold text-gray-850">{yr.label} Templates</span>
                    </div>
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>

                  {/* Accordion Content Panel */}
                  {isExpanded && (
                    <div className="p-6 space-y-6 animate-fadeIn font-sans text-xs">
                      
                      {loading ? (
                        <div className="flex flex-col items-center justify-center py-10 gap-2">
                          <Loader2 className="animate-spin text-brand-maroon" size={24} />
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Loading details...</span>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          
                          {/* ─── GOVERNMENT QUOTA TEMPLATE ─── */}
                          <div className="bg-gray-50/40 p-5 rounded-2xl border border-gray-200/60 relative space-y-4">
                            <div className="flex justify-between items-center pb-2.5 border-b border-gray-200">
                              <span className="text-xs font-extrabold text-blue-700 bg-blue-50 border border-blue-100/50 px-2.5 py-1 rounded-lg uppercase tracking-wide">
                                Government Quota (GQ)
                              </span>
                              <span className="text-[10px] text-gray-400 font-bold">Code: GQ</span>
                            </div>

                            {/* Batch & Reg config */}
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[9.5px] font-bold text-gray-450 uppercase mb-1">Batch Year</label>
                                <input 
                                  type="text" 
                                  value={formData.gqBatch}
                                  onChange={(e) => handleInputChange("gqBatch", e.target.value)}
                                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 bg-white"
                                />
                              </div>
                              <div>
                                <label className="block text-[9.5px] font-bold text-gray-450 uppercase mb-1">Regulation</label>
                                <input 
                                  type="text" 
                                  value={formData.gqReg}
                                  onChange={(e) => handleInputChange("gqReg", e.target.value)}
                                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 bg-white"
                                />
                              </div>
                            </div>

                            {/* Fee Fields */}
                            <div className="space-y-2.5 pt-2">
                              <div>
                                <label className="block text-[9.5px] font-bold text-gray-500 uppercase mb-1">Tuition Fee (₹)</label>
                                <input 
                                  type="number" 
                                  value={formData.gqTuition}
                                  onChange={(e) => handleInputChange("gqTuition", e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg font-mono font-bold text-gray-850"
                                />
                              </div>
                              <div>
                                <label className="block text-[9.5px] font-bold text-gray-500 uppercase mb-1">Bus Fee (₹)</label>
                                <input 
                                  type="number" 
                                  value={formData.gqBus}
                                  onChange={(e) => handleInputChange("gqBus", e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg font-mono font-bold text-gray-850"
                                />
                              </div>

                              {/* Itemized Other Fee Details */}
                              <div className="border border-dashed border-gray-200 p-3 rounded-xl space-y-2.5">
                                <span className="block text-[9px] font-extrabold text-gray-400 uppercase tracking-widest mb-0.5">
                                  Itemized Other Fees Breakdown
                                </span>
                                <div className="grid grid-cols-3 gap-2">
                                  <div>
                                    <label className="block text-[8.5px] font-bold text-gray-400 uppercase mb-0.5">Uniform</label>
                                    <input 
                                      type="number" 
                                      value={formData.gqUniform}
                                      onChange={(e) => handleInputChange("gqUniform", e.target.value)}
                                      className="w-full px-2 py-1.5 border border-gray-200 rounded-lg font-mono font-bold text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[8.5px] font-bold text-gray-400 uppercase mb-0.5">Sports Uni</label>
                                    <input 
                                      type="number" 
                                      value={formData.gqSports}
                                      onChange={(e) => handleInputChange("gqSports", e.target.value)}
                                      className="w-full px-2 py-1.5 border border-gray-200 rounded-lg font-mono font-bold text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[8.5px] font-bold text-gray-400 uppercase mb-0.5">Exam Fee</label>
                                    <input 
                                      type="number" 
                                      value={formData.gqExam}
                                      onChange={(e) => handleInputChange("gqExam", e.target.value)}
                                      className="w-full px-2 py-1.5 border border-gray-200 rounded-lg font-mono font-bold text-xs"
                                    />
                                  </div>
                                </div>
                              </div>

                              <div>
                                <label className="block text-[9.5px] font-bold text-gray-500 uppercase mb-1">Activity Amt (₹)</label>
                                <input 
                                  type="number" 
                                  value={formData.gqActivity}
                                  onChange={(e) => handleInputChange("gqActivity", e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg font-mono font-bold text-gray-850"
                                />
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 pt-4">
                              <button
                                onClick={() => handleSaveQuota("Government")}
                                disabled={savingLoading}
                                className="w-1/2 py-2 px-3 bg-brand-maroon text-white font-bold rounded-xl hover:bg-brand-darkMaroon transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                              >
                                <Save size={13} />
                                Save Template
                              </button>
                              <button
                                onClick={() => handleApplyQuota("Government")}
                                disabled={applyLoadingId !== null}
                                className="w-1/2 py-2 px-3 border border-brand-maroon/20 hover:border-brand-maroon text-brand-maroon hover:bg-rose-50 text-[10.5px] font-bold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                              >
                                {applyLoadingId === formData.gqId ? (
                                  <>
                                    <Loader2 size={12} className="animate-spin" />
                                    Applying...
                                  </>
                                ) : (
                                  <>
                                    <Zap size={11} />
                                    Apply to Students
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* ─── MANAGEMENT QUOTA TEMPLATE ─── */}
                          <div className="bg-gray-50/40 p-5 rounded-2xl border border-gray-200/60 relative space-y-4">
                            <div className="flex justify-between items-center pb-2.5 border-b border-gray-200">
                              <span className="text-xs font-extrabold text-purple-700 bg-purple-50 border border-purple-100/50 px-2.5 py-1 rounded-lg uppercase tracking-wide">
                                Management Quota (MQ)
                              </span>
                              <span className="text-[10px] text-gray-400 font-bold">Code: MQ</span>
                            </div>

                            {/* Batch & Reg config */}
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[9.5px] font-bold text-gray-450 uppercase mb-1">Batch Year</label>
                                <input 
                                  type="text" 
                                  value={formData.mqBatch}
                                  onChange={(e) => handleInputChange("mqBatch", e.target.value)}
                                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 bg-white"
                                />
                              </div>
                              <div>
                                <label className="block text-[9.5px] font-bold text-gray-450 uppercase mb-1">Regulation</label>
                                <input 
                                  type="text" 
                                  value={formData.mqReg}
                                  onChange={(e) => handleInputChange("mqReg", e.target.value)}
                                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 bg-white"
                                />
                              </div>
                            </div>

                            {/* Fee Fields */}
                            <div className="space-y-2.5 pt-2">
                              <div>
                                <label className="block text-[9.5px] font-bold text-gray-500 uppercase mb-1">Tuition Fee (₹)</label>
                                <input 
                                  type="number" 
                                  value={formData.mqTuition}
                                  onChange={(e) => handleInputChange("mqTuition", e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg font-mono font-bold text-gray-850"
                                />
                              </div>
                              <div>
                                <label className="block text-[9.5px] font-bold text-gray-500 uppercase mb-1">Bus Fee (₹)</label>
                                <input 
                                  type="number" 
                                  value={formData.mqBus}
                                  onChange={(e) => handleInputChange("mqBus", e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg font-mono font-bold text-gray-850"
                                />
                              </div>

                              {/* Itemized Other Fee Details */}
                              <div className="border border-dashed border-gray-200 p-3 rounded-xl space-y-2.5">
                                <span className="block text-[9px] font-extrabold text-gray-400 uppercase tracking-widest mb-0.5">
                                  Itemized Other Fees Breakdown
                                </span>
                                <div className="grid grid-cols-3 gap-2">
                                  <div>
                                    <label className="block text-[8.5px] font-bold text-gray-400 uppercase mb-0.5">Uniform</label>
                                    <input 
                                      type="number" 
                                      value={formData.mqUniform}
                                      onChange={(e) => handleInputChange("mqUniform", e.target.value)}
                                      className="w-full px-2 py-1.5 border border-gray-200 rounded-lg font-mono font-bold text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[8.5px] font-bold text-gray-400 uppercase mb-0.5">Sports Uni</label>
                                    <input 
                                      type="number" 
                                      value={formData.mqSports}
                                      onChange={(e) => handleInputChange("mqSports", e.target.value)}
                                      className="w-full px-2 py-1.5 border border-gray-200 rounded-lg font-mono font-bold text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[8.5px] font-bold text-gray-400 uppercase mb-0.5">Exam Fee</label>
                                    <input 
                                      type="number" 
                                      value={formData.mqExam}
                                      onChange={(e) => handleInputChange("mqExam", e.target.value)}
                                      className="w-full px-2 py-1.5 border border-gray-200 rounded-lg font-mono font-bold text-xs"
                                    />
                                  </div>
                                </div>
                              </div>

                              <div>
                                <label className="block text-[9.5px] font-bold text-gray-500 uppercase mb-1">Activity Amt (₹)</label>
                                <input 
                                  type="number" 
                                  value={formData.mqActivity}
                                  onChange={(e) => handleInputChange("mqActivity", e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg font-mono font-bold text-gray-850"
                                />
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 pt-4">
                              <button
                                onClick={() => handleSaveQuota("Management")}
                                disabled={savingLoading}
                                className="w-1/2 py-2 px-3 bg-brand-maroon text-white font-bold rounded-xl hover:bg-brand-darkMaroon transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                              >
                                <Save size={13} />
                                Save Template
                              </button>
                              <button
                                onClick={() => handleApplyQuota("Management")}
                                disabled={applyLoadingId !== null}
                                className="w-1/2 py-2 px-3 border border-brand-maroon/20 hover:border-brand-maroon text-brand-maroon hover:bg-rose-50 text-[10.5px] font-bold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                              >
                                {applyLoadingId === formData.mqId ? (
                                  <>
                                    <Loader2 size={12} className="animate-spin" />
                                    Applying...
                                  </>
                                ) : (
                                  <>
                                    <Zap size={11} />
                                    Apply to Students
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                        </div>
                      )}

                    </div>
                  )}

                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
