"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";

export const translations = {
  en: {
    dashboard: "Dashboard",
    employees: "Employees",
    documents: "Documents",
    attendance: "Attendance",
    salary: "Salary",
    reports: "Reports",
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
    employeeDesk: "Employee Desk",
    loggedInAs: "Logged in as",
    logout: "Logout",
  },
  ar: {
    dashboard: "لوحة التحكم",
    employees: "الموظفون",
    documents: "الوثائق",
    attendance: "الحضور",
    salary: "الراتب",
    reports: "التقارير",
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
    employeeDesk: "مكتب الموظف",
    loggedInAs: "تسجيل الدخول باسم",
    logout: "تسجيل الخروج",
  },
};

interface I18nContextType {
  locale: "en" | "ar";
  setLocale: (locale: "en" | "ar") => void;
  t: (typeof translations)["en"];
  theme: "dark";
  setTheme: (theme: "dark") => void;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

function getInitialLocale(): "en" | "ar" {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("locale");
    if (saved === "ar" || saved === "en") {
      return saved;
    }
  }
  return "en";
}

function getInitialTheme(): "dark" {
  return "dark";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<"en" | "ar">(() =>
    getInitialLocale(),
  );
  const [theme, setThemeState] = useState<"dark">(() => getInitialTheme());

  useEffect(() => {
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    localStorage.setItem("locale", locale);
  }, [locale]);

  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.body.classList.add("dark");
  }, []);

  const setLocale = (newLocale: "en" | "ar") => {
    setLocaleState(newLocale);
  };

  const setTheme = (_newTheme: "dark") => {
    // Dark mode only — ignore light theme requests.
  };

  const value = {
    locale,
    setLocale,
    t: translations[locale],
    theme,
    setTheme,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    // Return a default value instead of throwing to prevent hydration errors
    return {
      locale: "en" as const,
      setLocale: () => {},
      t: translations.en,
      theme: "dark" as const,
      setTheme: (_newTheme: "dark") => {},
    };
  }
  return context;
}
