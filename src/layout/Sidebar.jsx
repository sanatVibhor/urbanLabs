import { NavLink } from "react-router-dom";
import {
  DashboardIcon,
  StudentsIcon,
  RoomsIcon,
  BillingIcon,
  MessIcon,
  ComplaintsIcon,
  NoticesIcon,
  CloseIcon,
} from "../components/Icons";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: DashboardIcon, end: true },
  { to: "/students", label: "Students", icon: StudentsIcon },
  { to: "/rooms", label: "Rooms", icon: RoomsIcon },
  { to: "/billing", label: "Billing", icon: BillingIcon },
  { to: "/mess-menu", label: "Mess Menu", icon: MessIcon },
  { to: "/complaints", label: "Complaints", icon: ComplaintsIcon },
  { to: "/notices", label: "Notice Board", icon: NoticesIcon },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <div className={`sidebar-scrim ${open ? "is-visible" : ""}`} onClick={onClose} />
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">UN</div>
          <div>
            <div className="brand-name">Urban Nest</div>
            <div className="brand-sub">Hostel Management</div>
          </div>
          <button type="button" className="sidebar-close" onClick={onClose} aria-label="Close menu">
            <CloseIcon />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `sidebar-link ${isActive ? "is-active" : ""}`}
              onClick={onClose}
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">Urban Nest · Ranchi, Jharkhand</div>
      </aside>
    </>
  );
}
