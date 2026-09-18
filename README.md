# Urban Nest — Hostel Billing

A small React app for generating "Bill of Supply" invoices for Urban Nest hostel
students, matching the existing paper bill format, with single or bulk PDF export.

## Run it

```bash
npm install
npm run dev
```

Open the printed local URL (e.g. `http://localhost:5173`) in a browser.

## How it works

- Pick a student from the searchable dropdown (or **All Students** for bulk),
  set the billing month, invoice date, and phone number.
- **Generate Preview** shows a verification table with every field that will
  go on the bill(s), including a provisional invoice number.
- **Download PDF** renders the bill(s) in the original layout.
  - Single student → one PDF download.
  - All Students → each student gets their own individual PDF, packaged
    together into one ZIP download (`UrbanNest_Bills_<Month>.zip`).
- Invoice numbers follow `UN/<financial-year>/<sequence>` (Apr–Mar Indian FY)
  and are only permanently allocated when you actually click Download — so
  re-generating a preview never burns/skips numbers. The running sequence is
  stored in the browser's `localStorage`.

## Data

- Mock roster: [src/data/students.json](src/data/students.json) — 100 students
  with name, course, phone, room, sharing type, and monthly hostel fee. Edit
  or replace this file with real student data; the app just needs the same
  shape: `{ id, name, course, phone, roomNo, sharingType, monthlyFee }`.

## Key files

- [src/utils/generateInvoicePdf.js](src/utils/generateInvoicePdf.js) — draws the
  bill layout (company/bank details, table grid, signature block) with jsPDF.
  Static company/bank info lives at the top of this file.
- [src/utils/bulkInvoicePdf.js](src/utils/bulkInvoicePdf.js) — zips individual
  PDFs for bulk generation.
- [src/utils/buildBill.js](src/utils/buildBill.js) — turns a student + form
  inputs into bill data, including invoice numbering.
- [src/components/StudentSelect.jsx](src/components/StudentSelect.jsx) — the
  searchable student combobox with the "All Students" option.
