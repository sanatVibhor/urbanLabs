import StudentSelect from "./StudentSelect";
import { CYCLE_MONTHS, ROOM_TYPES, cycleTotalFor } from "../utils/billingConfig";
import { billingCycleFor } from "../utils/buildBill";

const inr = (n) => n.toLocaleString("en-IN");

export default function BillingForm({
  students,
  selectedId,
  onStudentChange,
  roomTypeId,
  onRoomTypeChange,
  isBulk,
  cycleStart,
  onCycleStartChange,
  invoiceDate,
  onInvoiceDateChange,
  receiver,
  onReceiverChange,
  onGenerate,
  canGenerate,
}) {
  const cycle = billingCycleFor(cycleStart);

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
          <p className="muted">
            Bills cover a {CYCLE_MONTHS}-month cycle. Fill in the details, review the bill on screen,
            then export a print-ready PDF.
          </p>
        </div>
      </div>

      <div className="form-grid">
        <div className="field field-wide">
          <StudentSelect students={students} value={selectedId} onChange={onStudentChange} />
        </div>

        <fieldset className="field-wide room-type-field">
          <legend className="field-label">Room Type</legend>
          <div className="room-type-options">
            {ROOM_TYPES.map((t) => (
              <label
                key={t.id}
                className={`room-type-option ${roomTypeId === t.id ? "is-selected" : ""}`}
              >
                <input
                  type="radio"
                  name="room-type"
                  value={t.id}
                  checked={roomTypeId === t.id}
                  onChange={() => onRoomTypeChange(t.id)}
                  required
                />
                <span className="room-type-name">{t.label}</span>
                <span className="room-type-meta">
                  Hostel fees ₹{inr(t.hostelFee)} · Total ₹{inr(cycleTotalFor(t))}
                </span>
              </label>
            ))}
          </div>
          {isBulk && (
            <p className="field-hint">Applies to every student's bill in this run.</p>
          )}
        </fieldset>

        <div className="field">
          <label className="field-label" htmlFor="cycle-start">
            Cycle Start Month
          </label>
          <input
            id="cycle-start"
            type="month"
            value={cycleStart}
            onChange={(e) => onCycleStartChange(e.target.value)}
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
          <label className="field-label" htmlFor="receiver-institution">
            College / Campus
          </label>
          <input
            id="receiver-institution"
            type="text"
            value={receiver.institution}
            placeholder="e.g. Amity, Main Campus"
            onChange={(e) => onReceiverChange({ ...receiver, institution: e.target.value })}
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="receiver-city">
            City, State
          </label>
          <input
            id="receiver-city"
            type="text"
            value={receiver.city}
            placeholder="e.g. Ranchi, Jharkhand"
            onChange={(e) => onReceiverChange({ ...receiver, city: e.target.value })}
          />
        </div>
      </div>

      <div className="form-actions form-actions--split">
        <p className="cycle-note">
          {cycle ? (
            <>
              <strong>{CYCLE_MONTHS}-month billing cycle:</strong> {cycle.label}
            </>
          ) : (
            `Pick a start month for the ${CYCLE_MONTHS}-month billing cycle.`
          )}
        </p>
        <button type="submit" className="btn btn-primary" disabled={!canGenerate}>
          Generate Preview
        </button>
      </div>
    </form>
  );
}
