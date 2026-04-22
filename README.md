# Wathiqa - Employee Management & Compliance Tracker

A comprehensive Next.js portal for company compliance, employee documents, vehicle documents, attendance tracking, branch filtering, and role-based access.

## ✅ Completed Features

- **Document Management**: Track company, employee, and vehicle documents with expiry status and alerts
- **Enhanced Document Editing**: Specialized edit forms for different document types:
  - **Passport**: Passport number, address, PDF upload
  - **Iqama**: Iqama number, profession details, sponsor name
  - **Insurance**: Policy category, insurance company name
  - **Driving License**: License ID number
  - **Other Documents**: Generic ID number field
- **Document History**: View last 3 years of document changes, updates, and renewals in edit modal (available for company documents, Iqama, and Food & Drug Authority ID documents)
- **Add New Document**: Includes the same specialized fields for creating new documents
- **Role-Based Access**: Different permissions for `admin`, `owner`, `supervisor`, and `guest` users
- **Branch Filtering**: Support for 4 branches: Riyadh, Jeddah, Dammam, Makkah
- **Localization**: English and Arabic interface support with RTL layout
- **Theme Toggle**: Light/dark mode switching
- **Attendance Tracking**: Record employee attendance, leave, and salary estimation
- **Employee Management**: Register employees with contract salaries and document tracking
- **Employee Photos**: Upload and display employee profile photos in employee cards and detail views
- **Dashboard**: Interactive UI with statistics and filtering
- **Mock Data**: Comprehensive mock database with history tracking

## Default Accounts

- **Admin**: username: `administrator`, password: `P@ssw0rd123`
- **Owner**: username: `owner`, password: `Owner@2026`
- **Supervisors**: 
  - Riyadh: `riyadh-supervisor`, password: `super123`
  - Jeddah: `jeddah-supervisor`, password: `super123`
  - Dammam: `dammam-supervisor`, password: `super123`
  - Makkah: `makkah-supervisor`, password: `super123`
- **Guest**: username: `guest` (no password required)

Quick login buttons are available on the login page for easy access.

## Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser. You'll be redirected to login first.

## Project Structure

- `app/` — Next.js app router pages
  - `page.tsx` — Main dashboard
  - `documents/page.tsx` — Document management interface
  - `employees/page.tsx` — Employee management
  - `attendance/page.tsx` — Attendance tracking
  - `login/page.tsx` — Authentication
- `lib/mock-data.ts` — Mock database with company, employee, and user data
- `lib/types.ts` — TypeScript type definitions
- `components/` — Reusable UI components
- `.github/copilot-instructions.md` — Project progress tracking

## Technical Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Build Tool**: Turbopack
- **Authentication**: Local storage-based (mock)

## Next Steps

This project uses a mock database. For production use, replace the mock data in `lib/mock-data.ts` with a real database (MySQL/PostgreSQL) and implement proper API endpoints with authentication.
