"use client";

import { useEffect, useMemo, useState } from "react";
import {
  companyDocuments as initialCompanyDocuments,
  employees,
  branchOptions,
} from "@/lib/mock-data";
import {
  Branch,
  DocumentCategory,
  DocumentSubType,
  DocumentRecord,
  User,
} from "@/lib/types";
import { useI18n } from "@/lib/i18n-context";

const daysFromNow = (value: string) => {
  const diff = new Date(value).getTime() - new Date().getTime();
  return Math.ceil(diff / 86400000);
};

const formatDate = (value: string, locale: "en" | "ar" = "en") => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const translations = {
  en: {
    title: "Document Management",
    subtitle: "Track all company, employee, and vehicle documents",
    filterType: "Document Category",
    allTypes: "All Types",
    documentFilterType: "Document Filter",
    allSubTypes: "All Document Types",
    iqamaId: "Iqama ID",
    passport: "Passport",
    drivingLicense: "Driving License",
    baladiyaCard: "Baladiya Card",
    insuranceCard: "Insurance Card",
    foodDrugAuthority: "Food & Drug Authority ID",
    commercialActivityLicense: "Commercial Activity License",
    vatCertificate: "VAT Certificate",
    nationalAddress: "National Address",
    sfdaAuthorization: "SFDA Authorization",
    buildingPermit: "Building Permit",
    civilDefenseLicense: "Civil Defense License",
    landRentContract: "Land Rent Contract",
    fireSafetyMaintenanceContract: "Fire Safety Maintenance Contract",
    istimaraId: "Istimara ID",
    vehicleInsurance: "Vehicle Insurance",
    pollutionCertificate: "Pollution Certificate",
    company: "Company",
    employee: "Employee",
    vehicle: "Vehicle",
    branch: "Branch",
    allBranches: "All Branches",
    search: "Search documents...",
    documentTitle: "Document Title",
    type: "Type",
    expiresAt: "Expires At",
    daysRemaining: "Days Remaining",
    status: "Status",
    expired: "Expired",
    expiringSoon: "Expiring Soon",
    valid: "Valid",
    noDocuments: "No documents found",
  },
  ar: {
    title: "إدارة الوثائق",
    subtitle: "تتبع جميع وثائق الشركة والموظفين والمركبات",
    filterType: "نوع الوثيقة",
    allTypes: "جميع الأنواع",
    documentFilterType: "فلتر الوثيقة",
    allSubTypes: "جميع أنواع الوثائق",
    iqamaId: "هوية الإقامة",
    passport: "جواز السفر",
    drivingLicense: "رخصة القيادة",
    baladiyaCard: "بطاقة بلدية",
    insuranceCard: "بطاقة التأمين",
    foodDrugAuthority: "بطاقة الغذاء والدواء",
    commercialActivityLicense: "رخصة النشاط التجاري",
    vatCertificate: "شهادة ضريبة القيمة المضافة",
    nationalAddress: "العنوان الوطني",
    sfdaAuthorization: "ترخيص الهيئة العامة للغذاء والدواء",
    buildingPermit: "تصريح البناء",
    civilDefenseLicense: "رخصة الدفاع المدني",
    landRentContract: "عقد إيجار الأرض",
    fireSafetyMaintenanceContract: "عقد صيانة السلامة من الحريق",
    istimaraId: "هوية الاستمارة",
    vehicleInsurance: "تأمين المركبة",
    pollutionCertificate: "شهادة التلوث",
    company: "شركة",
    employee: "موظف",
    vehicle: "مركبة",
    branch: "الفرع",
    allBranches: "جميع الفروع",
    search: "ابحث في الوثائق...",
    documentTitle: "عنوان الوثيقة",
    type: "النوع",
    expiresAt: "ينتهي في",
    daysRemaining: "الأيام المتبقية",
    status: "الحالة",
    expired: "منتهي الصلاحية",
    expiringSoon: "ينتهي قريباً",
    valid: "صالح",
    noDocuments: "لم يتم العثور على وثائق",
  },
};

export default function DocumentsPage() {
  const { locale, setLocale, theme, setTheme } = useI18n();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [companyDocs, setCompanyDocs] = useState<DocumentRecord[]>(
    initialCompanyDocuments,
  );
  const [employeesData, setEmployeesData] = useState(employees);
  const [selectedDocument, setSelectedDocument] =
    useState<DocumentRecord | null>(null);
  const [editModal, setEditModal] = useState(false);
  const [addModal, setAddModal] = useState(false);
  const [newDocument, setNewDocument] = useState<
    Partial<
      DocumentRecord & {
        category?: "employee" | "company" | "vehicle";
        employeeId?: string;
      }
    >
  >({
    title: "",
    category: "employee",
    type: "employee" as DocumentCategory,
    branch: "All",
    expiresAt: "",
    note: "",
  });
  const [filters, setFilters] = useState({
    branch: "All" as Branch | "All",
    category: "All" as "All" | DocumentCategory,
  });
  const [docTypeFilter, setDocTypeFilter] = useState<
    | "All"
    | "iqama_id"
    | "passport"
    | "driving_license"
    | "baladiya"
    | "insurance_card"
    | "food_and_drug_authority_id"
    | "Commercial_Activity_License"
    | "VAT_Certificate"
    | "National_Address"
    | "SFDA_Authorization"
    | "Building_Permit"
    | "Civil_Defense_License"
    | "Land_Rent_Contract"
    | "Fire_Safety_Maintenance_Contract"
    | "Istimara_id"
    | "vehicle_insurance"
    | "pollution_certificate"
  >("All");
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false);
  const [searchIqama, setSearchIqama] = useState("");

  useEffect(() => {
    const user = localStorage.getItem("currentUser");
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
  }, []);

  const handleEditDocument = (doc: DocumentRecord) => {
    setSelectedDocument(doc);
    setEditModal(true);
  };

  const handleSaveDocument = () => {
    if (!selectedDocument) return;

    // Add history entry for the update
    const historyEntry = {
      id: `hist-${selectedDocument.id}-${Date.now()}`,
      documentId: selectedDocument.id,
      changeType: "updated" as const,
      changeDate: new Date().toISOString().split("T")[0],
      changedBy: currentUser?.name || "Unknown",
      notes: "Document details updated",
    };

    const updatedDocument = {
      ...selectedDocument,
      history: [...(selectedDocument.history || []), historyEntry],
    };

    setCompanyDocs((docs) =>
      docs.map((doc) =>
        doc.id === selectedDocument.id ? updatedDocument : doc,
      ),
    );
    setEditModal(false);
    setSelectedDocument(null);
  };

  const getDocumentSubType = (doc: DocumentRecord): string => {
    // If subType is already set, return it
    if (doc.subType) return doc.subType;

    // Fallback to title-based detection for legacy documents
    const title = doc.title.toLowerCase();
    if (title.includes("passport")) return "passport";
    if (title.includes("iqama")) return "iqama_id";
    if (title.includes("driving")) return "driving_license";
    if (title.includes("baladiya") || title.includes("municipal"))
      return "baladiya";
    if (
      title.includes("food") ||
      title.includes("drug") ||
      title.includes("authority")
    )
      return "food_and_drug_authority_id";
    if (title.includes("sfda"))
      return "SFDA_Authorization";
    // Check for vehicle insurance (type is vehicle and includes insurance)
    if (doc.type === "vehicle" && title.includes("insurance"))
      return "vehicle_insurance";
    if (title.includes("insurance") || title.includes("card"))
      return "insurance_card";
    if (title.includes("istimara")) return "Istimara_id";
    if (title.includes("pollution")) return "pollution_certificate";
    if (title.includes("commercial") || title.includes("activity"))
      return "Commercial_Activity_License";
    if (title.includes("vat")) return "VAT_Certificate";
    if (title.includes("national") || title.includes("address"))
      return "National_Address";
    if (title.includes("building") || title.includes("permit"))
      return "Building_Permit";
    if (title.includes("civil") || title.includes("defense"))
      return "Civil_Defense_License";
    if (title.includes("land") || title.includes("rent"))
      return "Land_Rent_Contract";
    if (title.includes("fire") || title.includes("safety"))
      return "Fire_Safety_Maintenance_Contract";
    return "other";
  };

  const matchesDocumentTypeFilter = (doc: DocumentRecord, filter: string) => {
    if (filter === "All") return true;
    return getDocumentSubType(doc) === filter;
  };

  const handleAddDocument = () => {
    if (!newDocument.title || !newDocument.expiresAt) return;

    // For employee documents, require employee selection
    if (newDocument.category === "employee" && !newDocument.employeeId) {
      alert("Please select an employee for the document.");
      return;
    }

    const docId = `doc-${Date.now()}`;
    const document: DocumentRecord = {
      id: docId,
      title: newDocument.title,
      type: newDocument.type || "employee",
      subType: newDocument.subType,
      branch: newDocument.branch || "All",
      expiresAt: newDocument.expiresAt,
      note: newDocument.note,
      passportNumber: newDocument.passportNumber,
      address: newDocument.address,
      iqamaNumber: newDocument.iqamaNumber,
      profession: newDocument.profession,
      sponsorName: newDocument.sponsorName,
      insurancePolicyCategory: newDocument.insurancePolicyCategory,
      insuranceCompanyName: newDocument.insuranceCompanyName,
      drivingLicenseId: newDocument.drivingLicenseId,
      idNumber: newDocument.idNumber,
      history: [
        {
          id: `hist-${docId}`,
          documentId: docId,
          changeType: "created" as const,
          changeDate: new Date().toISOString().split("T")[0],
          changedBy: currentUser?.name || "Unknown",
          notes: "Document created",
        },
      ],
    } as DocumentRecord;

    if (newDocument.category === "employee" && newDocument.employeeId) {
      // Add to employee's documents
      setEmployeesData((emps) =>
        emps.map((emp) =>
          emp.id === newDocument.employeeId
            ? { ...emp, documents: [...emp.documents, document] }
            : emp,
        ),
      );
    } else {
      // Add to company documents
      setCompanyDocs((docs) => [...docs, document]);
    }

    setAddModal(false);
    setEmployeeSearch(""); // Reset employee search
    setShowEmployeeDropdown(false); // Close employee dropdown
    setNewDocument({
      title: "",
      category: "employee",
      type: "employee" as DocumentCategory,
      branch: "All",
      expiresAt: "",
      note: "",
      passportNumber: "",
      address: "",
      iqamaNumber: "",
      profession: "",
      sponsorName: "",
      insurancePolicyCategory: "",
      insuranceCompanyName: "",
      drivingLicenseId: "",
      idNumber: "",
    });
  };

  const t = translations[locale];

  const docTypeLabels: Record<string, string> = {
    All: t.allSubTypes,
    iqama_id: t.iqamaId,
    passport: t.passport,
    driving_license: t.drivingLicense,
    baladiya: t.baladiyaCard,
    insurance_card: t.insuranceCard,
    food_and_drug_authority_id: t.foodDrugAuthority,
    Commercial_Activity_License: t.commercialActivityLicense,
    VAT_Certificate: t.vatCertificate,
    National_Address: t.nationalAddress,
    SFDA_Authorization: t.sfdaAuthorization,
    Building_Permit: t.buildingPermit,
    Civil_Defense_License: t.civilDefenseLicense,
    Land_Rent_Contract: t.landRentContract,
    Fire_Safety_Maintenance_Contract: t.fireSafetyMaintenanceContract,
    Istimara_id: t.istimaraId,
    vehicle_insurance: t.vehicleInsurance,
    pollution_certificate: t.pollutionCertificate,
  };

  const filteredCompanyDocuments = useMemo(() => {
    if (!currentUser) return [];
    let docs =
      currentUser.role === "admin" || currentUser.role === "owner"
        ? companyDocs
        : currentUser.role === "supervisor"
          ? companyDocs.filter(
              (doc) =>
                doc.branch === currentUser.branch || doc.branch === "All",
            )
          : companyDocs;

    if (filters.branch !== "All") {
      docs = docs.filter((doc) => doc.branch === filters.branch);
    }
    if (filters.category !== "All") {
      docs = docs.filter((doc) => doc.type === filters.category);
    }
    if (docTypeFilter !== "All") {
      docs = docs.filter((doc) =>
        matchesDocumentTypeFilter(doc, docTypeFilter),
      );
    }

    return docs;
  }, [currentUser, filters, companyDocs, employeesData, docTypeFilter]);

  const filteredEmployees = useMemo(() => {
    if (!currentUser) return [];
    let list =
      currentUser.role === "admin" || currentUser.role === "owner"
        ? employeesData
        : currentUser.role === "supervisor"
          ? employeesData.filter((emp) => emp.branch === currentUser.branch)
          : employeesData;

    if (filters.branch !== "All") {
      list = list.filter((emp) => emp.branch === filters.branch);
    }

    if (searchIqama.trim() !== "") {
      const term = searchIqama.trim();
      list = list.filter((emp) => emp.iqamaId?.toString().includes(term));
    }

    return list;
  }, [currentUser, filters.branch, searchIqama]);

  const allDocuments = useMemo(() => {
    const docs = [...filteredCompanyDocuments];
    filteredEmployees.forEach((emp) => {
      docs.push(
        ...emp.documents.filter((doc) =>
          matchesDocumentTypeFilter(doc, docTypeFilter),
        ),
      );
      docs.push(
        ...emp.vehicleDocuments.filter((doc) =>
          matchesDocumentTypeFilter(doc, docTypeFilter),
        ),
      );
    });
    return docs;
  }, [filteredCompanyDocuments, filteredEmployees, docTypeFilter]);

  const getStatus = (expiresAt: string) => {
    const days = daysFromNow(expiresAt);
    if (days < 0) return "expired";
    if (days <= 30) return "expiringSoon";
    return "valid";
  };

  const getStatusColor = (status: string) => {
    if (status === "expired")
      return "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-200";
    if (status === "expiringSoon")
      return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-200";
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200";
  };

  const stats = useMemo(
    () => ({
      total: allDocuments.length,
      expired: allDocuments.filter((d) => getStatus(d.expiresAt) === "expired")
        .length,
      expiringSoon: allDocuments.filter(
        (d) => getStatus(d.expiresAt) === "expiringSoon",
      ).length,
      valid: allDocuments.filter((d) => getStatus(d.expiresAt) === "valid")
        .length,
    }),
    [allDocuments],
  );

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="min-h-screen bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-100"
    >
      <div className="space-y-8 p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-slate-950 dark:text-white">
              {t.title}
            </h1>
            <p className="text-slate-600 dark:text-slate-400">{t.subtitle}</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {locale === "en" ? "العربية" : "English"}
            </button>
            {(currentUser?.role === "admin" ||
              currentUser?.role === "owner") && (
              <button
                onClick={() => setAddModal(true)}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
              >
                Add New Document
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              {t.branch}
            </label>
            <select
              value={filters.branch}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  branch: e.target.value as Branch | "All",
                })
              }
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="All">{t.allBranches}</option>
              {branchOptions.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              {t.filterType}
            </label>
            <select
              value={filters.category}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  category: e.target.value as "All" | DocumentCategory,
                })
              }
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="All">{t.allTypes}</option>
              <option value="company">{t.company}</option>
              <option value="employee">{t.employee}</option>
              <option value="vehicle">{t.vehicle}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              {t.documentFilterType}
            </label>
            <select
              value={docTypeFilter}
              onChange={(e) =>
                setDocTypeFilter(
                  e.target.value as
                    | "All"
                    | "iqama_id"
                    | "passport"
                    | "driving_license"
                    | "baladiya"
                    | "insurance_card"
                    | "food_and_drug_authority_id"
                    | "Commercial_Activity_License"
                    | "VAT_Certificate"
                    | "National_Address"
                    | "SFDA_Authorization"
                    | "Building_Permit"
                    | "Civil_Defense_License"
                    | "Land_Rent_Contract"
                    | "Fire_Safety_Maintenance_Contract"
                    | "Istimara_id"
                    | "vehicle_insurance"
                    | "pollution_certificate",
                )
              }
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="All">{t.allSubTypes}</option>
              <option value="iqama_id">{t.iqamaId}</option>
              <option value="passport">{t.passport}</option>
              <option value="driving_license">{t.drivingLicense}</option>
              <option value="baladiya">{t.baladiyaCard}</option>
              <option value="insurance_card">{t.insuranceCard}</option>
              <option value="food_and_drug_authority_id">
                {t.foodDrugAuthority}
              </option>
              <option value="Commercial_Activity_License">
                {t.commercialActivityLicense}
              </option>
              <option value="VAT_Certificate">{t.vatCertificate}</option>
              <option value="National_Address">{t.nationalAddress}</option>
              <option value="SFDA_Authorization">{t.sfdaAuthorization}</option>
              <option value="Building_Permit">{t.buildingPermit}</option>
              <option value="Civil_Defense_License">
                {t.civilDefenseLicense}
              </option>
              <option value="Land_Rent_Contract">{t.landRentContract}</option>
              <option value="Fire_Safety_Maintenance_Contract">
                {t.fireSafetyMaintenanceContract}
              </option>
              <option value="Istimara_id">{t.istimaraId}</option>
              <option value="vehicle_insurance">{t.vehicleInsurance}</option>
              <option value="pollution_certificate">
                {t.pollutionCertificate}
              </option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Iqama ID
            </label>
            <input
              type="text"
              value={searchIqama}
              onChange={(e) => setSearchIqama(e.target.value)}
              placeholder={t.search}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex items-end">
            <div className="rounded-lg border border-slate-200 bg-white px-4 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Filter preview
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                {filters.branch} /{" "}
                {filters.category === "All" ? t.allTypes : filters.category} /{" "}
                {docTypeLabels[docTypeFilter]}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-5">
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Total Documents
            </p>
            <p className="mt-3 text-3xl font-bold text-blue-600">
              {stats.total}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">Valid</p>
            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {stats.valid}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Expiring Soon
            </p>
            <p className="mt-3 text-3xl font-bold text-amber-600">
              {stats.expiringSoon}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Expired
            </p>
            <p className="mt-3 text-3xl font-bold text-rose-600">
              {stats.expired}
            </p>
          </div>
        </div>

        <div className="space-y-8">
          {(filters.category === "All" || filters.category === "company") && (
            <div>
              <h2 className="mb-4 text-2xl font-bold text-slate-950 dark:text-white">
                Company Documents
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredCompanyDocuments.map((doc) => {
                  const status = getStatus(doc.expiresAt);
                  const days = daysFromNow(doc.expiresAt);
                  return (
                    <div
                      key={doc.id}
                      onClick={() => handleEditDocument(doc)}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-slate-900 dark:text-white">
                            {doc.title}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {doc.branch}
                          </p>
                          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                            Expires: {formatDate(doc.expiresAt, locale)}
                          </p>
                        </div>
                        <span
                          className={`inline-block rounded-full px-2 py-1 text-xs font-semibold ${getStatusColor(status)}`}
                        >
                          {status === "expired"
                            ? t.expired
                            : status === "expiringSoon"
                              ? t.expiringSoon
                              : t.valid}
                        </span>
                      </div>
                      <div className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
                        {days > 0 ? `${days} days remaining` : "Expired"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {filteredEmployees.map((employee) => {
            const employeeDocs = employee.documents.filter(
              (doc) =>
                (filters.category === "All" || doc.type === filters.category) &&
                (filters.branch === "All" || doc.branch === filters.branch) &&
                matchesDocumentTypeFilter(doc, docTypeFilter),
            );
            const vehicleDocs = employee.vehicleDocuments.filter(
              (doc) =>
                (filters.category === "All" || doc.type === filters.category) &&
                (filters.branch === "All" || doc.branch === filters.branch) &&
                matchesDocumentTypeFilter(doc, docTypeFilter),
            );

            if (employeeDocs.length === 0 && vehicleDocs.length === 0)
              return null;

            return (
              <div key={employee.id}>
                {employeeDocs.length > 0 && (
                  <>
                    <h2 className="mb-2 text-2xl font-bold text-slate-950 dark:text-white">
                      {employee.name} - Documents
                    </h2>
                    <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
                      Iqama: {employee.iqamaId}
                    </p>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {employeeDocs.map((doc) => {
                        const status = getStatus(doc.expiresAt);
                        const days = daysFromNow(doc.expiresAt);
                        return (
                          <div
                            key={doc.id}
                            onClick={() => handleEditDocument(doc)}
                            className="cursor-pointer rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h3 className="font-semibold text-slate-900 dark:text-white">
                                  {doc.title}
                                </h3>
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                  {employee.branch}
                                </p>
                                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                                  Expires: {formatDate(doc.expiresAt, locale)}
                                </p>
                              </div>
                              <span
                                className={`inline-block rounded-full px-2 py-1 text-xs font-semibold ${getStatusColor(status)}`}
                              >
                                {status === "expired"
                                  ? t.expired
                                  : status === "expiringSoon"
                                    ? t.expiringSoon
                                    : t.valid}
                              </span>
                            </div>
                            <div className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
                              {days > 0 ? `${days} days remaining` : "Expired"}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {vehicleDocs.length > 0 && (
                  <div className="mt-6">
                    <h3 className="mb-4 text-xl font-bold text-slate-950 dark:text-white">
                      {employee.name} - Vehicle Documents
                    </h3>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {vehicleDocs.map((doc) => {
                        const status = getStatus(doc.expiresAt);
                        const days = daysFromNow(doc.expiresAt);
                        return (
                          <div
                            key={doc.id}
                            onClick={() => handleEditDocument(doc)}
                            className="cursor-pointer rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h3 className="font-semibold text-slate-900 dark:text-white">
                                  {doc.title}
                                </h3>
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                  {employee.branch}
                                </p>
                                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                                  Expires: {formatDate(doc.expiresAt, locale)}
                                </p>
                              </div>
                              <span
                                className={`inline-block rounded-full px-2 py-1 text-xs font-semibold ${getStatusColor(status)}`}
                              >
                                {status === "expired"
                                  ? t.expired
                                  : status === "expiringSoon"
                                    ? t.expiringSoon
                                    : t.valid}
                              </span>
                            </div>
                            <div className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
                              {days > 0 ? `${days} days remaining` : "Expired"}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {editModal && selectedDocument && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setEditModal(false)}
          >
            <div
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-slate-900"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="border-b border-slate-200 bg-gradient-to-r from-emerald-600 to-emerald-700 px-8 py-6 dark:border-slate-800">
                <h2 className="text-2xl font-bold text-white">Edit Document</h2>
              </div>

              <div className="space-y-6 p-8">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Document Title
                  </label>
                  <input
                    type="text"
                    value={selectedDocument.title}
                    onChange={(e) =>
                      setSelectedDocument({
                        ...selectedDocument,
                        title: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                {(() => {
                  const subType = getDocumentSubType(selectedDocument);
                  return (
                    <>
                      {subType === "passport" && (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Passport Number
                            </label>
                            <input
                              type="text"
                              value={selectedDocument.passportNumber || ""}
                              onChange={(e) =>
                                setSelectedDocument({
                                  ...selectedDocument,
                                  passportNumber: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Address
                            </label>
                            <textarea
                              value={selectedDocument.address || ""}
                              onChange={(e) =>
                                setSelectedDocument({
                                  ...selectedDocument,
                                  address: e.target.value,
                                })
                              }
                              rows={3}
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Passport PDF
                            </label>
                            <div className="mt-1 space-y-2">
                              <input
                                type="file"
                                accept=".pdf"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    // In a real app, you'd upload the file to a server
                                    // For now, we'll simulate by storing the file name
                                    setSelectedDocument({
                                      ...selectedDocument,
                                      pdfFile: file.name,
                                    });
                                  }
                                }}
                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                              />
                              {selectedDocument.pdfFile && (
                                <div className="flex items-center gap-2">
                                  <span className="text-sm text-slate-600 dark:text-slate-400">
                                    Current: {selectedDocument.pdfFile}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      // In a real app, this would download the file
                                      // For now, we'll simulate download
                                      if (selectedDocument.pdfFile) {
                                        const link = document.createElement('a');
                                        link.href = '#'; // Would be the actual file URL
                                        link.download = selectedDocument.pdfFile;
                                        link.click();
                                      }
                                    }}
                                    className="rounded bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700"
                                  >
                                    Download
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </>
                      )}

                      {subType === "iqama" && (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Iqama Number
                            </label>
                            <input
                              type="text"
                              value={selectedDocument.iqamaNumber || ""}
                              onChange={(e) =>
                                setSelectedDocument({
                                  ...selectedDocument,
                                  iqamaNumber: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Profession Details
                            </label>
                            <input
                              type="text"
                              value={selectedDocument.profession || ""}
                              onChange={(e) =>
                                setSelectedDocument({
                                  ...selectedDocument,
                                  profession: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Sponsor Name
                            </label>
                            <input
                              type="text"
                              value={selectedDocument.sponsorName || ""}
                              onChange={(e) =>
                                setSelectedDocument({
                                  ...selectedDocument,
                                  sponsorName: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                        </>
                      )}

                      {subType === "insurance" && (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Insurance Policy Category
                            </label>
                            <input
                              type="text"
                              value={
                                selectedDocument.insurancePolicyCategory || ""
                              }
                              onChange={(e) =>
                                setSelectedDocument({
                                  ...selectedDocument,
                                  insurancePolicyCategory: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Insurance Company Name
                            </label>
                            <input
                              type="text"
                              value={
                                selectedDocument.insuranceCompanyName || ""
                              }
                              onChange={(e) =>
                                setSelectedDocument({
                                  ...selectedDocument,
                                  insuranceCompanyName: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                        </>
                      )}

                      {subType === "driving_license" && (
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Driving License ID Number
                          </label>
                          <input
                            type="text"
                            value={selectedDocument.drivingLicenseId || ""}
                            onChange={(e) =>
                              setSelectedDocument({
                                ...selectedDocument,
                                drivingLicenseId: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>
                      )}

                      {subType === "other" && (
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            ID Number
                          </label>
                          <input
                            type="text"
                            value={selectedDocument.idNumber || ""}
                            onChange={(e) =>
                              setSelectedDocument({
                                ...selectedDocument,
                                idNumber: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>
                      )}
                    </>
                  );
                })()}

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={selectedDocument.expiresAt.split("T")[0]}
                    onChange={(e) =>
                      setSelectedDocument({
                        ...selectedDocument,
                        expiresAt: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Document PDF
                  </label>
                  <div className="mt-1 space-y-2">
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          // In a real app, you'd upload the file to a server
                          // For now, we'll simulate by storing the file name
                          setSelectedDocument({
                            ...selectedDocument,
                            pdfFile: file.name,
                          });
                        }
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                    {selectedDocument.pdfFile && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          Current: {selectedDocument.pdfFile}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            // In a real app, this would download the file
                            // For now, we'll simulate download
                            if (selectedDocument.pdfFile) {
                              const link = document.createElement('a');
                              link.href = '#'; // Would be the actual file URL
                              link.download = selectedDocument.pdfFile;
                              link.click();
                            }
                          }}
                          className="rounded bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700"
                        >
                          Download
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.branch}
                  </label>
                  <select
                    value={selectedDocument.branch || "All"}
                    onChange={(e) =>
                      setSelectedDocument({
                        ...selectedDocument,
                        branch: e.target.value as Branch | "All",
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="All">{t.allBranches}</option>
                    {branchOptions.map((branch) => (
                      <option key={branch} value={branch}>
                        {branch}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedDocument.history &&
                selectedDocument.history.length > 0 && (
                  <div>
                    <h3 className="mb-4 text-lg font-semibold text-slate-950 dark:text-white">
                      Document History (Last 3 Years)
                    </h3>
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {selectedDocument.history
                        .filter((entry) => {
                          const entryDate = new Date(entry.changeDate);
                          const threeYearsAgo = new Date();
                          threeYearsAgo.setFullYear(
                            threeYearsAgo.getFullYear() - 3,
                          );
                          return entryDate >= threeYearsAgo;
                        })
                        .sort(
                          (a, b) =>
                            new Date(b.changeDate).getTime() -
                            new Date(a.changeDate).getTime(),
                        )
                        .map((entry) => (
                          <div
                            key={entry.id}
                            className="flex items-start justify-between rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800"
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`inline-block rounded-full px-2 py-1 text-xs font-semibold ${
                                    entry.changeType === "created"
                                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                      : entry.changeType === "updated"
                                        ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                        : entry.changeType === "renewed"
                                          ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
                                          : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                  }`}
                                >
                                  {entry.changeType.charAt(0).toUpperCase() +
                                    entry.changeType.slice(1)}
                                </span>
                                <span className="text-sm text-slate-600 dark:text-slate-400">
                                  {formatDate(entry.changeDate, locale)}
                                </span>
                              </div>
                              {entry.changedBy && (
                                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                  By: {entry.changedBy}
                                </p>
                              )}
                              {entry.notes && (
                                <p className="mt-2 text-sm text-slate-900 dark:text-white">
                                  {entry.notes}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

              <div className="border-t border-slate-200 bg-slate-50 px-8 py-4 dark:border-slate-800 dark:bg-slate-800">
                <div className="flex gap-4">
                  <button
                    onClick={handleSaveDocument}
                    className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => setEditModal(false)}
                    className="flex-1 rounded-lg bg-slate-300 px-4 py-2 font-semibold text-slate-900 transition hover:bg-slate-400 dark:bg-slate-700 dark:text-slate-100"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {addModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setAddModal(false)}
          >
            <div
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-slate-900"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="border-b border-slate-200 bg-gradient-to-r from-emerald-600 to-emerald-700 px-8 py-6 dark:border-slate-800">
                <h2 className="text-2xl font-bold text-white">
                  Add New Document
                </h2>
              </div>

              <div className="space-y-6 p-8">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Document Category
                  </label>
                  <select
                    value={newDocument.category || "employee"}
                    onChange={(e) => {
                      const category = e.target.value as
                        | "employee"
                        | "company"
                        | "vehicle";
                      setNewDocument({
                        ...newDocument,
                        category,
                        type: category,
                        subType: undefined, // Reset subtype when category changes
                        employeeId: undefined, // Reset employee selection when category changes
                      });
                      setEmployeeSearch(""); // Reset employee search
                      setShowEmployeeDropdown(false); // Close dropdown
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="employee">Employee</option>
                    <option value="company">Company</option>
                    <option value="vehicle">Vehicle</option>
                  </select>
                </div>

                {newDocument.category === "employee" && (
                  <div className="relative">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Search Employee
                    </label>
                    <input
                      type="text"
                      placeholder="Search by name or Iqama ID..."
                      value={employeeSearch}
                      onChange={(e) => {
                        setEmployeeSearch(e.target.value);
                        setShowEmployeeDropdown(true);
                      }}
                      onFocus={() => setShowEmployeeDropdown(true)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                    {newDocument.employeeId && (
                      <div className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Selected:{" "}
                        {
                          employeesData.find(
                            (e) => e.id === newDocument.employeeId,
                          )?.name
                        }
                      </div>
                    )}
                    {showEmployeeDropdown && (
                      <div className="absolute top-full z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-slate-300 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                        {employeesData
                          .filter(
                            (employee) =>
                              employee.name
                                .toLowerCase()
                                .includes(employeeSearch.toLowerCase()) ||
                              employee.iqamaId
                                .toLowerCase()
                                .includes(employeeSearch.toLowerCase()),
                          )
                          .map((employee) => (
                            <button
                              key={employee.id}
                              onClick={() => {
                                setNewDocument({
                                  ...newDocument,
                                  employeeId: employee.id,
                                });
                                setEmployeeSearch(
                                  `${employee.name} - ${employee.iqamaId}`,
                                );
                                setShowEmployeeDropdown(false);
                              }}
                              className="w-full border-b border-slate-200 px-4 py-3 text-left hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800"
                            >
                              <div className="font-medium text-slate-900 dark:text-white">
                                {employee.name}
                              </div>
                              <div className="text-sm text-slate-500 dark:text-slate-400">
                                {employee.iqamaId}
                              </div>
                            </button>
                          ))}
                        {employeesData.filter(
                          (employee) =>
                            employee.name
                              .toLowerCase()
                              .includes(employeeSearch.toLowerCase()) ||
                            employee.iqamaId
                              .toLowerCase()
                              .includes(employeeSearch.toLowerCase()),
                        ).length === 0 && (
                          <div className="px-4 py-3 text-center text-sm text-slate-500 dark:text-slate-400">
                            No employees found
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Document Type
                  </label>
                  <select
                    value={newDocument.subType || ""}
                    onChange={(e) =>
                      setNewDocument({
                        ...newDocument,
                        subType: e.target.value as DocumentSubType,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="">Select Document Type</option>
                    {newDocument.category === "employee" && (
                      <>
                        <option value="iqama_id">Iqama ID</option>
                        <option value="insurance_card">Insurance Card</option>
                        <option value="passport">Passport</option>
                        <option value="baladiya">Baladiya Card</option>
                        <option value="driving_license">Driving License</option>
                        <option value="food_and_drug_authority_id">
                          Food & Drug Authority ID
                        </option>
                      </>
                    )}
                    {newDocument.category === "company" && (
                      <>
                        <option value="Commercial_Activity_License">
                          Commercial Activity License
                        </option>
                        <option value="VAT_Certificate">VAT Certificate</option>
                        <option value="National_Address">
                          National Address
                        </option>
                        <option value="SFDA_Authorization">
                          SFDA Authorization
                        </option>
                        <option value="Building_Permit">Building Permit</option>
                        <option value="Civil_Defense_License">
                          Civil Defense License
                        </option>
                        <option value="Land_Rent_Contract">
                          Land Rent Contract
                        </option>
                        <option value="Fire_Safety_Maintenance_Contract">
                          Fire Safety Maintenance Contract
                        </option>
                      </>
                    )}
                    {newDocument.category === "vehicle" && (
                      <>
                        <option value="Istimara_id">Istimara ID</option>
                        <option value="vehicle_insurance">
                          Vehicle Insurance
                        </option>
                        <option value="pollution_certificate">
                          Pollution Certificate
                        </option>
                      </>
                    )}
                  </select>
                </div>

                {(() => {
                  const subType = newDocument.subType;
                  return (
                    <>
                      {/* Employee Document Fields */}
                      {subType === "passport" && (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Passport Number
                            </label>
                            <input
                              type="text"
                              value={newDocument.passportNumber || ""}
                              onChange={(e) =>
                                setNewDocument({
                                  ...newDocument,
                                  passportNumber: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Address
                            </label>
                            <textarea
                              value={newDocument.address || ""}
                              onChange={(e) =>
                                setNewDocument({
                                  ...newDocument,
                                  address: e.target.value,
                                })
                              }
                              rows={3}
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                        </>
                      )}

                      {subType === "iqama_id" && (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Iqama Number
                            </label>
                            <input
                              type="text"
                              value={newDocument.iqamaNumber || ""}
                              onChange={(e) =>
                                setNewDocument({
                                  ...newDocument,
                                  iqamaNumber: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Profession Details
                            </label>
                            <input
                              type="text"
                              value={newDocument.profession || ""}
                              onChange={(e) =>
                                setNewDocument({
                                  ...newDocument,
                                  profession: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Sponsor Name
                            </label>
                            <input
                              type="text"
                              value={newDocument.sponsorName || ""}
                              onChange={(e) =>
                                setNewDocument({
                                  ...newDocument,
                                  sponsorName: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                        </>
                      )}

                      {subType === "insurance_card" && (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Insurance Policy Category
                            </label>
                            <input
                              type="text"
                              value={newDocument.insurancePolicyCategory || ""}
                              onChange={(e) =>
                                setNewDocument({
                                  ...newDocument,
                                  insurancePolicyCategory: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Insurance Company Name
                            </label>
                            <input
                              type="text"
                              value={newDocument.insuranceCompanyName || ""}
                              onChange={(e) =>
                                setNewDocument({
                                  ...newDocument,
                                  insuranceCompanyName: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                        </>
                      )}

                      {subType === "driving_license" && (
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Driving License ID Number
                          </label>
                          <input
                            type="text"
                            value={newDocument.drivingLicenseId || ""}
                            onChange={(e) =>
                              setNewDocument({
                                ...newDocument,
                                drivingLicenseId: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>
                      )}

                      {/* Company Document Fields - Most company documents don't need specific fields */}
                      {(subType === "Commercial_Activity_License" ||
                        subType === "VAT_Certificate" ||
                        subType === "National_Address" ||
                        subType === "SFDA_Authorization" ||
                        subType === "Building_Permit" ||
                        subType === "Civil_Defense_License" ||
                        subType === "Land_Rent_Contract" ||
                        subType === "Fire_Safety_Maintenance_Contract") && (
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            License/Certificate Number
                          </label>
                          <input
                            type="text"
                            value={newDocument.idNumber || ""}
                            onChange={(e) =>
                              setNewDocument({
                                ...newDocument,
                                idNumber: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>
                      )}

                      {/* Vehicle Document Fields */}
                      {subType === "Istimara_id" && (
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Istimara ID Number
                          </label>
                          <input
                            type="text"
                            value={newDocument.idNumber || ""}
                            onChange={(e) =>
                              setNewDocument({
                                ...newDocument,
                                idNumber: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>
                      )}

                      {subType === "vehicle_insurance" && (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Insurance Policy Category
                            </label>
                            <input
                              type="text"
                              value={newDocument.insurancePolicyCategory || ""}
                              onChange={(e) =>
                                setNewDocument({
                                  ...newDocument,
                                  insurancePolicyCategory: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                              Insurance Company Name
                            </label>
                            <input
                              type="text"
                              value={newDocument.insuranceCompanyName || ""}
                              onChange={(e) =>
                                setNewDocument({
                                  ...newDocument,
                                  insuranceCompanyName: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                        </>
                      )}

                      {subType === "pollution_certificate" && (
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Certificate Number
                          </label>
                          <input
                            type="text"
                            value={newDocument.idNumber || ""}
                            onChange={(e) =>
                              setNewDocument({
                                ...newDocument,
                                idNumber: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>
                      )}

                      {/* Other document types */}
                      {subType === "baladiya" && (
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Baladiya Card Number
                          </label>
                          <input
                            type="text"
                            value={newDocument.idNumber || ""}
                            onChange={(e) =>
                              setNewDocument({
                                ...newDocument,
                                idNumber: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>
                      )}

                      {subType === "food_and_drug_authority_id" && (
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Food & Drug Authority ID Number
                          </label>
                          <input
                            type="text"
                            value={newDocument.idNumber || ""}
                            onChange={(e) =>
                              setNewDocument({
                                ...newDocument,
                                idNumber: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>
                      )}
                    </>
                  );
                })()}

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Branch
                  </label>
                  <select
                    value={newDocument.branch || "All"}
                    onChange={(e) =>
                      setNewDocument({
                        ...newDocument,
                        branch: e.target.value as Branch | "All",
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="All">All Branches</option>
                    {branchOptions.map((branch) => (
                      <option key={branch} value={branch}>
                        {branch}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={newDocument.expiresAt || ""}
                    onChange={(e) =>
                      setNewDocument({
                        ...newDocument,
                        expiresAt: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Notes
                  </label>
                  <textarea
                    value={newDocument.note || ""}
                    onChange={(e) =>
                      setNewDocument({ ...newDocument, note: e.target.value })
                    }
                    rows={3}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  ></textarea>
                </div>
              </div>

              <div className="border-t border-slate-200 bg-slate-50 px-8 py-4 dark:border-slate-800 dark:bg-slate-800">
                <div className="flex gap-4">
                  <button
                    onClick={handleAddDocument}
                    className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Add Document
                  </button>
                  <button
                    onClick={() => setAddModal(false)}
                    className="flex-1 rounded-lg bg-slate-300 px-4 py-2 font-semibold text-slate-900 transition hover:bg-slate-400 dark:bg-slate-700 dark:text-slate-100"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
