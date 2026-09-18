import { formatCurrency } from "../utils/numberToWords";

export default function PreviewTable({ bills, onDownload, downloading, progress }) {
  const total = bills.reduce(
    (sum, b) => sum + b.items.reduce((s, it) => s + Number(it.amount || 0), 0),
    0
  );
  const isBulk = bills.length > 1;

  return (
    <section className="card preview-card">
      <div className="card-header preview-header">
        <div>
          <h2>Review Before Download</h2>
          <p className="muted">
            {bills.length} {bills.length === 1 ? "bill" : "bills"} · Total ₹{formatCurrency(total)}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-accent"
          onClick={onDownload}
          disabled={downloading}
        >
          {downloading
            ? `Generating ${progress.done}/${progress.total}…`
            : isBulk
            ? "Download All as ZIP"
            : "Download PDF"}
        </button>
      </div>

      {downloading && isBulk && (
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${(progress.done / Math.max(progress.total, 1)) * 100}%` }}
          />
        </div>
      )}

      <div className="table-wrap">
        <table className="preview-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Invoice No.</th>
              <th>Student</th>
              <th>Course</th>
              <th>Room</th>
              <th>Phone</th>
              <th>Billing Period</th>
              <th>Date</th>
              <th className="align-right">Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill, i) => {
              const amount = bill.items.reduce((s, it) => s + Number(it.amount || 0), 0);
              return (
                <tr key={bill.studentId}>
                  <td data-label="#">{i + 1}</td>
                  <td data-label="Invoice No.">{bill.invoiceNo}</td>
                  <td data-label="Student">{bill.studentName}</td>
                  <td data-label="Course">{bill.course}</td>
                  <td data-label="Room">{bill.roomNo}</td>
                  <td data-label="Phone">{bill.phone}</td>
                  <td data-label="Billing Period">{bill.billingMonthLabel}</td>
                  <td data-label="Date">{bill.date}</td>
                  <td data-label="Amount (₹)" className="align-right">
                    {formatCurrency(amount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
