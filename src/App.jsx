import { Routes, Route } from "react-router-dom";
import AppShell from "./layout/AppShell";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import StudentDetail from "./pages/StudentDetail";
import Rooms from "./pages/Rooms";
import Billing from "./pages/Billing";
import MessMenu from "./pages/MessMenu";
import Complaints from "./pages/Complaints";
import Notices from "./pages/Notices";
import "./App.css";
import "./layout/layout.css";
import "./pages/pages.css";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Dashboard />} />
        <Route path="students" element={<Students />} />
        <Route path="students/:id" element={<StudentDetail />} />
        <Route path="rooms" element={<Rooms />} />
        <Route path="billing" element={<Billing />} />
        <Route path="mess-menu" element={<MessMenu />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="notices" element={<Notices />} />
      </Route>
    </Routes>
  );
}
