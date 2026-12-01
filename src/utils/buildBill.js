import { CYCLE_MONTHS, MAINTENANCE_PER_MONTH, TRANSPORT_PER_MONTH } from "./billingConfig";
import { formatDateDDMMYYYY, monthRange } from "./formatDate";
import { peekInvoiceNumbers, nextInvoiceNumber } from "./invoiceNumber";

export function billingCycleFor(cycleStart) {
  return monthRange(cycleStart, CYCLE_MONTHS);
}

function billItemsFor(student, cycle) {
  const n = cycle.months;
  return [
    {
      name: "Hostel Fees",
      label: `Hostel Fees (Including 3 Time Meal) (${cycle.shortLabel})`,
      monthly: Number(student.monthlyFee) || 0,
    },
    { name: "Transportation", label: `Transportation (${n} Months)`, monthly: TRANSPORT_PER_MONTH },
    { name: "Maintenance", label: `Maintenance (${n} Months)`, monthly: MAINTENANCE_PER_MONTH },
  ].map((item) => ({ ...item, amount: item.monthly * n }));
}

function baseBill(student, { cycleStart, invoiceDate, receiver }) {
  const cycle = billingCycleFor(cycleStart);
  const items = billItemsFor(student, cycle);
  return {
    studentId: student.id,
    studentName: student.name,
    roomNo: student.roomNo,
    sharingType: student.sharingType,
    date: formatDateDDMMYYYY(invoiceDate),
    cycle,
    receiverLines: [receiver.institution, receiver.city].map((l) => l.trim()).filter(Boolean),
    items,
    total: items.reduce((sum, item) => sum + item.amount, 0),
  };
}

// Builds preview bills with provisional (non-consumed) invoice numbers.
// options: { cycleStart: "YYYY-MM", invoiceDate: "YYYY-MM-DD",
//            receiver: { institution, city } }
export function buildPreviewBills(students, options) {
  const provisionalNumbers = peekInvoiceNumbers(options.invoiceDate, students.length);
  return students.map((student, i) => ({
    ...baseBill(student, options),
    invoiceNo: provisionalNumbers[i],
  }));
}

// Finalizes bills right before PDF generation: allocates real, persisted
// invoice numbers in order so nothing is skipped even if other invoices were
// generated between preview and download. Everything else stays exactly as
// reviewed on screen.
export function finalizeBills(previewBills, invoiceDate) {
  return previewBills.map((bill) => ({ ...bill, invoiceNo: nextInvoiceNumber(invoiceDate) }));
}
