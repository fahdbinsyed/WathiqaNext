import React, { ReactNode, useState } from "react";
import { User } from "@/lib/types";

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  roles?: string[]; // Optional roles that can access this item
}

export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/", icon: "📊" },
  { label: "Employees", href: "/employees", icon: "👥" },
  { label: "Users", href: "/users", icon: "👤", roles: ["admin", "owner"] },
  { label: "Documents", href: "/documents", icon: "📄" },
  { label: "Attendance", href: "/attendance", icon: "✓" },
  { label: "Salary", href: "/salary", icon: "💰" },
  { label: "Reports", href: "/reports", icon: "📈" },
  { label: "Audit Trail", href: "/audit", icon: "🔍", roles: ["admin", "owner"] },
];

// ================= SIDEBAR =================
export function Sidebar({
  currentPath,
  isOpen,
  onClose,
  currentUser,
  onLogout,
}: {
  currentPath: string;
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onLogout: () => void;
}) {
  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity xl:hidden ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen w-64 z-50 flex flex-col
        border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950
        transform transition-transform duration-300
        ${isOpen ? "translate-x-0" : "-translate-x-full"} xl:translate-x-0`}
      >
        {/* Header */}
        <div className="border-b border-slate-200 px-6 py-6 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-emerald-600">W</span>
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                ATHIQA
              </span>
            </div>

            <button
              onClick={onClose}
              className="xl:hidden text-slate-600 dark:text-slate-300"
            >
              ✕
            </button>
          </div>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Employee Management
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-2">
          {navItems
            .filter((item) => {
              // If no roles specified, show to all users
              if (!item.roles) return true;
              // If user not logged in, hide role-restricted items
              if (!currentUser) return false;
              // Check if user's role is in the allowed roles
              return item.roles.includes(currentUser.role);
            })
            .map((item) => {
              const isActive = currentPath === item.href;

              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition
                  ${
                    isActive
                      ? "bg-emerald-600 text-white"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  {item.label}
                </a>
              );
            })}
        </nav>

        {/* Footer */}
        <div className="border-t border-slate-200 px-4 py-4 dark:border-slate-800 space-y-4">
          <div className="rounded-lg bg-emerald-50 p-4 dark:bg-emerald-900/20">
            <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
              Version 1.0
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-400">
              Compliance Tracker
            </p>
          </div>

          {currentUser && (
            <div className="space-y-2">
              <div className="px-3 py-2 text-sm">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Logged in as
                </p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {currentUser.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                  {currentUser.role}
                </p>
              </div>
              <button
                onClick={onLogout}
                className="w-full rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30 transition"
              >
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

// ================= MAIN LAYOUT =================
export function MainLayout({
  children,
  currentPath,
  currentUser,
  onLogout,
}: {
  children: ReactNode;
  currentPath: string;
  currentUser: User | null;
  onLogout: () => void;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950">
      <Sidebar
        currentPath={currentPath}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentUser={currentUser}
        onLogout={onLogout}
      />

      {/* MAIN CONTENT */}
      <main className="flex-1 xl:ml-64">
        {/* Mobile Header */}
        <div className="sticky top-0 z-30 bg-white/90 dark:bg-slate-950/90 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 py-3 xl:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700"
          >
            ☰ Menu
          </button>
        </div>

        {/* PAGE CONTENT */}
        <div className="p-4 space-y-6">{children}</div>
      </main>
    </div>
  );
}
