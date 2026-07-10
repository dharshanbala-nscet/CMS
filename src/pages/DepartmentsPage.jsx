import React, { useState, useEffect } from "react";
import { dataService } from "../services/dataService";
import { useAuth } from "../context/AuthContext";
import {
  Building2,
  Search,
  Plus,
  Users,
  GraduationCap,
  CalendarDays,
  MoreVertical,
  Edit2,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  Cpu,
  Globe,
  BrainCircuit,
  Radio,
  Zap,
  HardHat,
  Settings
} from "lucide-react";

const getDeptIcon = (code) => {
  const cleanCode = (code || "").trim().toUpperCase();
  switch (cleanCode) {
    case "CSE":
      return <Cpu size={22} className="stroke-[1.8]" />;
    case "IT":
      return <Globe size={22} className="stroke-[1.8]" />;
    case "AI&DS":
    case "AIDS":
    case "AI AND DS":
      return <BrainCircuit size={22} className="stroke-[1.8]" />;
    case "ECE":
      return <Radio size={22} className="stroke-[1.8]" />;
    case "EEE":
      return <Zap size={22} className="stroke-[1.8]" />;
    case "CIVIL":
      return <HardHat size={22} className="stroke-[1.8]" />;
    case "MECH":
      return <Settings size={22} className="stroke-[1.8]" />;
    default:
      return <Building2 size={22} className="stroke-[1.8]" />;
  }
};

export const DepartmentsPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");
  const [editingDeptId, setEditingDeptId] = useState(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState({ isOpen: false, dept: null });
  const [activeMenuId, setActiveMenuId] = useState(null);

  useEffect(() => {
    const closeMenus = () => setActiveMenuId(null);
    window.addEventListener("click", closeMenus);
    return () => window.removeEventListener("click", closeMenus);
  }, []);

  // Form Fields
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [hod, setHod] = useState("");
  const [intake, setIntake] = useState("");
  const [established, setEstablished] = useState("");

  const loadDepartments = () => {
    setLoading(true);
    dataService.getDepartments()
      .then((data) => {
        setDepartments(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load departments:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const handleOpenAddModal = () => {
    setEditingDeptId(null);
    setCode("");
    setName("");
    setHod("");
    setIntake("120");
    setEstablished("2026");
    setModalError("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (dept) => {
    setEditingDeptId(dept.id);
    setCode(dept.code || "");
    setName(dept.name || "");
    setHod(dept.hod || "");
    setIntake(String(dept.studentCount || 0));
    setEstablished(dept.established || "2026");
    setModalError("");
    setIsModalOpen(true);
  };

  const handleDeleteClick = (dept) => {
    setDeleteConfirmation({ isOpen: true, dept });
  };

  const handleConfirmDelete = async () => {
    const { dept } = deleteConfirmation;
    if (!dept) return;
    try {
      await dataService.deleteDepartment(dept.id);
      setDeleteConfirmation({ isOpen: false, dept: null });
      loadDepartments();
    } catch (err) {
      alert(err.message || "Failed to delete department.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code || !name || !hod) {
      setModalError("Code, Name, and HOD are required fields.");
      return;
    }

    setModalLoading(true);
    setModalError("");

    const payload = {
      code: code.trim(),
      name: name.trim(),
      HOD: hod.trim(),
      intake: parseInt(intake, 10) || 0,
      established: parseInt(established, 10) || 2026
    };

    try {
      if (editingDeptId) {
        await dataService.updateDepartment(editingDeptId, payload);
      } else {
        await dataService.addDepartment(payload);
      }
      setIsModalOpen(false);
      loadDepartments();
    } catch (err) {
      setModalError(err.message || "Failed to save department.");
    } finally {
      setModalLoading(false);
    }
  };

  const filteredDepts = departments.filter((dept) =>
    (dept.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (dept.code || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (dept.hod || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fadeIn pb-8 font-serif">
      {/* ─── Header Section ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-brand-maroon to-brand-darkMaroon" />
        
        <div className="flex items-center gap-4 pl-2">
          <div className="p-3 bg-brand-maroon/10 text-brand-maroon rounded-xl">
            <Building2 size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Departments</h2>
            <p className="text-sm text-gray-500 mt-1 font-sans">
              Manage academic departments, HODs, and course structures
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search departments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-maroon/20 focus:border-brand-maroon transition-all"
            />
          </div>
          {isAdmin && (
            <button 
              onClick={handleOpenAddModal}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-brand-maroon to-brand-darkMaroon text-white text-sm font-bold rounded-xl shadow-sm hover:shadow transition-all shrink-0 cursor-pointer"
            >
              <Plus size={16} />
              Add Department
            </button>
          )}
        </div>
      </div>

      {/* ─── Quick Stats ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Departments", value: departments.length, icon: Building2 },
          { label: "Total Students", value: departments.reduce((acc, curr) => acc + (curr.studentCount || 0), 0), icon: GraduationCap },
          { label: "Total Faculty", value: departments.reduce((acc, curr) => acc + (curr.facultyCount || 24), 0), icon: Users }
        ].map((stat, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-brand-maroon/10 text-brand-maroon rounded-xl">
              <stat.icon size={20} />
            </div>
            <div>
              <p className="text-xs font-sans font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-2xl font-extrabold text-gray-800">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* ─── Departments Grid ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {loading ? (
          <div className="col-span-1 lg:col-span-2 flex flex-col items-center justify-center py-12 gap-2">
            <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-sans font-semibold text-gray-400 uppercase tracking-wider">
              Retrieving Departments...
            </span>
          </div>
        ) : filteredDepts.length > 0 ? (
          filteredDepts.map((dept) => (
            <div key={dept.id || dept.code} className="bg-white rounded-2xl border border-gray-150 shadow-sm hover:shadow-md hover:border-brand-maroon/30 transition-all p-6 group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-maroon to-brand-darkMaroon flex items-center justify-center text-white shadow-sm shrink-0">
                    {getDeptIcon(dept.code)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-gray-800 leading-tight">{dept.name}</h3>
                      <span className="text-[10px] font-sans font-bold text-brand-maroon bg-rose-50 border border-rose-100/50 px-2.5 py-0.5 rounded-lg shrink-0">
                        {dept.code}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-gray-505 font-sans mt-1">HOD: <span className="text-gray-700 font-serif">{dept.hod}</span></p>
                  </div>
                </div>
                <div className="relative">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenuId(activeMenuId === dept.id ? null : dept.id);
                    }}
                    className="text-gray-400 hover:text-gray-700 p-1.5 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <MoreVertical size={18} />
                  </button>
                  
                  {activeMenuId === dept.id && (
                    <div className="absolute right-0 mt-1 w-36 bg-white border border-gray-200/60 rounded-xl shadow-xl z-10 py-1.5 animate-fadeIn">
                      <button
                        onClick={() => handleOpenEditModal(dept)}
                        className="w-full text-left px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-rose-50/50 hover:text-brand-maroon flex items-center gap-2 cursor-pointer font-sans"
                      >
                        <Edit2 size={13} />
                        Edit Details
                      </button>
                      {isAdmin && (
                        <button
                          onClick={() => handleDeleteClick(dept)}
                          className="w-full text-left px-3.5 py-2 text-xs font-semibold text-red-650 hover:bg-rose-50/50 flex items-center gap-2 cursor-pointer font-sans"
                        >
                          <Trash2 size={13} />
                          Delete Dept
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 py-4 border-t border-b border-gray-50 mb-4">
                <div className="text-center">
                  <p className="text-lg font-extrabold text-gray-800">{dept.facultyCount || 24}</p>
                  <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-widest flex items-center justify-center gap-1 mt-0.5"><Users size={10}/> Faculty</p>
                </div>
                <div className="text-center border-l border-r border-gray-50">
                  <p className="text-lg font-extrabold text-gray-800">{dept.studentCount || 0}</p>
                  <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-widest flex items-center justify-center gap-1 mt-0.5"><GraduationCap size={10}/> Students</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-extrabold text-gray-800">{dept.established}</p>
                  <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-widest flex items-center justify-center gap-1 mt-0.5"><CalendarDays size={10}/> Since</p>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-sans font-bold tracking-wide uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {dept.status || "Active"}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-1 lg:col-span-2 text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <Building2 size={32} className="mx-auto text-gray-300 mb-3" />
            <h3 className="text-lg font-bold text-gray-700">No departments found</h3>
            <p className="text-sm text-gray-400">Try adjusting your search query.</p>
          </div>
        )}
      </div>

      {/* ─── Add/Edit Department Modal ─── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-gray-100 w-full max-w-md p-6 shadow-2xl relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X size={20} />
            </button>

            <h3 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
              <Building2 className="text-brand-maroon" size={20} />
              {editingDeptId ? "Edit Department" : "Add New Department"}
            </h3>
            <p className="text-xs text-gray-400 font-semibold mb-4 font-sans">
              {editingDeptId ? "Modify configuration details of the department." : "Enter academic configurations for the new department."}
            </p>

            {modalError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl flex items-start gap-2 text-xs font-semibold">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 font-sans text-xs">
              <div>
                <label className="block text-gray-500 font-bold mb-1">Department Code</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. EEE, MECH"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  disabled={modalLoading}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 bg-gray-50 focus:border-brand-maroon focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-gray-500 font-bold mb-1">Department Name</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Electrical and Electronics Engineering"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={modalLoading}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 bg-gray-50 focus:border-brand-maroon focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-gray-500 font-bold mb-1">Head of Department (HOD)</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Dr. A. Rajendran"
                  value={hod}
                  onChange={(e) => setHod(e.target.value)}
                  disabled={modalLoading}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 bg-gray-50 focus:border-brand-maroon focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-500 font-bold mb-1">Student Intake</label>
                  <input 
                    type="number"
                    value={intake}
                    onChange={(e) => setIntake(e.target.value)}
                    disabled={modalLoading}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 bg-gray-50 focus:border-brand-maroon focus:bg-white focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 font-bold mb-1">Established Year</label>
                  <input 
                    type="number"
                    value={established}
                    onChange={(e) => setEstablished(e.target.value)}
                    disabled={modalLoading}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 bg-gray-50 focus:border-brand-maroon focus:bg-white focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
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
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>{editingDeptId ? "Save" : "Create"}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ─── Custom Premium Delete Confirmation Modal ─── */}
      {deleteConfirmation.isOpen && deleteConfirmation.dept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-gray-100 w-full max-w-sm p-6 shadow-2xl relative animate-scaleUp text-center font-sans">
            <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-100">
              <Trash2 size={24} />
            </div>
            
            <h3 className="text-base font-bold text-gray-800 mb-2">
              Confirm Department Deletion
            </h3>
            <p className="text-xs text-gray-500 font-semibold mb-6 font-sans">
              Are you sure you want to delete the "{deleteConfirmation.dept.name || deleteConfirmation.dept.code}" department? This will delete its configurations. This action cannot be undone.
            </p>

            <div className="flex gap-2.5">
              <button 
                onClick={() => setDeleteConfirmation({ isOpen: false, dept: null })}
                className="w-1/2 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-605 font-bold rounded-xl text-xs transition-all cursor-pointer font-sans"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmDelete}
                className="w-1/2 py-2.5 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white font-bold rounded-xl text-xs shadow-sm hover:shadow transition-all cursor-pointer font-sans"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
