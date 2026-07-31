import React, { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard, Users, BookOpen, GraduationCap, CalendarCheck, BarChart3,
  Plus, Pencil, Trash2, X, Search, ChevronLeft, ChevronRight
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from "recharts";

/* ---------- local persistence (browser localStorage) ---------- */
const storage = {
  async get(key) {
    const v = window.localStorage.getItem(key);
    if (v === null) throw new Error("not found");
    return { key, value: v };
  },
  async set(key, value) {
    window.localStorage.setItem(key, value);
    return { key, value };
  },
};

/* ---------- design tokens ---------- */
const COLORS = {
  navy: "#16223E",
  navyLight: "#22335A",
  paper: "#F3F1E9",
  paperDark: "#EAE6D8",
  rule: "#D9D2BC",
  ink: "#2A2A28",
  blue: "#2C4C7C",
  brass: "#B8912F",
  red: "#A13D3D",
  green: "#3F6B4A",
  amber: "#B5741E",
};

const GRADE_COLORS = { A: COLORS.green, B: COLORS.blue, C: COLORS.amber, D: COLORS.amber, F: COLORS.red };

function computeGrade(score) {
  const s = Number(score);
  if (s >= 90) return "A";
  if (s >= 80) return "B";
  if (s >= 70) return "C";
  if (s >= 60) return "D";
  return "F";
}

function uid(prefix) {
  return prefix + Math.random().toString(36).slice(2, 8);
}

const seedStudents = [
  { id: "S1001", name: "Alice Johnson", email: "alice.johnson@school.edu", course: "Computer Science", year: "1st Year", gpa: 7.16, status: "Active" },
  { id: "S1002", name: "Brian Smith", email: "brian.smith@school.edu", course: "Mathematics", year: "2nd Year", gpa: 6.36, status: "Active" },
  { id: "S1003", name: "Clara Davis", email: "clara.davis@school.edu", course: "English Lit", year: "3rd Year", gpa: 6.78, status: "Active" },
  { id: "S1004", name: "David Lee", email: "david.lee@school.edu", course: "Physics", year: "4th Year", gpa: 7.02, status: "Inactive" },
];
const seedCourses = [
  { id: uid("C"), name: "Computer Science", instructor: "Dr. Rina Kapoor", credits: 4 },
  { id: uid("C"), name: "Mathematics", instructor: "Dr. Alan Mehta", credits: 3 },
  { id: uid("C"), name: "English Lit", instructor: "Prof. Sara Iyer", credits: 3 },
  { id: uid("C"), name: "Physics", instructor: "Dr. Vikram Rao", credits: 4 },
];
const seedGrades = [
  { id: uid("G"), studentId: "S1001", course: "Computer Science", assignment: "Midterm", score: 88, date: "2026-03-12" },
  { id: uid("G"), studentId: "S1002", course: "Mathematics", assignment: "Quiz 1", score: 72, date: "2026-03-10" },
  { id: uid("G"), studentId: "S1003", course: "English Lit", assignment: "Essay", score: 91, date: "2026-03-08" },
  { id: uid("G"), studentId: "S1004", course: "Physics", assignment: "Lab Report", score: 58, date: "2026-03-05" },
];
const seedAttendance = [];

/* ---------- reusable bits ---------- */
function Stamp({ text, color, size = 56 }) {
  return (
    <span
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        width: size, height: size, borderRadius: "50%",
        border: `2.5px dashed ${color}`, color, fontFamily: "'Spectral', serif",
        fontWeight: 700, fontSize: size * 0.36, transform: "rotate(-8deg)",
        letterSpacing: 1, background: "transparent", flexShrink: 0,
      }}
    >
      {text}
    </span>
  );
}

function PillStamp({ text, color }) {
  return (
    <span
      style={{
        display: "inline-block", border: `1.5px solid ${color}`, color,
        borderRadius: 3, padding: "2px 10px", fontFamily: "'JetBrains Mono', monospace",
        fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", transform: "rotate(-3deg)",
        textTransform: "uppercase",
      }}
    >
      {text}
    </span>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(22,34,62,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16 }}
      onClick={onClose}
    >
      <div
        style={{ background: COLORS.paper, borderRadius: 4, width: "100%", maxWidth: 460, border: `1px solid ${COLORS.rule}`, boxShadow: "0 20px 50px rgba(0,0,0,0.35)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: `1px solid ${COLORS.rule}` }}>
          <h3 style={{ fontFamily: "'Spectral', serif", fontSize: 19, fontWeight: 600, color: COLORS.navy, margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: COLORS.ink }}>
            <X size={18} />
          </button>
        </div>
        <div style={{ padding: 20 }}>{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: COLORS.blue, marginBottom: 5 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "8px 10px", border: `1px solid ${COLORS.rule}`, borderRadius: 3,
  background: "#fff", fontFamily: "'Inter', sans-serif", fontSize: 14, color: COLORS.ink,
  outline: "none", boxSizing: "border-box",
};

function Button({ children, onClick, variant = "primary", icon: Icon, style = {} }) {
  const base = {
    display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px",
    borderRadius: 3, fontSize: 13, fontWeight: 600, cursor: "pointer", border: "none",
    fontFamily: "'Inter', sans-serif", letterSpacing: "0.02em",
  };
  const variants = {
    primary: { background: COLORS.navy, color: "#fff" },
    ghost: { background: "transparent", color: COLORS.blue, border: `1px solid ${COLORS.blue}` },
    danger: { background: "transparent", color: COLORS.red, border: `1px solid ${COLORS.red}` },
  };
  return (
    <button onClick={onClick} style={{ ...base, ...variants[variant], ...style }}>
      {Icon && <Icon size={14} />} {children}
    </button>
  );
}

/* ---------- main ---------- */
const ADMIN_USER = "admin";
const ADMIN_PASS = "admin123";

export default function App() {
  const [ready, setReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [view, setView] = useState("dashboard");
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [grades, setGrades] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const load = async (key, seed) => {
          try {
            const r = await storage.get(key);
            return r ? JSON.parse(r.value) : seed;
          } catch {
            return seed;
          }
        };
        const [s, c, g, a, session] = await Promise.all([
          load("rollbook:students", seedStudents),
          load("rollbook:courses", seedCourses),
          load("rollbook:grades", seedGrades),
          load("rollbook:attendance", seedAttendance),
          load("rollbook:session", { loggedIn: false }),
        ]);
        setStudents(s); setCourses(c); setGrades(g); setAttendance(a);
        setIsLoggedIn(!!session.loggedIn);
      } catch (e) {
        setError("Could not load saved data — starting fresh.");
        setStudents(seedStudents); setCourses(seedCourses); setGrades(seedGrades); setAttendance(seedAttendance);
      }
      setReady(true);
    })();
  }, []);

  const handleLogin = async () => {
    try { await storage.set("rollbook:session", JSON.stringify({ loggedIn: true })); } catch {}
    setIsLoggedIn(true);
  };
  const handleLogout = async () => {
    try { await storage.set("rollbook:session", JSON.stringify({ loggedIn: false })); } catch {}
    setIsLoggedIn(false);
    setView("dashboard");
  };

  const persist = async (key, value) => {
    try {
      const result = await storage.set(key, JSON.stringify(value));
      if (!result) throw new Error("empty result");
      setError("");
    } catch {
      setError("Save failed — your last change may not persist. Try again.");
    }
  };

  const updateStudents = (list) => { setStudents(list); persist("rollbook:students", list); };
  const updateCourses = (list) => { setCourses(list); persist("rollbook:courses", list); };
  const updateGrades = (list) => { setGrades(list); persist("rollbook:grades", list); };
  const updateAttendance = (list) => { setAttendance(list); persist("rollbook:attendance", list); };

  const nav = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "students", label: "Students", icon: Users },
    { key: "courses", label: "Courses", icon: BookOpen },
    { key: "grades", label: "Grades", icon: GraduationCap },
    { key: "attendance", label: "Attendance", icon: CalendarCheck },
    { key: "reports", label: "Reports", icon: BarChart3 },
  ];

  if (!ready) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 400, fontFamily: "'Inter', sans-serif", color: COLORS.navy }}>
        Opening the rollbook…
      </div>
    );
  }

  if (!isLoggedIn) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: COLORS.paper, color: COLORS.ink, minHeight: 600, display: "flex", borderRadius: 6, overflow: "hidden", border: `1px solid ${COLORS.rule}` }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Spectral:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap');
        * { box-sizing: border-box; }
        .rb-row:hover { background: ${COLORS.paperDark}; }
        .rb-navitem:hover { background: rgba(255,255,255,0.06); }
        table.rb-ledger { border-collapse: collapse; width: 100%; }
        table.rb-ledger th { text-align: left; font-size: 11px; letter-spacing: 0.07em; text-transform: uppercase; color: ${COLORS.blue}; font-weight: 700; padding: 10px 14px; border-bottom: 2px solid ${COLORS.navy}; }
        table.rb-ledger td { padding: 12px 14px; border-bottom: 1px solid ${COLORS.rule}; font-size: 13.5px; }
        ::selection { background: ${COLORS.brass}; color: #fff; }
      `}</style>

      {/* sidebar */}
      <div style={{ width: 210, background: COLORS.navy, color: "#EDEAE0", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <div style={{ padding: "22px 18px 16px", borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
          <div style={{ fontFamily: "'Spectral', serif", fontSize: 22, fontWeight: 700, color: "#fff", lineHeight: 1 }}>Rollbook</div>
          <div style={{ fontSize: 10.5, letterSpacing: "0.12em", textTransform: "uppercase", color: COLORS.brass, marginTop: 5 }}>Registrar's Ledger</div>
        </div>
        <div style={{ padding: "12px 8px", flex: 1 }}>
          {nav.map((n) => {
            const active = view === n.key;
            const Icon = n.icon;
            return (
              <div
                key={n.key}
                className="rb-navitem"
                onClick={() => setView(n.key)}
                style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", margin: "2px 0",
                  borderRadius: 3, cursor: "pointer", fontSize: 13.5, fontWeight: 500,
                  background: active ? COLORS.brass : "transparent",
                  color: active ? COLORS.navy : "#D9D5C4",
                  borderLeft: active ? `3px solid #fff` : "3px solid transparent",
                }}
              >
                <Icon size={16} /> {n.label}
              </div>
            );
          })}
        </div>
        <div style={{ padding: "14px 18px", borderTop: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: COLORS.brass, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Spectral', serif", fontWeight: 700, color: COLORS.navy, flexShrink: 0 }}>A</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: "#fff" }}>Admin User</div>
              <div style={{ fontSize: 10.5, color: "#A8A48F" }}>Registrar</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Log out"
            style={{ background: "none", border: `1px solid rgba(255,255,255,0.25)`, borderRadius: 3, color: "#D9D5C4", padding: "5px 8px", fontSize: 11, cursor: "pointer", flexShrink: 0 }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* main content */}
      <div style={{ flex: 1, padding: 28, overflowX: "auto" }}>
        {error && (
          <div style={{ marginBottom: 16, padding: "8px 12px", border: `1px solid ${COLORS.red}`, color: COLORS.red, fontSize: 12.5, borderRadius: 3, background: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <span>{error}</span>
            <X size={14} style={{ cursor: "pointer", flexShrink: 0 }} onClick={() => setError("")} />
          </div>
        )}
        {view === "dashboard" && <Dashboard students={students} courses={courses} grades={grades} attendance={attendance} />}
        {view === "students" && <Students students={students} courses={courses} update={updateStudents} />}
        {view === "courses" && <Courses courses={courses} students={students} update={updateCourses} />}
        {view === "grades" && <Grades grades={grades} students={students} courses={courses} update={updateGrades} />}
        {view === "attendance" && <Attendance students={students} attendance={attendance} update={updateAttendance} />}
        {view === "reports" && <Reports students={students} courses={courses} grades={grades} attendance={attendance} />}
      </div>
    </div>
  );
}

/* ---------- Login ---------- */
function LoginScreen({ onLogin }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");

  const submit = () => {
    if (user.trim() === ADMIN_USER && pass === ADMIN_PASS) {
      setErr("");
      onLogin();
    } else {
      setErr("Incorrect username or password.");
    }
  };

  return (
    <div style={{ minHeight: 500, display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.navy, borderRadius: 6, padding: 24 }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Spectral:wght@600;700&family=Inter:wght@400;500;600&display=swap');`}</style>
      <div style={{ width: "100%", maxWidth: 340, background: COLORS.paper, borderRadius: 4, border: `1px solid ${COLORS.rule}`, padding: "32px 28px", borderTop: `4px solid ${COLORS.brass}` }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontFamily: "'Spectral', serif", fontSize: 26, fontWeight: 700, color: COLORS.navy }}>Rollbook</div>
          <div style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: COLORS.brass, marginTop: 4 }}>Registrar's Ledger</div>
        </div>
        <Field label="Username">
          <input style={inputStyle} value={user} onChange={(e) => setUser(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} autoFocus />
        </Field>
        <Field label="Password">
          <input type="password" style={inputStyle} value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} />
        </Field>
        {err && <div style={{ color: COLORS.red, fontSize: 12.5, marginBottom: 12 }}>{err}</div>}
        <Button onClick={submit} style={{ width: "100%", justifyContent: "center" }}>Sign In</Button>
        <div style={{ fontSize: 11, color: "#8A8674", marginTop: 16, textAlign: "center" }}>
          Demo credentials — admin / admin123
        </div>
      </div>
    </div>
  );
}

/* ---------- Dashboard ---------- */
function Dashboard({ students, courses, grades, attendance }) {
  const activeStudents = students.filter((s) => s.status === "Active").length;
  const avgGpa = students.length ? (students.reduce((a, s) => a + Number(s.gpa || 0), 0) / students.length).toFixed(2) : "—";
  const today = new Date().toISOString().slice(0, 10);
  const todaysRecords = attendance.filter((a) => a.date === today);
  const attendanceRate = todaysRecords.length ? Math.round((todaysRecords.filter((a) => a.status === "Present").length / todaysRecords.length) * 100) : null;

  const cards = [
    { label: "Total Students", value: students.length },
    { label: "Active Enrollments", value: activeStudents },
    { label: "Courses Offered", value: courses.length },
    { label: "Average GPA", value: avgGpa },
  ];

  const recent = [...grades].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);

  return (
    <div>
      <PageHeader title="Dashboard" subtitle={`Ledger opened ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 28 }}>
        {cards.map((c) => (
          <div key={c.label} style={{ background: "#fff", border: `1px solid ${COLORS.rule}`, borderTop: `3px solid ${COLORS.brass}`, borderRadius: 3, padding: "16px 18px" }}>
            <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: COLORS.blue, fontWeight: 700, marginBottom: 8 }}>{c.label}</div>
            <div style={{ fontFamily: "'Spectral', serif", fontSize: 30, fontWeight: 700, color: COLORS.navy }}>{c.value}</div>
          </div>
        ))}
        <div style={{ background: "#fff", border: `1px solid ${COLORS.rule}`, borderTop: `3px solid ${COLORS.brass}`, borderRadius: 3, padding: "16px 18px" }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: COLORS.blue, fontWeight: 700, marginBottom: 8 }}>Attendance Today</div>
          <div style={{ fontFamily: "'Spectral', serif", fontSize: 30, fontWeight: 700, color: COLORS.navy }}>{attendanceRate === null ? "—" : `${attendanceRate}%`}</div>
        </div>
      </div>

      <SectionLabel>Recent Entries</SectionLabel>
      <table className="rb-ledger">
        <thead><tr><th>Student</th><th>Course</th><th>Assignment</th><th>Score</th><th>Grade</th><th>Date</th></tr></thead>
        <tbody>
          {recent.map((g) => {
            const st = students.find((s) => s.id === g.studentId);
            const grade = computeGrade(g.score);
            return (
              <tr key={g.id} className="rb-row">
                <td>{st ? st.name : g.studentId}</td>
                <td>{g.course}</td>
                <td>{g.assignment}</td>
                <td style={{ fontFamily: "'JetBrains Mono', monospace" }}>{g.score}%</td>
                <td><PillStamp text={grade} color={GRADE_COLORS[grade]} /></td>
                <td style={{ fontFamily: "'JetBrains Mono', monospace", color: "#7A7666" }}>{g.date}</td>
              </tr>
            );
          })}
          {recent.length === 0 && <tr><td colSpan={6} style={{ color: "#8A8674" }}>No grade entries yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 22, borderBottom: `2px solid ${COLORS.navy}`, paddingBottom: 14 }}>
      <div>
        <h1 style={{ fontFamily: "'Spectral', serif", fontSize: 26, fontWeight: 700, color: COLORS.navy, margin: 0 }}>{title}</h1>
        {subtitle && <div style={{ fontSize: 12.5, color: "#8A8674", marginTop: 4 }}>{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}
function SectionLabel({ children }) {
  return <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: COLORS.blue, marginBottom: 10 }}>{children}</div>;
}

/* ---------- Students ---------- */
function Students({ students, courses, update }) {
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null); // {mode, data}

  const filtered = students.filter((s) => (s.name + s.email + s.course).toLowerCase().includes(query.toLowerCase()));

  const openAdd = () => setModal({ mode: "add", data: { id: uid("S"), name: "", email: "", course: courses[0]?.name || "", year: "1st Year", gpa: "", status: "Active" } });
  const openEdit = (s) => setModal({ mode: "edit", data: { ...s } });
  const remove = (id) => update(students.filter((s) => s.id !== id));

  const save = () => {
    const d = modal.data;
    if (!d.name.trim()) return;
    if (modal.mode === "add") update([...students, d]);
    else update(students.map((s) => (s.id === d.id ? d : s)));
    setModal(null);
  };

  return (
    <div>
      <PageHeader title="Students" subtitle={`${students.length} enrolled overall`} action={<Button icon={Plus} onClick={openAdd}>Add Student</Button>} />
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, maxWidth: 320 }}>
        <div style={{ position: "relative", flex: 1 }}>
          <Search size={14} style={{ position: "absolute", left: 10, top: 10, color: "#8A8674" }} />
          <input style={{ ...inputStyle, paddingLeft: 30 }} placeholder="Search students…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>
      <table className="rb-ledger">
        <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Course</th><th>Year</th><th>GPA</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {filtered.map((s) => (
            <tr key={s.id} className="rb-row">
              <td style={{ fontFamily: "'JetBrains Mono', monospace", color: "#7A7666" }}>{s.id}</td>
              <td style={{ fontWeight: 600 }}>{s.name}</td>
              <td style={{ color: "#5C5848" }}>{s.email}</td>
              <td>{s.course}</td>
              <td>{s.year}</td>
              <td style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: COLORS.blue }}>{s.gpa}</td>
              <td><PillStamp text={s.status} color={s.status === "Active" ? COLORS.green : "#8A8674"} /></td>
              <td>
                <div style={{ display: "flex", gap: 6 }}>
                  <Button variant="ghost" icon={Pencil} onClick={() => openEdit(s)} style={{ padding: "5px 8px" }} />
                  <Button variant="danger" icon={Trash2} onClick={() => remove(s.id)} style={{ padding: "5px 8px" }} />
                </div>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={8} style={{ color: "#8A8674" }}>No students match.</td></tr>}
        </tbody>
      </table>

      {modal && (
        <Modal title={modal.mode === "add" ? "Add Student" : "Edit Student"} onClose={() => setModal(null)}>
          <Field label="Full Name"><input style={inputStyle} value={modal.data.name} onChange={(e) => setModal({ ...modal, data: { ...modal.data, name: e.target.value } })} /></Field>
          <Field label="Email"><input style={inputStyle} value={modal.data.email} onChange={(e) => setModal({ ...modal, data: { ...modal.data, email: e.target.value } })} /></Field>
          <Field label="Course">
            <select style={inputStyle} value={modal.data.course} onChange={(e) => setModal({ ...modal, data: { ...modal.data, course: e.target.value } })}>
              {courses.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Year">
            <select style={inputStyle} value={modal.data.year} onChange={(e) => setModal({ ...modal, data: { ...modal.data, year: e.target.value } })}>
              {["1st Year", "2nd Year", "3rd Year", "4th Year"].map((y) => <option key={y}>{y}</option>)}
            </select>
          </Field>
          <Field label="GPA"><input type="number" step="0.01" style={inputStyle} value={modal.data.gpa} onChange={(e) => setModal({ ...modal, data: { ...modal.data, gpa: e.target.value } })} /></Field>
          <Field label="Status">
            <select style={inputStyle} value={modal.data.status} onChange={(e) => setModal({ ...modal, data: { ...modal.data, status: e.target.value } })}>
              <option>Active</option><option>Inactive</option>
            </select>
          </Field>
          <Button onClick={save}>Save Entry</Button>
        </Modal>
      )}
    </div>
  );
}

/* ---------- Courses ---------- */
function Courses({ courses, students, update }) {
  const [modal, setModal] = useState(null);
  const openAdd = () => setModal({ mode: "add", data: { id: uid("C"), name: "", instructor: "", credits: 3 } });
  const openEdit = (c) => setModal({ mode: "edit", data: { ...c } });
  const remove = (id) => update(courses.filter((c) => c.id !== id));
  const save = () => {
    const d = modal.data;
    if (!d.name.trim()) return;
    if (modal.mode === "add") update([...courses, d]);
    else update(courses.map((c) => (c.id === d.id ? d : c)));
    setModal(null);
  };

  return (
    <div>
      <PageHeader title="Courses" subtitle={`${courses.length} offered this term`} action={<Button icon={Plus} onClick={openAdd}>Add Course</Button>} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
        {courses.map((c) => {
          const enrolled = students.filter((s) => s.course === c.name).length;
          return (
            <div key={c.id} style={{ background: "#fff", border: `1px solid ${COLORS.rule}`, borderRadius: 3, padding: 16, position: "relative" }}>
              <div style={{ position: "absolute", top: 12, right: 12, display: "flex", gap: 5 }}>
                <Pencil size={13} style={{ cursor: "pointer", color: COLORS.blue }} onClick={() => openEdit(c)} />
                <Trash2 size={13} style={{ cursor: "pointer", color: COLORS.red }} onClick={() => remove(c.id)} />
              </div>
              <div style={{ fontFamily: "'Spectral', serif", fontWeight: 700, fontSize: 17, color: COLORS.navy, marginBottom: 6 }}>{c.name}</div>
              <div style={{ fontSize: 12.5, color: "#5C5848", marginBottom: 10 }}>{c.instructor}</div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#8A8674", borderTop: `1px dashed ${COLORS.rule}`, paddingTop: 8 }}>
                <span>{c.credits} credits</span>
                <span>{enrolled} enrolled</span>
              </div>
            </div>
          );
        })}
      </div>

      {modal && (
        <Modal title={modal.mode === "add" ? "Add Course" : "Edit Course"} onClose={() => setModal(null)}>
          <Field label="Course Name"><input style={inputStyle} value={modal.data.name} onChange={(e) => setModal({ ...modal, data: { ...modal.data, name: e.target.value } })} /></Field>
          <Field label="Instructor"><input style={inputStyle} value={modal.data.instructor} onChange={(e) => setModal({ ...modal, data: { ...modal.data, instructor: e.target.value } })} /></Field>
          <Field label="Credits"><input type="number" style={inputStyle} value={modal.data.credits} onChange={(e) => setModal({ ...modal, data: { ...modal.data, credits: e.target.value } })} /></Field>
          <Button onClick={save}>Save Entry</Button>
        </Modal>
      )}
    </div>
  );
}

/* ---------- Grades ---------- */
function Grades({ grades, students, courses, update }) {
  const [modal, setModal] = useState(null);
  const openAdd = () => setModal({ mode: "add", data: { id: uid("G"), studentId: students[0]?.id || "", course: courses[0]?.name || "", assignment: "", score: "", date: new Date().toISOString().slice(0, 10) } });
  const openEdit = (g) => setModal({ mode: "edit", data: { ...g } });
  const remove = (id) => update(grades.filter((g) => g.id !== id));
  const save = () => {
    const d = modal.data;
    if (!d.assignment.trim() || d.score === "") return;
    if (modal.mode === "add") update([...grades, d]);
    else update(grades.map((g) => (g.id === d.id ? d : g)));
    setModal(null);
  };

  return (
    <div>
      <PageHeader title="Grades" subtitle={`${grades.length} entries recorded`} action={<Button icon={Plus} onClick={openAdd}>Add Grade</Button>} />
      <table className="rb-ledger">
        <thead><tr><th>Student</th><th>Course</th><th>Assignment</th><th>Score</th><th>Grade</th><th>Date</th><th>Actions</th></tr></thead>
        <tbody>
          {[...grades].sort((a, b) => (a.date < b.date ? 1 : -1)).map((g) => {
            const st = students.find((s) => s.id === g.studentId);
            const grade = computeGrade(g.score);
            return (
              <tr key={g.id} className="rb-row">
                <td style={{ fontWeight: 600 }}>{st ? st.name : g.studentId}</td>
                <td>{g.course}</td>
                <td>{g.assignment}</td>
                <td style={{ fontFamily: "'JetBrains Mono', monospace" }}>{g.score}%</td>
                <td><PillStamp text={grade} color={GRADE_COLORS[grade]} /></td>
                <td style={{ fontFamily: "'JetBrains Mono', monospace", color: "#7A7666" }}>{g.date}</td>
                <td>
                  <div style={{ display: "flex", gap: 6 }}>
                    <Button variant="ghost" icon={Pencil} onClick={() => openEdit(g)} style={{ padding: "5px 8px" }} />
                    <Button variant="danger" icon={Trash2} onClick={() => remove(g.id)} style={{ padding: "5px 8px" }} />
                  </div>
                </td>
              </tr>
            );
          })}
          {grades.length === 0 && <tr><td colSpan={7} style={{ color: "#8A8674" }}>No grades recorded yet.</td></tr>}
        </tbody>
      </table>

      {modal && (
        <Modal title={modal.mode === "add" ? "Add Grade" : "Edit Grade"} onClose={() => setModal(null)}>
          <Field label="Student">
            <select style={inputStyle} value={modal.data.studentId} onChange={(e) => setModal({ ...modal, data: { ...modal.data, studentId: e.target.value } })}>
              {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Course">
            <select style={inputStyle} value={modal.data.course} onChange={(e) => setModal({ ...modal, data: { ...modal.data, course: e.target.value } })}>
              {courses.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Assignment"><input style={inputStyle} value={modal.data.assignment} onChange={(e) => setModal({ ...modal, data: { ...modal.data, assignment: e.target.value } })} /></Field>
          <Field label="Score (%)"><input type="number" style={inputStyle} value={modal.data.score} onChange={(e) => setModal({ ...modal, data: { ...modal.data, score: e.target.value } })} /></Field>
          <Field label="Date"><input type="date" style={inputStyle} value={modal.data.date} onChange={(e) => setModal({ ...modal, data: { ...modal.data, date: e.target.value } })} /></Field>
          <Button onClick={save}>Save Entry</Button>
        </Modal>
      )}
    </div>
  );
}

/* ---------- Attendance ---------- */
function Attendance({ students, attendance, update }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const getStatus = (studentId) => {
    const rec = attendance.find((a) => a.studentId === studentId && a.date === date);
    return rec ? rec.status : null;
  };

  const setStatus = (studentId, status) => {
    const others = attendance.filter((a) => !(a.studentId === studentId && a.date === date));
    update([...others, { id: uid("A"), studentId, date, status }]);
  };

  const shiftDate = (delta) => {
    const d = new Date(date);
    d.setDate(d.getDate() + delta);
    setDate(d.toISOString().slice(0, 10));
  };

  const dayRecords = attendance.filter((a) => a.date === date);
  const presentCount = dayRecords.filter((a) => a.status === "Present").length;

  return (
    <div>
      <PageHeader title="Attendance" subtitle={`${presentCount}/${students.length} marked present on ${date}`} />
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
        <Button variant="ghost" icon={ChevronLeft} onClick={() => shiftDate(-1)} style={{ padding: "6px 8px" }} />
        <input type="date" style={{ ...inputStyle, width: 170 }} value={date} onChange={(e) => setDate(e.target.value)} />
        <Button variant="ghost" icon={ChevronRight} onClick={() => shiftDate(1)} style={{ padding: "6px 8px" }} />
      </div>
      <table className="rb-ledger">
        <thead><tr><th>ID</th><th>Student</th><th>Course</th><th>Status</th></tr></thead>
        <tbody>
          {students.map((s) => {
            const status = getStatus(s.id);
            return (
              <tr key={s.id} className="rb-row">
                <td style={{ fontFamily: "'JetBrains Mono', monospace", color: "#7A7666" }}>{s.id}</td>
                <td style={{ fontWeight: 600 }}>{s.name}</td>
                <td>{s.course}</td>
                <td>
                  <div style={{ display: "flex", gap: 6 }}>
                    {["Present", "Late", "Absent"].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setStatus(s.id, opt)}
                        style={{
                          padding: "4px 10px", fontSize: 11.5, fontWeight: 700, borderRadius: 3, cursor: "pointer",
                          border: `1.5px solid ${opt === "Present" ? COLORS.green : opt === "Late" ? COLORS.amber : COLORS.red}`,
                          background: status === opt ? (opt === "Present" ? COLORS.green : opt === "Late" ? COLORS.amber : COLORS.red) : "transparent",
                          color: status === opt ? "#fff" : (opt === "Present" ? COLORS.green : opt === "Late" ? COLORS.amber : COLORS.red),
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Reports ---------- */
function Reports({ students, courses, grades, attendance }) {
  const avgByCourse = useMemo(() => courses.map((c) => {
    const cg = grades.filter((g) => g.course === c.name);
    const avg = cg.length ? Math.round(cg.reduce((a, g) => a + Number(g.score), 0) / cg.length) : 0;
    return { name: c.name, avg };
  }), [courses, grades]);

  const gradeDist = useMemo(() => {
    const counts = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    grades.forEach((g) => { counts[computeGrade(g.score)]++; });
    return Object.entries(counts).map(([grade, value]) => ({ grade, value })).filter((d) => d.value > 0);
  }, [grades]);

  const attendanceByDate = useMemo(() => {
    const byDate = {};
    attendance.forEach((a) => {
      byDate[a.date] = byDate[a.date] || { present: 0, total: 0 };
      byDate[a.date].total++;
      if (a.status === "Present") byDate[a.date].present++;
    });
    return Object.entries(byDate).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-10).map(([date, v]) => ({
      date: date.slice(5), rate: Math.round((v.present / v.total) * 100),
    }));
  }, [attendance]);

  return (
    <div>
      <PageHeader title="Reports" subtitle="Aggregated view across the ledger" />
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 18, marginBottom: 20 }}>
        <div style={{ background: "#fff", border: `1px solid ${COLORS.rule}`, borderRadius: 3, padding: 18 }}>
          <SectionLabel>Average Score by Course</SectionLabel>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={avgByCourse}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.rule} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="avg" fill={COLORS.blue} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: "#fff", border: `1px solid ${COLORS.rule}`, borderRadius: 3, padding: 18 }}>
          <SectionLabel>Grade Distribution</SectionLabel>
          {gradeDist.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={gradeDist} dataKey="value" nameKey="grade" innerRadius={45} outerRadius={80} paddingAngle={2}>
                  {gradeDist.map((d) => <Cell key={d.grade} fill={GRADE_COLORS[d.grade]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <div style={{ color: "#8A8674", fontSize: 13 }}>No grade data yet.</div>}
        </div>
      </div>
      <div style={{ background: "#fff", border: `1px solid ${COLORS.rule}`, borderRadius: 3, padding: 18 }}>
        <SectionLabel>Attendance Rate (Last 10 Recorded Days)</SectionLabel>
        {attendanceByDate.length ? (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={attendanceByDate}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.rule} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="rate" stroke={COLORS.brass} strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : <div style={{ color: "#8A8674", fontSize: 13 }}>No attendance recorded yet — mark some in the Attendance tab.</div>}
      </div>
    </div>
  );
}
