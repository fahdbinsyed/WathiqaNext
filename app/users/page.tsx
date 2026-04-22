"use client";

import { useEffect, useState } from "react";
import { User, Role, Branch } from "@/lib/types";
import { users as mockUsers } from "@/lib/mock-data";
import { useI18n } from "@/lib/i18n-context";

const translations = {
  en: {
    title: "User Management",
    subtitle: "Create and manage user accounts with role-based access",
    addUser: "Add New User",
    editUser: "Edit User",
    deleteUser: "Delete User",
    save: "Save",
    cancel: "Cancel",
    confirmDelete: "Are you sure you want to delete this user?",
    search: "Search users...",
    filterByRole: "Filter by Role",
    filterByBranch: "Filter by Branch",
    allRoles: "All Roles",
    allBranches: "All Branches",
    name: "Full Name",
    username: "Username",
    password: "Password",
    role: "Role",
    branch: "Branch",
    actions: "Actions",
    edit: "Edit",
    delete: "Delete",
    noUsers: "No users found",
    userCreated: "User created successfully",
    userUpdated: "User updated successfully",
    userDeleted: "User deleted successfully",
    usernameExists: "Username already exists",
    fillAllFields: "Please fill all required fields",
    cannotDeleteSelf: "You cannot delete your own account",
    cannotDeleteLastAdmin: "Cannot delete the last admin user",
  },
  ar: {
    title: "إدارة المستخدمين",
    subtitle: "إنشاء وإدارة حسابات المستخدمين مع الوصول المبني على الأدوار",
    addUser: "إضافة مستخدم جديد",
    editUser: "تعديل المستخدم",
    deleteUser: "حذف المستخدم",
    save: "حفظ",
    cancel: "إلغاء",
    confirmDelete: "هل أنت متأكد من حذف هذا المستخدم؟",
    search: "البحث في المستخدمين...",
    filterByRole: "تصفية حسب الدور",
    filterByBranch: "تصفية حسب الفرع",
    allRoles: "جميع الأدوار",
    allBranches: "جميع الفروع",
    name: "الاسم الكامل",
    username: "اسم المستخدم",
    password: "كلمة المرور",
    role: "الدور",
    branch: "الفرع",
    actions: "الإجراءات",
    edit: "تعديل",
    delete: "حذف",
    noUsers: "لم يتم العثور على مستخدمين",
    userCreated: "تم إنشاء المستخدم بنجاح",
    userUpdated: "تم تحديث المستخدم بنجاح",
    userDeleted: "تم حذف المستخدم بنجاح",
    usernameExists: "اسم المستخدم موجود بالفعل",
    fillAllFields: "يرجى ملء جميع الحقول المطلوبة",
    cannotDeleteSelf: "لا يمكنك حذف حسابك الخاص",
    cannotDeleteLastAdmin: "لا يمكن حذف آخر مستخدم إداري",
  },
};

const roles: Role[] = ["admin", "owner", "supervisor", "guest"];
const branches: Branch[] = ["Riyadh", "Jeddah", "Dammam", "Makkah"];

export default function UsersPage() {
  const { locale, setLocale } = useI18n();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [branchFilter, setBranchFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    role: "guest" as Role,
    branch: "Riyadh" as Branch | "All",
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    const user = localStorage.getItem("currentUser");
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
  }, []);

  const t = translations[locale];

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === "All" || user.role === roleFilter;
    const matchesBranch = branchFilter === "All" || user.branch === branchFilter;

    return matchesSearch && matchesRole && matchesBranch;
  });

  const handleAddUser = () => {
    setEditingUser(null);
    setFormData({
      name: "",
      username: "",
      password: "",
      role: "guest",
      branch: "Riyadh",
    });
    setIsModalOpen(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      username: user.username,
      password: "",
      role: user.role,
      branch: user.branch,
    });
    setIsModalOpen(true);
  };

  const handleDeleteUser = (userId: string) => {
    if (!confirm(t.confirmDelete)) return;

    const userToDelete = users.find(u => u.id === userId);
    if (!userToDelete) return;

    // Prevent deleting self
    if (currentUser && userToDelete.id === currentUser.id) {
      setMessage(t.cannotDeleteSelf);
      return;
    }

    // Prevent deleting last admin
    const adminCount = users.filter(u => u.role === "admin").length;
    if (userToDelete.role === "admin" && adminCount <= 1) {
      setMessage(t.cannotDeleteLastAdmin);
      return;
    }

    setUsers(users.filter(u => u.id !== userId));
    setMessage(t.userDeleted);
    setTimeout(() => setMessage(""), 3000);
  };

  const handleSaveUser = () => {
    if (!formData.name || !formData.username || (!editingUser && !formData.password)) {
      setMessage(t.fillAllFields);
      return;
    }

    // Check if username already exists (excluding current user when editing)
    const existingUser = users.find(u =>
      u.username === formData.username && u.id !== (editingUser?.id || "")
    );
    if (existingUser) {
      setMessage(t.usernameExists);
      return;
    }

    if (editingUser) {
      // Update existing user
      setUsers(users.map(u =>
        u.id === editingUser.id
          ? { ...u, ...formData, password: formData.password || u.password }
          : u
      ));
      setMessage(t.userUpdated);
    } else {
      // Create new user
      const newUser: User = {
        id: `user-${Date.now()}`,
        ...formData,
      };
      setUsers([...users, newUser]);
      setMessage(t.userCreated);
    }

    setIsModalOpen(false);
    setTimeout(() => setMessage(""), 3000);
  };

  const getRoleColor = (role: Role) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "owner":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400";
      case "supervisor":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      case "guest":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
      default:
        return "bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-400";
    }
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
              onClick={handleAddUser}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
            >
              {t.addUser}
            </button>
            <button
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {locale === "en" ? "العربية" : "English"}
            </button>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
            {message}
          </div>
        )}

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
                {t.filterByRole}
              </label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="All">{t.allRoles}</option>
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {t.filterByBranch}
              </label>
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="All">{t.allBranches}</option>
                {branches.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
                <option value="All">All Branches</option>
              </select>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.name}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.username}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.role}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.branch}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">
                    {t.actions}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length ? (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {user.name}
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {user.username}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${getRoleColor(user.role)}`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                        {user.branch}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditUser(user)}
                            className="rounded px-3 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/30"
                          >
                            {t.edit}
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="rounded px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30"
                          >
                            {t.delete}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-slate-500"
                    >
                      {t.noUsers}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-4 text-xl font-bold text-slate-950 dark:text-white">
                {editingUser ? t.editUser : t.addUser}
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.name}
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.username}
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.password} {!editingUser && "*"}
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder={editingUser ? "Leave blank to keep current password" : ""}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.role}
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as Role })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {roles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.branch}
                  </label>
                  <select
                    value={formData.branch}
                    onChange={(e) => setFormData({ ...formData, branch: e.target.value as Branch | "All" })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {branches.map((branch) => (
                      <option key={branch} value={branch}>
                        {branch}
                      </option>
                    ))}
                    <option value="All">All Branches</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={handleSaveUser}
                  className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
                >
                  {t.save}
                </button>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {t.cancel}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}