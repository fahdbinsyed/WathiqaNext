"use client";

import { useState } from "react";
import { users } from "@/lib/mock-data";
import { User } from "@/lib/types";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);

  const handleLogin = () => {
    setError("");

    if (!username) {
      setError("Please enter a username");
      return;
    }

    const user = users.find((u) => u.username === username);

    if (!user) {
      setError("Invalid username");
      return;
    }

    if (user.password && user.password !== password) {
      setError("Invalid password");
      return;
    }

    setLoggedInUser(user);
    localStorage.setItem("currentUser", JSON.stringify(user));
    window.location.href = "/";
  };

  const handleGuestLogin = () => {
    const guestUser = users.find((u) => u.role === "guest");
    if (guestUser) {
      setLoggedInUser(guestUser);
      localStorage.setItem("currentUser", JSON.stringify(guestUser));
      window.location.href = "/";
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="flex min-h-full items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100 dark:from-slate-900 dark:to-slate-950">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl dark:bg-slate-900">
        {/* Logo */}
        <div className="space-y-2 text-center">
          <div className="flex justify-center">
            <span className="text-5xl font-bold text-emerald-600">W</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-950 dark:text-white">
            Wathiqa
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Employee Management & Compliance Tracker
          </p>
        </div>

        {/* Login Form */}
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter username"
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-emerald-900"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter password"
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-emerald-900"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 dark:border-rose-900/50 dark:bg-rose-900/20">
              <p className="text-sm text-rose-700 dark:text-rose-400">
                {error}
              </p>
            </div>
          )}

          <button
            onClick={handleLogin}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700 dark:hover:bg-emerald-500"
          >
            Login
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-300 dark:border-slate-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-2 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                OR
              </span>
            </div>
          </div>

          <button
            onClick={handleGuestLogin}
            className="w-full rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Continue as Guest
          </button>
        </div>
      </div>
    </div>
  );
}
