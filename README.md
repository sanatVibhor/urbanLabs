# Urban Nest — Hostel Management System

A React app for running the day-to-day admin of Urban Nest hostel: student
records, room occupancy, fee billing, mess menu, complaints, and a notice
board. No login yet (planned for later) — it's an open admin console for now.

## Run it

```bash
npm install
npm run dev
```

Open the printed local URL (e.g. `http://localhost:5173`) in a browser.

## Modules

- **Dashboard** — student count, bed occupancy, pending dues, open
  complaints, today's mess menu, wing occupancy, and recent notices at a
  glance.
- **Students** — searchable/filterable roster (by wing, dues status, name,
  room, course, phone). Each student has a full profile page: contact,
  guardian, room/wing/floor, blood group, joining date, dues status, and
  any complaints they've raised. A "Generate Bill" button on the profile
  jumps to Billing pre-filled for that student.
- **Rooms** — all 40 rooms grouped by floor/wing, each showing type,
  capacity, monthly fee, current occupants (linked to their profiles), and
  vacant beds.
- **Billing** — generates "Bill of Supply" PDFs matching the hostel's
  original paper invoice format, for one student or in bulk (zipped,
  individual PDFs per student). See details below.
- **Mess Menu** — the weekly meal plan (Breakfast/Lunch/Snacks/Dinner ×
  7 days), editable inline, with today's row highlighted.
- **Complaints** — students' maintenance/issue reports with category,
  priority, and a status you can cycle (Open → In Progress → Resolved).
  New complaints can be logged against any student.
- **Notice Board** — announcements to students, categorized and dated, with
  the ability to post new ones and delete old ones.

## Data & persistence

- Mock roster: [src/data/students.json](src/data/students.json) — ~95
  students with contact, guardian, and room details.
- Room inventory: [src/data/rooms.json](src/data/rooms.json) — 40 rooms
  across 4 floors (A/B = Girls Wing, C/D = Boys Wing), each with a fixed
  type/capacity/fee; students are assigned into real beds with some left
  vacant for realism.
- Seed data for complaints, notices, and the mess menu live in
  [src/data/](src/data/) too.
- There's no backend. Edits made in the app (new complaints, notices, mess
  menu changes, invoice numbering) are persisted to the browser's
  `localStorage` via [src/utils/useLocalCollection.js](src/utils/useLocalCollection.js),
  layered on top of the seed JSON. Student/room records themselves are
  read-only from the JSON for now — replace the files to change the roster.

## Billing details

- Pick a student from the searchable dropdown (or **All Students** for
  bulk), set the billing month, invoice date, and phone number.
- **Generate Preview** shows a verification table with every field that
  will go on the bill(s), including a provisional invoice number.
- **Download PDF** renders the bill(s) in the original layout.
  - Single student → one PDF download.
  - All Students → each student gets their own individual PDF, packaged
    together into one ZIP download (`UrbanNest_Bills_<Month>.zip`).
- Invoice numbers follow `UN/<financial-year>/<sequence>` (Apr–Mar Indian
  FY) and are only permanently allocated when you actually click Download —
  so re-generating a preview never burns/skips numbers.

## Key files

- [src/layout/AppShell.jsx](src/layout/AppShell.jsx) / [Sidebar.jsx](src/layout/Sidebar.jsx) —
  the app frame: sidebar nav on desktop, slide-in drawer on mobile.
- [src/pages/](src/pages/) — one file per module (Dashboard, Students,
  StudentDetail, Rooms, Billing, MessMenu, Complaints, Notices).
- [src/utils/generateInvoicePdf.js](src/utils/generateInvoicePdf.js) — draws
  the bill layout with jsPDF. Static company/bank info lives at the top of
  this file.
- [src/utils/bulkInvoicePdf.js](src/utils/bulkInvoicePdf.js) — zips
  individual PDFs for bulk billing.
- [src/components/StudentSelect.jsx](src/components/StudentSelect.jsx) — the
  searchable student combobox, reused by Billing (with an "All Students"
  option) and Complaints (without it).
