# Rollbook — Student Management System

A student management system with a registrar's-ledger design theme: navy sidebar,
brass accents, ruled tables, and stamp-style grade badges.

## Features
- Dashboard with live stats
- Students — add / edit / delete / search
- Courses — add / edit / delete, auto enrolled-count
- Grades — add / edit / delete, auto grade calculation from score
- Attendance — date-wise Present / Late / Absent marking
- Reports — course average chart, grade distribution chart, attendance trend chart
- Login / Logout (demo credentials: `admin` / `admin123`)
- Data persists in the browser via `localStorage`

## Setup

```bash
npm install
npm run dev
```

Then open the printed local URL (usually `http://localhost:5173`) in your browser.

## Build for production

```bash
npm run build
npm run preview
```

## Notes
- Login is a simple client-side demo check (hardcoded credentials in `src/App.jsx`,
  `ADMIN_USER` / `ADMIN_PASS`). It is **not** secure for real deployment — for a real
  app you'd verify credentials against a backend/server.
- All data (students, courses, grades, attendance, session) is stored in the browser's
  `localStorage`, so it's per-browser and will reset if storage is cleared.
