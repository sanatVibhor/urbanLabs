import JSZip from "jszip";
import { saveAs } from "file-saver";
import { buildInvoicePdf, invoiceFileName } from "./generateInvoicePdf";

/**
 * Generates an individual PDF per bill and packages them into a single
 * zip download, calling onProgress(done, total) as each one completes.
 */
export async function downloadBulkInvoicesZip(bills, zipFileName, onProgress) {
  const zip = new JSZip();

  for (let i = 0; i < bills.length; i++) {
    const bill = bills[i];
    const doc = buildInvoicePdf(bill);
    const blob = doc.output("blob");
    zip.file(invoiceFileName(bill), blob);
    onProgress?.(i + 1, bills.length);
    // yield to the browser so the UI (progress bar) can repaint between PDFs
    // eslint-disable-next-line no-await-in-loop
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  saveAs(zipBlob, zipFileName);
}
