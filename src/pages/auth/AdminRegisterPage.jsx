// src/pages/auth/AdminRegisterPage.jsx
// NEW PAGE — Company self-registration.
// A company admin fills in their company name, their own name, email, and
// chosen password. On success they are immediately logged in and sent to
// the admin dashboard.

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthAPI } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Spinner from "../../components/Spinner";

export default function AdminRegisterPage() {
  const [form, setForm] = useState({
    company_name: "",
    admin_name:   "",
    admin_email:  "",
    password:     "",
    confirm:      "",
  });
  const [loading, setLoading] = useState(false);
  const [errMsg,  setErrMsg]  = useState("");

  const { login }  = useAuth();
  const toast      = useToast();
  const navigate   = useNavigate();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErrMsg("");

    if (form.password !== form.confirm) {
      setErrMsg("Passwords don't match.");
      return;
    }
    if (form.password.length < 8) {
      setErrMsg("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      const data = await AuthAPI.adminRegister({
        company_name: form.company_name,
        admin_name:   form.admin_name,
        admin_email:  form.admin_email,
        password:     form.password,
      });
      login(data);
      toast.success(`Welcome! ${form.company_name} is now registered.`);
      navigate("/admin/dashboard");
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell auth-shell-admin">
      <div className="auth-card auth-card-admin" style={{ maxWidth: 480 }}>
        <Link to="/" className="auth-back">← Back</Link>

        <div className="auth-card-icon">🏢</div>
        <h2>Register Your Company</h2>
        <p className="auth-sub">
          Set up your organisation on MTS. You'll become the admin for your company's
          support desk. Employees can sign up using their work email once you're registered.
        </p>

        {errMsg && <div className="alert alert-error">{errMsg}</div>}

        <form onSubmit={submit} className="auth-form">
          <div className="field">
            <label>Company name</label>
            <input
              type="text"
              value={form.company_name}
              onChange={set("company_name")}
              placeholder="Acme Corp"
              required
            />
          </div>

          <div className="field">
            <label>Your full name</label>
            <input
              type="text"
              value={form.admin_name}
              onChange={set("admin_name")}
              placeholder="Jane Doe"
              required
            />
          </div>

          <div className="field">
            <label>Your work email</label>
            <input
              type="email"
              value={form.admin_email}
              onChange={set("admin_email")}
              placeholder="jane@acme.com"
              required
            />
            <span className="field-hint">
              Your company's domain (e.g. acme.com) becomes your Organisation ID.
              Employees with the same domain can self-register as your staff.
            </span>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                value={form.password}
                onChange={set("password")}
                placeholder="Min 8 characters"
                minLength={8}
                required
              />
            </div>
            <div className="field">
              <label>Confirm password</label>
              <input
                type="password"
                value={form.confirm}
                onChange={set("confirm")}
                placeholder="Re-enter password"
                minLength={8}
                required
              />
            </div>
          </div>

          <div className="auth-note" style={{ marginTop: 4 }}>
            🔒 After registration you'll receive a verification email from AWS SES.
            Click the link so your support teams can receive ticket notifications.
          </div>

          <button
            className="btn btn-admin btn-block"
            disabled={loading}
            style={{ marginTop: 8 }}
          >
            {loading ? <Spinner /> : "Register Company & Create Admin Account"}
          </button>
        </form>

        <div className="auth-toggle">
          Already registered?{" "}
          <Link to="/login/admin" className="link-btn" style={{ textDecoration: "underline" }}>
            Sign in as admin
          </Link>
        </div>
      </div>
    </div>
  );
}