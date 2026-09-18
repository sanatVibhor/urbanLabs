import { jsPDF } from "jspdf";
import { amountInWords, formatCurrency } from "./numberToWords";

const COMPANY = {
  name: "URBAN NEST",
  addressLines: ["Road No. 5, Krishna Path,", "Sail City, Ranchi,", "Ranchi - 834007, Jharkhand"],
  contact: "+91 6201442002",
  bank: {
    name: "Bank Of Baroda",
    accountNo: "59490200000401",
    accountName: "Urban Nest",
    ifsc: "BARB0ARGORA",
    accountType: "Current",
    branch: "Argora Branch, Ranchi",
  },
  signatory: "JK Sinha",
  footerEmail: "urbandesignfirm@gmail.com",
  footerPhone: "+91 62014 42002",
};

const PAGE_W = 210;
const MARGIN = 15;
const X0 = MARGIN;
const X1 = PAGE_W - MARGIN;
const CONTENT_W = X1 - X0;

// top 3-column split (Particulars | Invoice No. | Dated)
const COL_A_X = X0 + 110;
const COL_B_X = COL_A_X + 35;

// bottom 2-column split (Description | Amount)
const COL_D_X = X0 + CONTENT_W * 0.72;

function line(doc, x1, y1, x2, y2) {
  doc.setDrawColor(60, 60, 60);
  doc.setLineWidth(0.25);
  doc.line(x1, y1, x2, y2);
}

function rect(doc, x, y, w, h) {
  doc.setDrawColor(60, 60, 60);
  doc.setLineWidth(0.25);
  doc.rect(x, y, w, h);
}

/**
 * Draws one full invoice for a single bill into the given jsPDF document
 * at the current page, replicating the Urban Nest "Bill of Supply" layout.
 */
function drawInvoice(doc, bill) {
  const { invoiceNo, date, studentName, course, phone, items } = bill;
  const total = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  let y = 20;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("BILL OF SUPPLY", PAGE_W / 2, y, { align: "center" });

  y += 8;
  const tableTop = y;

  // ---- header row: Particulars | Invoice No. | Dated ----
  const headerH = 8;
  rect(doc, X0, y, CONTENT_W, headerH);
  line(doc, COL_A_X, y, COL_A_X, y + headerH);
  line(doc, COL_B_X, y, COL_B_X, y + headerH);

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("Particulars", X0 + (COL_A_X - X0) / 2, y + 5.5, { align: "center" });
  doc.text("Invoice No.", COL_A_X + (COL_B_X - COL_A_X) / 2, y + 5.5, { align: "center" });
  doc.text("Dated", COL_B_X + (X1 - COL_B_X) / 2, y + 5.5, { align: "center" });
  y += headerH;

  // ---- big content row: provider / receiver block + invoice no / date values ----
  const bigRowH = 78;
  rect(doc, X0, y, CONTENT_W, bigRowH);
  line(doc, COL_A_X, y, COL_A_X, y + bigRowH);
  line(doc, COL_B_X, y, COL_B_X, y + bigRowH);

  let ty = y + 6;
  const padX = X0 + 2;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text("Service Provider", padX, ty);
  doc.setLineWidth(0.2);
  doc.line(padX, ty + 0.8, padX + 26, ty + 0.8);
  ty += 5;
  doc.setFontSize(10);
  doc.text(COMPANY.name, padX, ty);
  ty += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Address:", padX, ty);
  COMPANY.addressLines.forEach((l, i) => {
    doc.text(l, padX + 15, ty + i * 4.6);
  });
  ty += COMPANY.addressLines.length * 4.6 + 5;
  doc.text(`Contact : ${COMPANY.contact}`, padX, ty);

  ty += 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text("Service Receiver", padX, ty);
  doc.line(padX, ty + 0.8, padX + 27, ty + 0.8);
  ty += 6;
  doc.setFontSize(10);
  doc.text(`${studentName}, Course- ${course}`, padX, ty);
  ty += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Contact no - ${phone}`, padX, ty);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(invoiceNo, COL_A_X + 3, y + 6);
  doc.text(date, COL_B_X + 3, y + 6);

  y += bigRowH;

  // ---- Description of Service | Amount (Rs.) header ----
  const descHeaderH = 8;
  rect(doc, X0, y, CONTENT_W, descHeaderH);
  line(doc, COL_D_X, y, COL_D_X, y + descHeaderH);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Description of Service", X0 + 2, y + 5.5);
  doc.text("Amount (Rs.)", COL_D_X + (X1 - COL_D_X) / 2, y + 5.5, { align: "center" });
  y += descHeaderH;

  // ---- "Being Fees towards" row ----
  const beingH = 7;
  rect(doc, X0, y, CONTENT_W, beingH);
  line(doc, COL_D_X, y, COL_D_X, y + beingH);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Being  Fees towards", X0 + 2, y + 5);
  y += beingH;

  // ---- item rows ----
  const itemH = 8;
  doc.setFont("helvetica", "normal");
  items.forEach((item) => {
    rect(doc, X0, y, CONTENT_W, itemH);
    line(doc, COL_D_X, y, COL_D_X, y + itemH);
    doc.text(`- ${item.label}`, X0 + 4, y + 5.5);
    doc.text(formatCurrency(item.amount), X1 - 3, y + 5.5, { align: "right" });
    y += itemH;
  });

  // ---- total row ----
  const totalH = 8;
  rect(doc, X0, y, CONTENT_W, totalH);
  line(doc, COL_D_X, y, COL_D_X, y + totalH);
  doc.setFont("helvetica", "bold");
  doc.text(formatCurrency(total), X1 - 3, y + 5.5, { align: "right" });
  y += totalH;

  // ---- bank details block ----
  const bankRows = [
    ["Bank Name:", COMPANY.bank.name],
    ["Account No.:", COMPANY.bank.accountNo],
    ["Name-", COMPANY.bank.accountName],
    ["IFSC Code:-", COMPANY.bank.ifsc],
    ["Account Type", COMPANY.bank.accountType],
    ["Branch:", COMPANY.bank.branch],
  ];
  const bankH = 32;
  rect(doc, X0, y, CONTENT_W, bankH);
  doc.setFontSize(9.5);
  bankRows.forEach((row, i) => {
    const ry = y + 5 + i * 4.6;
    doc.setFont("helvetica", "bold");
    doc.text(row[0], X0 + 2, ry);
    doc.setFont("helvetica", "normal");
    doc.text(row[1], X0 + 32, ry);
  });
  y += bankH;

  // ---- amount chargeable in words ----
  const wordsH = 16;
  rect(doc, X0, y, CONTENT_W, wordsH);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text("Amount Chargeable (in words)", X0 + 2, y + 5);
  doc.line(X0 + 2, y + 5.8, X0 + 55, y + 5.8);
  doc.setFont("helvetica", "italic");
  doc.text("E. & O. E.", X1 - 2, y + 5, { align: "right" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text(amountInWords(total), X0 + 2, y + 12);
  y += wordsH;

  // ---- signature block ----
  const sigH = 26;
  rect(doc, X0, y, CONTENT_W, sigH);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`For ${COMPANY.name}`, X1 - 2, y + 6, { align: "right" });
  doc.setFont("helvetica", "bold");
  doc.text(`(${COMPANY.signatory})`, X1 - 2, y + sigH - 4, { align: "right" });
  y += sigH;

  const tableBottom = y;

  // outer border reinforcement (in case rounding left tiny gaps)
  rect(doc, X0, tableTop, CONTENT_W, tableBottom - tableTop);

  // ---- footer ----
  y += 12;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    `For any enquiry, reach out via email at ${COMPANY.footerEmail}, call on ${COMPANY.footerPhone}`,
    PAGE_W / 2,
    y,
    { align: "center" }
  );
  y += 8;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(10);
  doc.text("Thank You For Your Business!", PAGE_W / 2, y, { align: "center" });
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
