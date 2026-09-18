const STORAGE_KEY = "urbannest_invoice_seq";

// Indian financial year runs April -> March
export function financialYearFor(dateStr) {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = d.getMonth() + 1; // 1-12
  const startYear = month >= 4 ? year : year - 1;
  return `${startYear}-${startYear + 1}`;
}

function readSeqMap() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function writeSeqMap(map) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

// Allocates and persists the next invoice number for the given financial year.
export function nextInvoiceNumber(dateStr) {
  const fy = financialYearFor(dateStr);
  const map = readSeqMap();
  const next = (map[fy] || 0) + 1;
  map[fy] = next;
  writeSeqMap(map);
  return `UN/${fy}/${next}`;
}

// Previews what the next invoice number(s) would be without consuming them,
// so a preview table can show provisional numbers before the user commits
// by actually downloading the PDF(s).
export function peekInvoiceNumbers(dateStr, count) {
  const fy = financialYearFor(dateStr);
  const map = readSeqMap();
  const start = (map[fy] || 0) + 1;
  return Array.from({ length: count }, (_, i) => `UN/${fy}/${start + i}`);
}

export function resetInvoiceSequence() {
  localStorage.removeItem(STORAGE_KEY);
}
