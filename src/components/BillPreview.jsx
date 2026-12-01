import { COMPANY } from "../utils/billingConfig";
import { amountInWords, formatCurrency } from "../utils/numberToWords";

// On-screen copy of the PDF "Bill of Supply", rendered from the same bill
// object, so what is reviewed here is exactly what gets downloaded.
export default function BillPreview({ bill }) {
  const { invoiceNo, date, studentName, receiverLines, items, total } = bill;

  return (
    <div className="bill-scroll">
      <article className="bill-paper" aria-label={`Bill of Supply ${invoiceNo} for ${studentName}`}>
        <h3 className="bill-title">BILL OF SUPPLY</h3>

        <table className="bill-table">
          <colgroup>
            <col style={{ width: "51%" }} />
            <col style={{ width: "23.5%" }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th>Particulars</th>
              <th>Invoice No.</th>
              <th>Dated</th>
            </tr>
          </thead>
          <tbody>
            <tr className="rule">
              <td>
                <div className="bill-party">
                  <strong>Service Provider</strong>
                  <span className="bill-gap">{COMPANY.name}</span>
                  <div className="bill-address">
                    <span>Address:</span>
                    <div>
                      {COMPANY.addressLines.map((l) => (
                        <div key={l}>{l}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </td>
              <td rowSpan={2} className="center">{invoiceNo}</td>
              <td rowSpan={2} className="center">{date}</td>
            </tr>
            <tr className="rule">
              <td>
                <div className="bill-party">
                  <span>Service Receiver</span>
                  <span className="bill-gap">{studentName},</span>
                  {receiverLines.map((l) => (
                    <span key={l}>{l}</span>
                  ))}
                </div>
              </td>
            </tr>

            <tr className="rule bill-desc-head">
              <th className="left">Description of Service</th>
              <th colSpan={2}>Amount (Rs.)</th>
            </tr>
            <tr className="rule bill-being">
              <td>
                <strong>Being Fees Towards</strong>
              </td>
              <td colSpan={2} />
            </tr>
            {items.map((item, i) => (
              <tr key={item.label} className={i === items.length - 1 ? "bill-item is-last" : "bill-item"}>
                <td>-{item.label}</td>
                <td colSpan={2} className="num">{formatCurrency(item.amount)}</td>
              </tr>
            ))}
            <tr className="rule bill-total">
              <td />
              <td colSpan={2} className="num">
                <strong>{formatCurrency(total)}</strong>
              </td>
            </tr>

            <tr className="rule">
              <td>
                <dl className="bill-bank">
                  {COMPANY.bank.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label} :</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </td>
              <td colSpan={2} />
            </tr>

            <tr className="rule">
              <td colSpan={3}>
                <div className="bill-closing">
                  <div>
                    <p>Amount Chargeable (in words)</p>
                    <p className="bill-words">{amountInWords(total)}</p>
                  </div>
                  <div className="bill-sign">
                    <p className="bill-eoe">E. &amp; O. E.</p>
                    <p>M/S {COMPANY.name}</p>
                    <p className="bill-for">for {COMPANY.name}</p>
                    <p className="bill-signatory">
                      {COMPANY.signatoryTitle}
                      <br />({COMPANY.signatory})
                    </p>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <p className="bill-footer">
          For any enquiry, reach out via email at {COMPANY.email}, call on {COMPANY.phone}
        </p>
        <p className="bill-thanks">Thank You For Your Business!</p>
      </article>
    </div>
  );
}
