// src/pages/auth/SupportLoginPage.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthAPI } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Spinner from "../../components/Spinner";

export default function SupportLoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErrMsg("");
    setLoading(true);
    try {
      const data = await AuthAPI.supportLogin(form);
      login(data);
      toast.success("Welcome back!");
      navigate(data.must_change_password ? "/change-password" : "/support/tickets");
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell auth-shell-support">
      <div className="auth-card auth-card-support">
        <Link to="/" className="auth-back">
          ← Back
        </Link>

        <div className="auth-card-icon">🛠️</div>
        <h2>Support Team Sign In</h2>
        <p className="auth-sub">
          Use the credentials your organization's admin sent you. Support
          accounts can't self-register.
        </p>

        <div className="auth-note">
          🔒 First time signing in? Use the temporary password from your
          welcome email — you'll be asked to set a new one immediately.
        </div>

        {errMsg && <div className="alert alert-error">{errMsg}</div>}

        <form onSubmit={submit} className="auth-form">
          <div className="field">
            <label>Work email</label>
            <input
              type="email"
              value={form.email}
              onChange={set("email")}
              placeholder="you@yourcompany.com"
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

          <button className="btn btn-support btn-block" disabled={loading}>
            {loading ? <Spinner /> : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}