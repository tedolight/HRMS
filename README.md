# Hadiya Zone Science & IT Department — HRMS

A full-stack **Human Resource Management System (HRMS)** built for the **Hadiya Zone Innovation & Technology Department**. The platform unifies workforce administration, employee self-service, department head approvals, public recruitment, and institutional services across four dedicated frontend portals backed by a centralized Express and MySQL/MariaDB API.

---

## System Architecture

| Module | Directory | Description |
| --- | --- | --- |
| **Backend API** | [`server/`](./server) | Centralized REST API, JWT authentication, role-based access control, PDF/workbook generation, and MySQL/MariaDB persistence |
| **Admin Portal** | [`admin/`](./admin) | HR & institutional management console for staff, departments, job grades, attendance, leave, payroll, recruitment, and governance |
| **Employee Portal** | [`employee/`](./employee) | Self-service portal for employees and team leaders to manage attendance, leave requests, payslips, career milestones, reports, and rewards |
| **Department Head Portal** | [`head/`](./head) | Dedicated portal for department heads to oversee team leaders, review escalated leave requests, and manage notifications |
| **Public & Applicant Portal** | [`client/`](./client) | Public-facing website for institutional information, services, documents, news, job vacancies, applicant sign-in, and enquiries |

---

## Key Capabilities

- **Workforce & Organization Management**: Employee directory, onboarding, personal/job/salary/emergency records, department hierarchy, org chart visualization, and job grade management.
- **Attendance & Leave Workflows**: Daily attendance tracking, check-in logs, late arrival monitoring, shift settings, and multi-tier leave approval workflows (**Employee → Team Leader → Department Head / Admin**).
- **Payroll & Compensation**: Payroll run management, deductions, salary calculations, lock notices, and downloadable payslips.
- **Recruitment & Public Portal**: Public vacancy listings, applicant registration and authentication, hiring pipeline tracking, document publishing, news announcements, and public enquiry handling.
- **Growth, Recognition & Governance**: Career milestone tracking, employee reports, rewards and recognition, discipline/penalties management, and role-based system settings.
- **Security & Authentication**: Role-scoped JWT authentication (`bcryptjs` password hashing, `helmet` security headers, `express-validator` input validation, and configurable token lifetimes).

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router, Zustand, React Hook Form, Zod, Axios, Lucide React
- **Backend**: Node.js (ESM), Express 5, MySQL / MariaDB (`mysql2`), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `jspdf`, `helmet`, `morgan`
- **Testing**: Node.js built-in test runner (`node --test`) for unit and integration suites

---

## Repository Structure

```text
HRMS/
├── admin/          # HR & System Administration Portal (React + Vite)
├── client/         # Public & Applicant Portal (React + Vite)
├── employee/       # Employee & Team Leader Portal (React + Vite)
├── head/           # Department Head Portal (React + Vite, port 5176)
├── server/         # Express REST API, database schema, models, and tests
│   ├── src/
│   │   ├── config/         # Environment and database configuration
│   │   ├── controllers/    # Route handlers (admin, auth, client, employee, head)
│   │   ├── database/       # schema.sql, schemaBootstrapper.js, migrate.js, seed.js
│   │   ├── models/         # Data access models and unified dataStore
│   │   ├── routes/         # Modular Express routers
│   │   ├── services/       # Business logic and auth session services
│   │   ├── utils/          # Response helpers, PDF/workbook, and date utilities
│   │   └── validators/     # Request validation schemas
│   └── test/               # Unit and integration test suites
└── package.json    # Root workspace scripts
```

---

## Getting Started

### Prerequisites

- **Node.js** (v20+ recommended) and **npm**
- **MySQL / MariaDB** (e.g., via XAMPP or standalone MariaDB server)

### 1. Install Dependencies

Install dependencies across all five modules from the repository root:

```bash
npm run install:all
```

### 2. Configure Environment Variables

Create private `.env` files for the backend (and frontends if overriding API URLs). In `server/.env`:

```env
PORT=3000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=hrms_hadiya_db

JWT_SECRET=replace-with-a-random-32-byte-secret
JWT_EXPIRES_IN=8h
```

> **Note**: In local development, if `JWT_SECRET` is omitted, the server generates a local key in `server/data/`. In production, always set a strong random `JWT_SECRET` of at least 32 bytes.

### 3. Initialize Database & Super Admin

Start your MySQL/MariaDB service, then run the schema migration and optional Super Admin setup:

```bash
npm run migrate
npm run setup:admin
```

On startup, the backend also automatically bootstraps `server/src/database/schema.sql` if the target database has not been initialized yet.

### 4. Run the Applications

Start the backend API server (default `http://localhost:3000`):

```bash
npm run dev
```

In separate terminals, start the frontend portals as needed:

```bash
npm run dev --prefix admin
npm run dev --prefix employee
npm run dev --prefix head      # Runs on port 5176
npm run dev --prefix client
```

Verify database connectivity after startup via the health check endpoint:

```text
GET http://localhost:3000/api/health/db
```

---

## Scripts & Testing

### Root Scripts

| Command | Description |
| --- | --- |
| `npm run install:all` | Install dependencies for `server`, `admin`, `client`, `employee`, and `head` |
| `npm run dev` | Start the backend server in watch mode (`nodemon`) |
| `npm start` | Start the backend server in standard mode |
| `npm run migrate` | Apply database schema and run pending data migrations |
| `npm run setup:admin` | Create or update the initial Super Admin account |

### Server Tests & Frontend Builds

```bash
# Run all backend tests (unit + integration)
npm test --prefix server

# Run unit tests only
npm run test:unit --prefix server

# Build any frontend portal for production
npm run build --prefix admin
npm run build --prefix employee
npm run build --prefix head
npm run build --prefix client
```
