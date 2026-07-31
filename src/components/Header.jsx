import React from "react";

function Header() {
  return (
    <header className="header">
      <div className="header-brand">
        <div className="logo">IMS</div>

        <div>
          <h1>IMS Pilot</h1>
          <p>inventory Management</p>
        </div>
      </div>

      <div className="header-actions">
        <button type="button" className="notification-button">
          Notification
        </button>
        <div className="user-profile">
          <div className="avatar">EB</div>
          <div>
            <strong>Eyob Berhe</strong>
            <span> Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
