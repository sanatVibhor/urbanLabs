import { useEffect, useRef, useState } from "react";
import BillPreview from "./BillPreview";
import { CYCLE_MONTHS } from "../utils/billingConfig";
import { formatCurrency } from "../utils/numberToWords";

const inr = (n) => n.toLocaleString("en-IN");

// Every bill in a run shares the cycle, room type and amounts, so the first
// bill describes them all.
function CycleBanner({ bill }) {
  const { cycle, roomType, items, total } = bill;
  return (
    <div className="cycle-banner" role="status">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
        <path d="m9 15 2 2 4-4" />
      </svg>
      <div>
        <p className="cycle-banner-title">
          Billing generated for {CYCLE_MONTHS}-month cycle: {cycle.label}
        </p>
        <p className="cycle-banner-detail">
          <strong>{roomType}</strong> ·{" "}
          {items.map((item) => `${item.name} ₹${inr(item.amount)}`).join(" + ")} ={" "}
          <strong>₹{inr(total)}</strong> per bill
        </p>
      </div>
    </div>
  );
}

// Full bill in a modal, for checking any one student's bill in a bulk run.
function BillDialog({ bill, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (bill && !dialog.open) dialog.showModal();
  }, [bill]);

  return (
    <dialog
      ref={ref}
      className="bill-dialog"
      aria-label={bill ? `Bill for ${bill.studentName}` : "Bill"}
      onClose={onClose}
      onClick={(e) => {
        // a click on the dialog element itself is a click on the backdrop
        if (e.target === ref.current) ref.current.close();
      }}
    >
      {bill && (
        <div className="bill-dialog-body">
          <div className="bill-dialog-header">
            <div>
              <h2>{bill.studentName}</h2>
              <p className="muted">
                {bill.invoiceNo} · {bill.cycle.label} · ₹{formatCurrency(bill.total)}
              </p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => ref.current.close()}>
              Close
            </button>
          </div>
          <BillPreview bill={bill} />
        </div>
      )}
    </dialog>
  );
}

export default function BillReview({ bills, onDownload, downloading, progress }) {
  const [openBill, setOpenBill] = useState(null);
  const grandTotal = bills.reduce((sum, b) => sum + b.total, 0);
  const isBulk = bills.length > 1;
  const columns = bills[0].items.map((item) => item.name);

  return (
    <section className="card preview-card">
      <div className="card-header preview-header">
        <div>
          <h2>Review Before Download</h2>
          <p className="muted">
            {bills.length} {bills.length === 1 ? "bill" : "bills"} · Total ₹{formatCurrency(grandTotal)} ·
            Invoice numbers are reserved when you download
          </p>
        </div>
        <button type="button" className="btn btn-accent" onClick={onDownload} disabled={downloading}>
          {downloading
            ? `Generating ${progress.done}/${progress.total}…`
            : isBulk
            ? "Download All as ZIP"
            : "Download PDF"}
        </button>
      </div>

      <CycleBanner bill={bills[0]} />

      {downloading && isBulk && (
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${(progress.done / Math.max(progress.total, 1)) * 100}%` }}
          />
        </div>
      )}

      {isBulk ? (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Invoice No.</th>
                <th>Student</th>
                <th>Room</th>
                {columns.map((c) => (
                  <th key={c} className="align-right">{c} (₹)</th>
                ))}
                <th className="align-right">Total (₹)</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {bills.map((bill, i) => (
                <tr key={bill.studentId}>
                  <td data-label="#">{i + 1}</td>
                  <td data-label="Invoice No.">{bill.invoiceNo}</td>
                  <td data-label="Student">{bill.studentName}</td>
                  <td data-label="Room">{bill.roomNo}</td>
                  {bill.items.map((item) => (
                    <td key={item.name} data-label={`${item.name} (₹)`} className="align-right">
                      {formatCurrency(item.amount)}
                    </td>
                  ))}
                  <td data-label="Total (₹)" className="align-right">
                    <strong>{formatCurrency(bill.total)}</strong>
                  </td>
                  <td className="align-right">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpenBill(bill)}>
                      View bill
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <BillPreview bill={bills[0]} />
      )}

      {isBulk && <BillDialog bill={openBill} onClose={() => setOpenBill(null)} />}
    </section>
  );
}
