import Hero from "../components/Hero";

const statistics = [
  {
    title: "Total Products",
    value: "1,248",
    description: "32 added this month",
  },
  {
    title: "Low Stock Items",
    value: "18",
    description: "Requires attention",
  },
  {
    title: "Monthly Sales",
    value: "$24,840",
    description: "8.4% above last month",
  },
  {
    title: "Active Suppliers",
    value: "42",
    description: "5 new suppliers",
  },
];

export default function Dashboard() {
  return (
    <div className="dashboard-page">
      <Hero />

      <section className="statistics-grid">
        {statistics.map((statistic) => (
          <article className="stat-card" key={statistic.title}>
            <p>{statistic.title}</p>
            <h3>{statistic.value}</h3>
            <span>{statistic.description}</span>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="dashboard-card large-card">
          <div className="card-heading">
            <div>
              <p className="card-label">Performance</p>
              <h3>Sales overview</h3>
            </div>

            <button type="button">This Month</button>
          </div>

          <div className="chart-placeholder">
            <p>Sales chart will appear here</p>
          </div>
        </article>

        <article className="dashboard-card">
          <div className="card-heading">
            <div>
              <p className="card-label">Inventory</p>
              <h3>Low stock alerts</h3>
            </div>
          </div>

          <div className="alert-list">
            <div className="alert-item">
              <div>
                <strong>Wireless Keyboard</strong>
                <span>SKU: KB-204</span>
              </div>
              <p>3 left</p>
            </div>

            <div className="alert-item">
              <div>
                <strong>USB-C Adapter</strong>
                <span>SKU: UA-108</span>
              </div>
              <p>5 left</p>
            </div>

            <div className="alert-item">
              <div>
                <strong>Office Chair</strong>
                <span>SKU: OC-502</span>
              </div>
              <p>2 left</p>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
