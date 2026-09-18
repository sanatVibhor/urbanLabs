// "2025-05-26" -> "26-05-2025"
export function formatDateDDMMYYYY(isoDate) {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-");
  return `${d}-${m}-${y}`;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// "2025-05" -> { name: "May", year: "2025", label: "May 2025" }
export function parseMonthInput(monthValue) {
  if (!monthValue) return { name: "", year: "", label: "" };
  const [y, m] = monthValue.split("-");
  const name = MONTH_NAMES[Number(m) - 1] || "";
  return { name, year: y, label: `${name} ${y}` };
}

export function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function currentMonthValue() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}
