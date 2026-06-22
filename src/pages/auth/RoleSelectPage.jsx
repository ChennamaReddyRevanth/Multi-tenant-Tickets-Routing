// src/pages/auth/RoleSelectPage.jsx

import React from "react";
import { Link } from "react-router-dom";

export default function RoleSelectPage() {
  return (
    <div className="auth-shell">
      <div className="role-select">
        <div className="role-select-header">
          <div className="role-select-logo">🎫</div>
          <h1>MTS Support</h1>
          <p>Multi-tenant ticket routing — sign in to continue</p>
        </div>

        <div className="role-cards" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>

          {/* Employee */}
          <Link to="/login/employee" className="role-card">
            <div className="role-card-icon">🙋</div>
            <h3>Employee</h3>
            <p>Raise tickets and track your requests</p>
            <span className="role-card-cta">Sign up or sign in →</span>
          </Link>

          {/* Support */}
          <Link to="/login/support" className="role-card role-card-support">
            <div className="role-card-icon">🛠️</div>
            <h3>Support Team</h3>
            <p>Sign in with credentials from your admin</p>
            <span className="role-card-cta" style={{ color: "var(--support-accent)" }}>
              Sign in →
            </span>
          </Link>

          {/* Admin — Sign In */}
          <Link to="/login/admin" className="role-card role-card-admin">
            <div className="role-card-icon">🔑</div>
            <h3>Admin</h3>
            <p>Manage your organisation's support desk</p>
            <span className="role-card-cta" style={{ color: "var(--admin-accent)" }}>
              Sign in →
            </span>
          </Link>

          {/* Admin — Register (separate card so click target is unambiguous) */}
          <Link to="/register/admin" className="role-card role-card-admin"
            style={{ borderStyle: "dashed", opacity: 0.85 }}>
            <div className="role-card-icon">🏢</div>
            <h3>New Company</h3>
            <p>Register your organisation and create an admin account</p>
            <span className="role-card-cta" style={{ color: "var(--admin-accent)" }}>
              Register →
            </span>
          </Link>

        </div>
      </div>
    </div>
  );
}