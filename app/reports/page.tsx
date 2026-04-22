"use client";

import { useMemo, useState } from "react";
import {
  companyDocuments,
  employees,
  branchOptions,
  defaultAttendanceRecords,
} from "@/lib/mock-data";
import { Branch } from "@/lib/types";
import { useI18n } from "@/lib/i18n-context";

const daysFromNow = (value: string) => {
  const diff = new Date(value).getTime() - new Date().getTime();
  return Math.ceil(diff / 86400000);
};

const translations = {
  en: {
    title: "Reports & Analytics",
    subtitle: "View detailed analytics and reports",
    branch: "Branch",
    allBranches: "All Branches",
    documentExpiry: "Document Expiry Report",
    employeeList: "Employee Report",
    attendanceReport: "Attendance Report",
    documentStatus: "Document Status",
    expired: "Expired",
    expiringSoon: "Expiring Soon",
    valid: "Valid",
    total: "Total",
    employees: "Employees",
    documents: "Documents",
    name: "Name",
    department: "Department",
    position: "Position",
    docCount: "Documents Count",
    expiringDocs: "Expiring Docs",
    expiredDocs: "Expired Docs",
    iqamaId: "Iqama ID",
    fromDate: "From Date",
    toDate: "To Date",
    status: "Status",
    days: "Days",
    noData: "No data available",
  },
  ar: {
    title: "التقارير والتحليلات",
    subtitle: "عرض التقارير والتحليلات التفصيلية",
    branch: "الفرع",
    allBranches: "جميع الفروع",
    documentExpiry: "تقرير انتهاء صلاحية الوثائق",
    employeeList: "تقرير الموظفين",
    attendanceReport: "تقرير الحضور",
    documentStatus: "حالة الوثيقة",
    expired: "منتهي الصلاحية",
    expiringSoon: "ينتهي قريباً",
    valid: "صالح",
    total: "إجمالي",
    employees: "الموظفين",
    documents: "الوثائق",
    name: "الاسم",
    department: "القسم",
    position: "الموقع الوظيفي",
    docCount: "عدد الوثائق",
    expiringDocs: "الوثائق المنتهية قريباً",
    expiredDocs: "الوثائق المنتهية",
    iqamaId: "رقم الهوية",
    fromDate: "من التاريخ",
    toDate: "إلى التاريخ",
    status: "الحالة",
    days: "الأيام",
    noData: "لا توجد بيانات",
  },
};

export default function ReportsPage() {
  const { locale, setLocale, theme, setTheme } = useI18n();
  const [selectedBranch, setSelectedBranch] = useState<Branch | "All">("All");

  const t = translations[locale];

  const filteredCompanyDocs = companyDocuments.filter(
    (d) => selectedBranch === "All" || d.branch === selectedBranch,
  );

  const filteredEmployees = employees.filter(
    (e) => selectedBranch === "All" || e.branch === selectedBranch,
  );

  const docStats = useMemo(() => {
    const allDocs = [
      ...filteredCompanyDocs,
      ...filteredEmployees.flatMap((e) => e.documents),
      ...filteredEmployees.flatMap((e) => e.vehicleDocuments),
    ];

    return {
      total: allDocs.length,
      expired: allDocs.filter((d) => daysFromNow(d.expiresAt) < 0).length,
      expiringSoon: allDocs.filter((d) => {
        const days = daysFromNow(d.expiresAt);
        return days >= 0 && days <= 30;
      }).length,
      valid: allDocs.filter((d) => daysFromNow(d.expiresAt) > 30).length,
    };
  }, [filteredCompanyDocs, filteredEmployees]);

  const employeeStats = useMemo(() => {
    return filteredEmployees.map((emp) => {
      const empDocs = [...emp.documents, ...emp.vehicleDocuments];
      const expired = empDocs.filter(
        (d) => daysFromNow(d.expiresAt) < 0,
      ).length;
      const expiringSoon = empDocs.filter((d) => {
        const days = daysFromNow(d.expiresAt);
        return days >= 0 && days <= 30;
      }).length;
      return {
        ...emp,
        totalDocs: empDocs.length,
        expiredDocs: expired,
        expiringDocs: expiringSoon,
      };
    });
  }, [filteredEmployees]);

  const attendanceData = useMemo(() => {
    return filteredEmployees.map((emp) => {
      const records = defaultAttendanceRecords.filter(
        (r) => r.employeeIqama === emp.iqamaId,
      );
      return {
        iqamaId: emp.iqamaId,
        name: emp.name,
        records,
      };
    });
  }, [filteredEmployees]);

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`min-h-screen ${
        theme === "dark"
          ? "bg-slate-950 text-slate-100"
          : "bg-slate-100 text-slate-950"
      }`}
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
          <div className="flex gap-3">
            <button
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {locale === "en" ? "العربية" : "English"}
            </button>
          </div>
        </div>

        {/* Branch Filter */}
        <div className="max-w-xs">
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            {t.branch}
          </label>
          <select
            value={selectedBranch}
            onChange={(e) =>
              setSelectedBranch(e.target.value as Branch | "All")
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="All">{t.allBranches}</option>
            {branchOptions.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
        </div>

        {/* Document Status Overview */}
        <div>
          <h2 className="mb-4 text-2xl font-bold text-slate-950 dark:text-white">
            {t.documentExpiry}
          </h2>
          <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-5">
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.total}
              </p>
              <p className="mt-3 text-3xl font-bold text-blue-600">
                {docStats.total}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.valid}
              </p>
              <p className="mt-3 text-3xl font-bold text-emerald-600">
                {docStats.valid}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.expiringSoon}
              </p>
              <p className="mt-3 text-3xl font-bold text-amber-600">
                {docStats.expiringSoon}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.expired}
              </p>
              <p className="mt-3 text-3xl font-bold text-rose-600">
                {docStats.expired}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.employees}
              </p>
              <p className="mt-3 text-3xl font-bold text-indigo-600">
                {filteredEmployees.length}
              </p>
            </div>
          </div>
        </div>

        {/* Employee Report Table */}
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-700">
            <h2 className="text-2xl font-bold text-slate-950 dark:text-white">
              {t.employeeList}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.name}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.department}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.position}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.docCount}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.expiringDocs}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.expiredDocs}
                  </th>
                </tr>
              </thead>
              <tbody>
                {employeeStats.length ? (
                  employeeStats.map((emp) => (
                    <tr
                      key={emp.id}
                      className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-slate-100">
                        {emp.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                        {emp.department}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                        {emp.position}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {emp.totalDocs}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-400">
                          {emp.expiringDocs}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="inline-block rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-900/40 dark:text-rose-400">
                          {emp.expiredDocs}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-8 text-center text-sm text-slate-500"
                    >
                      {t.noData}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Attendance Report */}
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-700">
            <h2 className="text-2xl font-bold text-slate-950 dark:text-white">
              {t.attendanceReport}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.name}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.iqamaId}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.fromDate}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.toDate}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.status}
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.days}
                  </th>
                </tr>
              </thead>
              <tbody>
                {attendanceData.flatMap((emp) =>
                  emp.records.length
                    ? emp.records.map((record) => (
                        <tr
                          key={record.id}
                          className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                        >
                          <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-slate-100">
                            {emp.name}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                            {emp.iqamaId}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                            {record.fromDate}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                            {record.toDate}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-400">
                              {record.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {record.days}
                          </td>
                        </tr>
                      ))
                    : [],
                ).length ? (
                  attendanceData.flatMap((emp) =>
                    emp.records.map((record) => (
                      <tr
                        key={record.id}
                        className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-slate-100">
                          {emp.name}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                          {emp.iqamaId}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                          {record.fromDate}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                          {record.toDate}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-400">
                            {record.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {record.days}
                        </td>
                      </tr>
                    )),
                  )
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-8 text-center text-sm text-slate-500"
                    >
                      {t.noData}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
