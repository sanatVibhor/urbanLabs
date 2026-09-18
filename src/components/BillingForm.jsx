import StudentSelect from "./StudentSelect";

export default function BillingForm({
  students,
  selectedId,
  onStudentChange,
  billingMonth,
  onBillingMonthChange,
  invoiceDate,
  onInvoiceDateChange,
  phone,
  onPhoneChange,
  isBulk,
  onGenerate,
  canGenerate,
}) {
  return (
    <form
      className="card form-card"
      onSubmit={(e) => {
        e.preventDefault();
        onGenerate();
      }}
    >
      <div className="card-header">
        <div>
          <h2>Generate Hostel Bill</h2>
          <p className="muted">Fill in the details, preview, then export a print-ready PDF.</p>
        </div>
      </div>

      <div className="form-grid">
        <div className="field field-wide">
          <StudentSelect students={students} value={selectedId} onChange={onStudentChange} />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="billing-month">
            Billing Month
          </label>
          <input
            id="billing-month"
            type="month"
            value={billingMonth}
            onChange={(e) => onBillingMonthChange(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="invoice-date">
            Invoice Date
          </label>
          <input
            id="invoice-date"
            type="date"
            value={invoiceDate}
            onChange={(e) => onInvoiceDateChange(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="phone-number">
            Phone Number
          </label>
          <input
            id="phone-number"
            type="tel"
            value={isBulk ? "" : phone}
            placeholder={isBulk ? "Uses each student's saved number" : "+91 XXXXXXXXXX"}
            onChange={(e) => onPhoneChange(e.target.value)}
            disabled={isBulk}
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={!canGenerate}>
          Generate Preview
        </button>
      </div>
    </form>
  );
}
