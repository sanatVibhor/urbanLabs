import { jsPDF } from "jspdf";
import { COMPANY } from "./billingConfig";
import { amountInWords, formatCurrency } from "./numberToWords";

// Geometry (mm on A4) measured from the hostel's current paper "Bill of Supply".
const PAGE_W = 210;
const X0 = 11.5;
const X1 = 198.5;
const CONTENT_W = X1 - X0;

// top:    Particulars | Invoice No. | Dated
// bottom: Description of Service | Amount (Rs.)   (shares the first split)
const COL_A_X = X0 + CONTENT_W * 0.51;
const COL_B_X = X0 + CONTENT_W * 0.745;

const PAD = 1.5; // text inset from cell borders
const LINE = 4.1; // body line spacing
const BODY_SIZE = 9.5;

function hline(doc, y, xa = X0, xb = X1) {
  doc.line(xa, y, xb, y);
}

function vline(doc, x, ya, yb) {
  doc.line(x, ya, x, yb);
}

function setFont(doc, style, size = BODY_SIZE) {
  doc.setFont("helvetica", style);
  doc.setFontSize(size);
}

/**
 * Draws one full invoice for a single bill into the given jsPDF document
 * at the current page, replicating the Urban Nest "Bill of Supply" layout.
 */
function drawInvoice(doc, bill) {
  const { invoiceNo, date, studentName, receiverLines, items, total } = bill;

  doc.setDrawColor(0, 0, 0);
  doc.setTextColor(0, 0, 0);
  doc.setLineWidth(0.25);

  setFont(doc, "bold", 10.5);
  doc.text("BILL OF SUPPLY", PAGE_W / 2, 29.5, { align: "center" });

  const tableTop = 34.5;
  let y = tableTop;

  // ---- header row: Particulars | Invoice No. | Dated ----
  const headerH = 5.5;
  setFont(doc, "bold");
  doc.text("Particulars", (X0 + COL_A_X) / 2, y + 4, { align: "center" });
  doc.text("Invoice No.", (COL_A_X + COL_B_X) / 2, y + 4, { align: "center" });
  doc.text("Dated", (COL_B_X + X1) / 2, y + 4, { align: "center" });
  y += headerH;
  hline(doc, y);

  // ---- parties: provider over receiver | invoice no | date ----
  const partiesTop = y;
  const providerH = 40;
  const partiesH = 74;

  let ty = partiesTop + 4;
  setFont(doc, "bold");
  doc.text("Service Provider", X0 + PAD, ty);
  ty += 8;
  setFont(doc, "normal");
  doc.text(COMPANY.name, X0 + PAD, ty);
  ty += LINE;
  doc.text("Address:", X0 + PAD, ty);
  const addrX = X0 + PAD + doc.getTextWidth("Address: ");
  COMPANY.addressLines.forEach((l, i) => doc.text(l, addrX, ty + i * LINE));

  hline(doc, partiesTop + providerH, X0, COL_A_X);

  ty = partiesTop + providerH + 3.9;
  doc.text("Service Receiver", X0 + PAD, ty);
  ty += 8.1;
  doc.text(`${studentName},`, X0 + PAD, ty);
  receiverLines.forEach((l, i) => doc.text(l, X0 + PAD, ty + (i + 1) * LINE));

  doc.text(invoiceNo, (COL_A_X + COL_B_X) / 2, partiesTop + 4, { align: "center" });
  doc.text(date, (COL_B_X + X1) / 2, partiesTop + 4, { align: "center" });

  y = partiesTop + partiesH;
  vline(doc, COL_A_X, tableTop, y);
  vline(doc, COL_B_X, tableTop, y);
  hline(doc, y);

  // ---- Description of Service | Amount (Rs.) ----
  const lowerTop = y;
  const descH = 10.5;
  setFont(doc, "bold");
  doc.text("Description of Service", X0 + PAD, y + 9);
  doc.text("Amount (Rs.)", (COL_A_X + X1) / 2, y + 9, { align: "center" });
  y += descH;
  hline(doc, y);

  // ---- "Being Fees Towards" + line items ----
  const itemsTop = y;
  doc.text("Being Fees Towards", X0 + PAD, itemsTop + 10);
  setFont(doc, "normal");
  const labelW = COL_A_X - X0 - PAD * 2;
  let iy = itemsTop + 19.2;
  items.forEach((item) => {
    const lines = doc.splitTextToSize(`-${item.label}`, labelW);
    doc.text(lines, X0 + PAD, iy);
    doc.text(formatCurrency(item.amount), X1 - PAD, iy, { align: "right" });
    iy += lines.length * LINE;
  });
  y = iy - LINE + 6.6;
  hline(doc, y);

  // ---- total ----
  const totalH = 8.4;
  setFont(doc, "bold");
  doc.text(formatCurrency(total), X1 - PAD, y + totalH - 1.8, { align: "right" });
  y += totalH;
  hline(doc, y);

  // ---- bank details ----
  const bankH = 40.4;
  const bankLabels = COMPANY.bank.map(([label]) => `${label} :`);
  const bankValueX = X0 + PAD + Math.max(...bankLabels.map((l) => doc.getTextWidth(l))) + 2.5;
  COMPANY.bank.forEach(([, value], i) => {
    const by = y + 9.9 + i * 4.15;
    doc.text(bankLabels[i], X0 + PAD, by);
    doc.text(value, bankValueX, by);
  });
  y += bankH;
  vline(doc, COL_A_X, lowerTop, y);
  hline(doc, y);

  // ---- amount in words + signature ----
  const closingTop = y;
  const closingH = 52.7;
  setFont(doc, "normal");
  doc.text("Amount Chargeable (in words)", X0 + PAD, closingTop + 8);
  doc.text("E. & O. E.", 162.5, closingTop + 8, { align: "center" });
  doc.text(doc.splitTextToSize(amountInWords(total), 108), X0 + PAD, closingTop + 16.5);
  doc.text(`M/S ${COMPANY.name}`, 123.3, closingTop + 20.3);
  doc.text(`for ${COMPANY.name}`, X1 - 5.5, closingTop + 24.7, { align: "right" });
  doc.text(COMPANY.signatoryTitle, 180.5, closingTop + 45.4, { align: "center" });
  doc.text(`(${COMPANY.signatory})`, 180.5, closingTop + 49.6, { align: "center" });
  y = closingTop + closingH;

  doc.rect(X0, tableTop, CONTENT_W, y - tableTop);

  // ---- footer ----
  setFont(doc, "normal", 8);
  doc.text(
    `For any enquiry, reach out via email at ${COMPANY.email}, call on ${COMPANY.phone}`,
    PAGE_W / 2,
    y + 6.5,
    { align: "center" }
  );
  setFont(doc, "italic", 8);
  doc.text("Thank You For Your Business!", PAGE_W / 2, y + 14, { align: "center" });
}

export function buildInvoicePdf(bill) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  drawInvoice(doc, bill);
  return doc;
}

export function invoiceFileName(bill) {
  const safeName = bill.studentName.replace(/[^a-z0-9]+/gi, "_");
  const safeInvoice = bill.invoiceNo.replace(/[^a-z0-9]+/gi, "_");
  return `UrbanNest_${safeName}_${safeInvoice}.pdf`;
}

export function downloadInvoicePdf(bill) {
  const doc = buildInvoicePdf(bill);
  doc.save(invoiceFileName(bill));
}
