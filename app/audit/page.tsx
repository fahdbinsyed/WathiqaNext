"use client";

import { useEffect, useState } from "react";
import { User } from "@/lib/types";
import { useI18n } from "@/lib/i18n-context";

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  resource: string;
  details: string;
  ipAddress?: string;
}

// Mock audit logs data
const mockAuditLogs: AuditLog[] = [
  {
    id: "1",
    timestamp: "2024-04-22T10:30:00Z",
    user: "admin",
    action: "CREATE",
    resource: "Employee",
    details: "Created new employee: John Doe",
    ipAddress: "192.168.1.100",
  },
  {
    id: "2",
    timestamp: "2024-04-22T09:15:00Z",
    user: "supervisor",
    action: "UPDATE",
    resource: "Document",
    details: "Updated document expiry date for Iqama ID",
    ipAddress: "192.168.1.101",
  },
  {
    id: "3",
    timestamp: "2024-04-21T16:45:00Z",
    user: "admin",
    action: "DELETE",
    resource: "Attendance",
    details: "Removed duplicate attendance record",
    ipAddress: "192.168.1.100",
  },
  {
    id: "4",
    timestamp: "2024-04-21T14:20:00Z",
    user: "owner",
    action: "LOGIN",
    resource: "System",
    details: "User logged in",
    ipAddress: "192.168.1.102",
  },
  {
    id: "5",
    timestamp: "2024-04-20T11:10:00Z",
    user: "supervisor",
    action: "VIEW",
    resource: "Report",
    details: "Viewed monthly attendance report",
    ipAddress: "192.168.1.101",
  },
];

const translations = {
  en: {
    title: "Audit Trail",
    subtitle: "Track all system activities and user actions",
    search: "Search audit logs...",
    filterByAction: "Filter by Action",
    filterByUser: "Filter by User",
    allActions: "All Actions",
    allUsers: "All Users",
    timestamp: "Timestamp",
    user: "User",
    action: "Action",
    resource: "Resource",
    details: "Details",
    ipAddress: "IP Address",
    noLogs: "No audit logs found",
    exportLogs: "Export Audit Logs",
  },
  ar: {
    title: "سجل التدقيق",
    subtitle: "تتبع جميع أنشطة النظام وإجراءات المستخدمين",
    search: "البحث في سجلات التدقيق...",
    filterByAction: "تصفية حسب الإجراء",
    filterByUser: "تصفية حسب المستخدم",
    allActions: "جميع الإجراءات",
    allUsers: "جميع المستخدمين",
    timestamp: "التوقيت",
    user: "المستخدم",
    action: "الإجراء",
    resource: "المورد",
    details: "التفاصيل",
    ipAddress: "عنوان IP",
    noLogs: "لم يتم العثور على سجلات تدقيق",
    exportLogs: "تصدير سجلات التدقيق",
  },
};

export default function AuditPage() {
  const { locale, setLocale, theme, setTheme } = useI18n();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("All");
  const [userFilter, setUserFilter] = useState("All");
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(mockAuditLogs);

  useEffect(() => {
    const user = localStorage.getItem("currentUser");
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
  }, []);

  const t = translations[locale];

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch =
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.resource.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction = actionFilter === "All" || log.action === actionFilter;
    const matchesUser = userFilter === "All" || log.user === userFilter;

    return matchesSearch && matchesAction && matchesUser;
  });

  const uniqueActions = Array.from(new Set(auditLogs.map(log => log.action)));
  const uniqueUsers = Array.from(new Set(auditLogs.map(log => log.user)));

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString(locale === "ar" ? "ar-SA" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case "CREATE":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "UPDATE":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      case "DELETE":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "LOGIN":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400";
      case "VIEW":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
      default:
        return "bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-400";
    }
  };

  const handleExportLogs = () => {
    const csvContent = [
      ["Timestamp", "User", "Action", "Resource", "Details", "IP Address"],
      ...filteredLogs.map(log => [
        log.timestamp,
        log.user,
        log.action,
        log.resource,
        log.details,
        log.ipAddress || "",
      ])
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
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
              onClick={handleExportLogs}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
            >
              {t.exportLogs}
            </button>
            <button
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {locale === "en" ? "العربية" : "English"}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {t.filterByAction}
              </label>
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="All">{t.allActions}</option>
                {uniqueActions.map((action) => (
                  <option key={action} value={action}>
                    {action}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {t.filterByUser}
              </label>
              <select
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="All">{t.allUsers}</option>
                {uniqueUsers.map((user) => (
                  <option key={user} value={user}>
                    {user}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Audit Logs Table */}
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.timestamp}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.user}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.action}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.resource}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.details}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.ipAddress}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length ? (
                  filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {formatDate(log.timestamp)}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {log.user}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${getActionColor(log.action)}`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {log.resource}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {log.details}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {log.ipAddress || "-"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-slate-500"
                    >
                      {t.noLogs}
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