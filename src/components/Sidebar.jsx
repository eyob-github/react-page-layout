import React from "react"; // Required for older React versions
import { FaHome } from "react-icons/fa";

const menuItems = [
 "Home",
  "Products",
  "Inventory",
  "Sales",
  "Suppliers",
  "Customers",
  "Users",
  "Reports",
  "Settings",
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <p className="sidebar-title">Main menu</p>
      <FaHome />
      <nav className="sidebar-navigation">
        {menuItems?.map((item, index) => (
          <a
            key={item}
            href={`#${item.toLowerCase()}`}
            className={index === 0 ? "sidebar-link active" : "sidebar-link"}
          >
            {item}
          </a>
        ))}
      </nav>

      <div className="sidebar-help">
        <h3>Need help?</h3>
        <p>Visit the support center for assistance.</p>
        <button type="button">Contact Support</button>
      </div>

      <div className="logout">
        <button type="button" className="logout-button">
          Logout
        </button>
      </div>
    </aside>
  );


}

export default Sidebar;
