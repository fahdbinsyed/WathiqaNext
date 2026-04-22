import {
  Branch,
  DocumentRecord,
  Employee,
  User,
  AttendanceStatus,
} from "./types";

const today = new Date();
const currentYear = today.getFullYear();

const createDate = (year: number, month: number, day: number) =>
  new Date(year, month - 1, day).toISOString().slice(0, 10);

export const branchOptions: Branch[] = ["Riyadh", "Jeddah", "Dammam", "Makkah"];

const companyDocumentTitles = [
  "Commercial Registration CR",
  "Commercial Activity License",
  "VAT Certificate",
  "National Address",
  "SFDA Authorization",
  "Building Permit",
  "Civil Defense License",
  "Land Rent Contract",
  "Fire Safety Maintenance Contract",
];

const createCompanyDoc = (branch: Branch, index: number): DocumentRecord => {
  const soon = [15, 28, 40, 72, -10, 8, 25, 120, 200][index];
  const history = [
    {
      id: `hist-${branch}-${index}-1`,
      documentId: `company-${branch}-${index}`,
      changeType: "created" as const,
      changeDate: createDate(currentYear - 2, 1, 15),
      changedBy: "admin",
      notes: "Initial document creation",
    },
    {
      id: `hist-${branch}-${index}-2`,
      documentId: `company-${branch}-${index}`,
      changeType: "updated" as const,
      changeDate: createDate(currentYear - 1, 6, 10),
      changedBy: "admin",
      notes: "Document renewed",
    },
    {
      id: `hist-${branch}-${index}-3`,
      documentId: `company-${branch}-${index}`,
      changeType: "updated" as const,
      changeDate: createDate(currentYear, 3, 5),
      changedBy: "supervisor",
      notes: "Expiry date updated",
    },
  ];
  const doc: DocumentRecord = {
    id: `company-${branch}-${index}`,
    title: companyDocumentTitles[index],
    type: "company",
    branch,
    expiresAt: createDate(currentYear, 6 + index, Math.max(1, 28 - index * 2)),
    note: soon < 30 ? "Renewal required soon" : undefined,
    history,
  };

  // Randomly add PDF file for some documents
  if (Math.random() > 0.3) { // Higher chance for company docs
    doc.pdfFile = `${companyDocumentTitles[index].replace(/\s+/g, '_')}_${branch}.pdf`;
  }

  return doc;
};

export const companyDocuments: DocumentRecord[] = branchOptions.flatMap(
  (branch) =>
    companyDocumentTitles.map((_, index) => createCompanyDoc(branch, index)),
);

const createEmployeeDoc = (
  id: string,
  title: string,
  yearOffset: number,
  month: number,
  day: number,
  relatedTo: string,
): DocumentRecord => {
  const doc: DocumentRecord = {
    id,
    title,
    type: "employee",
    branch: "Riyadh",
    expiresAt: createDate(currentYear + yearOffset, month, day),
    relatedTo,
  };

  // Randomly add PDF file for some documents
  if (Math.random() > 0.5) {
    doc.pdfFile = `${title.replace(/\s+/g, '_')}_${id}.pdf`;
  }

  // Add specific fields based on document type
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes("passport")) {
    doc.passportNumber = "A" + Math.random().toString().slice(2, 9);
    doc.address = "Sample Address, Riyadh";
  } else if (lowerTitle.includes("iqama")) {
    doc.iqamaNumber = Math.random().toString().slice(2, 12);
    doc.profession = "Professional";
    doc.sponsorName = "Company Sponsor";
  } else if (lowerTitle.includes("insurance") || lowerTitle.includes("card")) {
    doc.insurancePolicyCategory = "Health Insurance";
    doc.insuranceCompanyName = "Saudi Insurance Company";
  } else if (lowerTitle.includes("driving") || lowerTitle.includes("license")) {
    doc.drivingLicenseId = "DL" + Math.random().toString().slice(2, 10);
  } else {
    doc.idNumber = "ID" + Math.random().toString().slice(2, 10);
  }

  // Add history for Iqama and Food & Drug Authority ID documents
  if (
    lowerTitle.includes("iqama") ||
    lowerTitle.includes("food") ||
    lowerTitle.includes("drug") ||
    lowerTitle.includes("authority") ||
    lowerTitle.includes("sfda")
  ) {
    doc.history = [
      {
        id: `hist-${id}-1`,
        documentId: id,
        changeType: "created" as const,
        changeDate: createDate(currentYear - 2, 1, 15),
        changedBy: "admin",
        notes: "Initial document creation",
      },
      {
        id: `hist-${id}-2`,
        documentId: id,
        changeType: "renewed" as const,
        changeDate: createDate(currentYear - 1, 6, 10),
        changedBy: "supervisor",
        notes: "Document renewed",
      },
      {
        id: `hist-${id}-3`,
        documentId: id,
        changeType: "updated" as const,
        changeDate: createDate(currentYear, 3, 5),
        changedBy: "admin",
        notes: "Document details updated",
      },
    ];
  }

  return doc;
};

const createVehicleDoc = (
  id: string,
  title: string,
  yearOffset: number,
  month: number,
  day: number,
  relatedTo: string,
): DocumentRecord => {
  const doc: DocumentRecord = {
    id,
    title,
    type: "vehicle",
    branch: "Riyadh",
    expiresAt: createDate(currentYear + yearOffset, month, day),
    relatedTo,
  };

  // Randomly add PDF file for some documents
  if (Math.random() > 0.5) {
    doc.pdfFile = `${title.replace(/\s+/g, '_')}_${id}.pdf`;
  }

  // Add specific fields based on document type
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes("insurance")) {
    doc.insurancePolicyCategory = "Vehicle Insurance";
    doc.insuranceCompanyName = "Auto Insurance Co.";
  } else {
    doc.idNumber = "VH" + Math.random().toString().slice(2, 10);
  }

  return doc;
};

export const employees: Employee[] = [
  {
    id: "emp-1",
    name: "Sami Al Rashid",
    iqamaId: "1234567890",
    mobile: "+966 50 011 1222",
    nationality: "Saudi",
    department: "Sales",
    branch: "Riyadh",
    position: "Supervisor",
    homeAddress: "Olaya District, Riyadh",
    passportNumber: "A1234567",
    contractSalary: 10000,
    photo:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    documents: [
      createEmployeeDoc("emp-1-iqama", "Iqama ID", 0, 9, 11, "Iqama"),
      createEmployeeDoc("emp-1-passport", "Passport", 1, 12, 1, "Passport"),
      createEmployeeDoc(
        "emp-1-license",
        "Driving License",
        0,
        5,
        30,
        "Driving License",
      ),
      createEmployeeDoc("emp-1-medical", "Baladiya_Card", 0, 7, 6, "Medical"),
      createEmployeeDoc(
        "emp-1-insurance",
        "Insurance Card",
        0,
        11,
        18,
        "Insurance",
      ),
      createEmployeeDoc(
        "emp-1-sfda",
        "Food & Drug Authority ID",
        2,
        3,
        14,
        "SFDA",
      ),
    ],
    vehicleDocuments: [
      createVehicleDoc("emp-1-istimara", "Istimara ID", 0, 4, 18, "Vehicle"),
      createVehicleDoc(
        "emp-1-vehicle-insurance",
        "Insurance",
        0,
        9,
        9,
        "Vehicle",
      ),
      createVehicleDoc(
        "emp-1-pollution",
        "Pollution Certificate",
        0,
        8,
        20,
        "Vehicle",
      ),
    ],
    history: [
      {
        id: "emp-1-history-1",
        title: "Previous Iqama",
        type: "employee",
        branch: "Riyadh",
        expiresAt: createDate(currentYear - 1, 8, 15),
        relatedTo: "Iqama",
      },
      {
        id: "emp-1-history-2",
        title: "Old Passport",
        type: "employee",
        branch: "Riyadh",
        expiresAt: createDate(currentYear - 2, 4, 10),
        relatedTo: "Passport",
      },
    ],
  },
  {
    id: "emp-2",
    name: "Lina Al Mutairi",
    iqamaId: "2345678901",
    mobile: "+966 55 123 3344",
    nationality: "Saudi",
    department: "HR",
    branch: "Jeddah",
    position: "Coordinator",
    homeAddress: "Al-Balad, Jeddah",
    passportNumber: "B9876543",
    contractSalary: 9500,
    photo:
      "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
    documents: [
      createEmployeeDoc("emp-2-iqama", "Iqama ID", 0, 10, 4, "Iqama"),
      createEmployeeDoc("emp-2-passport", "Passport", 0, 12, 26, "Passport"),
      createEmployeeDoc(
        "emp-2-license",
        "Driving License",
        0,
        6,
        2,
        "Driving License",
      ),
      createEmployeeDoc("emp-2-medical", "Baladiya_Card", 1, 1, 20, "Medical"),
      createEmployeeDoc(
        "emp-2-insurance",
        "Insurance Card",
        0,
        5,
        12,
        "Insurance",
      ),
      createEmployeeDoc(
        "emp-2-sfda",
        "Food & Drug Authority ID",
        0,
        10,
        30,
        "SFDA",
      ),
    ],
    vehicleDocuments: [
      createVehicleDoc("emp-2-istimara", "Istimara ID", 0, 3, 25, "Vehicle"),
      createVehicleDoc(
        "emp-2-vehicle-insurance",
        "Insurance",
        0,
        5,
        5,
        "Vehicle",
      ),
      createVehicleDoc(
        "emp-2-pollution",
        "Pollution Certificate",
        1,
        2,
        12,
        "Vehicle",
      ),
    ],
    history: [
      {
        id: "emp-2-history-1",
        title: "Previous Visa",
        type: "employee",
        branch: "Jeddah",
        expiresAt: createDate(currentYear - 1, 9, 21),
        relatedTo: "Visa",
      },
      {
        id: "emp-2-history-2",
        title: "Old Baladiya_Card",
        type: "employee",
        branch: "Jeddah",
        expiresAt: createDate(currentYear - 3, 6, 8),
        relatedTo: "Medical",
      },
    ],
  },
  {
    id: "emp-3",
    name: "Youssef Al Zahrani",
    iqamaId: "3456789012",
    mobile: "+966 53 765 4433",
    nationality: "Egyptian",
    department: "Logistics",
    branch: "Dammam",
    position: "Driver",
    homeAddress: "Dammam Corniche, Dammam",
    passportNumber: "C6543219",
    contractSalary: 8200,
    photo:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
    documents: [
      createEmployeeDoc("emp-3-iqama", "Iqama ID", 0, 8, 7, "Iqama"),
      createEmployeeDoc("emp-3-passport", "Passport", 0, 12, 1, "Passport"),
      createEmployeeDoc(
        "emp-3-license",
        "Driving License",
        1,
        7,
        22,
        "Driving License",
      ),
      createEmployeeDoc("emp-3-medical", "Baladiya_Card", 0, 11, 26, "Medical"),
      createEmployeeDoc(
        "emp-3-insurance",
        "Insurance Card",
        0,
        9,
        17,
        "Insurance",
      ),
      createEmployeeDoc(
        "emp-3-sfda",
        "Food & Drug Authority ID",
        0,
        12,
        12,
        "SFDA",
      ),
    ],
    vehicleDocuments: [
      createVehicleDoc("emp-3-istimara", "Istimara ID", 0, 10, 2, "Vehicle"),
      createVehicleDoc(
        "emp-3-vehicle-insurance",
        "Insurance",
        0,
        11,
        19,
        "Vehicle",
      ),
      createVehicleDoc(
        "emp-3-pollution",
        "Pollution Certificate",
        0,
        6,
        6,
        "Vehicle",
      ),
    ],
    history: [
      {
        id: "emp-3-history-1",
        title: "Previous Iqama",
        type: "employee",
        branch: "Dammam",
        expiresAt: createDate(currentYear - 2, 2, 4),
        relatedTo: "Iqama",
      },
      {
        id: "emp-3-history-2",
        title: "Expired Driving License",
        type: "employee",
        branch: "Dammam",
        expiresAt: createDate(currentYear - 1, 1, 15),
        relatedTo: "Driving License",
      },
    ],
  },
];

export const users: User[] = [
  {
    id: "user-admin",
    name: "Administrator",
    username: "administrator",
    password: "P@ssw0rd123",
    role: "admin",
    branch: "All",
  },
  {
    id: "user-owner",
    name: "Company Owner",
    username: "owner",
    password: "Owner@2026",
    role: "owner",
    branch: "All",
  },
  {
    id: "user-riyadh",
    name: "Riyadh Supervisor",
    username: "riyadh-supervisor",
    password: "super123",
    role: "supervisor",
    branch: "Riyadh",
  },
  {
    id: "user-jeddah",
    name: "Jeddah Supervisor",
    username: "jeddah-supervisor",
    password: "super123",
    role: "supervisor",
    branch: "Jeddah",
  },
  {
    id: "user-dammam",
    name: "Dammam Supervisor",
    username: "dammam-supervisor",
    password: "super123",
    role: "supervisor",
    branch: "Dammam",
  },
  {
    id: "user-makkah",
    name: "Makkah Supervisor",
    username: "makkah-supervisor",
    password: "super123",
    role: "supervisor",
    branch: "Makkah",
  },
  {
    id: "user-guest",
    name: "Guest Visitor",
    username: "guest",
    role: "guest",
    branch: "Riyadh",
  },
];

export const attendanceStatusOptions: AttendanceStatus[] = [
  "Present",
  "Sick Leave",
  "Annual Leave",
  "Absent",
];

export const defaultAttendanceRecords = [
  {
    id: "att-1",
    employeeIqama: "1234567890",
    fromDate: createDate(currentYear, 4, 1),
    toDate: createDate(currentYear, 4, 3),
    status: "Annual Leave" as AttendanceStatus,
    days: 3,
    createdAt: createDate(currentYear, 4, 3),
  },
  {
    id: "att-2",
    employeeIqama: "2345678901",
    fromDate: createDate(currentYear, 4, 10),
    toDate: createDate(currentYear, 4, 12),
    status: "Sick Leave" as AttendanceStatus,
    days: 3,
    createdAt: createDate(currentYear, 4, 12),
  },
];
