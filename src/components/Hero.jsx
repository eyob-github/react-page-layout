import React from "react";

function Hero() {
  return (
    <section className="hero">
      <div className="hero-content">
        <p>Business overview</p>
        <h2>Manage your inventory in one place</h2>
        <p className="hero-description">
          Track products, monitor stock levels, manage suppliers, and review
          sales from a single dashboard.
        </p>
        <div className="hero-action">
          <button type="button" className="primary-button">
            Add Product
          </button>
          <button type="button" className="secondary-button">
            View Reports
          </button>
        </div>
      </div>
      <div className="hero-summary">
        <span>Current stock value </span>
        <strong>$84,250</strong>
        <small>12.5% increase this month</small>
      </div>
    </section>
  );
}

export default Hero;
