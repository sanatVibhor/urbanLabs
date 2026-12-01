import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import studentsSeed from "../data/students.json";
import BillingForm from "../components/BillingForm";
import BillReview from "../components/BillReview";
import { DEFAULT_RECEIVER, roomTypeById } from "../utils/billingConfig";
import { billingCycleFor, buildPreviewBills, finalizeBills } from "../utils/buildBill";
import { downloadInvoicePdf } from "../utils/generateInvoicePdf";
import { downloadBulkInvoicesZip } from "../utils/bulkInvoicePdf";
import { currentMonthValue, todayIso } from "../utils/formatDate";
import { useLocalCollection } from "../utils/useLocalCollection";

export default function Billing() {
  const [students] = useLocalCollection("students", studentsSeed.students);
  const location = useLocation();
  const preselectId = location.state?.studentId;
  const preselectStudent = preselectId
    ? students.find((st) => String(st.id) === String(preselectId))
    : null;

  const [selectedId, setSelectedId] = useState(preselectStudent ? String(preselectStudent.id) : "");
  const [roomTypeId, setRoomTypeId] = useState("");
  const [cycleStart, setCycleStart] = useState(currentMonthValue());
  const [invoiceDate, setInvoiceDate] = useState(todayIso());
  const [receiver, setReceiver] = useState(DEFAULT_RECEIVER);

  const [previewBills, setPreviewBills] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState("");

  const canGenerate =
    Boolean(selectedId) && Boolean(roomTypeId) && Boolean(cycleStart) && Boolean(invoiceDate);

  const targetStudents = useMemo(() => {
    if (selectedId === "all") return students;
    const s = students.find((st) => String(st.id) === String(selectedId));
    return s ? [s] : [];
  }, [selectedId, students]);

  // Any change to the inputs invalidates a preview that was built from them.
  function withReset(setter) {
    return (value) => {
      setter(value);
      setPreviewBills(null);
      setError("");
    };
  }

  function handleGenerate() {
    setError("");
    if (targetStudents.length === 0) {
      setError("Select a student, or choose All Students.");
      return;
    }
    if (!roomTypeById(roomTypeId)) {
      setError("Choose the room type.");
      return;
    }
    if (!billingCycleFor(cycleStart)) {
      setError("Choose the start month of the billing cycle.");
      return;
    }
    setPreviewBills(
      buildPreviewBills(targetStudents, { cycleStart, roomTypeId, invoiceDate, receiver })
    );
  }

  async function handleDownload() {
    if (!previewBills || previewBills.length === 0) return;
    setDownloading(true);
    setProgress({ done: 0, total: previewBills.length });

    try {
      const finalBills = finalizeBills(previewBills, invoiceDate);

      if (finalBills.length === 1) {
        downloadInvoicePdf(finalBills[0]);
      } else {
        const zipName = `UrbanNest_Bills_${finalBills[0].cycle.fileLabel}.zip`;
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
        onStudentChange={withReset(setSelectedId)}
        roomTypeId={roomTypeId}
        onRoomTypeChange={withReset(setRoomTypeId)}
        isBulk={selectedId === "all"}
        cycleStart={cycleStart}
        onCycleStartChange={withReset(setCycleStart)}
        invoiceDate={invoiceDate}
        onInvoiceDateChange={withReset(setInvoiceDate)}
        receiver={receiver}
        onReceiverChange={withReset(setReceiver)}
        onGenerate={handleGenerate}
        canGenerate={canGenerate}
      />

      {error && <div className="alert">{error}</div>}

      {previewBills && previewBills.length > 0 && (
        <BillReview
          bills={previewBills}
          onDownload={handleDownload}
          downloading={downloading}
          progress={progress}
        />
      )}
    </div>
  );
}
