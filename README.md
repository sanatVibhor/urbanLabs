# Urban Nest — Hostel Management System

A React app for running the day-to-day admin of Urban Nest, a girls' hostel:
student records, room occupancy, fee billing, mess menu, complaints, and a
notice board. No login yet (planned for later) — it's an open admin console
for now.

## Run it

```bash
npm install
npm run dev
```

Open the printed local URL (e.g. `http://localhost:5173`) in a browser.

## Modules

- **Dashboard** — student count, bed occupancy, pending dues, open
  complaints, today's mess menu, floor-wise room occupancy, and recent
  notices at a glance.
- **Students** — searchable/filterable roster (by dues status, name, room,
  course, phone), with **Add Student** and per-row **delete** built in — no
  need to edit JSON files to manage the real roster. Each student has a full
  profile page: contact, parent's phone, room/floor, graduating year,
  registration date, dues status, and any complaints they've raised. A
  "Generate Bill" button on the profile jumps to Billing pre-filled for that
  student.
- **Rooms** — all rooms grouped by floor, each showing type, capacity,
  monthly fee, current occupants (linked to their profiles), and vacant
  beds. Occupancy is always computed live from the current student list.
- **Billing** — generates "Bill of Supply" PDFs matching the hostel's
  original paper invoice format, for one student or in bulk (zipped,
  individual PDFs per student). See details below.
- **Mess Menu** — the weekly meal plan (Breakfast/Lunch/Snacks/Dinner ×
  7 days), editable inline, with today's row highlighted.
- **Complaints** — maintenance/issue reports with category, priority, and a
  status you can cycle (Open → In Progress → Resolved). New complaints can
  be logged against any student.
- **Notice Board** — announcements to students, categorized and dated, with
  the ability to post new ones and delete old ones.

## Data & persistence

- Roster: [src/data/students.json](src/data/students.json) — seeded with the
  real intake-form responses (name, email, course, graduating year, phone,
  parent's phone, registration date). Room, floor and monthly fee are
  assigned to a bed on add; there's no gender field since this is a
  single-gender hostel.
- Room inventory: [src/data/rooms.json](src/data/rooms.json) — 12 rooms
  across 2 floors, each with a fixed type/capacity/fee. Room occupancy is
  never stored — it's always derived live from which students currently
  have that `roomNo`, so add/delete stays consistent everywhere (Dashboard,
  Rooms, Billing) without a separate sync step.
- Seed data for complaints, notices, and the mess menu live in
  [src/data/](src/data/) too. Complaints start empty — there's no fabricated
  complaint history.
- There's no backend. All edits (adding/removing students, new complaints,
  notices, mess menu changes, invoice numbering) persist to the browser's
  `localStorage` via [src/utils/useLocalCollection.js](src/utils/useLocalCollection.js),
  layered on top of the seed JSON on first load. Clearing site data resets
  everything back to the seed files.

## Billing details

- Bills are raised for a **3-month cycle**. Pick a student from the
  searchable dropdown (or **All Students** for bulk), the **room type**,
  the cycle's start month, the invoice date, and the receiver's
  college/campus and city (defaults: "Amity, Main Campus" /
  "Ranchi, Jharkhand").
- Amounts per 3-month cycle, set by the room type chosen on the Billing
  page (in bulk, the choice applies to every student in the run):

  | Room type     | Hostel fees (incl. 3 meals) | Transportation | Maintenance | Total   |
  |---------------|-----------------------------|----------------|-------------|---------|
  | Two Sharing   | ₹27,000                     | ₹3,000         | ₹1,500      | ₹31,500 |
  | Three Sharing | ₹25,500                     | ₹3,000         | ₹1,500      | ₹30,000 |

  These rates live in [src/utils/billingConfig.js](src/utils/billingConfig.js);
  the per-student `monthlyFee` in the roster is not used for billing.
- **Generate Preview** confirms "Billing generated for 3-month cycle" and
  shows the bill on screen exactly as it will print: the full bill for a
  single student, or for bulk a breakdown table where **View bill** opens
  any student's full bill in a pop-up.
- **Download PDF** renders the bill(s) in the current "Bill of Supply" format.
  - Single student → one PDF download.
  - All Students → each student gets their own individual PDF, packaged
    together into one ZIP download (`UrbanNest_Bills_<Sept-Nov_2026>.zip`).
- Invoice numbers follow `UN/<financial-year>/<sequence>` (Apr–Mar Indian
  FY) and are only permanently allocated when you actually click Download —
  so re-generating a preview never burns/skips numbers.

## Key files

- [src/layout/AppShell.jsx](src/layout/AppShell.jsx) / [Sidebar.jsx](src/layout/Sidebar.jsx) —
  the app frame: sidebar nav on desktop, slide-in drawer on mobile.
- [src/pages/](src/pages/) — one file per module (Dashboard, Students,
  StudentDetail, Rooms, Billing, MessMenu, Complaints, Notices).
- [src/pages/Students.jsx](src/pages/Students.jsx) — the roster page; also
  where Add/Delete Student lives, including the room-vacancy lookup that
  feeds the "Room" dropdown in the Add form.
- [src/utils/billingConfig.js](src/utils/billingConfig.js) — cycle length,
  room-type hostel fees, transport/maintenance fees, default receiver address, and the static
  company/bank details printed on every bill.
- [src/utils/generateInvoicePdf.js](src/utils/generateInvoicePdf.js) — draws
  the bill layout with jsPDF; [BillPreview.jsx](src/components/BillPreview.jsx)
  is its on-screen twin, rendered from the same bill object.
- [src/utils/bulkInvoicePdf.js](src/utils/bulkInvoicePdf.js) — zips
  individual PDFs for bulk billing.
- [src/components/StudentSelect.jsx](src/components/StudentSelect.jsx) — the
  searchable student combobox, reused by Billing (with an "All Students"
  option) and Complaints (without it).
