import { Link, useNavigate, useParams } from "react-router-dom";
import studentsData from "../data/students.json";
import complaintsSeed from "../data/complaints.json";
import Badge from "../components/Badge";
import { useLocalCollection } from "../utils/useLocalCollection";
import { formatCurrency } from "../utils/numberToWords";
import { ChevronLeftIcon } from "../components/Icons";

const students = studentsData.students;

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaints] = useLocalCollection("complaints", complaintsSeed.complaints);

  const student = students.find((s) => String(s.id) === String(id));

  if (!student) {
    return (
      <div className="page-stack">
        <p className="muted">Student not found.</p>
        <Link to="/students" className="link">← Back to students</Link>
      </div>
    );
  }

  const studentComplaints = complaints.filter((c) => c.studentId === student.id);

  return (
    <div className="page-stack">
      <button type="button" className="back-link" onClick={() => navigate(-1)}>
        <ChevronLeftIcon /> Back
      </button>

      <div className="card profile-card">
        <div className="profile-header">
          <div className="avatar-lg">{student.name.charAt(0)}</div>
          <div className="profile-header-info">
            <h1>{student.name}</h1>
            <p className="muted">{student.course} · {student.gender}</p>
            <div className="profile-badges">
              <Badge>{student.duesStatus}</Badge>
              <Badge tone="badge-neutral">{student.roomNo} · {student.sharingType}</Badge>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-accent"
            onClick={() => navigate("/billing", { state: { studentId: student.id } })}
          >
            Generate Bill
          </button>
        </div>

        <div className="profile-grid">
          <div className="profile-field">
            <span className="field-label">Phone</span>
            <span>{student.phone}</span>
          </div>
          <div className="profile-field">
            <span className="field-label">Email</span>
            <span>{student.email}</span>
          </div>
          <div className="profile-field">
            <span className="field-label">Room</span>
            <span>{student.roomNo} · {student.wing} · Floor {student.floor}</span>
          </div>
          <div className="profile-field">
            <span className="field-label">Monthly Fee</span>
            <span>₹{formatCurrency(student.monthlyFee)}</span>
          </div>
          <div className="profile-field">
            <span className="field-label">Hometown</span>
            <span>{student.city}</span>
          </div>
          <div className="profile-field">
            <span className="field-label">Blood Group</span>
            <span>{student.bloodGroup}</span>
          </div>
          <div className="profile-field">
            <span className="field-label">Joined</span>
            <span>{student.joiningDate}</span>
          </div>
          <div className="profile-field">
            <span className="field-label">Guardian</span>
            <span>{student.guardianName} · {student.guardianPhone}</span>
          </div>
        </div>
      </div>

      <section className="card">
        <div className="card-header">
          <h2>Complaints Raised</h2>
        </div>
        {studentComplaints.length === 0 ? (
          <p className="muted">No complaints raised by this student.</p>
        ) : (
          <ul className="notice-list">
            {studentComplaints.map((c) => (
              <li key={c.id} className="notice-list-item">
                <div className="notice-list-main">
                  <span className="notice-list-title">{c.title}</span>
                  <span className="notice-list-body">{c.category} · Raised {c.raisedOn}</span>
                </div>
                <Badge>{c.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
