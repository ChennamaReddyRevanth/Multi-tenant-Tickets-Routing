// src/pages/auth/ChangePasswordPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthAPI } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Spinner from "../../components/Spinner";

const HOME_BY_ROLE = {
  EMPLOYEE: "/employee/submit",
  SUPPORT: "/support/tickets",
  ADMIN: "/admin/dashboard",
};

export default function ChangePasswordPage() {
  const [form, setForm] = useState({ current_password: "", new_password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  const { role, mustChangePassword, patchUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErrMsg("");

    if (form.new_password !== form.confirm) {
      setErrMsg("New password and confirmation don't match");
      return;
    }
    if (form.new_password.length < 8) {
      setErrMsg("New password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      await AuthAPI.changePassword({
        current_password: form.current_password,
        new_password: form.new_password,
      });
      patchUser({ must_change_password: false });
      toast.success("Password changed successfully");
      navigate(HOME_BY_ROLE[role] || "/");
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-card-icon">🔐</div>
        <h2>Change Password</h2>
        <p className="auth-sub">
          {mustChangePassword
            ? "For security, set a new password before continuing."
            : "Update your account password."}
        </p>

        {errMsg && <div className="alert alert-error">{errMsg}</div>}

        <form onSubmit={submit} className="auth-form">
          <div className="field">
            <label>{mustChangePassword ? "Temporary password" : "Current password"}</label>
            <input
              type="password"
              value={form.current_password}
              onChange={set("current_password")}
              required
            />
          </div>

          <div className="field">
            <label>New password</label>
            <input
              type="password"
              value={form.new_password}
              onChange={set("new_password")}
              minLength={8}
              required
            />
          </div>

          <div className="field">
            <label>Confirm new password</label>
            <input
              type="password"
              value={form.confirm}
              onChange={set("confirm")}
              minLength={8}
              required
            />
          </div>

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <Spinner /> : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
}