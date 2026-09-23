const TONE_CLASS = {
  Paid: "badge-success",
  Resolved: "badge-success",
  Pending: "badge-warning",
  "In Progress": "badge-warning",
  Overdue: "badge-danger",
  Open: "badge-danger",
  Low: "badge-neutral",
  Medium: "badge-warning",
  High: "badge-danger",
  Full: "badge-neutral",
  Vacant: "badge-success",
};

export default function Badge({ children, tone }) {
  const cls = tone || TONE_CLASS[children] || "badge-neutral";
  return <span className={`badge ${cls}`}>{children}</span>;
}
