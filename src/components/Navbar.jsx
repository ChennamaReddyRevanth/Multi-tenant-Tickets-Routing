// src/components/Navbar.jsx
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { RoleBadge } from "./Badges";

export default function Navbar() {
  const { user, isLoggedIn, isEmployee, isSupport, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  let links = [];
  let homePath = "/";

  if (isEmployee) {
    homePath = "/employee/submit";
    links = [
      { to: "/employee/submit", label: "New Ticket", icon: "➕" },
      { to: "/employee/my-tickets", label: "My Tickets", icon: "📋" },
    ];
  } else if (isSupport) {
    homePath = "/support/tickets";
    links = [{ to: "/support/tickets", label: "Tickets Queue", icon: "🎫" }];
  } else if (isAdmin) {
    homePath = "/admin/dashboard";
    links = [
      { to: "/admin/dashboard", label: "Dashboard", icon: "📊" },
      { to: "/admin/tickets", label: "All Tickets", icon: "🎫" },
      { to: "/admin/users", label: "Users", icon: "👥" },
      { to: "/admin/rules", label: "Routing Rules", icon: "🧭" },
      { to: "/admin/teams", label: "Teams", icon: "🛠️" },
      { to: "/admin/sla", label: "SLA Config", icon: "⏱️" },
    ];
  }

  return (
    <nav className="navbar">
      <NavLink to={isLoggedIn ? homePath : "/"} className="navbar-brand">
        🎫 <span>MTS Support</span>
      </NavLink>

      <div className="navbar-nav">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            {l.icon} {l.label}
          </NavLink>
        ))}
      </div>

      <div className="navbar-right">
        {isLoggedIn ? (
          <>
            <div className="user-chip">
              <div className="avatar">{user.name?.[0]?.toUpperCase() || "U"}</div>
              <span>{user.name}</span>
              <RoleBadge role={user.role} />
            </div>
            <button className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <div className="navbar-right-links">
            <NavLink to="/login/employee" className="btn btn-ghost btn-sm">
              Employee
            </NavLink>
            <NavLink to="/login/support" className="btn btn-ghost btn-sm">
              Support
            </NavLink>
            <NavLink to="/login/admin" className="btn btn-primary btn-sm">
              Admin
            </NavLink>
          </div>
        )}
      </div>
    </nav>
  );
}