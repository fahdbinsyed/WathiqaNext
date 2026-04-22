"use client";

import { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  employees as initialEmployees,
  defaultAttendanceRecords,
} from "@/lib/mock-data";
import { useI18n } from "@/lib/i18n-context";

const translations = {
  en: {
    title: "Salary Management",
    subtitle: "Calculate and manage employee salaries based on attendance",
    selectEmployee: "Select Employee",
    search: "Search by name or Iqama ID",
    iqamaId: "Iqama ID",
    name: "Name",
    contractSalary: "Contract Salary",
    attendanceRecords: "Attendance Records",
    month: "Month",
    workingDays: "Working Days",
    leaveDeduction: "Leave Deduction",
    calculatedSalary: "Calculated Salary",
    totalDays: "Total Days in Period",
    fromDate: "From Date",
    toDate: "To Date",
    status: "Status",
    days: "Days",
    department: "Department",
    branch: "Branch",
    position: "Position",
    salary: "Calculated Salary",
    calculate: "Calculate Salary",
    exportAll: "Export All Salaries",
    noRecords: "No attendance records",
  },
  ar: {
    title: "إدارة الرواتب",
    subtitle: "حساب وإدارة رواتب الموظفين بناءً على الحضور",
    selectEmployee: "اختر الموظف",
    search: "ابحث عن الاسم أو رقم الهوية",
    iqamaId: "رقم الهوية",
    name: "الاسم",
    contractSalary: "الراتب الأساسي",
    attendanceRecords: "سجلات الحضور",
    month: "الشهر",
    workingDays: "أيام العمل",
    leaveDeduction: "خصم الإجازات",
    calculatedSalary: "الراتب المحسوب",
    totalDays: "إجمالي الأيام في الفترة",
    fromDate: "من التاريخ",
    toDate: "إلى التاريخ",
    status: "الحالة",
    days: "الأيام",
    department: "القسم",
    branch: "الفرع",
    position: "المنصب",
    salary: "الراتب",
    calculate: "حساب الراتب",
    exportAll: "تصدير جميع الرواتب",
    noRecords: "لا توجد سجلات حضور",
  },
};

export default function SalaryPage() {
  const { locale, setLocale, theme, setTheme } = useI18n();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [salary, setSalary] = useState<any>(null);

  const t = translations[locale];

  const filteredEmployees = useMemo(() => {
    return initialEmployees.filter(
      (emp) =>
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.iqamaId.includes(searchTerm),
    );
  }, [searchTerm]);

  const employeeAttendance = useMemo(() => {
    if (!selectedEmployee) return [];
    return defaultAttendanceRecords.filter(
      (r) => r.employeeIqama === selectedEmployee.iqamaId,
    );
  }, [selectedEmployee]);

  const handleCalculateSalary = () => {
    if (!selectedEmployee || !startDate || !endDate) {
      alert("Please select employee and date range");
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const totalDays =
      Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    // Calculate leaves in period
    let leaveDays = 0;
    employeeAttendance.forEach((record) => {
      const recordStart = new Date(record.fromDate);
      const recordEnd = new Date(record.toDate);

      // Check if record overlaps with selected period
      if (recordStart <= end && recordEnd >= start) {
        if (record.status !== "Present") {
          leaveDays += record.days;
        }
      }
    });

    const workingDays = totalDays - leaveDays;
    const dailyRate = selectedEmployee.contractSalary / 30;
    const calculatedSalary = Math.max(0, dailyRate * workingDays);

    setSalary({
      totalDays,
      workingDays,
      leaveDays,
      dailyRate: dailyRate.toFixed(2),
      calculatedSalary: calculatedSalary.toFixed(2),
    });
  };

  const calculateSalaryForPeriod = (
    employee: any,
    from: string,
    to: string,
  ) => {
    if (!from || !to) {
      return {
        totalDays: "",
        workingDays: "",
        leaveDays: "",
        calculatedSalary: employee.contractSalary.toFixed(2),
      };
    }

    const start = new Date(from);
    const end = new Date(to);
    const totalDays =
      Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    let leaveDays = 0;
    defaultAttendanceRecords.forEach((record) => {
      if (record.employeeIqama !== employee.iqamaId) return;
      const recordStart = new Date(record.fromDate);
      const recordEnd = new Date(record.toDate);
      if (
        recordStart <= end &&
        recordEnd >= start &&
        record.status !== "Present"
      ) {
        leaveDays += record.days;
      }
    });

    const workingDays = totalDays - leaveDays;
    const dailyRate = employee.contractSalary / 30;
    return {
      totalDays,
      workingDays,
      leaveDays,
      calculatedSalary: Math.max(0, dailyRate * workingDays).toFixed(2),
    };
  };

  const handleExportSalaries = () => {
    const worksheetData = initialEmployees.map((employee) => {
      const salaryData = calculateSalaryForPeriod(employee, startDate, endDate);
      return {
        Name: employee.name,
        IqamaID: employee.iqamaId,
        Department: employee.department,
        Branch: employee.branch,
        ContractSalary: employee.contractSalary,
        TotalDays: salaryData.totalDays,
        WorkingDays: salaryData.workingDays,
        LeaveDays: salaryData.leaveDays,
        CalculatedSalary: salaryData.calculatedSalary,
        Period: startDate && endDate ? `${startDate} to ${endDate}` : "N/A",
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Salaries");

    const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "employee-salaries.xlsx";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="min-h-screen bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-100"
    >
      <div className="space-y-8 p-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-slate-950 dark:text-white">
              {t.title}
            </h1>
            <p className="text-slate-600 dark:text-slate-400">{t.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleExportSalaries}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
            >
              {t.exportAll}
            </button>
            <button
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {locale === "en" ? "العربية" : "English"}
            </button>
          </div>
        </div>

        {/* Calculate Form */}
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-6 text-2xl font-bold text-slate-950 dark:text-white">
            {t.calculate}
          </h2>

          {/* Employee Search */}
          <div className="mb-6 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {t.search}
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.search}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            {searchTerm && (
              <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700">
                {filteredEmployees.map((emp) => (
                  <button
                    key={emp.id}
                    onClick={() => {
                      setSelectedEmployee(emp);
                      setSearchTerm("");
                    }}
                    className="w-full border-b border-slate-200 px-4 py-2 text-left hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <p className="font-semibold text-slate-950 dark:text-white">
                      {emp.name}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {emp.iqamaId}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {selectedEmployee && (
            <div>
              <div className="mb-6 rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
                <p className="font-semibold text-slate-950 dark:text-white">
                  {selectedEmployee.name}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {t.contractSalary}: {selectedEmployee.contractSalary} SAR
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.fromDate}
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.toDate}
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <button
                onClick={handleCalculateSalary}
                className="mt-6 w-full rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700"
              >
                {t.calculate}
              </button>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-6 text-2xl font-bold text-slate-950 dark:text-white">
            All Employees
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.iqamaId}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.name}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.department}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.branch}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.position}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.salary}
                  </th>
                </tr>
              </thead>
              <tbody>
                {initialEmployees.map((employee) => {
                  const salaryData = calculateSalaryForPeriod(
                    employee,
                    startDate,
                    endDate,
                  );
                  return (
                    <tr
                      key={employee.id}
                      className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <td className="px-4 py-4 text-slate-900 dark:text-slate-100">
                        {employee.iqamaId}
                      </td>
                      <td className="px-4 py-4 text-slate-900 dark:text-slate-100">
                        {employee.name}
                      </td>
                      <td className="px-4 py-4 text-slate-900 dark:text-slate-100">
                        {employee.department}
                      </td>
                      <td className="px-4 py-4 text-slate-900 dark:text-slate-100">
                        {employee.branch}
                      </td>
                      <td className="px-4 py-4 text-slate-900 dark:text-slate-100">
                        {employee.position}
                      </td>
                      <td className="px-4 py-4 font-semibold text-emerald-600 dark:text-emerald-400">
                        {salaryData.calculatedSalary
                          ? `${salaryData.calculatedSalary} SAR`
                          : "N/A"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Salary Results */}
        {salary && selectedEmployee && (
          <div className="space-y-6">
            {/* Salary Breakdown */}
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-6 text-2xl font-bold text-slate-950 dark:text-white">
                Salary Breakdown
              </h2>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {t.totalDays}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                    {salary.totalDays}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {t.workingDays}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-emerald-600">
                    {salary.workingDays}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {t.leaveDeduction}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-amber-600">
                    {salary.leaveDays}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-slate-200 pt-6 dark:border-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-700 dark:text-slate-300">
                    Daily Rate:
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {salary.dailyRate} SAR
                  </span>
                </div>
                <div className="flex justify-between text-lg">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {t.calculatedSalary}:
                  </span>
                  <span className="text-2xl font-bold text-emerald-600">
                    {salary.calculatedSalary} SAR
                  </span>
                </div>
              </div>
            </div>

            {/* Attendance Records */}
            {employeeAttendance.length > 0 && (
              <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-6 text-2xl font-bold text-slate-950 dark:text-white">
                  {t.attendanceRecords}
                </h2>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700">
                        <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {t.fromDate}
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {t.toDate}
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {t.status}
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {t.days}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {employeeAttendance.map((record) => (
                        <tr
                          key={record.id}
                          className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                        >
                          <td className="px-4 py-3 text-sm text-slate-900 dark:text-slate-100">
                            {record.fromDate}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-900 dark:text-slate-100">
                            {record.toDate}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                                record.status === "Present"
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400"
                                  : "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400"
                              }`}
                            >
                              {record.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {record.days}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
