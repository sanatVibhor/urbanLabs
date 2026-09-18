import { useMemo, useState } from "react";
import studentsData from "./data/students.json";
import BillingForm from "./components/BillingForm";
import PreviewTable from "./components/PreviewTable";
import { buildPreviewBills, finalizeBills } from "./utils/buildBill";
import { downloadInvoicePdf } from "./utils/generateInvoicePdf";
import { downloadBulkInvoicesZip } from "./utils/bulkInvoicePdf";
import { currentMonthValue, parseMonthInput, todayIso } from "./utils/formatDate";
import "./App.css";

const students = studentsData.students;

export default function App() {
  const [selectedId, setSelectedId] = useState("");
  const [billingMonth, setBillingMonth] = useState(currentMonthValue());
  const [invoiceDate, setInvoiceDate] = useState(todayIso());
  const [phone, setPhone] = useState("");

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
  }, [selectedId]);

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
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">UN</div>
          <div>
            <div className="brand-name">Urban Nest</div>
            <div className="brand-sub">Hostel Billing</div>
          </div>
        </div>
        <div className="topbar-meta">{students.length} students enrolled</div>
      </header>

      <main className="content">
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
      </main>

      <footer className="page-footer">
        Urban Nest · Road No. 5, Krishna Path, Sail City, Ranchi, Jharkhand
      </footer>
    </div>
  );
}
