export default function Users() {
  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Administration</p>
          <h1>Users</h1>
          <p>Manage employees, roles, and account access.</p>
        </div>

        <button type="button" className="page-primary-button">
          Add User
        </button>
      </div>

      <section className="page-card">
        <div className="card-heading">
          <div>
            <p className="card-label">Team</p>
            <h2>System users</h2>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>Eyob Berhe</td>
                <td>eyob@example.com</td>
                <td>Admin</td>
                <td>
                  <span className="status-badge success">Active</span>
                </td>
                <td>
                  <button type="button" className="table-button">
                    Edit
                  </button>
                </td>
              </tr>

              <tr>
                <td>John Smith</td>
                <td>john@example.com</td>
                <td>Manager</td>
                <td>
                  <span className="status-badge success">Active</span>
                </td>
                <td>
                  <button type="button" className="table-button">
                    Edit
                  </button>
                </td>
              </tr>

              <tr>
                <td>Sarah Williams</td>
                <td>sarah@example.com</td>
                <td>Staff</td>
                <td>
                  <span className="status-badge inactive">Inactive</span>
                </td>
                <td>
                  <button type="button" className="table-button">
                    Edit
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
