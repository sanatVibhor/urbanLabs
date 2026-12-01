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

// Short forms as written on the hostel's bills, e.g. "(Sept - Nov)".
const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "June",
  "July", "Aug", "Sept", "Oct", "Nov", "Dec",
];

// A run of `count` months starting at a month input value.
// ("2026-09", 3) -> {
//   months: 3,
//   shortLabel: "Sept - Nov",               // printed on the bill
//   label: "September – November 2026",     // shown on screen
//   fileLabel: "Sept-Nov_2026",             // used in download names
// }
// Years are spelled out on both ends when the run crosses into a new year.
// Returns null for an empty or malformed value.
export function monthRange(startValue, count) {
  if (!startValue) return null;
  const [y, m] = startValue.split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) return null;

  const startMonth = m - 1;
  const endIndex = startMonth + count - 1;
  const endMonth = endIndex % 12;
  const endYear = y + Math.floor(endIndex / 12);

  if (endYear === y) {
    return {
      months: count,
      shortLabel: `${MONTH_SHORT[startMonth]} - ${MONTH_SHORT[endMonth]}`,
      label: `${MONTH_NAMES[startMonth]} – ${MONTH_NAMES[endMonth]} ${y}`,
      fileLabel: `${MONTH_SHORT[startMonth]}-${MONTH_SHORT[endMonth]}_${y}`,
    };
  }
  return {
    months: count,
    shortLabel: `${MONTH_SHORT[startMonth]} ${y} - ${MONTH_SHORT[endMonth]} ${endYear}`,
    label: `${MONTH_NAMES[startMonth]} ${y} – ${MONTH_NAMES[endMonth]} ${endYear}`,
    fileLabel: `${MONTH_SHORT[startMonth]}${y}-${MONTH_SHORT[endMonth]}${endYear}`,
  };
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
