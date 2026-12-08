# ASRA Attendance System — Complete Technical & User Documentation

**ASRA Attendance System** is a full-stack Student Management, Attendance, and Academic Tracking web application built for **Avanthi's Scientific Technological & Research Academy (ASRA)** using **HTML5, CSS3, Vanilla JavaScript, Node.js (Express), and MySQL**.

---

## 1. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Markup** | HTML5 (`public/index.html`) | Semantic SPA layout, navigation sidebar, 5 primary views, slide-over detail drawer, and modals |
| **Styling & Motion** | CSS3 (`public/styles.css`) | Design tokens, Light/Dark themes, responsive layout, keyframe animations, transitions, and SVG ring gauges |
| **Client Logic** | Vanilla ES6+ JavaScript (`public/app.js`) | State management, `fetch` REST integration, KPI count-up animations, live grade preview, CSV export, DOM XSS escaping |
| **Backend Runtime** | Node.js + Express `^4.21.2` (`server.js`, `src/app.js`) | Static asset hosting, REST API endpoints, validation, and centralized error handling |
| **Database Driver** | `mysql2` `^3.12.0` (`src/db/pool.js`) | Promise-based connection pool (`connectionLimit: 10`) compatible with MySQL 5.6+ |
| **Database Engine** | MySQL (`5.6.26-log` verified) | Relational persistence (`InnoDB`, `utf8mb4_unicode_ci`) across 4 normalized tables |
| **Configuration** | `dotenv` `^16.4.7` (`.env`) | Environment-based port and database credentials |
| **CORS** | `cors` `^2.8.5` | Cross-origin resource sharing middleware |

---

## 2. Project Directory & File Structure

```text
New folder/
├── .env                        # Active local environment variables (PORT, DB_* credentials)
├── .env.example                # Template for environment variables
├── package.json                # Project manifest, dependencies, and npm scripts
├── package-lock.json           # Locked dependency tree
├── README.md                   # Quickstart overview
├── DOCUMENTATION.md            # Complete technical & user documentation (this file)
├── server.js                   # Server entrypoint: initializes MySQL and binds HTTP port
├── public/
│   ├── index.html              # Single-page app shell, views, detail drawer, and modal forms
│   ├── styles.css              # Light/dark variables, responsive rules, and CSS animations
│   ├── app.js                  # Frontend controller, API client, and dynamic rendering
│   └── assets/
│       └── asra-logo.png       # Official ASRA institution logo banner
└── src/
    ├── app.js                  # Express app configuration, static serving, and route mounting
    ├── db/
    │   ├── pool.js             # MySQL connection pool factory
    │   ├── schema.sql          # DDL for database and 4 tables with FKs and indexes
    │   ├── seed.sql            # Baseline sample courses, students, grades, and attendance
    │   ├── initDb.js           # Reads schema.sql and seeds sample data if students table is empty
    │   └── importCsdStudents.js# Idempotent importer for 63 B.Tech CSD (II Year I Sem) students
    ├── routes/
    │   ├── dashboard.js        # Aggregate KPI, department, trend, and top-scholar analytics
    │   ├── students.js         # Student CRUD, filtering/sorting, and full detail dossier endpoint
    │   ├── attendance.js       # Single and transactional bulk roll-call upsert + history logs
    │   ├── academics.js        # Academic gradebook CRUD with automated grade calculation
    │   └── courses.js          # Course catalog listing, creation, and deletion
    └── utils/
        └── grades.js           # Grading scale bands and computeGrade() helper
```

### Key File Responsibilities

- **[server.js](server.js)**: Loads `.env`, calls `initDatabase({ seedIfEmpty: true })` (logging a warning rather than crashing if MySQL is temporarily unreachable), and starts Express on `process.env.PORT || 3000`.
- **[src/app.js](src/app.js)**: Mounts `cors()`, `express.json({ limit: '1mb' })`, `express.static('public')`, `/api/health`, the 5 API routers, SPA fallback (`*` returning `public/index.html` for non-`/api/` paths), and global error middleware.
- **[src/db/pool.js](src/db/pool.js)**: Configures `mysql2/promise` pool with `dateStrings: true` so MySQL `DATE` values return as clean `YYYY-MM-DD` strings without timezone shifts.
- **[src/db/initDb.js](src/db/initDb.js)**: Connects without selecting a DB first (`multipleStatements: true`), executes `schema.sql`, and runs `seed.sql` only when `students` count is `0`.
- **[src/db/importCsdStudents.js](src/db/importCsdStudents.js)**: Ensures `roll_number` exists on `students` (via `ALTER TABLE` if missing) and upserts all 63 CSD students (`24PT1A6701`–`24PT1A6763` excluding skipped `6709` & `6740`, plus lateral entries `25PT5A6701` & `25PT5A6702`).

---

## 3. Environment Configuration & Scripts

### `.env` Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `3000` | HTTP port for Express server |
| `DB_HOST` | `127.0.0.1` | MySQL server hostname or IP |
| `DB_PORT` | `3306` | MySQL TCP port |
| `DB_USER` | `root` | MySQL username |
| `DB_PASSWORD` | *(empty in `.env.example`)* | MySQL password |
| `DB_NAME` | `scholarsync_sms` | Target MySQL database name |

### `package.json` Scripts

| Script | Command | Purpose |
| :--- | :--- | :--- |
| `npm.cmd start` | `node server.js` | Starts the Express server |
| `npm.cmd run dev` | `node --watch server.js` | Starts with Node file-watch auto-restart |
| `npm.cmd run db:init` | `node src/db/initDb.js` | Creates schema and seeds baseline data if empty |

> **Windows PowerShell Note**: If PowerShell blocks `npm` with `PSSecurityException` (`npm.ps1 cannot be loaded`), use `npm.cmd` (e.g., `npm.cmd start`) or run `node server.js` directly.

---

## 4. Database Schema (`scholarsync_sms`)

All tables use `ENGINE=InnoDB` and `CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`.

### Entity Relationships

```text
students (1) ────────< (N) academic_records (N) >──────── (1) courses
   │                                                             │
   └──────────────────< (N) attendance (N) >─────────────────────┘
                               (course_id nullable; ON DELETE SET NULL)
```

### Table 1: `students`

| Column | Type | Constraints / Default | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `AUTO_INCREMENT PRIMARY KEY` | Surrogate primary key |
| `student_code` | `VARCHAR(24)` | `NOT NULL UNIQUE` | Institutional code or roll number |
| `roll_number` | `VARCHAR(30)` | `DEFAULT NULL`, indexed | Official university roll number (e.g., `24PT1A6701`) |
| `first_name` | `VARCHAR(80)` | `NOT NULL` | First name / surname token |
| `last_name` | `VARCHAR(80)` | `NOT NULL` | Remaining name tokens |
| `email` | `VARCHAR(150)` | `NOT NULL UNIQUE` | Student email (e.g., `24pt1a6701@avanthi.edu.in`) |
| `phone` | `VARCHAR(30)` | `DEFAULT NULL` | Contact phone |
| `date_of_birth` | `DATE` | `DEFAULT NULL` | Birth date (`YYYY-MM-DD`) |
| `gender` | `ENUM(...)` | `DEFAULT 'Prefer not to say'` | `'Male'`, `'Female'`, `'Non-Binary'`, `'Prefer not to say'` |
| `address` | `VARCHAR(255)` | `DEFAULT NULL` | Residential address |
| `guardian_name` | `VARCHAR(120)` | `DEFAULT NULL` | Parent / guardian name |
| `guardian_phone` | `VARCHAR(30)` | `DEFAULT NULL` | Parent / guardian phone |
| `department` | `VARCHAR(100)` | `NOT NULL`, indexed | e.g., `'CSD'`, `'Computer Science'`, `'Data Science'` |
| `program` | `VARCHAR(120)` | `NOT NULL` | e.g., `'B.Tech CSE (Data Science)'` |
| `semester` | `TINYINT UNSIGNED` | `NOT NULL DEFAULT 1` | Current semester (e.g., `3` for II Year I Sem) |
| `enrollment_date` | `DATE` | `NOT NULL` | Admission/enrollment date |
| `status` | `ENUM(...)` | `DEFAULT 'Active'`, indexed | `'Active'`, `'On Leave'`, `'Graduated'`, `'Probation'` |
| `avatar_color` | `VARCHAR(20)` | `NOT NULL DEFAULT '#6366f1'` | Hex color for initials badge |
| `notes` | `TEXT` | `DEFAULT NULL` | Advisor or batch notes |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Row creation time |
| `updated_at` | `TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` | Last update time |

**Indexes**: `idx_students_department`, `idx_students_status`, `idx_students_roll`, `idx_students_name (last_name, first_name)`.

### Table 2: `courses`

| Column | Type | Constraints / Default | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `AUTO_INCREMENT PRIMARY KEY` | Surrogate primary key |
| `course_code` | `VARCHAR(20)` | `NOT NULL UNIQUE` | Uppercase code (e.g., `CS301`) |
| `course_name` | `VARCHAR(150)` | `NOT NULL` | Course title |
| `department` | `VARCHAR(100)` | `NOT NULL`, indexed | Owning department |
| `credits` | `TINYINT UNSIGNED` | `NOT NULL DEFAULT 3` | Credit weight used in GPA calculation |
| `instructor` | `VARCHAR(120)` | `NOT NULL` | Faculty instructor name |
| `semester` | `TINYINT UNSIGNED` | `NOT NULL DEFAULT 1` | Target semester |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Creation timestamp |

### Table 3: `academic_records`

| Column | Type | Constraints / Default | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `AUTO_INCREMENT PRIMARY KEY` | Surrogate primary key |
| `student_id` | `INT` | `NOT NULL`, FK → `students.id` (`ON DELETE CASCADE`) | Student reference |
| `course_id` | `INT` | `NOT NULL`, FK → `courses.id` (`ON DELETE CASCADE`) | Course reference |
| `academic_term` | `VARCHAR(40)` | `NOT NULL` | e.g., `'Fall 2026'` |
| `internal_marks` | `DECIMAL(5,2)` | `NOT NULL DEFAULT 0.00` | Validated `0`–`40` |
| `external_marks` | `DECIMAL(5,2)` | `NOT NULL DEFAULT 0.00` | Validated `0`–`60` |
| `total_marks` | `DECIMAL(5,2)` | `NOT NULL DEFAULT 0.00` | Stored sum `internal_marks + external_marks` (MySQL 5.6 compatible) |
| `grade_letter` | `VARCHAR(4)` | `NOT NULL` | Computed (`A+` through `F`) |
| `grade_points` | `DECIMAL(3,2)` | `NOT NULL` | Computed (`4.00` down to `0.00`) |
| `remarks` | `VARCHAR(255)` | `DEFAULT NULL` | Faculty feedback |
| `recorded_at` | `TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` | Last update time |

**Unique Constraint**: `uq_student_course_term (student_id, course_id, academic_term)`.

### Table 4: `attendance`

| Column | Type | Constraints / Default | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `AUTO_INCREMENT PRIMARY KEY` | Surrogate primary key |
| `student_id` | `INT` | `NOT NULL`, FK → `students.id` (`ON DELETE CASCADE`) | Student reference |
| `course_id` | `INT` | `DEFAULT NULL`, FK → `courses.id` (`ON DELETE SET NULL`) | `NULL` = General Daily Attendance |
| `attendance_date` | `DATE` | `NOT NULL`, indexed | Session date (`YYYY-MM-DD`) |
| `status` | `ENUM(...)` | `DEFAULT 'Present'` | `'Present'`, `'Absent'`, `'Late'`, `'Excused'` |
| `remarks` | `VARCHAR(255)` | `DEFAULT NULL` | Optional attendance note |
| `marked_at` | `TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` | Last mark time |

**Unique Constraint**: `uq_student_date_course (student_id, attendance_date, course_id)`. Because SQL `NULL` values are distinct in `UNIQUE` indexes, `upsertAttendanceEntry()` in `src/routes/attendance.js` deletes any prior `course_id IS NULL` row for that `(student_id, attendance_date)` before inserting when `course_id` is `NULL`.

---

## 5. Business Logic & Calculations

### Grading Scale (`src/utils/grades.js`)

`computeGrade(internalMarks, externalMarks)` clamps `total = internal + external` to `[0, 100]` and maps against `GRADE_SCALE`:

| Total Marks | Grade Letter | Grade Points |
| :--- | :--- | :--- |
| `>= 90` | `A+` | `4.00` |
| `>= 85` | `A` | `4.00` |
| `>= 80` | `A-` | `3.70` |
| `>= 75` | `B+` | `3.30` |
| `>= 70` | `B` | `3.00` |
| `>= 65` | `B-` | `2.70` |
| `>= 60` | `C+` | `2.30` |
| `>= 55` | `C` | `2.00` |
| `>= 50` | `C-` | `1.70` |
| `>= 40` | `D` | `1.00` |
| `< 40` | `F` | `0.00` |

### Credit-Weighted GPA

Calculated across `academic_records` joined with `courses`:

$$\text{GPA} = \frac{\sum (\text{grade\_points} \times \text{credits})}{\sum \text{credits}}$$

### Attendance Percentage & Standing Rules

- **Attendance Rate**:
  $$\text{Attendance \%} = \frac{\text{Present} + \text{Late} + \text{Excused}}{\text{Total Marked Sessions}} \times 100$$
- **Automated Standing Insights** (inside Student Details → **Insights & Actions** tab):
  - **Dean's Honor Roll Eligible**: `gpa >= 3.70` and `coursesCount > 0`
  - **Academic Advisory Review Recommended**: `0 < gpa < 2.20`
  - **Attendance Threshold Alert**: `attendanceSummary.total > 0` and `rate < 75%`

---

## 6. Complete REST API Reference

All endpoints return JSON (`Content-Type: application/json`) and use standard HTTP status codes (`200`, `201`, `400`, `404`, `409`, `500`).

### Health Check

- **`GET /api/health`**
  - Executes `SELECT 1` against MySQL.
  - **200 OK**: `{ "ok": true, "database": "connected" }`
  - **500 Error**: `{ "ok": false, "error": "..." }`

### Dashboard Analytics (`src/routes/dashboard.js`)

- **`GET /api/dashboard`**
  - Returns:
    - `summary`: `{ totalStudents, activeStudents, onLeaveStudents, probationStudents, graduatedStudents, avgGpa, avgScore, totalEnrollments, totalCourses, overallAttendanceRate, attendanceBreakdown: { present, late, absent, total } }`
    - `departments`: Array of `{ department, studentCount, avgGpa }`
    - `attendanceTrend`: Up to last 7 recorded dates (`{ date, total, present, late, absent, excused }`) ordered chronologically
    - `topStudents`: Top 5 students with at least 1 academic record, ordered by `gpa DESC, attendanceRate DESC`

### Students (`src/routes/students.js`)

- **`GET /api/students`**
  - Query params: `q` (matches `student_code`, `roll_number`, `first_name`, `last_name`, full name, `email`, `program`), `department`, `status`, `semester`, `sort` (`recent`, `name`, `gpa`, `attendance`, `code`).
  - Returns `{ students: [...] }` enriched with `coursesCount`, `totalCredits`, `gpa`, `avgMarks`, `totalAttendance`, and `attendanceRate`.
- **`GET /api/students/:id`**
  - Returns the complete student dossier: `{ student, academicSummary, academics, attendanceSummary, attendanceRecords }` (up to 40 latest attendance rows).
- **`POST /api/students`**
  - Required body fields: `first_name`, `last_name`, `email`, `department`, `program`.
  - Optional: `student_code` (auto-generates `STU-2026-XXX` if both `student_code` and `roll_number` are blank), `roll_number`, `phone`, `date_of_birth`, `gender`, `address`, `guardian_name`, `guardian_phone`, `semester`, `enrollment_date`, `status`, `avatar_color`, `notes`.
  - Returns `201` `{ student }`, or `409` on duplicate `student_code`/`email`.
- **`PUT /api/students/:id`**
  - Updates an existing student record. Returns `404` if missing, `409` on duplicate ID/email.
- **`DELETE /api/students/:id`**
  - Deletes a student and cascades to `academic_records` and `attendance`.

### Attendance (`src/routes/attendance.js`)

- **`GET /api/attendance`**
  - Query params: `date`, `student_id`, `course_id`, `status`, `department`.
  - Returns `{ records, summary: { total, present, late, absent, excused } }` (limit 200 rows, newest date first).
- **`POST /api/attendance`**
  - Body: `{ student_id, course_id?, attendance_date, status, remarks? }`. Upserts single attendance entry.
- **`POST /api/attendance/bulk`**
  - Body: `{ attendance_date, course_id?, entries: [{ student_id, status, remarks? }] }`.
  - Runs inside a MySQL transaction (`beginTransaction` / `commit` / `rollback`).
- **`DELETE /api/attendance/:id`**
  - Removes a single attendance log entry.

### Academics & Grades (`src/routes/academics.js`)

- **`GET /api/academics`**
  - Query params: `student_id`, `course_id`, `term`, `department`, `q`.
  - Returns `{ records }` joined with student and course details.
- **`POST /api/academics`**
  - Required: `student_id`, `course_id`, `academic_term`, `internal_marks` (`0–40`), `external_marks` (`0–60`).
  - Automatically computes `total_marks`, `grade_letter`, and `grade_points`, and upserts on `(student_id, course_id, academic_term)`.
- **`PUT /api/academics/:id`**
  - Updates marks/term/remarks and recomputes grade fields.
- **`DELETE /api/academics/:id`**
  - Deletes an academic record.

### Courses (`src/routes/courses.js`)

- **`GET /api/courses`**
  - Optional query param: `department`. Returns `{ courses }` with `enrolledCount` and `avgMarks`.
- **`POST /api/courses`**
  - Required: `course_code`, `course_name`, `department`, `instructor`. Optional: `credits` (default `3`), `semester` (default `1`).
- **`DELETE /api/courses/:id`**
  - Deletes a course (cascades to `academic_records`, sets `attendance.course_id` to `NULL`).

---

## 7. Frontend Architecture, Views & Animations

### Application State (`public/app.js`)

The frontend wraps all logic in an IIFE with centralized `state`:
- `activeView`: `'overview' | 'students' | 'attendance' | 'academics' | 'courses'`
- `studentLayout`: `'table' | 'cards'`
- `students`, `courses`, `academics`, `attendanceLog`
- `rollCallDraft`: In-memory map `{ [studentId]: { status, remarks } }` synced to the Daily Attendance list
- `currentDossier` & `currentDossierTab`: Currently open Student Details drawer data and active tab (`'profile' | 'academics' | 'attendance' | 'insights'`)

### UI Views

1. **Academic Overview (`#view-overview`)**:
   - 4 animated KPI cards (`Total Enrolled Students`, `Cumulative Mean GPA`, `Attendance Rate`, `Active Courses`) using `requestAnimationFrame` cubic-eased count-up animations (`animateValue()`).
   - **Department Enrollment & GPA** animated horizontal progress bars.
   - **Recent Attendance Pulse** stacked vertical bars (`Present`, `Late`, `Excused`, `Absent`).
   - **Top Performing Scholars** clickable cards opening the Student Details drawer.
2. **Student Directory (`#view-students`)**:
   - Debounced live search (`220ms`), department filter (including `CSD`), status filter, sort selector (`Recently Added`, `Name (A–Z)`, `Highest GPA`, `Attendance %`, `Roll No / Student ID`).
   - Toggle between **Table** and **Cards** views.
   - **Export CSV** client-side download (`scholarsync-students-YYYY-MM-DD.csv`).
3. **Attendance Manager (`#view-attendance`)**:
   - **Daily Attendance** panel sorted by Roll Number (`sort=code`), supporting Date selection, optional Course scope, Department filter, **Mark All Present**, individual tactile status buttons (`Present`, `Late`, `Absent`, `Excused`), per-student remarks, and **Save Attendance** bulk transaction.
   - **Attendance History Log** with live `P / L / A` summary pills, status/course filters, and entry deletion.
4. **Academics & Gradebook (`#view-academics`)**:
   - Filterable grade table with progress bars for total marks (`/100`) and color-coded grade pills.
   - **Record Academic Grade** modal with real-time `computeClientGradePreview()` showing computed Total Marks and Letter Grade as marks are typed.
5. **Courses Catalog (`#view-courses`)**:
   - Department-filtered course cards displaying course code, instructor, semester, credits, enrolled count, and class average bar.
6. **Student Details Drawer (`#studentDrawer`)**:
   - Slide-over drawer with animated SVG radial rings (`stroke-dashoffset` transition) for **Cumulative GPA** and **Attendance Rate**, plus 4 sub-tabs:
     - **Profile & Guardian** (Roll Number, Student Code, Email, Phone, Program, Enrollment Date, DOB, Gender, Guardian info, Address, Advisor Notes)
     - **Academic Transcript** (course breakdown + inline `+ Add / Update Grade`)
     - **Attendance Log** (status summary pills + chronological history)
     - **Insights & Actions** (automated standing alerts + one-click Today's Quick Attendance buttons)

### Animations, Theme & Security

- **CSS Keyframes (`public/styles.css`)**: `viewEnter`, `staggerRise`, `staggerFade`, `slideDownFade`, `pulseRing` (live MySQL indicator), `toastIn`, `toastOut`, and `shimmer` (skeleton loaders).
- **Theme Toggle**: Switches `data-theme="light" | "dark"` on `<html>` and persists selection in `localStorage` (`scholarsync-theme`).
- **XSS Protection**: All dynamic values interpolated into HTML templates pass through `escapeHtml()`.

---

## 8. Common Workflows

### Running the Application

```powershell
cd "C:\Users\parthiv kumar\OneDrive\Desktop\New folder"
npm.cmd run db:init   # Creates schema and seeds demo data if students table is empty
npm.cmd start         # Starts server on http://localhost:3000
```

### Importing / Updating the 63 CSD Students

```powershell
cd "C:\Users\parthiv kumar\OneDrive\Desktop\New folder"
node src/db/importCsdStudents.js
```

### Taking Daily Attendance for CSD

1. Open **Attendance** in the sidebar (or click **Attendance** in the top bar).
2. Select the **Date**, leave **Course** on `General Daily Attendance` (or pick a course), and set **Department** to `CSD`.
3. Click **Mark All Present**, mark only absentees/late arrivals, add optional remarks, and click **Save Attendance**.

---

## 9. Troubleshooting

| Issue | Cause | Resolution |
| :--- | :--- | :--- |
| `npm.ps1 cannot be loaded` | Windows PowerShell Execution Policy restricts `.ps1` scripts | Use `npm.cmd start` / `node server.js`, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `Access denied for user 'root'@'localhost'` | Missing or incorrect `DB_PASSWORD` in `.env` | Set the correct `DB_USER` and `DB_PASSWORD` in `.env`, then restart the server |
| Old UI labels appear after updates | Browser cached `index.html` or `app.js` | Perform a hard refresh (`Ctrl + Shift + R` or `Ctrl + F5`) |
| `GENERATED ALWAYS AS` SQL error | Older MySQL (`< 5.7.6`, e.g., `5.6.26`) | Already resolved: `total_marks` uses a standard `DECIMAL(5,2)` column computed by the backend and seed scripts |
