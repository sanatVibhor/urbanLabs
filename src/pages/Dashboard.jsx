import { Link } from "react-router-dom";
import studentsSeed from "../data/students.json";
import roomsData from "../data/rooms.json";
import noticesSeed from "../data/notices.json";
import messMenuSeed from "../data/messMenu.json";
import complaintsSeed from "../data/complaints.json";
import StatCard from "../components/StatCard";
import Badge from "../components/Badge";
import { useLocalCollection } from "../utils/useLocalCollection";
import { formatCurrency } from "../utils/numberToWords";

const rooms = roomsData.rooms;

export default function Dashboard() {
  const [students] = useLocalCollection("students", studentsSeed.students);
  const [complaints] = useLocalCollection("complaints", complaintsSeed.complaints);
  const [notes] = useLocalCollection("notices", noticesSeed.notices);
  const [messMenu] = useLocalCollection("messMenu", messMenuSeed.messMenu);

  const totalBeds = rooms.reduce((s, r) => s + r.capacity, 0);
  const occupiedBeds = students.length;
  const dueStudents = students.filter((s) => s.duesStatus !== "Paid");
  const dueAmount = dueStudents.reduce((sum, s) => sum + s.monthlyFee, 0);
  const openComplaints = complaints.filter((c) => c.status !== "Resolved").length;

  const todayName = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const todayMenu = messMenu.find((m) => m.day === todayName) || messMenu[0];

  const floors = [...new Set(rooms.map((r) => r.floor))].sort();
  const floorOccupancy = (floor) => {
    const floorRooms = rooms.filter((r) => r.floor === floor);
    const cap = floorRooms.reduce((s, r) => s + r.capacity, 0);
    const occ = students.filter((s) => s.floor === floor).length;
    return { cap, occ, pct: cap ? Math.round((occ / cap) * 100) : 0 };
  };

  const recentNotices = [...notes]
    .sort((a, b) => new Date(b.postedOn) - new Date(a.postedOn))
    .slice(0, 4);

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p className="muted">Overview of Urban Nest hostel — students, rooms, dues, and today at a glance.</p>
      </div>

      <div className="stat-grid">
        <StatCard label="Total Students" value={students.length} sub={`${rooms.length} rooms across ${floors.length} floors`} />
        <StatCard
          label="Bed Occupancy"
          value={`${occupiedBeds}/${totalBeds}`}
          sub={`${totalBeds - occupiedBeds} beds vacant`}
          tone="accent"
        />
        <StatCard
          label="Pending Dues"
          value={`₹${formatCurrency(dueAmount)}`}
          sub={`${dueStudents.length} students`}
          tone="warning"
        />
        <StatCard
          label="Open Complaints"
          value={openComplaints}
          sub={`${complaints.length} total logged`}
          tone={openComplaints > 0 ? "danger" : "success"}
        />
      </div>

      <div className="dash-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2>Today's Mess Menu</h2>
              <p className="muted">{todayName}</p>
            </div>
            <Link to="/mess-menu" className="link">
              Full menu →
            </Link>
          </div>
          <div className="menu-today-grid">
            {Object.entries(todayMenu.meals).map(([meal, items]) => (
              <div className="menu-today-item" key={meal}>
                <div className="menu-today-meal">{meal}</div>
                <div className="menu-today-food">{items}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2>Room Occupancy</h2>
              <p className="muted">Beds filled by floor</p>
            </div>
            <Link to="/rooms" className="link">
              View rooms →
            </Link>
          </div>
          {floors.map((floor, i) => {
            const stats = floorOccupancy(floor);
            return (
              <div className="occupancy-row" key={floor}>
                <div className="occupancy-label">
                  <span>{floor}</span>
                  <span>{stats.occ}/{stats.cap}</span>
                </div>
                <div className="occupancy-track">
                  <div
                    className={`occupancy-fill ${i % 2 ? "occupancy-fill--alt" : ""}`}
                    style={{ width: `${stats.pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2>Recent Notices</h2>
            <p className="muted">Latest announcements to students</p>
          </div>
          <Link to="/notices" className="link">
            View all →
          </Link>
        </div>
        <ul className="notice-list">
          {recentNotices.map((n) => (
            <li key={n.id} className="notice-list-item">
              <div className="notice-list-main">
                <span className="notice-list-title">{n.title}</span>
                <span className="notice-list-body">{n.body}</span>
              </div>
              <div className="notice-list-meta">
                <Badge tone="badge-neutral">{n.category}</Badge>
                <span>{n.postedOn}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
