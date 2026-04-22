"use client";

import { useMemo, useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts";
import { companyDocuments, employees, branchOptions } from "@/lib/mock-data";
import { Branch } from "@/lib/types";
import { useI18n } from "@/lib/i18n-context";

const daysFromNow = (value: string) => {
  const diff = new Date(value).getTime() - new Date().getTime();
  return Math.ceil(diff / 86400000);
};

const isSoon = (expiresAt: string) => {
  const days = daysFromNow(expiresAt);
  return days >= 0 && days <= 30;
};

const isExpired = (expiresAt: string) => daysFromNow(expiresAt) < 0;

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
    dashboard: "Dashboard",
    welcome: "Company Documents, Employee & Vehicle Documents Tracking",
    systemOverview: "System Overview",
    totalCompanyDocs: "Total Company Documents",
    totalEmployeeDocs: "Total Employee Documents",
    totalVehicleDocs: "Total Vehicle Documents",
    expiringDocuments: "Expiring Documents",
    expiredDocuments: "Expired Documents",
    branch: "Branch",
    allBranches: "All Branches",
    soonExpiring: "Expiring Soon (30 Days)",
    expired: "Expired Documents",
    noData: "No documents found.",
    documentType: "Type",
    employee: "Employee",
    expiresAt: "Expires At",
    daysRemaining: "Days Remaining",
    relatedBranch: "Related Branch",
    compliance: "Compliance",
    valid: "Valid",
    expireSoon: "Expire Soon",
  },
  ar: {
    dashboard: "لوحة التحكم",
    welcome: "تتبع وثائق الشركة والموظفين والمركبات",
    systemOverview: "نظرة عامة على النظام",
    totalCompanyDocs: "إجمالي وثائق الشركة",
    totalEmployeeDocs: "إجمالي وثائق الموظفين",
    totalVehicleDocs: "إجمالي وثائق المركبات",
    expiringDocuments: "الوثائق المنتهية",
    expiredDocuments: "الوثائق المنتهية الصلاحية",
    branch: "الفرع",
    allBranches: "جميع الفروع",
    soonExpiring: "ينتهي قريباً (30 يوم)",
    expired: "منتهي الصلاحية",
    noData: "لم يتم العثور على وثائق.",
    documentType: "النوع",
    employee: "الموظف",
    expiresAt: "ينتهي في",
    daysRemaining: "الأيام المتبقية",
    relatedBranch: "الفرع ذو الصلة",
    compliance: "الامتثال",
    valid: "ساري",
    expireSoon: "ينتهي قريباً",
  },
};

export default function Dashboard() {
  const { locale, setLocale, theme, setTheme } = useI18n();
  const [selectedBranch, setSelectedBranch] = useState<Branch | "All">("All");

  const t = translations[locale];

  const branchDocs = companyDocuments.filter(
    (d) => selectedBranch === "All" || d.branch === selectedBranch,
  );

  const filteredEmployees = employees.filter(
    (e) => selectedBranch === "All" || e.branch === selectedBranch,
  );

  const employeeDocs = filteredEmployees.flatMap((e) => e.documents);
  const vehicleDocs = filteredEmployees.flatMap((e) => e.vehicleDocuments);

  const allDocuments = [...branchDocs, ...employeeDocs, ...vehicleDocs];

  const soonExpiring = allDocuments.filter((d) => isSoon(d.expiresAt));
  const expiredDocs = allDocuments.filter((d) => isExpired(d.expiresAt));

  const companySoon = branchDocs.filter((d) => isSoon(d.expiresAt)).length;
  const companyExpired = branchDocs.filter((d) =>
    isExpired(d.expiresAt),
  ).length;
  const companyValid = branchDocs.length - companySoon - companyExpired;

  const employeeSoon = employeeDocs.filter((d) => isSoon(d.expiresAt)).length;
  const employeeExpired = employeeDocs.filter((d) =>
    isExpired(d.expiresAt),
  ).length;
  const employeeValid = employeeDocs.length - employeeSoon - employeeExpired;

  const vehicleSoon = vehicleDocs.filter((d) => isSoon(d.expiresAt)).length;
  const vehicleExpired = vehicleDocs.filter((d) =>
    isExpired(d.expiresAt),
  ).length;
  const vehicleValid = vehicleDocs.length - vehicleSoon - vehicleExpired;

  const companyData = [
    { name: t.valid, value: companyValid, color: "#10b981" },
    { name: t.expireSoon, value: companySoon, color: "#f59e0b" },
    { name: t.expired, value: companyExpired, color: "#ef4444" },
  ];

  const employeeData = [
    { name: t.valid, value: employeeValid, color: "#10b981" },
    { name: t.expireSoon, value: employeeSoon, color: "#f59e0b" },
    { name: t.expired, value: employeeExpired, color: "#ef4444" },
  ];

  const vehicleData = [
    { name: t.valid, value: vehicleValid, color: "#10b981" },
    { name: t.expireSoon, value: vehicleSoon, color: "#f59e0b" },
    { name: t.expired, value: vehicleExpired, color: "#ef4444" },
  ];

  const companyDataFiltered = companyData.filter((d) => d.value > 0);
  const employeeDataFiltered = employeeData.filter((d) => d.value > 0);
  const vehicleDataFiltered = vehicleData.filter((d) => d.value > 0);

  const DocumentCard = ({ doc }: { doc: any }) => {
    const days = daysFromNow(doc.expiresAt);
    const isSoonExp = isSoon(doc.expiresAt);
    const isExp = isExpired(doc.expiresAt);

    return (
      <div
        className={`rounded-lg border p-4 ${
          isExp
            ? "border-rose-200 bg-rose-50 dark:border-rose-900/50 dark:bg-rose-900/20"
            : isSoonExp
              ? "border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-900/20"
              : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
        }`}
      >
        <div className="flex flex-col justify-between gap-2 md:flex-row md:items-start">
          <div className="flex-1">
            <p className="font-semibold text-slate-950 dark:text-white">
              {doc.title}
            </p>
            {doc.relatedTo && (
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {doc.relatedTo}
              </p>
            )}
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {t.expiresAt}: {formatDate(doc.expiresAt, locale)}
            </p>
          </div>
          <span
            className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
              isExp
                ? "bg-rose-200 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300"
                : isSoonExp
                  ? "bg-amber-200 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                  : "bg-emerald-200 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
            }`}
          >
            {isExp ? "Expired" : isSoonExp ? `${days}d` : `${days}d`}
          </span>
        </div>
      </div>
    );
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
              {t.dashboard}
            </h1>
            <p className="text-slate-600 dark:text-slate-400">{t.welcome}</p>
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

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.totalCompanyDocs}
            </p>
            <p className="mt-3 text-3xl font-bold text-blue-600">
              {branchDocs.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.totalEmployeeDocs}
            </p>
            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {employeeDocs.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.totalVehicleDocs}
            </p>
            <p className="mt-3 text-3xl font-bold text-purple-600">
              {vehicleDocs.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.expiringDocuments}
            </p>
            <p className="mt-3 text-3xl font-bold text-amber-600">
              {soonExpiring.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.expiredDocuments}
            </p>
            <p className="mt-3 text-3xl font-bold text-rose-600">
              {expiredDocs.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Total Employees
            </p>
            <p className="mt-3 text-3xl font-bold text-indigo-600">
              {filteredEmployees.length}
            </p>
          </div>
        </div>

        {/* Compliance Section */}
        <div className="space-y-8">
          <h2 className="text-3xl font-bold text-slate-950 dark:text-white">
            {t.compliance}
          </h2>
          <div className="grid gap-8 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-4 text-xl font-semibold text-slate-950 dark:text-white">
                Company Documents
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={companyDataFiltered}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ value }) => `${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {companyDataFiltered.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 text-sm text-slate-600 dark:text-slate-400">
                {t.valid}: {companyValid}, {t.expireSoon}: {companySoon},{" "}
                {t.expired}: {companyExpired}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-4 text-xl font-semibold text-slate-950 dark:text-white">
                Employee Documents
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={employeeDataFiltered}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ value }) => `${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {employeeDataFiltered.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 text-sm text-slate-600 dark:text-slate-400">
                {t.valid}: {employeeValid}, {t.expireSoon}: {employeeSoon},{" "}
                {t.expired}: {employeeExpired}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-4 text-xl font-semibold text-slate-950 dark:text-white">
                Vehicle Documents
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={vehicleDataFiltered}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ value }) => `${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {vehicleDataFiltered.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 text-sm text-slate-600 dark:text-slate-400">
                {t.valid}: {vehicleValid}, {t.expireSoon}: {vehicleSoon},{" "}
                {t.expired}: {vehicleExpired}
              </div>
            </div>
          </div>
        </div>

        {/* Documents Grid */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Soon Expiring */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-xl font-bold text-slate-950 dark:text-white">
              {t.soonExpiring}
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {soonExpiring.length ? (
                soonExpiring.map((doc) => (
                  <DocumentCard key={doc.id} doc={doc} />
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {t.noData}
                </p>
              )}
            </div>
          </div>

          {/* Expired */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-xl font-bold text-slate-950 dark:text-white">
              {t.expired}
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {expiredDocs.length ? (
                expiredDocs.map((doc) => (
                  <DocumentCard key={doc.id} doc={doc} />
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {t.noData}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* All Company Documents */}
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-xl font-bold text-slate-950 dark:text-white">
            Company Documents
          </h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {branchDocs.length ? (
              branchDocs.map((doc) => <DocumentCard key={doc.id} doc={doc} />)
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t.noData}
              </p>
            )}
          </div>
        </div>

        {/* All Employee Documents */}
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-xl font-bold text-slate-950 dark:text-white">
            Employee Documents
          </h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {employeeDocs.length ? (
              employeeDocs.map((doc) => <DocumentCard key={doc.id} doc={doc} />)
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t.noData}
              </p>
            )}
          </div>
        </div>

        {/* All Vehicle Documents */}
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-xl font-bold text-slate-950 dark:text-white">
            Vehicle Documents
          </h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {vehicleDocs.length ? (
              vehicleDocs.map((doc) => <DocumentCard key={doc.id} doc={doc} />)
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t.noData}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
