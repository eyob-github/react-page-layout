import { useNavigate } from "react-router-dom";

export default function Header() {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("isAuthenticated");
    navigate("/login");
  }

  return (
    <header className="header">
      <div className="header-brand">
        <div className="logo">SP</div>

        <div>
          <h1>StockPilot</h1>
          <p>Inventory Management</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="user-profile">
          <div className="avatar">AD</div>

          <div>
            <strong>Administrator</strong>
            <span>Admin</span>
          </div>
        </div>

        <button type="button" className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}
