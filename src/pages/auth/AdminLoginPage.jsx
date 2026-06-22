// src/pages/auth/AdminLoginPage.jsx
// UPDATED: added "Register your company" link below the form.

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthAPI } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Spinner from "../../components/Spinner";

export default function AdminLoginPage() {
  const [form,    setForm]    = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errMsg,  setErrMsg]  = useState("");

  const { login } = useAuth();
  const toast     = useToast();
  const navigate  = useNavigate();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErrMsg("");
    setLoading(true);
    try {
      const data = await AuthAPI.adminLogin(form);
      login(data);
      toast.success("Welcome back!");
      navigate(data.must_change_password ? "/change-password" : "/admin/dashboard");
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell auth-shell-admin">
      <div className="auth-card auth-card-admin">
        <Link to="/" className="auth-back">← Back</Link>

        <div className="auth-card-icon">🔑</div>
        <h2>Admin Sign In</h2>
        <p className="auth-sub">
          Manage your organisation's support team, routing rules, and tickets.
        </p>

        {errMsg && <div className="alert alert-error">{errMsg}</div>}

        <form onSubmit={submit} className="auth-form">
          <div className="field">
            <label>Admin email</label>
            <input
              type="email"
              value={form.email}
              onChange={set("email")}
              placeholder="admin@yourcompany.com"
              required
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={set("password")}
              placeholder="••••••••"
              required
            />
          </div>
          <button className="btn btn-admin btn-block" disabled={loading}>
            {loading ? <Spinner /> : "Sign In"}
          </button>
        </form>

        {/* NEW: registration link */}
        <div className="auth-toggle">
          New company?{" "}
          <Link to="/register/admin" style={{ color: "var(--admin-accent)", fontWeight: 700 }}>
            Register your organisation →
          </Link>
        </div>
      </div>
    </div>
  );
}