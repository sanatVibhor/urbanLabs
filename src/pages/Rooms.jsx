import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import studentsData from "../data/students.json";
import roomsData from "../data/rooms.json";
import Badge from "../components/Badge";

const students = studentsData.students;
const studentById = Object.fromEntries(students.map((s) => [s.id, s]));

const WINGS = ["All", "Girls Wing", "Boys Wing"];
const OCCUPANCY = ["All", "Full", "Vacant"];

export default function Rooms() {
  const [wing, setWing] = useState("All");
  const [occupancy, setOccupancy] = useState("All");

  const filtered = useMemo(() => {
    return roomsData.rooms.filter((r) => {
      if (wing !== "All" && r.wing !== wing) return false;
      const isFull = r.occupantIds.length >= r.capacity;
      if (occupancy === "Full" && !isFull) return false;
      if (occupancy === "Vacant" && isFull) return false;
      return true;
    });
  }, [wing, occupancy]);

  const grouped = useMemo(() => {
    const byFloor = {};
    filtered.forEach((r) => {
      byFloor[r.floor] = byFloor[r.floor] || [];
      byFloor[r.floor].push(r);
    });
    return Object.entries(byFloor).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Rooms</h1>
        <p className="muted">{roomsData.rooms.length} rooms · {filtered.length} shown</p>
      </div>

      <div className="card filter-card">
        <div className="chip-row">
          {WINGS.map((w) => (
            <button key={w} type="button" className={`chip ${wing === w ? "is-active" : ""}`} onClick={() => setWing(w)}>
              {w}
            </button>
          ))}
        </div>
        <div className="chip-row">
          {OCCUPANCY.map((o) => (
            <button key={o} type="button" className={`chip ${occupancy === o ? "is-active" : ""}`} onClick={() => setOccupancy(o)}>
              {o}
            </button>
          ))}
        </div>
      </div>

      {grouped.map(([floor, floorRooms]) => (
        <section className="card" key={floor}>
          <div className="card-header">
            <h2>Floor {floor}</h2>
            <p className="muted">{floorRooms[0]?.wing}</p>
          </div>
          <div className="room-grid">
            {floorRooms.map((r) => {
              const isFull = r.occupantIds.length >= r.capacity;
              return (
                <div key={r.roomNo} className={`room-card ${isFull ? "room-card--full" : ""}`}>
                  <div className="room-card-top">
                    <span className="room-card-no">{r.roomNo}</span>
                    <Badge tone={isFull ? "badge-neutral" : "badge-success"}>
                      {isFull ? "Full" : `${r.capacity - r.occupantIds.length} vacant`}
                    </Badge>
                  </div>
                  <div className="room-card-type">{r.type} · ₹{r.monthlyFee.toLocaleString("en-IN")}/mo</div>
                  <ul className="room-occupants">
                    {r.occupantIds.map((id) => {
                      const s = studentById[id];
                      if (!s) return null;
                      return (
                        <li key={id}>
                          <Link to={`/students/${id}`}>{s.name}</Link>
                        </li>
                      );
                    })}
                    {Array.from({ length: r.capacity - r.occupantIds.length }).map((_, i) => (
                      <li key={`vacant-${i}`} className="room-occupant-vacant">
                        Vacant bed
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
