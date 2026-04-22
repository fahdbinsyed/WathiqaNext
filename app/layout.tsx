import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import RootLayoutWrapper from "./root-layout-wrapper";
import { I18nProvider } from "@/lib/i18n-context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Wathiqa - Employee Management & Compliance Tracker",
  description:
    "Mock HR and compliance portal for employee, company, and vehicle documents with role-based access.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="dark min-h-full">
        <I18nProvider>
          <RootLayoutWrapper>{children}</RootLayoutWrapper>
        </I18nProvider>
      </body>
    </html>
  );
}
