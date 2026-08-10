export default function Sales() {
  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Transactions</p>
          <h1>Sales</h1>
          <p>Manage customer sales and review recent transactions.</p>
        </div>

        <button type="button" className="page-primary-button">
          Create Sale
        </button>
      </div>

      <section className="page-card">
        <div className="card-heading">
          <div>
            <p className="card-label">Recent activity</p>
            <h2>Recent sales</h2>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sale ID</th>
                <th>Customer</th>
                <th>Employee</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>#1001</td>
                <td>Michael Johnson</td>
                <td>Eyob Berhe</td>
                <td>$245.00</td>
                <td>
                  <span className="status-badge success">Completed</span>
                </td>
              </tr>

              <tr>
                <td>#1002</td>
                <td>Sarah Williams</td>
                <td>John Smith</td>
                <td>$89.50</td>
                <td>
                  <span className="status-badge success">Completed</span>
                </td>
              </tr>

              <tr>
                <td>#1003</td>
                <td>Daniel Brown</td>
                <td>Eyob Berhe</td>
                <td>$420.25</td>
                <td>
                  <span className="status-badge pending">Pending</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
