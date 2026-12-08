# ASRA Attendance System

A full-stack Student Management, Attendance, and Academic Tracking web application built for **Avanthi's Scientific Technological & Research Academy (ASRA)** using **HTML, CSS, JavaScript, Node.js (Express), and MySQL**.

For complete technical, database, API, and UI documentation, see **[DOCUMENTATION.md](DOCUMENTATION.md)**.

## Quick Start

1. **Install dependencies**:
   ```powershell
   npm.cmd install
   ```

2. **Configure MySQL credentials** in `.env` (copied from `.env.example`):
   ```env
   PORT=3000
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=scholarsync_sms
   ```

3. **Initialize MySQL schema & seed data**:
   ```powershell
   npm.cmd run db:init
   ```
   *(To import the 63 B.Tech CSD students and roll numbers: `node src/db/importCsdStudents.js`)*

4. **Start the server**:
   ```powershell
   npm.cmd start
   ```
   Open `http://localhost:3000` in your browser.
