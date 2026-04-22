export type Branch = "Riyadh" | "Jeddah" | "Dammam" | "Makkah";
export type Role = "admin" | "owner" | "supervisor" | "guest";
export type DocumentCategory = "company" | "employee" | "vehicle";
export type DocumentSubType =
  // Employee documents
  | "iqama_id"
  | "insurance_card"
  | "passport"
  | "baladiya"
  | "driving_license"
  | "food_and_drug_authority_id"
  // Company documents
  | "Commercial_Activity_License"
  | "VAT_Certificate"
  | "National_Address"
  | "SFDA_Authorization"
  | "Building_Permit"
  | "Civil_Defense_License"
  | "Land_Rent_Contract"
  | "Fire_Safety_Maintenance_Contract"
  // Vehicle documents
  | "Istimara_id"
  | "vehicle_insurance"
  | "pollution_certificate";

export interface DocumentRecord {
  id: string;
  title: string;
  type: DocumentCategory;
  subType?: DocumentSubType;
  branch: Branch | "All";
  expiresAt: string;
  relatedTo?: string;
  note?: string;
  pdfFile?: string; // URL or path to PDF file
  // Specific fields for different document types
  passportNumber?: string;
  address?: string;
  iqamaNumber?: string;
  profession?: string;
  sponsorName?: string;
  insurancePolicyCategory?: string;
  insuranceCompanyName?: string;
  drivingLicenseId?: string;
  idNumber?: string; // For other documents
  history?: DocumentHistory[];
}

export interface DocumentHistory {
  id: string;
  documentId: string;
  changeType: "created" | "updated" | "renewed" | "expired";
  changeDate: string;
  previousValue?: any;
  newValue?: any;
  changedBy?: string;
  notes?: string;
}

export interface Employee {
  id: string;
  name: string;
  iqamaId: string;
  mobile: string;
  nationality: string;
  department: string;
  branch: Branch;
  position: string;
  homeAddress: string;
  passportNumber: string;
  contractSalary: number;
  photo?: string; // URL or path to employee photo
  documents: DocumentRecord[];
  vehicleDocuments: DocumentRecord[];
  history: DocumentRecord[];
}

export interface User {
  id: string;
  name: string;
  username: string;
  password?: string;
  role: Role;
  branch: Branch | "All";
}

export type AttendanceStatus =
  | "Present"
  | "Sick Leave"
  | "Annual Leave"
  | "Absent";

export interface AttendanceRecord {
  id: string;
  employeeIqama: string;
  fromDate: string;
  toDate: string;
  status: AttendanceStatus;
  days: number;
  createdAt: string;
}
