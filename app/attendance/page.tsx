"use client";

import { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  employees as initialEmployees,
  defaultAttendanceRecords,
  attendanceStatusOptions,
} from "@/lib/mock-data";
import { AttendanceStatus } from "@/lib/types";
import { useI18n } from "@/lib/i18n-context";

const createDate = (year: number, month: number, day: number) =>
  new Date(year, month - 1, day).toISOString().slice(0, 10);

const translations = {
  en: {
    title: "Attendance & Leave Management",
    subtitle: "Track and manage employee attendance and leaves",
    selectEmployee: "Select Employee",
    iqamaId: "Iqama ID",
    name: "Name",
    fromDate: "From Date",
    toDate: "To Date",
    status: "Status",
    days: "Days",
    add: "Add Record",
    records: "Attendance Records",
    noRecords: "No records found",
    search: "Search by name or Iqama ID",
    branch: "Branch",
    allBranches: "All Branches",
    department: "Department",
    position: "Position",
    presentDays: "Present Days",
    sickLeave: "Sick Leave",
    annualLeave: "Annual Leave",
    absentDays: "Absent Days",
    currentMonthAttendance: "Current Month Attendance",
    yearAttendance: "Year Attendance",
    selectYear: "Select Year",
    januaryToJanuary: "Jan to Jan",
    yearRange: "Year Range",
    exportAttendance: "Export Attendance",
  },
  ar: {
    title: "إدارة الحضور والإجازات",
    subtitle: "تتبع وإدارة حضور الموظفين والإجازات",
    selectEmployee: "اختر الموظف",
    iqamaId: "رقم الهوية",
    name: "الاسم",
    fromDate: "من التاريخ",
    toDate: "إلى التاريخ",
    status: "الحالة",
    days: "الأيام",
    add: "إضافة سجل",
    records: "سجلات الحضور",
    noRecords: "لا توجد سجلات",
    search: "ابحث عن الاسم أو رقم الهوية",
    branch: "الفرع",
    allBranches: "جميع الفروع",
    department: "القسم",
    position: "المنصب",
    presentDays: "أيام الحضور",
    sickLeave: "إجازة مرضية",
    annualLeave: "إجازة سنوية",
    absentDays: "أيام الغياب",
    currentMonthAttendance: "حضور الشهر الحالي",
    yearAttendance: "حضور السنة",
    selectYear: "اختر السنة",
    januaryToJanuary: "من يناير إلى يناير",
    yearRange: "نطاق السنة",
    exportAttendance: "تصدير الحضور",
  },
};

export default function AttendancePage() {
  const { locale, setLocale, theme, setTheme } = useI18n();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [status, setStatus] = useState<AttendanceStatus>("Present");
  const [records, setRecords] = useState(defaultAttendanceRecords);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const t = translations[locale];

  const filteredEmployees = useMemo(() => {
    return initialEmployees.filter(
      (emp) =>
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.iqamaId.includes(searchTerm),
    );
  }, [searchTerm]);

  const calculateDays = () => {
    if (!fromDate || !toDate) return 0;
    const from = new Date(fromDate);
    const to = new Date(toDate);
    return (
      Math.ceil((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)) + 1
    );
  };

  const handleAddRecord = () => {
    if (!selectedEmployee || !fromDate || !toDate) {
      alert("Please fill all required fields");
      return;
    }

    const days = calculateDays();
    const newRecord = {
      id: `att-${Date.now()}`,
      employeeIqama: selectedEmployee.iqamaId,
      fromDate,
      toDate,
      status,
      days,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setRecords([...records, newRecord]);
    setFromDate("");
    setToDate("");
    setStatus("Present");
    setSelectedEmployee(null);
    setSearchTerm("");
  };

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const currentMonthStart = new Date(currentYear, currentMonth, 1);
  const currentMonthEnd = new Date(currentYear, currentMonth + 1, 0);

  const yearPeriodStart = new Date(selectedYear, 0, 1);
  const yearPeriodEnd = new Date(selectedYear + 1, 0, 1);

  const getOverlapDays = (
    from: string,
    to: string,
    startDate: Date,
    endDate: Date,
  ) => {
    const fromDateObj = new Date(from);
    const toDateObj = new Date(to);
    const effectiveStart = fromDateObj > startDate ? fromDateObj : startDate;
    const effectiveEnd = toDateObj < endDate ? toDateObj : endDate;
    if (effectiveEnd < effectiveStart) return 0;
    return (
      Math.ceil(
        (effectiveEnd.getTime() - effectiveStart.getTime()) /
          (1000 * 60 * 60 * 24),
      ) + 1
    );
  };

  const getMonthAttendanceSummary = (employee: any) => {
    const summary = {
      presentDays: 0,
      sickLeave: 0,
      annualLeave: 0,
      absentDays: 0,
      totalDays: 0,
    };

    records
      .filter((r) => r.employeeIqama === employee.iqamaId)
      .forEach((record) => {
        const days = getOverlapDays(
          record.fromDate,
          record.toDate,
          currentMonthStart,
          currentMonthEnd,
        );
        if (!days) return;

        summary.totalDays += days;
        if (record.status === "Present") summary.presentDays += days;
        else if (record.status === "Sick Leave") summary.sickLeave += days;
        else if (record.status === "Annual Leave") summary.annualLeave += days;
        else if (record.status === "Absent") summary.absentDays += days;
      });

    return summary;
  };

  const getYearAttendanceSummary = (employee: any) => {
    const summary = {
      presentDays: 0,
      sickLeave: 0,
      annualLeave: 0,
      absentDays: 0,
      totalDays: 0,
    };

    records
      .filter((r) => r.employeeIqama === employee.iqamaId)
      .forEach((record) => {
        const days = getOverlapDays(
          record.fromDate,
          record.toDate,
          yearPeriodStart,
          new Date(yearPeriodEnd.getTime() - 1),
        );
        if (!days) return;

        summary.totalDays += days;
        if (record.status === "Present") summary.presentDays += days;
        else if (record.status === "Sick Leave") summary.sickLeave += days;
        else if (record.status === "Annual Leave") summary.annualLeave += days;
        else if (record.status === "Absent") summary.absentDays += days;
      });

    return summary;
  };

  const handleExportAttendance = () => {
    const monthData = initialEmployees.map((employee) => {
      const summary = getMonthAttendanceSummary(employee);
      return {
        IqamaID: employee.iqamaId,
        Name: employee.name,
        Department: employee.department,
        Branch: employee.branch,
        Position: employee.position,
        PresentDays: summary.presentDays,
        SickLeave: summary.sickLeave,
        AnnualLeave: summary.annualLeave,
        AbsentDays: summary.absentDays,
        TotalDays: summary.totalDays,
      };
    });

    const yearData = initialEmployees.map((employee) => {
      const summary = getYearAttendanceSummary(employee);
      return {
        IqamaID: employee.iqamaId,
        Name: employee.name,
        Department: employee.department,
        Branch: employee.branch,
        Position: employee.position,
        PresentDays: summary.presentDays,
        SickLeave: summary.sickLeave,
        AnnualLeave: summary.annualLeave,
        AbsentDays: summary.absentDays,
        TotalDays: summary.totalDays,
      };
    });

    const workbook = XLSX.utils.book_new();
    const monthSheet = XLSX.utils.json_to_sheet(monthData);
    const yearSheet = XLSX.utils.json_to_sheet(yearData);
    XLSX.utils.book_append_sheet(workbook, monthSheet, "Current Month");
    XLSX.utils.book_append_sheet(
      workbook,
      yearSheet,
      `${selectedYear}-${selectedYear + 1}`,
    );

    const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendance-${selectedYear}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const employeeRecords = selectedEmployee
    ? records.filter((r) => r.employeeIqama === selectedEmployee.iqamaId)
    : [];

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
              onClick={handleExportAttendance}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
            >
              {t.exportAttendance}
            </button>
            <button
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {locale === "en" ? "العربية" : "English"}
            </button>
          </div>
        </div>

        {/* Add Record Form */}
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-6 text-2xl font-bold text-slate-950 dark:text-white">
            {t.add}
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
              <div className="mb-6 rounded-lg bg-emerald-50 p-4 dark:bg-emerald-900/20">
                <p className="font-semibold text-slate-950 dark:text-white">
                  {selectedEmployee.name}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {t.iqamaId}: {selectedEmployee.iqamaId}
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.fromDate}
                  </label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.toDate}
                  </label>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.status}
                  </label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as AttendanceStatus)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {attendanceStatusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.days}
                  </label>
                  <input
                    type="text"
                    value={calculateDays()}
                    disabled
                    className="w-full rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <button
                onClick={handleAddRecord}
                className="mt-6 w-full rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700"
              >
                {t.add}
              </button>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-950 dark:text-white">
              {t.currentMonthAttendance}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {new Intl.DateTimeFormat(locale, {
                month: "long",
                year: "numeric",
              }).format(currentMonthStart)}
            </p>
          </div>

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
                    {t.presentDays}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.sickLeave}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.annualLeave}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.absentDays}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.days}
                  </th>
                </tr>
              </thead>
              <tbody>
                {initialEmployees.map((employee) => {
                  const summary = getMonthAttendanceSummary(employee);
                  return (
                    <tr
                      key={employee.id}
                      className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {employee.iqamaId}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {employee.name}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {employee.department}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {employee.branch}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {employee.position}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {summary.presentDays}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {summary.sickLeave}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {summary.annualLeave}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {summary.absentDays}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {summary.totalDays}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-950 dark:text-white">
                {t.yearAttendance}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.januaryToJanuary}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <span>{t.selectYear}:</span>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {[currentYear, currentYear - 1, currentYear - 2].map(
                    (year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ),
                  )}
                </select>
              </div>
              <div className="rounded-full border border-emerald-600 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-400 dark:bg-emerald-900/20 dark:text-emerald-300">
                {t.yearRange}: {selectedYear} - {selectedYear + 1}
              </div>
            </div>
          </div>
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
                    {t.presentDays}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.sickLeave}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.annualLeave}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.absentDays}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.days}
                  </th>
                </tr>
              </thead>
              <tbody>
                {initialEmployees.map((employee) => {
                  const summary = getYearAttendanceSummary(employee);
                  return (
                    <tr
                      key={employee.id}
                      className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {employee.iqamaId}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {employee.name}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {employee.department}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {employee.branch}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {employee.position}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {summary.presentDays}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {summary.sickLeave}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {summary.annualLeave}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {summary.absentDays}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {summary.totalDays}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Records Table */}
        {selectedEmployee && (
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-6 text-2xl font-bold text-slate-950 dark:text-white">
              {selectedEmployee.name} - {t.records}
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
                  {employeeRecords.length ? (
                    employeeRecords.map((record) => (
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
                                : record.status === "Absent"
                                  ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400"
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
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-3 text-center text-sm text-slate-500"
                      >
                        {t.noRecords}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
