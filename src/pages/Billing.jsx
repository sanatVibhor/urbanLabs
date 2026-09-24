import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import studentsSeed from "../data/students.json";
import BillingForm from "../components/BillingForm";
import PreviewTable from "../components/PreviewTable";
import { buildPreviewBills, finalizeBills } from "../utils/buildBill";
import { downloadInvoicePdf } from "../utils/generateInvoicePdf";
import { downloadBulkInvoicesZip } from "../utils/bulkInvoicePdf";
import { currentMonthValue, parseMonthInput, todayIso } from "../utils/formatDate";
import { useLocalCollection } from "../utils/useLocalCollection";

export default function Billing() {
  const [students] = useLocalCollection("students", studentsSeed.students);
  const location = useLocation();
  const preselectId = location.state?.studentId;
  const preselectStudent = preselectId
    ? students.find((st) => String(st.id) === String(preselectId))
    : null;

  const [selectedId, setSelectedId] = useState(preselectStudent ? String(preselectStudent.id) : "");
  const [billingMonth, setBillingMonth] = useState(currentMonthValue());
  const [invoiceDate, setInvoiceDate] = useState(todayIso());
  const [phone, setPhone] = useState(preselectStudent?.phone || "");

  const [previewBills, setPreviewBills] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState("");

  const isBulk = selectedId === "all";
  const canGenerate = Boolean(selectedId) && Boolean(billingMonth) && Boolean(invoiceDate);

  const targetStudents = useMemo(() => {
    if (selectedId === "all") return students;
    const s = students.find((st) => String(st.id) === String(selectedId));
    return s ? [s] : [];
  }, [selectedId, students]);

  function handleStudentChange(id) {
    setSelectedId(id);
    setPreviewBills(null);
    setError("");
    if (id === "all") {
      setPhone("");
    } else {
      const s = students.find((st) => String(st.id) === String(id));
      setPhone(s?.phone || "");
    }
  }

  function handleGenerate() {
    setError("");
    if (targetStudents.length === 0) {
      setError("Select a student, or choose All Students.");
      return;
    }
    const { label: monthLabel } = parseMonthInput(billingMonth);
    if (!monthLabel) {
      setError("Choose a billing month.");
      return;
    }
    const bills = buildPreviewBills(targetStudents, {
      billingMonth,
      invoiceDate,
      phone: isBulk ? undefined : phone,
    });
    setPreviewBills(bills);
  }

  async function handleDownload() {
    if (!previewBills || previewBills.length === 0) return;
    setDownloading(true);
    setProgress({ done: 0, total: previewBills.length });

    try {
      const finalBills = finalizeBills(previewBills, targetStudents, {
        billingMonth,
        invoiceDate,
      });

      if (finalBills.length === 1) {
        downloadInvoicePdf(finalBills[0]);
      } else {
        const { label: monthLabel } = parseMonthInput(billingMonth);
        const zipName = `UrbanNest_Bills_${monthLabel.replace(" ", "_")}.zip`;
        await downloadBulkInvoicesZip(finalBills, zipName, (done, total) =>
          setProgress({ done, total })
        );
      }
      setPreviewBills(finalBills);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Billing</h1>
        <p className="muted">Generate Bill of Supply invoices for one student or the whole hostel.</p>
      </div>

      <BillingForm
        students={students}
        selectedId={selectedId}
        onStudentChange={handleStudentChange}
        billingMonth={billingMonth}
        onBillingMonthChange={(v) => {
          setBillingMonth(v);
          setPreviewBills(null);
        }}
        invoiceDate={invoiceDate}
        onInvoiceDateChange={(v) => {
          setInvoiceDate(v);
          setPreviewBills(null);
        }}
        phone={phone}
        onPhoneChange={setPhone}
        isBulk={isBulk}
        onGenerate={handleGenerate}
        canGenerate={canGenerate}
      />

      {error && <div className="alert">{error}</div>}

      {previewBills && previewBills.length > 0 && (
        <PreviewTable
          bills={previewBills}
          onDownload={handleDownload}
          downloading={downloading}
          progress={progress}
        />
      )}
    </div>
  );
}
