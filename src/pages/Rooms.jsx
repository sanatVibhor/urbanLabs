import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import studentsSeed from "../data/students.json";
import roomsData from "../data/rooms.json";
import Badge from "../components/Badge";
import { useLocalCollection } from "../utils/useLocalCollection";

const OCCUPANCY = ["All", "Full", "Vacant"];

export default function Rooms() {
  const [students] = useLocalCollection("students", studentsSeed.students);
  const [occupancy, setOccupancy] = useState("All");

  const roomsWithOccupants = useMemo(() => {
    return roomsData.rooms.map((r) => ({
      ...r,
      occupants: students.filter((s) => s.roomNo === r.roomNo),
    }));
  }, [students]);

  const filtered = useMemo(() => {
    return roomsWithOccupants.filter((r) => {
      const isFull = r.occupants.length >= r.capacity;
      if (occupancy === "Full" && !isFull) return false;
      if (occupancy === "Vacant" && isFull) return false;
      return true;
    });
  }, [roomsWithOccupants, occupancy]);

  const grouped = useMemo(() => {
    const byFloor = {};
    filtered.forEach((r) => {
      byFloor[r.floor] = byFloor[r.floor] || [];
      byFloor[r.floor].push(r);
    });
    return Object.entries(byFloor).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const totalCapacity = roomsData.rooms.reduce((s, r) => s + r.capacity, 0);
  const totalOccupied = students.length;

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Rooms</h1>
        <p className="muted">
          {roomsData.rooms.length} rooms · {totalOccupied}/{totalCapacity} beds filled
        </p>
      </div>

      <div className="card filter-card">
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
            <h2>{floor}</h2>
          </div>
          <div className="room-grid">
            {floorRooms.map((r) => {
              const isFull = r.occupants.length >= r.capacity;
              return (
                <div key={r.roomNo} className={`room-card ${isFull ? "room-card--full" : ""}`}>
                  <div className="room-card-top">
                    <span className="room-card-no">{r.roomNo}</span>
                    <Badge tone={isFull ? "badge-neutral" : "badge-success"}>
                      {isFull ? "Full" : `${r.capacity - r.occupants.length} vacant`}
                    </Badge>
                  </div>
                  <div className="room-card-type">{r.type} · ₹{r.monthlyFee.toLocaleString("en-IN")}/mo</div>
                  <ul className="room-occupants">
                    {r.occupants.map((s) => (
                      <li key={s.id}>
                        <Link to={`/students/${s.id}`}>{s.name}</Link>
                      </li>
                    ))}
                    {Array.from({ length: r.capacity - r.occupants.length }).map((_, i) => (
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
