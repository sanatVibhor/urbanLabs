import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import studentsSeed from "../data/students.json";
import roomsData from "../data/rooms.json";
import Badge from "../components/Badge";
import { useLocalCollection } from "../utils/useLocalCollection";
import { todayIso } from "../utils/formatDate";

const DUES = ["All", "Paid", "Pending", "Overdue"];

const emptyForm = {
  name: "",
  email: "",
  course: "",
  graduatingYear: "",
  phone: "",
  guardianPhone: "",
  roomNo: "",
};

export default function Students() {
  const [students, setStudents] = useLocalCollection("students", studentsSeed.students);
  const [query, setQuery] = useState("");
  const [dues, setDues] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const availableRooms = useMemo(() => {
    return roomsData.rooms
      .map((r) => ({ ...r, occupied: students.filter((s) => s.roomNo === r.roomNo).length }))
      .filter((r) => r.occupied < r.capacity);
  }, [students]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students
      .filter((s) => {
        if (dues !== "All" && s.duesStatus !== dues) return false;
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.roomNo.toLowerCase().includes(q) ||
          s.course.toLowerCase().includes(q) ||
          s.phone.includes(q)
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [students, query, dues]);

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function submitStudent(e) {
    e.preventDefault();
    const room = roomsData.rooms.find((r) => r.roomNo === form.roomNo);
    if (!room || !form.name.trim() || !form.email.trim() || !form.phone.trim()) return;

    const nextId = Math.max(0, ...students.map((s) => s.id)) + 1;
    setStudents((prev) => [
      ...prev,
      {
        id: nextId,
        name: form.name.trim(),
        email: form.email.trim(),
        course: form.course.trim(),
        graduatingYear: Number(form.graduatingYear) || "",
        phone: form.phone.trim(),
        guardianPhone: form.guardianPhone.trim(),
        registeredOn: todayIso(),
        roomNo: room.roomNo,
        floor: room.floor,
        sharingType: room.type,
        monthlyFee: room.monthlyFee,
        duesStatus: "Pending",
      },
    ]);
    setForm(emptyForm);
    setShowForm(false);
  }

  function deleteStudent(student) {
    if (!confirm(`Remove ${student.name} from the roster? This can't be undone.`)) return;
    setStudents((prev) => prev.filter((s) => s.id !== student.id));
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Students</h1>
          <p className="muted">{students.length} students enrolled · {filtered.length} shown</p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "Add Student"}
        </button>
      </div>

      {showForm && (
        <form className="card form-card" onSubmit={submitStudent}>
          <div className="form-grid">
            <div className="field">
              <label className="field-label" htmlFor="s-name">Full Name</label>
              <input
                id="s-name"
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Student's full name"
                required
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="s-email">Email</label>
              <input
                id="s-email"
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="student@email.com"
                required
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="s-course">Course</label>
              <input
                id="s-course"
                type="text"
                value={form.course}
                onChange={(e) => updateField("course", e.target.value)}
                placeholder="e.g. B.Tech CSE"
                required
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="s-year">Graduating Year</label>
              <input
                id="s-year"
                type="number"
                min="2026"
                max="2035"
                value={form.graduatingYear}
                onChange={(e) => updateField("graduatingYear", e.target.value)}
                placeholder="2030"
                required
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="s-phone">Phone Number</label>
              <input
                id="s-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="+91 XXXXXXXXXX"
                required
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="s-guardian-phone">Parent's Phone Number</label>
              <input
                id="s-guardian-phone"
                type="tel"
                value={form.guardianPhone}
                onChange={(e) => updateField("guardianPhone", e.target.value)}
                placeholder="+91 XXXXXXXXXX"
                required
              />
            </div>
            <div className="field field-wide">
              <label className="field-label" htmlFor="s-room">Room</label>
              {availableRooms.length === 0 ? (
                <p className="muted">No vacant beds available — free up a room before adding a student.</p>
              ) : (
                <select id="s-room" value={form.roomNo} onChange={(e) => updateField("roomNo", e.target.value)} required>
                  <option value="" disabled>
                    Select a room…
                  </option>
                  {availableRooms.map((r) => (
                    <option key={r.roomNo} value={r.roomNo}>
                      {r.roomNo} · {r.floor} · {r.type} · {r.capacity - r.occupied} of {r.capacity} vacant · ₹{r.monthlyFee.toLocaleString("en-IN")}/mo
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={availableRooms.length === 0}>
              Add Student
            </button>
          </div>
        </form>
      )}

      <div className="card filter-card">
        <input
          className="search-input"
          type="text"
          placeholder="Search by name, room, course, or phone…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chip-row">
          {DUES.map((d) => (
            <button
              key={d}
              type="button"
              className={`chip ${dues === d ? "is-active" : ""}`}
              onClick={() => setDues(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Room</th>
                <th>Course</th>
                <th>Phone</th>
                <th>Dues</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td data-label="Name">
                    <div className="student-name-cell">
                      <span className="avatar-dot">{s.name.charAt(0)}</span>
                      {s.name}
                    </div>
                  </td>
                  <td data-label="Room">{s.roomNo}</td>
                  <td data-label="Course">{s.course}</td>
                  <td data-label="Phone">{s.phone}</td>
                  <td data-label="Dues">
                    <Badge>{s.duesStatus}</Badge>
                  </td>
                  <td data-label="" className="align-right">
                    <div className="row-actions">
                      <Link to={`/students/${s.id}`} className="btn btn-ghost btn-sm">
                        View
                      </Link>
                      <button
                        type="button"
                        className="icon-btn"
                        title={`Remove ${s.name}`}
                        onClick={() => deleteStudent(s)}
                      >
                        ×
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty-row">
                    No students match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
