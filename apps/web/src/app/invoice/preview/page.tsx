import Link from "next/link";

export default function InvoicePreviewPage() {
  return (
    <main className="container" style={{ maxWidth: 760 }}>
      <div className="card" data-testid="invoice-preview-card">
        <div className="row-between mb-2">
          <div>
            <h1 className="page-title">Invoice Preview</h1>
            <p className="muted">Invoice #INV-2026-1025 • Issued Dec 22, 2026</p>
          </div>
          <span className="badge badge-success">PAID</span>
        </div>

        <div className="table-wrapper mt-2">
          <table className="table" data-testid="invoice-items-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Aero Wireless Headphones</td>
                <td>1</td>
                <td>$149.99</td>
                <td>$149.99</td>
              </tr>
              <tr>
                <td>Alpine Insulated Tumbler</td>
                <td>2</td>
                <td>$34.50</td>
                <td>$69.00</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="row-between mt-3">
          <Link
            href="/qa-playground"
            className="btn btn-sm"
            data-testid="invoice-back-playground-link"
          >
            ← Back to QA Playground
          </Link>
          <div style={{ fontSize: "1.15rem", fontWeight: 700 }}>
            Total: $218.99
          </div>
        </div>
      </div>
    </main>
  );
}
