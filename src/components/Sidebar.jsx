import { NavLink } from "react-router-dom";

const menuItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
    end: true,
  },
  {
    name: "Sales",
    path: "/dashboard/sales",
  },
  {
    name: "Users",
    path: "/dashboard/users",
  },
  {
    name: "Reports",
    path: "/dashboard/reports",
  },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <p className="sidebar-title">Main menu</p>

      <nav className="sidebar-navigation">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
