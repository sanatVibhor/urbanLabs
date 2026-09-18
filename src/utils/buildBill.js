import { formatDateDDMMYYYY, parseMonthInput } from "./formatDate";
import { peekInvoiceNumbers, nextInvoiceNumber } from "./invoiceNumber";

function billItemsFor(student, monthLabel) {
  return [
    {
      label: `Hostel Fees for the month of ${monthLabel}`,
      amount: student.monthlyFee,
    },
  ];
}

function baseBill(student, { billingMonth, invoiceDate, phone }) {
  const { label: monthLabel } = parseMonthInput(billingMonth);
  return {
    studentId: student.id,
    studentName: student.name,
    course: student.course,
    roomNo: student.roomNo,
    phone: phone ?? student.phone,
    date: formatDateDDMMYYYY(invoiceDate),
    billingMonthLabel: monthLabel,
    items: billItemsFor(student, monthLabel),
  };
}

// Builds preview bills with provisional (non-consumed) invoice numbers.
// `options.phone` is only meaningful for a single-student bill (the user's
// possibly-edited phone override); bulk bills always use each student's own phone.
export function buildPreviewBills(students, options) {
  const provisionalNumbers = peekInvoiceNumbers(options.invoiceDate, students.length);
  return students.map((student, i) => ({
    ...baseBill(student, options),
    invoiceNo: provisionalNumbers[i],
  }));
}

// Finalizes bills right before PDF generation: re-derives real, persisted
// invoice numbers in order so nothing is skipped even if other invoices
// were generated between preview and download.
export function finalizeBills(previewBills, students, options) {
  return previewBills.map((bill) => {
    const student = students.find((s) => s.id === bill.studentId);
    const invoiceNo = nextInvoiceNumber(options.invoiceDate);
    return { ...baseBill(student, { ...options, phone: bill.phone }), invoiceNo };
  });
}
