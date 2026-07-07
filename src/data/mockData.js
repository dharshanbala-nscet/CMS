// Mock Database for Campus Nexus Portal

export const mockUsers = {
  admin: {
    id: "ADM001",
    name: "System Administrator",
    email: "admin@nscet.org",
    role: "admin",
    designation: "Chief Administrator",
    department: "IT & Operations",
    initials: "SA"
  },
  principal: {
    id: "PRIN001",
    name: "Dr. A. Velmurugan",
    email: "principal@nscet.org",
    role: "principal",
    designation: "Principal",
    department: "Administration",
    initials: "AV"
  },
  faculty: {
    id: "FAC002",
    name: "Professor Faculty",
    email: "faculty@nscet.org",
    role: "faculty",
    designation: "Assistant Professor",
    department: "CSE",
    initials: "PF"
  },
  student: {
    id: "STU003",
    name: "Sneha Lakshmi R",
    email: "student@nscet.org",
    role: "student",
    designation: "B.Tech CSE Student",
    department: "CSE",
    initials: "SL",
    rollNo: "24CSE004"
  }
};

// Notices & Circulars data
export const mockNotices = [
  {
    id: 1,
    title: "End Semester Examination Schedule",
    excerpt: "The final theory examination schedule for all UG courses has been published. Exams commence on July 20, 2026. Please check the timetable portal for room allocations.",
    timestamp: "2 hours ago",
    roles: ["student", "faculty"],
    category: "Academic"
  },
  {
    id: 2,
    title: "Mandatory Faculty Meeting: NBA Accreditation",
    excerpt: "All faculty members are requested to attend the status review meeting regarding NBA documentation. Venue: Main Seminar Hall at 2:00 PM today.",
    timestamp: "4 hours ago",
    roles: ["faculty"],
    category: "Meeting"
  },
  {
    id: 3,
    title: "Campus Nexus Maintenance Downtime",
    excerpt: "The portal will undergo routine server maintenance this Sunday, July 12, from 2:00 AM to 5:00 AM. System services might be temporarily unavailable.",
    timestamp: "1 day ago",
    roles: ["admin", "faculty", "student"],
    category: "System"
  },
  {
    id: 4,
    title: "Fee Payment Deadline Extended",
    excerpt: "The deadline for tuition fee submission for the Odd Semester has been extended to July 15, 2026, without fine. Students can pay online via the fees desk.",
    timestamp: "2 days ago",
    roles: ["student"],
    category: "Finance"
  },
  {
    id: 5,
    title: "System Audit Logs Compiled",
    excerpt: "Weekly automated security audit reports and database access logs are compiled and ready for compliance verification.",
    timestamp: "1 hour ago",
    roles: ["admin"],
    category: "Security"
  },
  {
    id: 6,
    title: "Research Grant Proposals Open",
    excerpt: "Applications are invited for the annual seed research grant. Maximum funding of $5,000 per approved project. Submit abstract by July 30.",
    timestamp: "3 days ago",
    roles: ["faculty"],
    category: "Research"
  },
  {
    id: 7,
    title: "Hostel Wardens Coordination Meeting",
    excerpt: "Administrative coordination meeting for hostel safety audits and student feedback review. Agenda sent via official mail.",
    timestamp: "5 hours ago",
    roles: ["admin"],
    category: "Administrative"
  },
  {
    id: 8,
    title: "Sports Club Annual Tryouts",
    excerpt: "Selection trials for basketball, soccer, and badminton teams start this Friday at the campus sports complex. Registers close tomorrow.",
    timestamp: "1 day ago",
    roles: ["student"],
    category: "Events"
  }
];

// KPI Stats for each role
export const mockKPIs = {
  admin: [
    { label: "Total Students", value: "1,248", caption: "Active this semester", type: "blue", iconName: "Users" },
    { label: "Total Faculty", value: "96", caption: "12 departments", type: "green", iconName: "UserCheck" },
    { label: "Fee Collected %", value: "92.4%", caption: "+4.2% from last week", type: "amber", iconName: "DollarSign" },
    { label: "Avg Attendance", value: "89.2%", caption: "+1.5% from last month", type: "red", iconName: "TrendingUp" }
  ],
  faculty: [
    { label: "Subjects", value: "4", caption: "This semester", type: "blue", iconName: "BookOpen" },
    { label: "Classes Today", value: "0", caption: "No class in progress", type: "green", iconName: "Calendar" },
    { label: "Avg. Attendance", value: "87%", caption: "+3% from last month", type: "amber", iconName: "Award" },
    { label: "Pending Tasks", value: "2", caption: "Requires action", type: "red", iconName: "Clock" }
  ],
  student: [
    { label: "Attendance %", value: "94.5%", caption: "Minimum required: 75%", type: "blue", iconName: "Percent" },
    { label: "Pending Fees", value: "$0.00", caption: "No outstanding balance", type: "green", iconName: "CreditCard" },
    { label: "Subjects", value: "6", caption: "Current semester courses", type: "amber", iconName: "BookOpen" },
    { label: "Upcoming Exams", value: "3", caption: "Starting from July 20", type: "red", iconName: "FileText" }
  ]
};

// Timetable / Scheduled Classes data by day of the week
// 0: Sunday, 1: Monday, 2: Tuesday, 3: Wednesday, 4: Thursday, 5: Friday, 6: Saturday
export const mockSchedules = {
  faculty: {
    1: { // Monday
      subject: "Data Structures",
      code: "CS301",
      time: "09:00 AM - 10:30 AM",
      room: "Room 301, Block A",
      batch: "B.Tech CSE - Sec A",
      attendanceMarked: true,
    },
    2: { // Tuesday
      subject: "Design & Analysis of Algorithms",
      code: "CS302",
      time: "11:30 AM - 01:00 PM",
      room: "Room 302, Block A",
      batch: "B.Tech CSE - Sec B",
      attendanceMarked: false,
    },
    3: null, // Wednesday - EMPTY STATE demo
    4: { // Thursday
      subject: "Advanced Java Programming",
      code: "CS305",
      time: "02:00 PM - 03:30 PM",
      room: "Lab 3, CSE Dept",
      batch: "B.Tech CSE - Sec A",
      attendanceMarked: false,
    },
    5: { // Friday
      subject: "Discrete Mathematics",
      code: "MA301",
      time: "10:00 AM - 11:30 AM",
      room: "Room 104, Block B",
      batch: "B.Tech CSE - Sec B",
      attendanceMarked: true,
    },
    6: null,
    0: null
  },
  student: {
    1: { // Monday
      subject: "Data Structures",
      code: "CS301",
      time: "09:00 AM - 10:30 AM",
      room: "Room 301, Block A",
      instructor: "Prof. Faculty",
      topics: "Binary Search Trees & AVL Insertion"
    },
    2: { // Tuesday
      subject: "Design & Analysis of Algorithms",
      code: "CS302",
      time: "11:30 AM - 01:00 PM",
      room: "Room 302, Block A",
      instructor: "Prof. Faculty",
      topics: "Dynamic Programming: Knapsack"
    },
    3: null, // Wednesday - EMPTY STATE demo
    4: { // Thursday
      subject: "Advanced Java Programming",
      code: "CS305",
      time: "02:00 PM - 03:30 PM",
      room: "Lab 3, CSE Dept",
      instructor: "Prof. Faculty",
      topics: "Multithreading & Executor Service"
    },
    5: { // Friday
      subject: "Discrete Mathematics",
      code: "MA301",
      time: "10:00 AM - 11:30 AM",
      room: "Room 104, Block B",
      instructor: "Dr. Math",
      topics: "Graph Theory: Graph Coloring"
    },
    6: null,
    0: null
  },
  admin: {
    // Admin has events instead of classes
    1: {
      subject: "Academic Senate Meeting",
      code: "SEN01",
      time: "10:00 AM - 12:00 PM",
      room: "Board Room, Admin Block",
      batch: "Department Heads",
      attendanceMarked: true
    },
    2: {
      subject: "IT Infrastructure Audit",
      code: "AUD02",
      time: "03:00 PM - 04:30 PM",
      room: "Server Room, Annex",
      batch: "IT Sub-staff",
      attendanceMarked: true
    },
    3: null, // Wednesday - EMPTY STATE demo
    4: {
      subject: "Admission Counseling Phase 2",
      code: "ADM02",
      time: "09:30 AM - 04:00 PM",
      room: "Seminar Hall, Block C",
      batch: "Admissions Team",
      attendanceMarked: false
    },
    5: {
      subject: "Campus Safety Drill",
      code: "SAF01",
      time: "11:00 AM - 12:00 PM",
      room: "Campus Main Ground",
      batch: "All Staff",
      attendanceMarked: false
    },
    6: null,
    0: null
  }
};
