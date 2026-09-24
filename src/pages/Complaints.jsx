import { useMemo, useState } from "react";
import studentsSeed from "../data/students.json";
import complaintsSeed from "../data/complaints.json";
import StudentSelect from "../components/StudentSelect";
import Badge from "../components/Badge";
import { useLocalCollection } from "../utils/useLocalCollection";

const CATEGORIES = ["Electrical", "Plumbing", "Wifi / Internet", "Furniture", "Housekeeping", "Water Supply", "Other"];
const STATUSES = ["Open", "In Progress", "Resolved"];
const STATUS_FILTERS = ["All", ...STATUSES];
const NEXT_STATUS = { Open: "In Progress", "In Progress": "Resolved", Resolved: "Open" };

function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function Complaints() {
  const [students] = useLocalCollection("students", studentsSeed.students);
  const [complaints, setComplaints] = useLocalCollection("complaints", complaintsSeed.complaints);
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [studentId, setStudentId] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Medium");

  const filtered = useMemo(() => {
    const list = statusFilter === "All" ? complaints : complaints.filter((c) => c.status === statusFilter);
    return [...list].sort((a, b) => new Date(b.raisedOn) - new Date(a.raisedOn));
  }, [complaints, statusFilter]);

  function submitComplaint(e) {
    e.preventDefault();
    const student = students.find((s) => String(s.id) === String(studentId));
    if (!student || !title.trim()) return;

    const nextId = Math.max(0, ...complaints.map((c) => c.id)) + 1;
    setComplaints((prev) => [
      {
        id: nextId,
        studentId: student.id,
        studentName: student.name,
        roomNo: student.roomNo,
        category,
        title: title.trim(),
        priority,
        status: "Open",
        raisedOn: todayIso(),
      },
      ...prev,
    ]);
    setStudentId("");
    setTitle("");
    setPriority("Medium");
    setCategory(CATEGORIES[0]);
    setShowForm(false);
  }

  function cycleStatus(id) {
    setComplaints((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: NEXT_STATUS[c.status] } : c))
    );
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Complaints</h1>
          <p className="muted">{complaints.length} logged · {complaints.filter((c) => c.status !== "Resolved").length} open</p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "New Complaint"}
        </button>
      </div>

      {showForm && (
        <form className="card form-card" onSubmit={submitComplaint}>
          <div className="form-grid">
            <div className="field field-wide">
              <StudentSelect
                students={students}
                value={studentId}
                onChange={setStudentId}
                allowAll={false}
                placeholder="Which student is this for?"
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="complaint-category">Category</label>
              <select id="complaint-category" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="complaint-priority">Priority</label>
              <select id="complaint-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                {["Low", "Medium", "High"].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="field field-wide">
              <label className="field-label" htmlFor="complaint-title">Issue</label>
              <input
                id="complaint-title"
                type="text"
                placeholder="Briefly describe the issue…"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={!studentId || !title.trim()}>
              Log Complaint
            </button>
          </div>
        </form>
      )}

      <div className="card filter-card">
        <div className="chip-row">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              className={`chip ${statusFilter === s ? "is-active" : ""}`}
              onClick={() => setStatusFilter(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Issue</th>
                <th>Student</th>
                <th>Room</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Raised</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td data-label="Issue">{c.title}</td>
                  <td data-label="Student">{c.studentName}</td>
                  <td data-label="Room">{c.roomNo}</td>
                  <td data-label="Category">{c.category}</td>
                  <td data-label="Priority"><Badge>{c.priority}</Badge></td>
                  <td data-label="Raised">{c.raisedOn}</td>
                  <td data-label="Status">
                    <button type="button" className="status-toggle" onClick={() => cycleStatus(c.id)}>
                      <Badge>{c.status}</Badge>
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty-row">No complaints in this view.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
