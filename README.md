# Employee Management Backoffice

A clean, responsive **Angular 19** backoffice application for managing employee records. Built with Standalone Components, Angular Signals, Typed Reactive Forms, Tailwind CSS v4, and `@lucide/angular`.

All data runs locally in memory with deterministic fixtures (120 employees and 10 groups), so you can clone, install, and run it immediately without any backend or database setup.

---

## Quick Start

### 1. Environment Prerequisites

| Tool        | Version                     | Notes                                                      |
| ----------- | --------------------------- | ---------------------------------------------------------- |
| **Node.js** | `22.15.0` LTS (or `20.x` LTS) | Switch with `nvm use 22.15.0` if using `nvm`             |
| **npm**     | `10.9.2`                    | Bundled with Node 22.15.0 LTS                              |
| **Angular** | `19.2.25` (CLI `19.2.27`)   | Installed locally in `devDependencies`                   |
| **Browser** | Chrome / Edge / Firefox / Safari | Modern evergreen browser                              |

### 2. Install & Run

```bash
# 1. Enter the project directory
cd Tech-assesment

# 2. Switch to Node 22 LTS (optional if already on Node 20/22 LTS)
nvm use 22.15.0

# 3. Install dependencies
npm install

# 4. Start the development server
npm start
```

Open **`http://localhost:4200`** in your browser.

### 3. Demo Login Credentials

Use these hardcoded credentials on the Login page:

| Field        | Value      |
| ------------ | ---------- |
| **Username** | `admin`    |
| **Password** | `admin123` |

*(The credentials are also shown on the Login screen for convenience.)*

---

## Useful Commands

| Command                | Description                                                   |
| ---------------------- | ------------------------------------------------------------- |
| `npm start`            | Start local dev server at `http://localhost:4200`             |
| `npm run build`        | Build production bundle (`dist/employee-backoffice`)          |
| `npm test`             | Run all 42 unit & component tests once (`ChromeHeadless`)     |
| `npm run test:watch`   | Run Karma/Jasmine tests in interactive watch mode             |
| `npm run format:check` | Check code formatting across `src/` with Prettier             |

---

## Implemented Features

### 1. Login Page (`/login`)
- Functional form validation (required fields, inline error messages, focus on first invalid input) and credential verification against hardcoded demo auth.
- Route guards (`authGuard` / `guestGuard`) protect `/employees/*` routes and persist the session in `sessionStorage` until Logout.

### 2. Employee List Page (`/employees`)
- **120 deterministic dummy employees** across 10 groups and 4 statuses (`Active`, `Probation`, `On Leave`, `Inactive`).
- **Multi-parameter Search (`AND` rule):** filter simultaneously by Keyword (Name / Username / Email), Group (searchable dropdown), and Status — all active parameters must match together.
- **Sorting & Pagination:** click any column header (`Employee`, `Username`, `Group`, `Basic Salary`, `Status`) to toggle ascending/descending order, and adjust items per page (`10`, `25`, `50`, `100`).
- **Actions:**
  - **Add Employee** button navigates to `/employees/add`.
  - **Detail** link/button opens `/employees/:username`.
  - **Edit** opens `/employees/:username/edit` prefilled with the employee's data.
  - **Delete** triggers a red confirmation toast naming the selected employee (dummy action).
- **Responsive Design:** displays a structured table on desktop/tablet and switches cleanly to stacked cards on mobile screens (`< 768px`) with a slide-over navigation drawer.

### 3. Add & Edit Employee Page (`/employees/add`, `/employees/:username/edit`)
- All **9 employee fields** (`username`, `firstName`, `lastName`, `email`, `birthDate`, `basicSalary`, `status`, `group`, `description`) are strictly required — saving is blocked if any field is empty or invalid.
- **`birthDate`:** custom calendar + time picker (`<app-datetime-picker>`) with month/year grid navigation and future dates disabled (`<= today`).
- **`email`:** validated against standard email format.
- **`basicSalary`:** custom currency input (`<app-currency-input>`) with `Rp.` prefix, automatic Indonesian formatting (`1.000.000,75`), smart paste support (`Rp. 1.000.000,75`, `1000000.75`, `1,000,000.75`), and strict numeric validation.
- **`group`:** custom searchable dropdown (`<app-searchable-select>`) with a live search box at the top containing 10 dummy group names.
- **`Save` / `Save Changes` & `Cancel`:** saves changes to the active store with a green success toast, or cancels cleanly back to Employee List while preserving existing search filters.

### 4. Employee Detail Page (`/employees/:username`)
- Displays all 9 employee attributes with clean formatting, including Indonesian Rupiah currency (`Rp. xx.xxx,xx`, e.g. `Rp. 12.500.000,00`) and readable date/time strings.
- Clicking **`OK`** returns to `/employees` **without losing your previous search, filter, sort, or pagination state**.

---

## Project Structure

```text
src/
├── index.html                               # Viewport setup & Plus Jakarta Sans font
├── styles.css                               # Design tokens & Tailwind CSS v4 base/component styles
└── app/
    ├── app.component.*                      # Root shell & global toast container
    ├── app.routes.ts                        # Lazy routes & functional auth/guest guards
    ├── core/
    │   ├── auth/                            # AuthService + functional guards
    │   ├── notifications/                   # Signal-based toast NotificationService
    │   └── utils/                           # Pure Rupiah currency & date formatters
    ├── shared/
    │   ├── layouts/backoffice-layout/       # Responsive header, sidebar & mobile drawer
    │   └── ui/
    │       ├── currency-input/              # Rp. input with live typing & smart paste formatting
    │       ├── datetime-picker/             # Custom calendar (day/month/year) & time stepper
    │       ├── pagination/                  # Page navigation & page-size selector
    │       ├── searchable-select/           # Reusable dropdown (searchable & non-searchable)
    │       ├── status-badge/                # Accessible status badge
    │       └── toast-container/             # Bottom-center notification stack
    └── features/
        ├── auth/pages/login-page/           # Login page
        └── employees/
            ├── domain/                      # Models, 120-record seed, pure AND query, validators
            ├── state/                       # Signal-based EmployeeStore + URL query sync
            └── pages/
                ├── employee-list-page/      # Employee list table & mobile cards
                ├── employee-add-page/       # Add & Edit Employee form
                └── employee-detail-page/    # Employee detail view
```
