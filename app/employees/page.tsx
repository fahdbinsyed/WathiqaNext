"use client";

import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n-context";
import {
  employees as initialEmployees,
  branchOptions,
  defaultAttendanceRecords,
} from "@/lib/mock-data";
import { Branch, Employee, AttendanceStatus, User } from "@/lib/types";

const translations = {
  en: {
    employees: "Employees",
    allEmployees: "All Employees",
    totalEmployees: "Total Employees",
    status: "Status",
    departments: "Departments",
    branches: "Branches",
    allBranches: "All Branches",
    filterByDepartment: "Filter by Department",
    clearFilters: "Clear Filters",
    active: "Active",
    searchPlaceholder: "Search by name or Iqama ID",
    iqamaId: "Iqama ID",
    departmentLabel: "Department",
    branchLabel: "Branch",
    salaryLabel: "Salary",
    lastLabel: "Last:",
    documents: "Documents",
    vehicleDocuments: "Vehicle Documents",
    expired: "Expired",
    valid: "Valid",
    viewDetails: "View Details",
    noEmployeesFound: "No employees found.",
    mobile: "Mobile",
    nationality: "Nationality",
    passport: "Passport",
    position: "Position",
    address: "Address",
    salarySAR: "Salary (SAR)",
    photo: "Photo",
    expires: "Expires",
    saveChanges: "Save Changes",
    close: "Close",
    addNewEmployee: "Add New Employee",
    nameLabel: "Name",
    contractSalarySAR: "Contract Salary (SAR)",
    passportNumber: "Passport Number",
    photoUrl: "Photo URL",
    addEmployee: "Add Employee",
    cancel: "Cancel",
  },
  ar: {
    employees: "الموظفون",
    allEmployees: "جميع الموظفين",
    totalEmployees: "إجمالي الموظفين",
    status: "الحالة",
    departments: "الأقسام",
    branches: "الفروع",
    allBranches: "جميع الفروع",
    filterByDepartment: "تصفية حسب القسم",
    clearFilters: "مسح الفلاتر",
    active: "نشط",
    searchPlaceholder: "البحث بالاسم أو رقم الإقامة",
    iqamaId: "رقم الإقامة",
    departmentLabel: "القسم",
    branchLabel: "الفرع",
    salaryLabel: "الراتب",
    lastLabel: "آخر:",
    documents: "الوثائق",
    vehicleDocuments: "وثائق المركبة",
    expired: "منتهي",
    valid: "ساري",
    viewDetails: "عرض التفاصيل",
    noEmployeesFound: "لم يتم العثور على موظفين.",
    mobile: "الجوال",
    nationality: "الجنسية",
    passport: "جواز السفر",
    position: "الوظيفة",
    address: "العنوان",
    salarySAR: "الراتب (ر.س)",
    photo: "الصورة",
    expires: "ينتهي",
    saveChanges: "حفظ التغييرات",
    close: "إغلاق",
    addNewEmployee: "إضافة موظف جديد",
    nameLabel: "الاسم",
    contractSalarySAR: "راتب التعاقد (ر.س)",
    passportNumber: "رقم الجواز",
    photoUrl: "رابط الصورة (اختياري)",
    addEmployee: "إضافة الموظف",
    cancel: "إلغاء",
  },
};

const daysFromNow = (value: string) => {
  const diff = new Date(value).getTime() - new Date().getTime();
  return Math.ceil(diff / 86400000);
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEmployee, setNewEmployee] = useState<Partial<Employee>>({
    name: "",
    iqamaId: "",
    mobile: "",
    nationality: "",
    department: "",
    position: "",
    branch: "Riyadh" as Branch,
    homeAddress: "",
    passportNumber: "",
    contractSalary: 0,
    photo: "",
  });
  const [filters, setFilters] = useState({
    search: "",
    branch: "All" as Branch | "All",
    department: "",
  });

  const { locale, setLocale, theme, setTheme } = useI18n();
  const t = translations[locale];

  useEffect(() => {
    const user = localStorage.getItem("currentUser");
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
  }, []);

  const availableBranches = useMemo(() => {
    if (!currentUser) return branchOptions;
    if (currentUser.role === "admin" || currentUser.role === "owner")
      return branchOptions;
    if (currentUser.role === "supervisor") return [currentUser.branch];
    return branchOptions; // guest
  }, [currentUser]);

  const filteredEmployees = useMemo(() => {
    let filtered = employees;

    // Role-based filtering
    if (currentUser?.role === "supervisor") {
      filtered = filtered.filter((emp) => emp.branch === currentUser.branch);
    }

    // User filters
    filtered = filtered.filter((employee) => {
      const matchesSearch =
        employee.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        employee.iqamaId.includes(filters.search);
      const matchesBranch =
        filters.branch === "All" || employee.branch === filters.branch;
      const matchesDepartment =
        !filters.department || employee.department === filters.department;
      return matchesSearch && matchesBranch && matchesDepartment;
    });

    return filtered;
  }, [employees, filters, currentUser]);

  const departments = useMemo(() => {
    return Array.from(new Set(filteredEmployees.map((e) => e.department)));
  }, [filteredEmployees]);

  const getAttendanceStatus = (iqamaId: string): AttendanceStatus | null => {
    const record = defaultAttendanceRecords.find(
      (r) => r.employeeIqama === iqamaId,
    );
    return record?.status ?? null;
  };

  const handleAddEmployee = () => {
    if (!newEmployee.name || !newEmployee.iqamaId) return;

    const { id, ...employeeData } = newEmployee as Employee;
    const employee: Employee = {
      ...employeeData,
      id: `${Date.now()}`,
      documents: [],
      vehicleDocuments: [],
      history: [],
    };

    setEmployees([...employees, employee]);
    setNewEmployee({
      name: "",
      iqamaId: "",
      mobile: "",
      nationality: "",
      department: "",
      position: "",
      branch: "Riyadh" as Branch,
      homeAddress: "",
      passportNumber: "",
      contractSalary: 0,
      photo: "",
    });
    setShowAddModal(false);
  };

  const handleOpenEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setEditingEmployee({
      ...employee,
      documents: [...employee.documents],
      vehicleDocuments: [...employee.vehicleDocuments],
      history: [...employee.history],
    });
  };

  const handleSaveEmployee = () => {
    if (!editingEmployee) return;

    setEmployees((current) =>
      current.map((employee) =>
        employee.id === editingEmployee.id ? editingEmployee : employee,
      ),
    );
    setSelectedEmployee(editingEmployee);
    setEditingEmployee(editingEmployee);
  };

  const handleCloseEmployee = () => {
    setSelectedEmployee(null);
    setEditingEmployee(null);
  };

  const canEditEmployee = Boolean(
    currentUser &&
    selectedEmployee &&
    (currentUser.role === "admin" ||
      currentUser.role === "owner" ||
      (currentUser.role === "supervisor" &&
        currentUser.branch === selectedEmployee.branch)),
  );

  const employeeDetails = editingEmployee || selectedEmployee;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <div className="space-y-8 p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-slate-950 dark:text-white">
              {t.employees}
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              {t.allEmployees}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              {locale === "en" ? "العربية" : "English"}
            </button>

            {(currentUser?.role === "admin" ||
              currentUser?.role === "owner") && (
              <button
                onClick={() => setShowAddModal(true)}
                className="rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white transition hover:bg-emerald-700"
              >
                {t.addNewEmployee}
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.totalEmployees}
            </p>
            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {filteredEmployees.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.status}
            </p>
            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {filteredEmployees.length}
            </p>
            <p className="mt-1 text-sm text-emerald-600">{t.active}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.departments}
            </p>
            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {departments.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.branches}
            </p>
            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {availableBranches.length}
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          <select
            value={filters.branch}
            onChange={(e) =>
              setFilters({
                ...filters,
                branch: e.target.value as Branch | "All",
              })
            }
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="All">{t.allBranches}</option>
            {availableBranches.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
          <select
            value={filters.department}
            onChange={(e) =>
              setFilters({ ...filters, department: e.target.value })
            }
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="">{t.filterByDepartment}</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          <button
            onClick={() =>
              setFilters({ search: "", branch: "All", department: "" })
            }
            className="rounded-lg bg-slate-300 px-4 py-3 font-medium text-slate-900 transition hover:bg-slate-400 dark:bg-slate-700 dark:text-slate-100"
          >
            {t.clearFilters}
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredEmployees.length ? (
            filteredEmployees.map((employee) => (
              <div
                key={employee.id}
                onClick={() => handleOpenEmployee(employee)}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                    {employee.photo && (
                      <img
                        src={employee.photo}
                        alt={employee.name}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    )}
                    <div className="space-y-1">
                      <h3 className="text-lg font-semibold text-slate-950 dark:text-white">
                        {employee.name}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {employee.position}
                      </p>
                    </div>
                  </div>
                  <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                    {t.active}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">
                      {t.iqamaId}
                    </span>
                    <span className="font-medium text-slate-900 dark:text-white">
                      {employee.iqamaId}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">
                      {t.departmentLabel}
                    </span>
                    <span className="font-medium text-slate-900 dark:text-white">
                      {employee.department}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">
                      {t.branchLabel}
                    </span>
                    <span className="font-medium text-slate-900 dark:text-white">
                      {employee.branch}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">
                      {t.salaryLabel}
                    </span>
                    <span className="font-bold text-emerald-600">
                      {employee.contractSalary}
                    </span>
                  </div>
                </div>

                {getAttendanceStatus(employee.iqamaId) && (
                  <div className="mt-4 rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
                    <p className="text-xs text-blue-700 dark:text-blue-400">
                      {t.lastLabel} {getAttendanceStatus(employee.iqamaId)}
                    </p>
                  </div>
                )}

                <div className="mt-4 space-y-2">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t.documents} ({employee.documents.length})
                  </h4>
                  <div className="space-y-1">
                    {employee.documents.slice(0, 3).map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="text-slate-600 dark:text-slate-400 truncate">
                          {doc.title}
                        </span>
                        <span
                          className={`font-medium ${daysFromNow(doc.expiresAt) < 0 ? "text-rose-600" : daysFromNow(doc.expiresAt) <= 30 ? "text-amber-600" : "text-emerald-600"}`}
                        >
                          {daysFromNow(doc.expiresAt) < 0
                            ? t.expired
                            : daysFromNow(doc.expiresAt) <= 30
                              ? `${daysFromNow(doc.expiresAt)}d`
                              : t.valid}
                        </span>
                      </div>
                    ))}
                    {employee.documents.length > 3 && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        +{employee.documents.length - 3} more
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t.vehicleDocuments} ({employee.vehicleDocuments.length})
                  </h4>
                  <div className="space-y-1">
                    {employee.vehicleDocuments.slice(0, 2).map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="text-slate-600 dark:text-slate-400 truncate">
                          {doc.title}
                        </span>
                        <span
                          className={`font-medium ${daysFromNow(doc.expiresAt) < 0 ? "text-rose-600" : daysFromNow(doc.expiresAt) <= 30 ? "text-amber-600" : "text-emerald-600"}`}
                        >
                          {daysFromNow(doc.expiresAt) < 0
                            ? t.expired
                            : daysFromNow(doc.expiresAt) <= 30
                              ? `${daysFromNow(doc.expiresAt)}d`
                              : t.valid}
                        </span>
                      </div>
                    ))}
                    {employee.vehicleDocuments.length > 2 && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        +{employee.vehicleDocuments.length - 2} more
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenEmployee(employee);
                  }}
                  className="mt-4 w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  {t.viewDetails}
                </button>
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900 md:col-span-2 lg:col-span-3">
              <p className="text-slate-600 dark:text-slate-400">
                {t.noEmployeesFound}
              </p>
            </div>
          )}
        </div>
      </div>

      {selectedEmployee && employeeDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={handleCloseEmployee}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-slate-200 bg-gradient-to-r from-emerald-600 to-emerald-700 px-8 py-6 dark:border-slate-800">
              <div className="flex items-center space-x-4">
                {employeeDetails.photo && (
                  <img
                    src={employeeDetails.photo}
                    alt={employeeDetails.name}
                    className="h-16 w-16 rounded-full object-cover border-2 border-white"
                  />
                )}
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    {employeeDetails.name}
                  </h2>
                  <p className="mt-1 text-emerald-100">
                    {employeeDetails.position}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6 p-8">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {t.iqamaId}
                    </p>
                    {canEditEmployee ? (
                      <input
                        type="text"
                        value={employeeDetails.iqamaId}
                        onChange={(e) =>
                          setEditingEmployee({
                            ...employeeDetails,
                            iqamaId: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    ) : (
                      <p className="mt-1 font-semibold text-slate-950 dark:text-white">
                        {employeeDetails.iqamaId}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {t.mobile}
                    </p>
                    {canEditEmployee ? (
                      <input
                        type="text"
                        value={employeeDetails.mobile}
                        onChange={(e) =>
                          setEditingEmployee({
                            ...employeeDetails,
                            mobile: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    ) : (
                      <p className="mt-1 font-semibold text-slate-950 dark:text-white">
                        {employeeDetails.mobile}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {t.nationality}
                    </p>
                    {canEditEmployee ? (
                      <input
                        type="text"
                        value={employeeDetails.nationality}
                        onChange={(e) =>
                          setEditingEmployee({
                            ...employeeDetails,
                            nationality: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    ) : (
                      <p className="mt-1 font-semibold text-slate-950 dark:text-white">
                        {employeeDetails.nationality}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {t.passport}
                    </p>
                    {canEditEmployee ? (
                      <input
                        type="text"
                        value={employeeDetails.passportNumber}
                        onChange={(e) =>
                          setEditingEmployee({
                            ...employeeDetails,
                            passportNumber: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    ) : (
                      <p className="mt-1 font-semibold text-slate-950 dark:text-white">
                        {employeeDetails.passportNumber}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {t.branchLabel}
                    </p>
                    {canEditEmployee ? (
                      <select
                        value={employeeDetails.branch}
                        onChange={(e) =>
                          setEditingEmployee({
                            ...employeeDetails,
                            branch: e.target.value as Branch,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      >
                        {branchOptions.map((branch) => (
                          <option key={branch} value={branch}>
                            {branch}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="mt-1 font-semibold text-slate-950 dark:text-white">
                        {employeeDetails.branch}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {t.departmentLabel}
                    </p>
                    {canEditEmployee ? (
                      <input
                        type="text"
                        value={employeeDetails.department}
                        onChange={(e) =>
                          setEditingEmployee({
                            ...employeeDetails,
                            department: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    ) : (
                      <p className="mt-1 font-semibold text-slate-950 dark:text-white">
                        {employeeDetails.department}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {t.position}
                    </p>
                    {canEditEmployee ? (
                      <input
                        type="text"
                        value={employeeDetails.position}
                        onChange={(e) =>
                          setEditingEmployee({
                            ...employeeDetails,
                            position: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    ) : (
                      <p className="mt-1 font-semibold text-slate-950 dark:text-white">
                        {employeeDetails.position}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {t.address}
                    </p>
                    {canEditEmployee ? (
                      <textarea
                        value={employeeDetails.homeAddress}
                        onChange={(e) =>
                          setEditingEmployee({
                            ...employeeDetails,
                            homeAddress: e.target.value,
                          })
                        }
                        rows={3}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    ) : (
                      <p className="mt-1 font-semibold text-slate-950 dark:text-white">
                        {employeeDetails.homeAddress}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900/40 dark:bg-emerald-900/20">
                <p className="text-sm text-emerald-700 dark:text-emerald-400">
                  {t.salarySAR}
                </p>
                {canEditEmployee ? (
                  <input
                    type="number"
                    value={employeeDetails.contractSalary}
                    onChange={(e) =>
                      setEditingEmployee({
                        ...employeeDetails,
                        contractSalary: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                ) : (
                  <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                    {employeeDetails.contractSalary} SAR
                  </p>
                )}
              </div>

              {canEditEmployee && (
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {t.photo}
                  </p>
                  <div className="mt-2 flex items-center space-x-4">
                    {employeeDetails.photo && (
                      <img
                        src={employeeDetails.photo}
                        alt={employeeDetails.name}
                        className="h-16 w-16 rounded-full object-cover"
                      />
                    )}
                    <input
                      type="url"
                      placeholder={t.photoUrl}
                      value={employeeDetails.photo || ""}
                      onChange={(e) =>
                        setEditingEmployee({
                          ...employeeDetails,
                          photo: e.target.value,
                        })
                      }
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              )}

              <div>
                <h3 className="mb-4 text-lg font-semibold text-slate-950 dark:text-white">
                  {t.documents}
                </h3>
                <div className="grid gap-3">
                  {employeeDetails.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {doc.title}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {t.expires} {doc.expiresAt}
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                        {t.valid}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-8 py-4 dark:border-slate-800 dark:bg-slate-800">
              <div className="flex gap-4">
                {canEditEmployee && (
                  <button
                    onClick={handleSaveEmployee}
                    className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700"
                  >
                    {t.saveChanges}
                  </button>
                )}
                <button
                  onClick={handleCloseEmployee}
                  className="flex-1 rounded-lg bg-slate-300 px-4 py-2 font-semibold text-slate-900 transition hover:bg-slate-400 dark:bg-slate-700 dark:text-slate-100"
                >
                  {t.close}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-slate-200 bg-gradient-to-r from-emerald-600 to-emerald-700 px-8 py-6 dark:border-slate-800">
              <h2 className="text-2xl font-bold text-white">
                {t.addNewEmployee}
              </h2>
            </div>

            <div className="space-y-6 p-8">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t.nameLabel}
                    </label>
                    <input
                      type="text"
                      value={newEmployee.name || ""}
                      onChange={(e) =>
                        setNewEmployee({ ...newEmployee, name: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t.iqamaId}
                    </label>
                    <input
                      type="text"
                      value={newEmployee.iqamaId || ""}
                      onChange={(e) =>
                        setNewEmployee({
                          ...newEmployee,
                          iqamaId: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t.mobile}
                    </label>
                    <input
                      type="text"
                      value={newEmployee.mobile || ""}
                      onChange={(e) =>
                        setNewEmployee({
                          ...newEmployee,
                          mobile: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t.nationality}
                    </label>
                    <input
                      type="text"
                      value={newEmployee.nationality || ""}
                      onChange={(e) =>
                        setNewEmployee({
                          ...newEmployee,
                          nationality: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t.departmentLabel}
                    </label>
                    <input
                      type="text"
                      value={newEmployee.department || ""}
                      onChange={(e) =>
                        setNewEmployee({
                          ...newEmployee,
                          department: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t.position}
                    </label>
                    <input
                      type="text"
                      value={newEmployee.position || ""}
                      onChange={(e) =>
                        setNewEmployee({
                          ...newEmployee,
                          position: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t.branchLabel}
                    </label>
                    <select
                      value={newEmployee.branch || "Riyadh"}
                      onChange={(e) =>
                        setNewEmployee({
                          ...newEmployee,
                          branch: e.target.value as Branch,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {branchOptions.map((branch) => (
                        <option key={branch} value={branch}>
                          {branch}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t.contractSalarySAR}
                    </label>
                    <input
                      type="number"
                      value={newEmployee.contractSalary || 0}
                      onChange={(e) =>
                        setNewEmployee({
                          ...newEmployee,
                          contractSalary: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.address}
                  </label>
                  <textarea
                    value={newEmployee.homeAddress || ""}
                    onChange={(e) =>
                      setNewEmployee({
                        ...newEmployee,
                        homeAddress: e.target.value,
                      })
                    }
                    rows={3}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  ></textarea>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.passportNumber}
                  </label>
                  <input
                    type="text"
                    value={newEmployee.passportNumber || ""}
                    onChange={(e) =>
                      setNewEmployee({
                        ...newEmployee,
                        passportNumber: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.photoUrl}
                  </label>
                  <input
                    type="url"
                    placeholder={t.photoUrl}
                    value={newEmployee.photo || ""}
                    onChange={(e) =>
                      setNewEmployee({ ...newEmployee, photo: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-8 py-4 dark:border-slate-800 dark:bg-slate-800">
              <div className="flex gap-4">
                <button
                  onClick={handleAddEmployee}
                  className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700"
                >
                  Add Employee
                </button>
                <button
                  onClick={() => setShowAddModal(false)}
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
  );
}
