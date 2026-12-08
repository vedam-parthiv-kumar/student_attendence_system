# ASRA Attendance System — Project Documentation

## Table of Contents

1. [Project Charter](#1-project-charter)
   - 1.1 Project Overview
   - 1.2 Problem Statement & Purpose
   - 1.3 Business Objectives & Success Criteria
   - 1.4 Scope (In Scope & Out of Scope)
   - 1.5 Stakeholders
   - 1.6 Key Constraints & Risks
2. [Project Plan](#2-project-plan)
   - 2.1 Execution Phases & Milestones
   - 2.2 Software Used
   - 2.3 Technologies Used
   - 2.4 Hardware Used
   - 2.5 Quality Assurance & Testing Plan
   - 2.6 Operations & Deployment Runbook
3. [Statement of Work (SOW)](#3-statement-of-work-sow)
   - 3.1 Engagement Summary
   - 3.2 Technical Deliverables
   - 3.3 Acceptance Criteria
   - 3.4 Non-Functional & Security Standards
4. [Work Breakdown Structure (WBS)](#4-work-breakdown-structure-wbs)
   - 4.1 Hierarchical WBS Diagram
   - 4.2 WBS Dictionary

---

## 1. Project Charter

### 1.1 Project Overview

| Attribute | Details |
| :--- | :--- |
| **Project Name** | ASRA Attendance System |
| **Institution** | Avanthi's Scientific Technological & Research Academy (ASRA), Gunthapally, K.V. Rangareddy, 501512 |
| **Primary Cohort** | B.Tech II Year I Semester — Computer Science & Engineering (Data Science) (`CSD`, 63 students) |
| **Database Name** | `scholarsync_sms` |
| **Application URL** | `http://localhost:3000` |

### 1.2 Problem Statement & Purpose

Managing student records, daily attendance roll calls, and internal/external assessment marks using physical paper sheets makes searching students by roll number, tracking attendance percentages against the `75%` threshold, and computing credit-weighted GPAs slow and error-prone.

The **ASRA Attendance System** replaces manual tracking with a responsive, animated, MySQL-backed web application that centralizes student profiles, daily/course attendance, academic gradebooks, and real-time cohort analytics.

### 1.3 Business Objectives & Success Criteria

1. **Centralized Student Registry**: Store and manage student records including official university roll numbers (`24PT1A6701`–`24PT1A6763`, `25PT5A6701`–`25PT5A6702`), program details, guardian contacts, and advisor notes.
2. **Streamlined Attendance Marking**: Allow faculty to mark an entire department/class in one batch (`Mark All Present` + individual exceptions) and persist records transactionally to MySQL.
3. **Automated Academic Computation**: Automatically compute total marks (`internal + external`), letter grades (`A+` to `F`), grade points (`4.00` to `0.00`), credit-weighted GPAs, and attendance percentages.
4. **Rich Visual Experience**: Deliver smooth view transitions, staggered card/row animations, animated KPI count-ups, SVG radial progress gauges, Light/Dark themes, and a slide-over **Student Details** drawer.

### 1.4 Scope (In Scope & Out of Scope)

- **In Scope**:
  - Student Directory CRUD, multi-field search (including `roll_number`), filtering, sorting, Table/Card layout toggle, and CSV export.
  - Pre-loaded import of all 63 CSD students (`src/db/importCsdStudents.js`).
  - Daily and course-specific attendance marking, bulk upsert transactions, and filterable attendance history logs.
  - Course catalog management and academic gradebook CRUD.
  - Live analytics dashboard (KPIs, department bars, 7-day stacked attendance chart, top scholars).
  - Official ASRA branding and logo (`public/assets/asra-logo.png`).
- **Out of Scope**:
  - Multi-role login/authentication portal, SMS/email parent notifications, and cloud hosting deployment.

### 1.5 Stakeholders

- **Faculty**: Conduct daily attendance, record internal/external marks, and review student standing alerts.
- **Head of Department (HOD) / Coordinator**: Monitor cohort attendance rates, department GPA distribution, and export student CSV reports.
- **Principal / Administration**: Review institution-wide academic and attendance metrics on the Overview dashboard.
- **Students (CSD & Other Branches)**: Subjects of attendance, academic transcript, and guardian profile records.

### 1.6 Key Constraints & Risks

| Risk / Constraint | Mitigation Implemented |
| :--- | :--- |
| Local MySQL `5.6.26-log` lacks `GENERATED ALWAYS AS` columns | Replaced virtual generated column with standard `DECIMAL(5,2)` `total_marks` computed in `src/routes/academics.js` and `seed.sql` |
| Windows PowerShell blocks `npm.ps1` execution policy | Documented `npm.cmd` and direct `node` commands (`node server.js`, `node src/db/initDb.js`) |
| Duplicate `NULL` `course_id` rows in MySQL `UNIQUE` constraints | Handled in `upsertAttendanceEntry()` (`src/routes/attendance.js`) by deleting matching `course_id IS NULL` rows before inserting |

---

## 2. Project Plan

### 2.1 Execution Phases & Milestones

| Phase | Milestone | Key Activities | Outcome |
| :--- | :--- | :--- | :--- |
| **Phase 1: Initiation & Setup** | Project Skeleton Ready | Created `package.json`, `.env`, `.env.example`; installed `express`, `mysql2`, `dotenv`, `cors` | Node.js project initialized |
| **Phase 2: Database Engineering** | MySQL Schema & Data Seeded | Authored `schema.sql`, `seed.sql`, `pool.js`, `initDb.js`; adapted `total_marks` for MySQL 5.6; created `importCsdStudents.js` | `scholarsync_sms` initialized with 10 courses and 63 CSD students |
| **Phase 3: Backend API** | REST Endpoints Operational | Built `src/app.js`, `server.js`, `grades.js`, and 5 route modules (`dashboard`, `students`, `attendance`, `academics`, `courses`) | All API endpoints verified with HTTP/MySQL tests |
| **Phase 4: Frontend & Animations** | Interactive UI & Details Drawer | Built `index.html`, `styles.css`, `app.js` with 5 views, Light/Dark themes, SVG radial rings, and CSV export | Animated SPA connected to Express API |
| **Phase 5: Branding, QA & Docs** | Production Polish Complete | Added `asra-logo.png`, renamed UI to **ASRA Attendance System**, updated labels (**Attendance**, **View Details**), authored documentation | Verified full stack end-to-end |

### 2.2 Software Used

| Category | Software / Tool | Version / Details | Purpose in Project |
| :--- | :--- | :--- | :--- |
| **Operating System** | Microsoft Windows | `win32` (`10.0.26300`, `x64`) | Local development and application hosting environment |
| **JavaScript Runtime** | Node.js | `v26.14.0` | Executes the Express HTTP server, database scripts, and syntax/integration tests |
| **Package Manager** | npm (`npm.cmd`) | `11.21.3` | Dependency resolution (`package.json`, `package-lock.json`) and script execution |
| **Database Server** | MySQL Community Server | `5.6.26-log` (`InnoDB`, port `3306`) | Relational persistence for `scholarsync_sms` (`students`, `courses`, `academic_records`, `attendance`) |
| **Command-Line Shell** | Windows PowerShell | `5.1` | Running database initialization, CSD student import, and server startup commands |
| **Web Browser** | Google Chrome | Desktop Browser | Running and visually verifying the web application at `http://localhost:3000` |
| **Typography Service** | Google Fonts (`Inter`, `JetBrains Mono`) | Webfont CDN (with system fallbacks) | Clean UI typography and monospaced formatting for Roll Numbers, GPAs, and marks |

### 2.3 Technologies Used

| Layer | Technology / Library | Version | Role & Implementation Details |
| :--- | :--- | :--- | :--- |
| **Markup** | HTML5 | Standard | Semantic SPA structure, sidebar navigation, 5 application views, **Student Details** drawer, and modal forms (`public/index.html`) |
| **Styling & Motion** | CSS3 | Standard | CSS custom properties (Light/Dark themes), Flexbox & CSS Grid, responsive breakpoints (`1120px`, `860px`, `600px`), `@keyframes` animations, and SVG stroke transitions (`public/styles.css`) |
| **Client-Side Scripting** | Vanilla JavaScript (ES6+) | Browser ES6+ | Centralized `state`, `fetch` REST client, `requestAnimationFrame` KPI count-ups, live grade calculator preview, CSV Blob export, `localStorage` theme persistence, and `escapeHtml()` XSS sanitization (`public/app.js`) |
| **Backend Framework** | Express.js | `^4.21.2` | RESTful routing (`/api/dashboard`, `/api/students`, `/api/attendance`, `/api/academics`, `/api/courses`, `/api/health`), JSON middleware, and static file serving (`src/app.js`) |
| **MySQL Driver** | `mysql2` (`mysql2/promise`) | `^3.12.0` | Connection pooling (`connectionLimit: 10`), parameterized queries, `dateStrings: true`, and SQL transactions (`src/db/pool.js`) |
| **Environment Config** | `dotenv` | `^16.4.7` | Loads `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` from `.env` |
| **Cross-Origin Middleware** | `cors` | `^2.8.5` | Enables Cross-Origin Resource Sharing on Express API routes |
| **Relational Modeling** | SQL (`InnoDB`, `utf8mb4`) | MySQL 5.6+ | Foreign keys with `ON DELETE CASCADE` / `ON DELETE SET NULL`, unique composite keys (`uq_student_course_term`, `uq_student_date_course`), and search/sort indexes (`src/db/schema.sql`) |

### 2.4 Hardware Used

#### Development & Host Machine (Verified Environment)

| Component | Specification |
| :--- | :--- |
| **Processor (CPU)** | `12th Gen Intel(R) Core(TM) i5-1235U` (`12` logical cores) |
| **Architecture** | `x64` (64-bit) |
| **Memory (RAM)** | `15.64 GB` (`16 GB` installed) |
| **Network Interface** | Local loopback (`127.0.0.1` / `localhost`, TCP ports `3000` for Express & `3306` for MySQL) |

#### Minimum Recommended Hardware (For Deployment / Client Access)

| Environment | Minimum Specification |
| :--- | :--- |
| **Application & DB Server** | Dual-core 64-bit CPU, `4 GB` RAM (`8 GB+` recommended), `500 MB` free disk space for Node.js, `node_modules`, and MySQL database storage |
| **Client Workstation / Mobile** | Any desktop, laptop, tablet, or smartphone with a modern web browser (Chrome, Edge, Firefox, Safari) and `1280×720` or mobile viewport |

### 2.5 Quality Assurance & Testing Plan

1. **Static Syntax Verification**: Run `node --check` on `server.js`, `src/app.js`, `src/db/*.js`, `src/routes/*.js`, `src/utils/grades.js`, and `public/app.js`.
2. **Unit Verification**: Assert `computeGrade()` boundaries (`94 -> A+/4.0`, `80 -> A-/3.7`, `35 -> F/0.0`).
3. **Database & API Integration Verification**:
   - Execute `node src/db/initDb.js` and `node src/db/importCsdStudents.js`.
   - Test `/api/health`, `/api/dashboard`, `/api/students`, `/api/students/:id`, `/api/courses`, `/api/academics`, `/api/attendance`, and `POST`/`DELETE` student roundtrips against live MySQL.
4. **UI & Asset Verification**: Verify `/`, `/styles.css`, `/app.js`, and `/assets/asra-logo.png` return HTTP `200`, and inspect rendered views in browser.

### 2.6 Operations & Deployment Runbook

```powershell
# 1. Navigate to project workspace
cd "C:\Users\parthiv kumar\OneDrive\Desktop\New folder"

# 2. Initialize database schema (and seed if empty)
npm.cmd run db:init

# 3. Import or refresh the 63 CSD students & roll numbers
node src/db/importCsdStudents.js

# 4. Start the web application
npm.cmd start
```

---

## 3. Statement of Work (SOW)

### 3.1 Engagement Summary

Deliver a complete, locally runnable full-stack **Student Management & Attendance System** (**ASRA Attendance System**) using HTML, CSS, JavaScript, Node.js, and MySQL, featuring smooth UI animations, transitions, detailed student views, and the official CSD student roster with roll numbers.

### 3.2 Technical Deliverables

1. **Database Deliverables (`src/db/`)**:
   - `schema.sql`: Relational MySQL DDL (`students`, `courses`, `academic_records`, `attendance`).
   - `seed.sql` & `initDb.js`: Automated database initializer and baseline seed loader.
   - `importCsdStudents.js`: Automated schema migration (`roll_number` column) and upsert script for all 63 B.Tech CSD students.
2. **Backend API Deliverables (`server.js`, `src/`)**:
   - Health check endpoint (`GET /api/health`).
   - Dashboard aggregation API (`GET /api/dashboard`).
   - Student CRUD + detailed dossier API (`GET/POST/PUT/DELETE /api/students`).
   - Attendance single & bulk transactional API (`GET/POST/DELETE /api/attendance`, `POST /api/attendance/bulk`).
   - Academics gradebook API (`GET/POST/PUT/DELETE /api/academics`) + grading engine (`src/utils/grades.js`).
   - Course catalog API (`GET/POST/DELETE /api/courses`).
3. **Frontend Deliverables (`public/`)**:
   - `index.html`: 5-view SPA, **Student Details** slide-over drawer, Add/Edit Student modal, Record Grade modal, Add Course modal, Delete confirmation modal, and toast container.
   - `styles.css`: Responsive layout (desktop + mobile drawer), Light/Dark theme CSS variables, `@keyframes` animations (`viewEnter`, `staggerRise`, `staggerFade`, `pulseRing`, `toastIn/Out`, `shimmer`).
   - `app.js`: Client router, debounced search, count-up animations, SVG radial ring animator, roll-call draft manager, live grade preview calculator, CSV exporter, and HTML escaping.
   - `assets/asra-logo.png`: Official Avanthi's Scientific Technological & Research Academy logo.
4. **Documentation Deliverables**:
   - `README.md`, `DOCUMENTATION.md`, and `PROJECT_DOCUMENTATION.md`.

### 3.3 Acceptance Criteria

| Requirement | Acceptance Criterion | Status |
| :--- | :--- | :--- |
| **CSD Student Roster** | All 63 CSD students (`24PT1A6701`–`24PT1A6763` excluding `6709`, `6740`, plus `25PT5A6701`, `25PT5A6702`) stored with roll numbers and searchable | Verified (`63` CSD rows in MySQL) |
| **Attendance Recording** | Faculty can mark `Present`, `Late`, `Absent`, `Excused` in bulk for a date/course/department and view saved logs | Verified (`POST /api/attendance/bulk` + UI live) |
| **Detailed Student View** | Clicking any student opens a slide-over **Student Details** drawer with SVG GPA/Attendance gauges and 4 tabs | Verified (`GET /api/students/:id` + UI drawer) |
| **Academic Gradebook** | Entering Internal (`/40`) & External (`/60`) marks previews and saves Total (`/100`), Letter Grade, and GPA points | Verified (`computeGrade()` + `/api/academics`) |
| **ASRA Branding** | Sidebar displays ASRA logo and title **ASRA Attendance System**; UI uses **Attendance** and **View Details** labels | Verified (`/assets/asra-logo.png` HTTP 200) |

### 3.4 Non-Functional & Security Standards

- **SQL Injection Prevention**: All MySQL queries use parameterized `?` placeholders via `mysql2`.
- **XSS Prevention**: All dynamic strings rendered into DOM templates are sanitized through `escapeHtml()`.
- **Data Integrity**: Cascading foreign keys (`ON DELETE CASCADE` on `academic_records` and `attendance.student_id`), unique composite constraints (`uq_student_course_term`, `uq_student_date_course`), and input range validation (`internal_marks` 0–40, `external_marks` 0–60).

---

## 4. Work Breakdown Structure (WBS)

### 4.1 Hierarchical WBS Diagram

```mermaid
flowchart TD
    WBS["1.0 ASRA Attendance System"]
    WBS --> P1["1.1 Setup & Configuration"]
    WBS --> P2["1.2 Database & CSD Data"]
    WBS --> P3["1.3 Backend REST API"]
    WBS --> P4["1.4 Frontend UI & Animations"]
    WBS --> P5["1.5 Branding, QA & Docs"]

    P1 --> P1A["1.1.1 Node & npm Init (package.json)"]
    P1 --> P1B["1.1.2 Environment Config (.env, .env.example)"]

    P2 --> P2A["1.2.1 Schema DDL (schema.sql)"]
    P2 --> P2B["1.2.2 Pool & Init Script (pool.js, initDb.js)"]
    P2 --> P2C["1.2.3 CSD 63-Student Importer (importCsdStudents.js)"]

    P3 --> P3A["1.3.1 Express App & Entrypoint (src/app.js, server.js)"]
    P3 --> P3B["1.3.2 Dashboard & Student Routes (dashboard.js, students.js)"]
    P3 --> P3C["1.3.3 Attendance & Roll Call API (attendance.js)"]
    P3 --> P3D["1.3.4 Academics, Courses & Grading (academics.js, courses.js, grades.js)"]

    P4 --> P4A["1.4.1 SPA Shell & Modals (public/index.html)"]
    P4 --> P4B["1.4.2 Themes, Transitions & Animations (public/styles.css)"]
    P4 --> P4C["1.4.3 Interactive Views, Details Drawer & CSV (public/app.js)"]

    P5 --> P5A["1.5.1 ASRA Logo & Label Updates (asra-logo.png)"]
    P5 --> P5B["1.5.2 End-to-End MySQL & HTTP Tests"]
    P5 --> P5C["1.5.3 Technical & Project Docs (DOCUMENTATION.md, PROJECT_DOCUMENTATION.md)"]
```

### 4.2 WBS Dictionary

| WBS Code | Work Package | Deliverables / Files | Description |
| :--- | :--- | :--- | :--- |
| **1.1.1** | Node & Dependency Setup | `package.json`, `package-lock.json` | Installed `express`, `mysql2`, `dotenv`, `cors`; defined `start`, `dev`, `db:init` |
| **1.1.2** | Environment Config | `.env`, `.env.example` | Configured `PORT=3000`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` |
| **1.2.1** | Relational Schema | `src/db/schema.sql`, `src/db/seed.sql` | Defined 4 InnoDB tables (`students`, `courses`, `academic_records`, `attendance`) with FKs and indexes |
| **1.2.2** | Connection & Auto-Init | `src/db/pool.js`, `src/db/initDb.js` | Built MySQL pool (`dateStrings: true`) and automated schema/seed runner |
| **1.2.3** | CSD Roster Migration | `src/db/importCsdStudents.js` | Added `roll_number` column and imported all 63 CSD students (`24PT1A6701`–`25PT5A6702`) |
| **1.3.1** | Server & Middleware | `server.js`, `src/app.js` | Configured CORS, JSON parsing, static hosting, `/api/health`, and error middleware |
| **1.3.2** | Analytics & Student API | `src/routes/dashboard.js`, `src/routes/students.js` | Implemented KPI/trend aggregations, search/filter/sort, CRUD, and student dossier API |
| **1.3.3** | Attendance Engine | `src/routes/attendance.js` | Built single/bulk transactional attendance upsert (`upsertAttendanceEntry`) and log filters |
| **1.3.4** | Academics & Courses API | `src/routes/academics.js`, `src/routes/courses.js`, `src/utils/grades.js` | Built grade scale computation, weighted GPA inputs, and course catalog endpoints |
| **1.4.1** | HTML Structure | `public/index.html` | Authored 5-view layout, **Student Details** drawer, and Student/Grade/Course/Confirm modals |
| **1.4.2** | Motion & Styling | `public/styles.css` | Implemented Light/Dark variables, responsive breakpoints, staggered animations, and SVG ring styling |
| **1.4.3** | Client Controller | `public/app.js` | Built state management, KPI count-ups, live grade preview, bulk attendance, and CSV export |
| **1.5.1** | ASRA Branding | `public/assets/asra-logo.png`, `public/index.html`, `public/styles.css` | Integrated ASRA logo and updated UI labels (**ASRA Attendance System**, **Attendance**, **View Details**) |
| **1.5.2** | QA Verification | Terminal test runs | Executed `node --check`, unit tests on `computeGrade()`, and live MySQL/HTTP API verification |
| **1.5.3** | Documentation | `README.md`, `DOCUMENTATION.md`, `PROJECT_DOCUMENTATION.md` | Produced technical reference and Charter/Plan/SOW/WBS project documentation |
