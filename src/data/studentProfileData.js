// Student Profile Mock Data with Fee Collection Fields

export const studentProfileData = {
  // Personal Info
  dept: "CSE",
  rollNo: "24CSE004",
  studentName: "Sneha Lakshmi R",
  quota: "Government",
  admissionType: "Counselling",
  community: "BC",
  fatherName: "Rajendran K",
  phone: "9876543210",

  // Address
  address1: "12/5, Anna Nagar, 3rd Street",
  address2: "Near Government Hospital",
  city: "Kovilpatti",
  pincode: "628501",

  // Fee Details
  previousPending: 0,
  tuitionFees: 50000,
  otherFees: 8500,
  scholarshipAmount: 12000,
  annaUniversityRegistration: 1500,
  total: 60000,
  paidAmount: 48000,
  balanceAmount: 12000,
  fineAmount: 0,
  toBePaid: 12000,

  // Additional Fee Fields
  busFee: 18000,
  activityAmount: 2500,
  pendingTuition: 8000,
  pendingOther: 2000,
  pendingBus: 2000,

  // Admin Fields
  quotaGroupId: 1,  // 1 - Convener, 2 - Management
  permissionDate: "2024-06-15",
  remarks: "Scholarship applied. Awaiting final disbursement for remaining balance.",
};

// Fee Payment History
export const feePaymentHistory = [
  {
    id: 1,
    receiptNo: "REC-2024-00487",
    date: "2024-07-10",
    description: "1st Semester Tuition Fee",
    amount: 25000,
    mode: "Online",
    status: "Paid",
  },
  {
    id: 2,
    receiptNo: "REC-2024-00612",
    date: "2024-08-05",
    description: "Bus Fee - Route 7 (Annual)",
    amount: 16000,
    mode: "Cash",
    status: "Paid",
  },
  {
    id: 3,
    receiptNo: "REC-2025-00134",
    date: "2025-01-12",
    description: "2nd Semester Tuition Fee",
    amount: 23000,
    mode: "Online",
    status: "Paid",
  },
  {
    id: 4,
    receiptNo: "REC-2025-00298",
    date: "2025-01-20",
    description: "Anna University Registration",
    amount: 1500,
    mode: "DD",
    status: "Paid",
  },
  {
    id: 5,
    receiptNo: "—",
    date: "—",
    description: "3rd Semester Tuition Fee (Partial)",
    amount: 12000,
    mode: "—",
    status: "Pending",
  },
];
