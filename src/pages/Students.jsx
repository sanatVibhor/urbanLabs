import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import studentsData from "../data/students.json";
import Badge from "../components/Badge";

const students = studentsData.students;

const WINGS = ["All", "Girls Wing", "Boys Wing"];
const DUES = ["All", "Paid", "Pending", "Overdue"];

export default function Students() {
  const [query, setQuery] = useState("");
  const [wing, setWing] = useState("All");
  const [dues, setDues] = useState("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (wing !== "All" && s.wing !== wing) return false;
      if (dues !== "All" && s.duesStatus !== dues) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.roomNo.toLowerCase().includes(q) ||
        s.course.toLowerCase().includes(q) ||
        s.phone.includes(q)
      );
    });
  }, [query, wing, dues]);

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Students</h1>
        <p className="muted">{students.length} students enrolled · {filtered.length} shown</p>
      </div>

      <div className="card filter-card">
        <input
          className="search-input"
          type="text"
          placeholder="Search by name, room, course, or phone…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chip-row">
          {WINGS.map((w) => (
            <button
              key={w}
              type="button"
              className={`chip ${wing === w ? "is-active" : ""}`}
              onClick={() => setWing(w)}
            >
              {w}
            </button>
          ))}
        </div>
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
                    <Link to={`/students/${s.id}`} className="btn btn-ghost btn-sm">
                      View
                    </Link>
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
