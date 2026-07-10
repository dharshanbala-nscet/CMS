import React, { useEffect, useState, useMemo, useRef } from "react";
import { studentMasterService } from "../services/studentMasterService";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
ModuleRegistry.registerModules([AllCommunityModule]);
import { jsPDF } from "jspdf";
import {
  Search,
  FileDown,
  DollarSign,
  Users,
  PiggyBank,
  Receipt,
  Plus,
  Trash2,
  Filter,
  Eye,
  Printer,
  X,
  CreditCard,
  User,
  MapPin,
  Building,
  Upload
} from "lucide-react";

// Import AG Grid core CSS and theme CSS
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";

// Required Cell Renderer Component
const RequiredCellRenderer = (params) => {
  const value = params.value;
  if (value === undefined || value === null || String(value).trim() === "") {
    return (
      <div className="flex items-center justify-between w-full h-full text-rose-500 font-semibold px-1 pointer-events-none">
        <span className="text-gray-400 italic text-[10px]">Required</span>
        <span className="text-rose-500 font-bold animate-pulse text-sm" title="This field is required">★</span>
      </div>
    );
  }
  return <span className="pointer-events-none">{value}</span>;
};

// Pinned Action Column Cell Renderer
const ActionsCellRenderer = (params) => {
  return (
    <div className="flex items-center justify-center gap-1.5 h-full">
      <button
        onClick={() => params.onView(params.data)}
        title="View Record Details"
        className="p-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
      >
        <Eye size={14} strokeWidth={2.5} />
      </button>

      <button
        onClick={() => params.onReceipt(params.data)}
        title="Generate PDF Receipt"
        className="p-1 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
      >
        <Printer size={14} strokeWidth={2.5} />
      </button>

      <button
        onClick={() => params.onDelete(params.data)}
        title="Delete Record"
        className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
      >
        <Trash2 size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
};

export const StudentMasterPage = () => {
  const [rowData, setRowData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering States
  const [quickFilterText, setQuickFilterText] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedQuota, setSelectedQuota] = useState("All");
  const [selectedCommunity, setSelectedCommunity] = useState("All");

  // Selection states
  const [selectedRows, setSelectedRows] = useState([]);
  const [drawerStudent, setDrawerStudent] = useState(null);
  
  // Mobile check state to dynamically disable pinning on narrow viewports
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  // Custom premium delete confirmation modal state
  const [deleteConfirmation, setDeleteConfirmation] = useState({
    isOpen: false,
    message: "",
    onConfirm: null,
  });

  const gridRef = useRef(null);
  const fileInputRef = useRef(null);

  // Monitor viewport size to adjust column pinning on the fly
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Load spreadsheet data and append unique internal IDs
  useEffect(() => {
    studentMasterService.getStudentMasterRecords().then((data) => {
      const dataWithIds = data.map((item, idx) => ({
        ...item,
        id: item.rollNo || `student-${idx}-${Date.now()}`
      }));
      setRowData(dataWithIds);
      setLoading(false);
    });
  }, []);

  // Compute unique dropdown values dynamically
  const deptOptions = useMemo(() => {
    const depts = new Set(rowData.map((r) => r.dept).filter(Boolean));
    return ["All", ...Array.from(depts)].sort();
  }, [rowData]);

  const quotaOptions = useMemo(() => {
    const quotas = new Set(rowData.map((r) => r.quota).filter(Boolean));
    return ["All", ...Array.from(quotas)].sort();
  }, [rowData]);

  const communityOptions = useMemo(() => {
    const communities = new Set(rowData.map((r) => r.community).filter(Boolean));
    return ["All", ...Array.from(communities)].sort();
  }, [rowData]);

  // Client-side filtering logic
  const filteredRowData = useMemo(() => {
    return rowData.filter((row) => {
      // Always show newly created rows so they don't get hidden by active filters/searches while being edited
      if (row.id && String(row.id).startsWith("student-new-")) {
        return true;
      }

      if (quickFilterText.trim()) {
        const query = quickFilterText.toLowerCase();
        const matchesSearch =
          (row.rollNo || "").toLowerCase().includes(query) ||
          (row.studentName || "").toLowerCase().includes(query) ||
          (row.phone || "").toLowerCase().includes(query);
        
        if (!matchesSearch) return false;
      }

      if (selectedDept !== "All" && row.dept !== selectedDept) {
        return false;
      }

      if (selectedQuota !== "All" && row.quota !== selectedQuota) {
        return false;
      }

      if (selectedCommunity !== "All" && row.community !== selectedCommunity) {
        return false;
      }

      return true;
    });
  }, [rowData, quickFilterText, selectedDept, selectedQuota, selectedCommunity]);

  // Calculate live stats dynamically
  const stats = useMemo(() => {
    if (filteredRowData.length === 0) {
      return { totalFees: 0, totalPaid: 0, totalBalance: 0 };
    }
    const totalFees = filteredRowData.reduce((sum, row) => sum + (parseFloat(row.total) || 0), 0);
    const totalPaid = filteredRowData.reduce((sum, row) => sum + (parseFloat(row.paidAmount) || 0), 0);
    const totalBalance = filteredRowData.reduce((sum, row) => sum + (parseFloat(row.toBePaid) || 0), 0);

    return { totalFees, totalPaid, totalBalance };
  }, [filteredRowData]);

  // Checkbox selection listener
  const onSelectionChanged = () => {
    if (gridRef.current && gridRef.current.api) {
      const selectedNodes = gridRef.current.api.getSelectedNodes();
      setSelectedRows(selectedNodes.map((node) => node.data));
    }
  };

  // Add Row at the top
  const onAddRow = () => {
    const newRow = {
      id: `student-new-${Date.now()}-${Math.random()}`,
      dept: "",
      rollNo: "",
      studentName: "",
      quota: "",
      admissionType: "",
      community: "",
      previousPending: 0,
      tuitionFees: 0,
      otherFees: 0,
      busFee: 0,
      scholarshipAmount: 0,
      annaUnivRegNo: "",
      total: 0,
      paidAmount: 0,
      balanceAmount: 0,
      fineAmount: 0,
      toBePaid: 0,
      address1: "",
      address2: "",
      city: "",
      pincode: "",
      phone: "",
      fatherName: "",
      quotaGroupId: 1,
      permissionDate: "",
      remarks: "",
      activityAmt: 0,
      pendingTuition: 0,
      pendingOther: 0,
      pendingBus: 0
    };

    setRowData((prevData) => [newRow, ...prevData]);

    setTimeout(() => {
      if (gridRef.current && gridRef.current.api) {
        gridRef.current.api.setFocusedCell(0, "rollNo");
        gridRef.current.api.startEditingCell({
          rowIndex: 0,
          colKey: "rollNo"
        });
      }
    }, 120);
  };

  // Delete checked rows
  const onDeleteSelected = () => {
    if (selectedRows.length === 0) return;
    
    setDeleteConfirmation({
      isOpen: true,
      message: `Are you sure you want to delete the ${selectedRows.length} selected student record(s)? This action cannot be undone.`,
      onConfirm: () => {
        const selectedRollNos = selectedRows
          .filter(r => !r.id.startsWith("student-new-"))
          .map((row) => row.rollNo);

        const deleteAction = selectedRollNos.length > 0 
          ? studentMasterService.deleteStudents(selectedRollNos) 
          : Promise.resolve();

        deleteAction
          .then(() => {
            const selectedIds = selectedRows.map((row) => row.id);
            setRowData((prevData) => prevData.filter((row) => !selectedIds.includes(row.id)));
            setSelectedRows([]);
            if (gridRef.current && gridRef.current.api) {
              gridRef.current.api.deselectAll();
            }
          })
          .catch(err => {
            alert(`Failed to delete record(s) from database: ${err.message}`);
          });
      }
    });
  };

  // Import CSV handler
  const onBtnImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const csvText = e.target.result;
      if (!csvText) return;

      try {
        const lines = csvText.split(/\r?\n/).filter(line => line.trim() !== "");
        if (lines.length <= 1) {
          alert("CSV file is empty or missing data rows.");
          return;
        }

        const headers = lines[0].split(",").map(h => h.trim().replace(/^["']|["']$/g, ""));
        const parsedStudents = [];

        for (let i = 1; i < lines.length; i++) {
          const rowData = lines[i].split(",").map(val => val.trim().replace(/^["']|["']$/g, ""));
          if (rowData.length < 3) continue;

          const student = {};
          headers.forEach((header, index) => {
            let key = header;
            if (header.toLowerCase() === "roll no" || header.toLowerCase() === "rollno") key = "rollNo";
            if (header.toLowerCase() === "student name" || header.toLowerCase() === "studentname" || header.toLowerCase() === "name") key = "studentName";
            if (header.toLowerCase() === "department") key = "dept";

            const val = rowData[index] || "";
            if ([
              "previousPending", "tuitionFees", "otherFees", "busFee", "scholarshipAmount", 
              "activityAmt", "paidAmount", "fineAmount", "total", "balanceAmount", "toBePaid"
            ].includes(key)) {
              student[key] = parseFloat(val) || 0;
            } else {
              student[key] = val;
            }
          });

          if (student.rollNo) {
            student.id = student.rollNo;
            parsedStudents.push(student);
          }
        }

        if (parsedStudents.length === 0) {
          alert("No valid student records found in CSV.");
          return;
        }

        if (window.confirm(`Import ${parsedStudents.length} student records from CSV?`)) {
          setLoading(true);
          await studentMasterService.saveStudents(parsedStudents);
          alert("Imported successfully!");
          const freshRecords = await studentMasterService.getStudentMasterRecords();
          const mapped = freshRecords.map((item, idx) => ({
            ...item,
            id: item.rollNo || `student-${idx}-${Date.now()}`
          }));
          setRowData(mapped);
          setLoading(false);
        }
      } catch (err) {
        alert(`Failed to parse CSV: ${err.message}`);
        setLoading(false);
      } finally {
        event.target.value = "";
      }
    };
    reader.readAsText(file);
  };

  // Delete individual row
  const onDeleteRow = (student) => {
    setDeleteConfirmation({
      isOpen: true,
      message: `Are you sure you want to delete the student record for "${student.studentName || student.rollNo || "this student"}"? This action cannot be undone.`,
      onConfirm: () => {
        // If it's a newly added row that hasn't been saved to db yet
        if (student.id && String(student.id).startsWith("student-new-")) {
          setRowData((prevData) => prevData.filter((row) => row.id !== student.id));
          setSelectedRows((prevSelected) => prevSelected.filter((row) => row.id !== student.id));
          return;
        }

        // Call backend API for saved students
        if (student.rollNo) {
          studentMasterService.deleteStudents([student.rollNo])
            .then(() => {
              setRowData((prevData) => prevData.filter((row) => row.rollNo !== student.rollNo));
              setSelectedRows((prevSelected) => prevSelected.filter((row) => row.rollNo !== student.rollNo));
            })
            .catch(err => {
              alert(`Failed to delete record: ${err.message}`);
            });
        }
      }
    });
  };

  // PDF Generation
  const generatePDFReceipt = (student) => {
    const doc = new jsPDF();
    const today = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });

    doc.setDrawColor(180, 180, 180);
    doc.rect(10, 10, 190, 277);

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

  // Numeric Rejection Value Parser
  const numericValueParser = (params) => {
    const val = params.newValue;
    const isNumeric = !isNaN(val) && !isNaN(parseFloat(val)) && parseFloat(val) >= 0;
    
    if (!isNumeric && val !== "" && val !== null && val !== undefined) {
      const colId = params.column.getId();
      const rowIndex = params.node.rowIndex;
      
      setTimeout(() => {
        const cellEl = document.querySelector(
          `.ag-theme-quartz-custom [row-index="${rowIndex}"] [col-id="${colId}"]`
        );
        if (cellEl) {
          cellEl.classList.add("border-2", "border-rose-500", "rounded-md", "animate-shake");
          setTimeout(() => {
            cellEl.classList.remove("border-2", "border-rose-500", "rounded-md", "animate-shake");
          }, 1000);
        }
      }, 50);

      return params.oldValue;
    }
    
    return val === "" ? 0 : parseFloat(val);
  };

  // Cell Editing Listener
  const onCellValueChanged = (event) => {
    const updatedRow = { ...event.data };

    const prevPending = parseFloat(updatedRow.previousPending) || 0;
    const tuition = parseFloat(updatedRow.tuitionFees) || 0;
    const other = parseFloat(updatedRow.otherFees) || 0;
    const bus = parseFloat(updatedRow.busFee) || 0;
    const scholarship = parseFloat(updatedRow.scholarshipAmount) || 0;
    const paid = parseFloat(updatedRow.paidAmount) || 0;
    const fine = parseFloat(updatedRow.fineAmount) || 0;
    const activity = parseFloat(updatedRow.activityAmt) || 0;

    if (updatedRow.quota) {
      const quotaLower = updatedRow.quota.toLowerCase().trim();
      if (quotaLower === "government" || quotaLower === "govt") {
        updatedRow.quotaGroupId = 1;
      } else if (quotaLower === "management" || quotaLower === "mgmt") {
        updatedRow.quotaGroupId = 2;
      }
    }

    updatedRow.total = tuition + other + bus + activity + prevPending - scholarship;
    updatedRow.balanceAmount = updatedRow.total - paid;
    updatedRow.toBePaid = updatedRow.balanceAmount + fine;
    updatedRow.pendingTuition = Math.max(0, tuition - paid);
    updatedRow.pendingOther = Math.max(0, other - paid);
    updatedRow.pendingBus = Math.max(0, bus - paid);

    setRowData((prevData) =>
      prevData.map((row) => (row.id === updatedRow.id ? updatedRow : row))
    );

    // Save cell change to the database
    if (updatedRow.rollNo && updatedRow.dept && updatedRow.studentName) {
      studentMasterService.saveStudents(updatedRow)
        .then(() => {
          if (updatedRow.id.startsWith("student-new-")) {
            updatedRow.id = updatedRow.rollNo;
            setRowData((prevData) =>
              prevData.map((row) => (row.id === event.data.id ? updatedRow : row))
            );
          }
        })
        .catch((err) => {
          alert(`Failed to save record to database: ${err.message}`);
        });
    }
  };

  // Column definitions mapping the exact 30 columns in exact order
  // Dynamic pinning: disabled on mobile screens (viewport < 768px) to optimize usability
  const columnDefs = useMemo(() => [
    { 
      headerName: "", 
      field: "rowSelect", 
      checkboxSelection: true, 
      headerCheckboxSelection: true, 
      pinned: isMobile ? null : "left", 
      width: 48,
      resizable: false, 
      sortable: false, 
      filter: false,
      suppressMenu: true,
      editable: false
    },
    { 
      headerName: "Dept", 
      field: "dept", 
      pinned: isMobile ? null : "left", 
      sortable: true, 
      filter: true,
      sort: "asc", 
      sortIndex: 0,
      width: 100,
      cellRenderer: RequiredCellRenderer,
      editable: true
    },
    { 
      headerName: "Roll No", 
      field: "rollNo", 
      pinned: isMobile ? null : "left", 
      sortable: true, 
      filter: true,
      sort: "asc", 
      sortIndex: 1,
      width: 110,
      cellRenderer: RequiredCellRenderer,
      editable: true
    },
    { 
      headerName: "Student Name", 
      field: "studentName", 
      pinned: isMobile ? null : "left", 
      sortable: true, 
      filter: true,
      width: 175,
      cellClass: "font-semibold text-gray-800",
      editable: true
    },
    { headerName: "Quota", field: "quota", width: 120, editable: true },
    { headerName: "Admission Type", field: "admissionType", width: 140, editable: true },
    { headerName: "Community", field: "community", width: 110, editable: true },
    { 
      headerName: "Previous Pending", 
      field: "previousPending", 
      width: 150,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: "text-right",
      editable: true,
      valueParser: numericValueParser
    },
    { 
      headerName: "Tuition Fees", 
      field: "tuitionFees", 
      width: 130,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: "text-right",
      editable: true,
      valueParser: numericValueParser
    },
    { 
      headerName: "Other Fees", 
      field: "otherFees", 
      width: 120,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: "text-right",
      editable: true,
      valueParser: numericValueParser
    },
    { 
      headerName: "Bus Fee", 
      field: "busFee", 
      width: 110,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: "text-right",
      editable: true,
      valueParser: numericValueParser
    },
    { 
      headerName: "Scholarship Amount", 
      field: "scholarshipAmount", 
      width: 170,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: "text-emerald-700 font-semibold text-right",
      editable: true,
      valueParser: numericValueParser
    },
    { 
      headerName: "Anna Univ Reg No", 
      field: "annaUnivRegNo", 
      width: 160,
      cellClass: "font-mono",
      editable: true
    },
    { 
      headerName: "Total", 
      field: "total", 
      pinned: isMobile ? null : "left", // Pinned left for 1366px laptop visibility
      width: 120,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: "font-bold text-gray-800 text-right bg-rose-50/20",
      editable: false 
    },
    { 
      headerName: "Paid Amount", 
      field: "paidAmount", 
      width: 130,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: "text-emerald-700 font-bold text-right",
      editable: true,
      valueParser: numericValueParser
    },
    { 
      headerName: "Balance Amount", 
      field: "balanceAmount", 
      pinned: isMobile ? null : "left", // Pinned left for 1366px laptop visibility
      width: 140,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: (params) => `text-right bg-rose-50/20 ${params.value > 0 ? "text-amber-700 font-bold" : "text-gray-500"}`,
      editable: false 
    },
    { 
      headerName: "Fine Amount", 
      field: "fineAmount", 
      width: 120,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: (params) => `text-right ${params.value > 0 ? "text-rose-700 font-bold bg-rose-50" : ""}`,
      editable: true,
      valueParser: numericValueParser
    },
    { 
      headerName: "To Be Paid", 
      field: "toBePaid", 
      pinned: isMobile ? null : "left", // Pinned left for 1366px laptop visibility
      width: 130,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: (params) => `text-right bg-rose-50/40 font-extrabold ${params.value > 0 ? "text-rose-700 bg-rose-50/50" : "text-emerald-700"}`,
      editable: false 
    },
    { headerName: "Address 1", field: "address1", width: 200, editable: true },
    { headerName: "Address 2", field: "address2", width: 160, editable: true },
    { headerName: "City", field: "city", width: 110, editable: true },
    { headerName: "Pincode", field: "pincode", width: 100, editable: true },
    { headerName: "Phone", field: "phone", width: 120, cellClass: "font-mono", editable: true },
    { headerName: "Father Name", field: "fatherName", width: 160, editable: true },
    { 
      headerName: "Quota Group ID", 
      field: "quotaGroupId", 
      width: 140,
      valueFormatter: (params) => params.value === 1 ? "1 (Govt)" : params.value === 2 ? "2 (Mgmt)" : params.value,
      editable: false 
    },
    { headerName: "Permission Date", field: "permissionDate", width: 150, editable: true },
    { headerName: "Remarks", field: "remarks", width: 180, editable: true },
    { 
      headerName: "Activity Amt", 
      field: "activityAmt", 
      width: 130,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: "text-right",
      editable: true,
      valueParser: numericValueParser
    },
    { 
      headerName: "Pending Tuition", 
      field: "pendingTuition", 
      width: 140,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: "text-right bg-gray-50/60 font-semibold text-gray-700",
      editable: false 
    },
    { 
      headerName: "Pending Other", 
      field: "pendingOther", 
      width: 130,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: "text-right bg-gray-50/60 font-semibold text-gray-700",
      editable: false 
    },
    { 
      headerName: "Pending Bus", 
      field: "pendingBus", 
      width: 120,
      valueFormatter: (params) => params.value !== undefined ? `₹${Number(params.value).toLocaleString()}` : "₹0",
      cellClass: "text-right bg-gray-50/60 font-semibold text-gray-700",
      editable: false 
    },
    {
      headerName: "Actions",
      field: "actions",
      pinned: isMobile ? null : "right", 
      width: 110,
      resizable: false,
      sortable: false,
      filter: false,
      editable: false,
      cellRenderer: ActionsCellRenderer,
      cellRendererParams: {
        onView: (data) => setDrawerStudent(data),
        onReceipt: (data) => generatePDFReceipt(data),
        onDelete: (data) => onDeleteRow(data)
      }
    }
  ], [isMobile]);

  // Default Column settings
  const defaultColDef = useMemo(() => ({
    sortable: true,
    filter: true,
    resizable: true,
    suppressMovable: false,
    editable: true 
  }), []);

  const gridStyle = useMemo(() => ({
    height: "560px",
    width: "100%"
  }), []);

  const onGridReady = (params) => {
    const columns = params.api.getColumns();
    if (columns) {
      const allColumnIds = columns.map((column) => column.getId());
      params.api.autoSizeColumns(allColumnIds, false);
    }
  };

  const onBtnExport = () => {
    // Generate a beautiful PDF document of the master student list!
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(122, 30, 30);
    doc.text("NSCET - STUDENT FEE MASTER JOURNAL", 14, 20);
    
    doc.setFontSize(9.5);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 26);
    doc.line(14, 30, 196, 30);

    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    doc.text("Roll No", 15, 38);
    doc.text("Student Name", 45, 38);
    doc.text("Dept", 105, 38);
    doc.text("Quota", 125, 38);
    doc.text("Total Fee", 150, 38);
    doc.text("Due Balance", 172, 38);
    doc.line(14, 42, 196, 42);

    let y = 48;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    
    rowData.slice(0, 28).forEach(s => {
      doc.text(String(s.rollNo || "—"), 15, y);
      doc.text(String(s.studentName || "—"), 45, y);
      doc.text(String(s.dept || "—"), 105, y);
      doc.text(String(s.quota || "—"), 125, y);
      doc.text(`Rs. ${(s.total || 0).toLocaleString("en-IN")}`, 150, y);
      doc.text(`Rs. ${(s.toBePaid || 0).toLocaleString("en-IN")}`, 172, y);
      y += 7.5;
    });

    if (rowData.length > 28) {
      doc.setFont("helvetica", "italic");
      doc.text(`... and ${rowData.length - 28} other student entries truncated due to print dimensions.`, 14, y + 5);
    }

    doc.save(`Student_Fee_Journal_${Date.now()}.pdf`);
  };

  const isDeleteDisabled = selectedRows.length === 0;

  return (
    <div className="space-y-6 animate-fadeIn relative">
      {/* Styles Injection for Custom Maroon AG Grid theme */}
      <style dangerouslySetInnerHTML={{__html: `
        .ag-theme-quartz-custom {
          --ag-header-background-color: #7A1E1E;
          --ag-header-foreground-color: #ffffff;
          --ag-header-cell-hover-background-color: #5D1717;
          --ag-row-hover-color: rgba(122, 30, 30, 0.04);
          --ag-selected-row-background-color: rgba(122, 30, 30, 0.08);
          --ag-odd-row-background-color: #FAF6F6;
          --ag-even-row-background-color: #ffffff;
          --ag-border-color: #E2E8F0;
          --ag-font-family: "Times New Roman", Times, Georgia, serif;
          --ag-font-size: 11.5px;
          --ag-grid-size: 6px;
        }

        .ag-theme-quartz-custom .ag-header-cell-label {
          font-weight: 700 !important;
          text-transform: uppercase;
          font-size: 9.5px;
          letter-spacing: 0.05em;
        }

        .ag-theme-quartz-custom .ag-header-cell {
          border-right: 1px solid rgba(255, 255, 255, 0.1) !important;
        }

        /* Checkbox custom theme overrides */
        .ag-theme-quartz-custom .ag-checkbox-input-wrapper {
          width: 14px;
          height: 14px;
          border-radius: 4px;
          border: 1px solid #7A1E1E !important;
          transition: all 0.15s ease;
        }

        .ag-theme-quartz-custom .ag-checkbox-input-wrapper.ag-checked {
          background-color: #7A1E1E !important;
          border-color: #7A1E1E !important;
        }

        /* Custom tick symbol (Gold) */
        .ag-theme-quartz-custom .ag-checkbox-input-wrapper.ag-checked::after {
          content: '✓' !important;
          color: #C9A24B !important;
          font-weight: 900 !important;
          font-size: 10px !important;
          line-height: 12px !important;
          position: absolute;
          left: 2px !important;
          top: -1px !important;
        }

        .ag-theme-quartz-custom .ag-pinned-left-header {
          border-right: 2px solid #7A1E1E !important;
        }

        .ag-theme-quartz-custom .ag-pinned-left-cols-container {
          border-right: 2px solid #E2E8F0 !important;
        }

        .ag-theme-quartz-custom .ag-pinned-right-header {
          border-left: 2px solid #7A1E1E !important;
        }

        .ag-theme-quartz-custom .ag-pinned-right-cols-container {
          border-left: 2px solid #E2E8F0 !important;
          box-shadow: -4px 0 8px rgba(0,0,0,0.03);
        }

        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slideInRight {
          animation: slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}} />

      {/* Summary KPI metrics card row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Row count indicator card */}
        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Users size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Filtered Status</p>
            <h4 className="text-sm font-bold text-gray-800 mt-0.5">
              Showing <span className="text-brand-maroon">{filteredRowData.length}</span> of {rowData.length} students
            </h4>
          </div>
        </div>

        {/* Total Fee Amount */}
        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <DollarSign size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Filtered Net Fee</p>
            <h4 className="text-xl font-bold text-gray-800">₹{stats.totalFees.toLocaleString()}</h4>
          </div>
        </div>

        {/* Total Paid */}
        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <PiggyBank size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Filtered Paid</p>
            <h4 className="text-xl font-bold text-emerald-700">₹{stats.totalPaid.toLocaleString()}</h4>
          </div>
        </div>

        {/* Total Outstanding */}
        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <Receipt size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Filtered Balance</p>
            <h4 className="text-xl font-bold text-rose-700">₹{stats.totalBalance.toLocaleString()}</h4>
          </div>
        </div>
      </div>

      {/* Spreadsheet Operations Toolbar */}
      <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm space-y-4">
        <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
          
          {/* Left Block: Search box + Dropdowns */}
          <div className="flex flex-col md:flex-row flex-1 items-stretch md:items-center gap-4">
            {/* Search Field */}
            <div className="relative flex-1 md:max-w-xs">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                <Search size={14} />
              </span>
              <input
                type="text"
                placeholder="Search Roll No, Name, Phone..."
                value={quickFilterText}
                onChange={(e) => setQuickFilterText(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-maroon bg-gray-50/50 hover:bg-gray-50 focus:bg-white transition-all placeholder-gray-400"
              />
            </div>

            {/* Filter Dropdowns Grid */}
            <div className="grid grid-cols-3 gap-2 flex-1 max-w-lg">
              {/* Dept Filter */}
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <Filter size={8} /> Dept
                </label>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="w-full px-2.5 py-2 border border-gray-200 rounded-lg text-[11px] font-bold text-gray-600 bg-gray-50/50 hover:bg-gray-50 focus:outline-none focus:border-brand-maroon cursor-pointer"
                >
                  {deptOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              {/* Quota Filter */}
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <Filter size={8} /> Quota
                </label>
                <select
                  value={selectedQuota}
                  onChange={(e) => setSelectedQuota(e.target.value)}
                  className="w-full px-2.5 py-2 border border-gray-200 rounded-lg text-[11px] font-bold text-gray-600 bg-gray-50/50 hover:bg-gray-50 focus:outline-none focus:border-brand-maroon cursor-pointer"
                >
                  {quotaOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              {/* Community Filter */}
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <Filter size={8} /> Community
                </label>
                <select
                  value={selectedCommunity}
                  onChange={(e) => setSelectedCommunity(e.target.value)}
                  className="w-full px-2.5 py-2 border border-gray-200 rounded-lg text-[11px] font-bold text-gray-600 bg-gray-50/50 hover:bg-gray-50 focus:outline-none focus:border-brand-maroon cursor-pointer"
                >
                  {communityOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Right Block: Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0 justify-start xl:justify-end">
            <button
              onClick={onAddRow}
              className="px-4 py-2.5 bg-brand-maroon hover:bg-brand-darkMaroon text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm hover:shadow cursor-pointer"
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Add Row</span>
            </button>

            <button
              onClick={onDeleteSelected}
              disabled={isDeleteDisabled}
              className={`px-4 py-2.5 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                isDeleteDisabled
                  ? "bg-gray-100 text-gray-400 border border-gray-200/50 cursor-not-allowed"
                  : "bg-rose-50 border border-rose-100 hover:bg-rose-100 text-rose-700 shadow-sm"
              }`}
            >
              <Trash2 size={14} />
              <span>Delete Selected {selectedRows.length > 0 ? `(${selectedRows.length})` : ""}</span>
            </button>

            <button
              onClick={onBtnExport}
              title="Export Student List as PDF"
              className="px-4 py-2.5 border border-brand-maroon/20 hover:border-brand-maroon hover:bg-rose-50 text-brand-maroon font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <FileDown size={14} />
              <span>Export PDF</span>
            </button>

            <button
              onClick={() => fileInputRef.current.click()}
              title="Import Student Records from CSV"
              className="px-4 py-2.5 border border-emerald-500/20 hover:border-emerald-500 hover:bg-emerald-50 text-emerald-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Upload size={14} />
              <span>Import CSV</span>
            </button>
            <input 
              type="file"
              ref={fileInputRef}
              accept=".csv"
              style={{ display: "none" }}
              onChange={onBtnImport}
            />
          </div>
        </div>

        {/* Legend / Caption under toolbar */}
        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400 font-semibold tracking-wide">
          <div className="flex items-center gap-1">
            <span>💡</span>
            <span><strong>Quota Group ID Reference:</strong> 1 = Government, 2 = Management</span>
          </div>
          {isMobile && (
            <span className="text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-100/50">
              Mobile Mode: Column Pinning Disabled
            </span>
          )}
        </div>
      </div>

      {/* Grid Container Card (Bounded Card with rounded corners and shadow) */}
      <div className="bg-white rounded-2xl border border-gray-150 shadow-md p-3 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-[560px] gap-2">
            <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Rendering Master Sheet...
            </span>
          </div>
        ) : (
          <div className="ag-theme-quartz ag-theme-quartz-custom" style={gridStyle}>
            <AgGridReact
              ref={gridRef}
              rowData={filteredRowData}
              columnDefs={columnDefs}
              defaultColDef={defaultColDef}
              animateRows={true}
              rowSelection="multiple"
              suppressRowClickSelection={true}
              onGridReady={onGridReady}
              onSelectionChanged={onSelectionChanged}
              onCellValueChanged={onCellValueChanged}
            />
          </div>
        )}
      </div>

      {/* Slide-In Details Drawer */}
      {drawerStudent && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setDrawerStudent(null)}
            className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300 cursor-pointer"
          />
          
          <div className="relative w-full max-w-lg sm:max-w-xl bg-white h-full shadow-2xl flex flex-col z-10 animate-slideInRight border-l border-gray-100">
            
            <div className="bg-gradient-to-r from-brand-maroon to-brand-darkMaroon text-white p-6 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/10 border border-brand-gold flex items-center justify-center text-brand-gold font-bold">
                  {drawerStudent.dept || "ST"}
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg leading-tight">
                    {drawerStudent.studentName || "New Student Record"}
                  </h3>
                  <p className="text-[10px] font-bold tracking-widest text-brand-gold uppercase mt-0.5">
                    Roll No: {drawerStudent.rollNo || "N/A"} • Dept: {drawerStudent.dept || "N/A"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDrawerStudent(null)}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/80 hover:text-white cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
              
              {/* SECTION 1: Personal Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-brand-maroon uppercase tracking-wider border-b border-rose-100 pb-1 flex items-center gap-1.5">
                  <User size={13} strokeWidth={2.5} /> Personal Details
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-xs font-semibold text-gray-700">
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Student Name</p>
                    <p className="mt-0.5 text-gray-800">{drawerStudent.studentName || "—"}</p>
                  </div>
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Father's Name</p>
                    <p className="mt-0.5 text-gray-800">{drawerStudent.fatherName || "—"}</p>
                  </div>
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Department</p>
                    <p className="mt-0.5 text-gray-800">{drawerStudent.dept || "—"}</p>
                  </div>
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Roll Number</p>
                    <p className="mt-0.5 text-gray-800">{drawerStudent.rollNo || "—"}</p>
                  </div>
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Quota</p>
                    <p className="mt-0.5 text-gray-800">{drawerStudent.quota || "—"} (Group {drawerStudent.quotaGroupId || "—"})</p>
                  </div>
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Admission Type</p>
                    <p className="mt-0.5 text-gray-800">{drawerStudent.admissionType || "—"}</p>
                  </div>
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Community</p>
                    <p className="mt-0.5 text-gray-800">{drawerStudent.community || "—"}</p>
                  </div>
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Phone Number</p>
                    <p className="mt-0.5 text-gray-800 font-mono">{drawerStudent.phone || "—"}</p>
                  </div>
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Anna Univ Reg No</p>
                    <p className="mt-0.5 text-gray-800 font-mono">{drawerStudent.annaUnivRegNo || "—"}</p>
                  </div>
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Permission Date</p>
                    <p className="mt-0.5 text-gray-800">{drawerStudent.permissionDate || "—"}</p>
                  </div>
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg sm:col-span-2">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Remarks</p>
                    <p className="mt-0.5 text-gray-800">{drawerStudent.remarks || "—"}</p>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Address Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-brand-maroon uppercase tracking-wider border-b border-rose-100 pb-1 flex items-center gap-1.5">
                  <MapPin size={13} strokeWidth={2.5} /> Address Info
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold text-gray-700">
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg sm:col-span-2">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Street Address 1</p>
                    <p className="mt-0.5 text-gray-800">{drawerStudent.address1 || "—"}</p>
                  </div>
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg sm:col-span-2">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Street Address 2</p>
                    <p className="mt-0.5 text-gray-800">{drawerStudent.address2 || "—"}</p>
                  </div>
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">City</p>
                    <p className="mt-0.5 text-gray-800">{drawerStudent.city || "—"}</p>
                  </div>
                  <div className="p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg">
                    <p className="text-[9px] text-gray-400 font-bold uppercase">Pincode</p>
                    <p className="mt-0.5 text-gray-800 font-mono">{drawerStudent.pincode || "—"}</p>
                  </div>
                </div>
              </div>

              {/* SECTION 3: Fee Summary Ledger */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-brand-maroon uppercase tracking-wider border-b border-rose-100 pb-1 flex items-center gap-1.5">
                  <CreditCard size={13} strokeWidth={2.5} /> Fee Summary Ledger
                </h4>
                
                <div className="bg-gray-50/70 border border-gray-100 rounded-xl p-4 space-y-2 text-xs font-semibold text-gray-700">
                  <div className="flex justify-between pb-1.5 border-b border-gray-200/50">
                    <span className="text-gray-500">Tuition Fees</span>
                    <span>₹{(drawerStudent.tuitionFees || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pb-1.5 border-b border-gray-200/50">
                    <span className="text-gray-500">Uniform Fee</span>
                    <span>₹{(drawerStudent.uniformFee || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pb-1.5 border-b border-gray-200/50">
                    <span className="text-gray-500">Sports Uniform Fee</span>
                    <span>₹{(drawerStudent.sportsUniformFee || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pb-1.5 border-b border-gray-200/50">
                    <span className="text-gray-500">Exam Fee</span>
                    <span>₹{(drawerStudent.examFee || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pb-1.5 border-b border-gray-200/50">
                    <span className="text-gray-500">Bus Fee</span>
                    <span>₹{(drawerStudent.busFee || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pb-1.5 border-b border-gray-200/50">
                    <span className="text-gray-500">Activity Amt</span>
                    <span>₹{(drawerStudent.activityAmt || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pb-1.5 border-b border-gray-200/50">
                    <span className="text-gray-500">Previous Pending Ledger</span>
                    <span>₹{(drawerStudent.previousPending || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pb-1.5 border-b border-gray-200/50 text-emerald-700">
                    <span>Scholarship Concession (-)</span>
                    <span>-₹{(drawerStudent.scholarshipAmount || 0).toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between pt-1 pb-1.5 border-b border-gray-300 font-bold text-gray-800">
                    <span>Total Net Fee</span>
                    <span>₹{(drawerStudent.total || 0).toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between pb-1.5 border-b border-gray-200/50 text-emerald-700 font-bold">
                    <span>Paid Amount</span>
                    <span>₹{(drawerStudent.paidAmount || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pb-1.5 border-b border-gray-200/50 font-bold text-amber-700">
                    <span>Balance Amount</span>
                    <span>₹{(drawerStudent.balanceAmount || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pb-1.5 border-b border-gray-200/50 font-bold text-rose-700">
                    <span>Fine Accumulations</span>
                    <span>₹{(drawerStudent.fineAmount || 0).toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between p-2.5 bg-rose-50 border border-rose-100 rounded-lg font-extrabold text-rose-800 text-sm">
                    <span>NET DUE (To Be Paid)</span>
                    <span>₹{(drawerStudent.toBePaid || 0).toLocaleString()}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2.5 text-center text-[10px] font-bold">
                    <div className="p-2 bg-white border border-gray-150 rounded-lg">
                      <span className="text-gray-400 uppercase tracking-wider block mb-0.5">Pend. Tuition</span>
                      <span className="text-gray-700 block text-xs">₹{(drawerStudent.pendingTuition || 0).toLocaleString()}</span>
                    </div>
                    <div className="p-2 bg-white border border-gray-150 rounded-lg">
                      <span className="text-gray-400 uppercase tracking-wider block mb-0.5">Pend. Other</span>
                      <span className="text-gray-700 block text-xs">₹{(drawerStudent.pendingOther || 0).toLocaleString()}</span>
                    </div>
                    <div className="p-2 bg-white border border-gray-150 rounded-lg">
                      <span className="text-gray-400 uppercase tracking-wider block mb-0.5">Pend. Bus</span>
                      <span className="text-gray-700 block text-xs">₹{(drawerStudent.pendingBus || 0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <div className="p-4 border-t border-gray-100 bg-gray-50 flex gap-2 justify-end shrink-0">
              <button
                onClick={() => generatePDFReceipt(drawerStudent)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Printer size={14} />
                <span>Generate PDF Receipt</span>
              </button>
              <button
                onClick={() => setDrawerStudent(null)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-100 text-gray-600 font-bold rounded-xl text-xs transition-all cursor-pointer"
              >
                Close Drawer
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ─── Custom Premium Delete Confirmation Modal ─── */}
      {deleteConfirmation.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-gray-100 w-full max-w-sm p-6 shadow-2xl relative animate-scaleUp text-center">
            <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-100">
              <Trash2 size={24} />
            </div>
            
            <h3 className="text-base font-bold text-gray-800 mb-2">
              Confirm Deletion
            </h3>
            <p className="text-xs text-gray-500 font-semibold mb-6 font-sans">
              {deleteConfirmation.message}
            </p>

            <div className="flex gap-2.5">
              <button 
                onClick={() => setDeleteConfirmation({ isOpen: false, message: "", onConfirm: null })}
                className="w-1/2 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-650 font-bold rounded-xl text-xs transition-all cursor-pointer font-sans"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  deleteConfirmation.onConfirm();
                  setDeleteConfirmation({ isOpen: false, message: "", onConfirm: null });
                }}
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
