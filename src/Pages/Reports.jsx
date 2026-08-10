const reports = [
  {
    title: "Sales Report",
    description: "Review revenue, transactions, and monthly sales performance.",
  },
  {
    title: "Inventory Report",
    description: "Review stock quantities, low-stock items, and adjustments.",
  },
  {
    title: "Product Report",
    description: "Review product performance, pricing, and category activity.",
  },
  {
    title: "Supplier Report",
    description: "Review supplier activity and purchase-order history.",
  },
];

export default function Reports() {
  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Analytics</p>
          <h1>Reports</h1>
          <p>View and export business performance reports.</p>
        </div>
      </div>

      <section className="report-grid">
        {reports.map((report) => (
          <article className="report-card" key={report.title}>
            <div className="report-icon">{report.title.charAt(0)}</div>

            <h2>{report.title}</h2>

            <p>{report.description}</p>

            <button type="button" className="table-button">
              View Report
            </button>
          </article>
        ))}
      </section>
    </div>
  );
}
