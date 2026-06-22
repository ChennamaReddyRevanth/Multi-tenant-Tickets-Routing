// src/pages/auth/EmployeeLoginPage.jsx
// UPDATED: Signup now shows a helpful message when the employee's org
// is not yet registered, pointing them to ask their admin to register first.

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthAPI } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Spinner from "../../components/Spinner";

export default function EmployeeLoginPage() {
  const [mode,    setMode]    = useState("signin"); // "signin" | "signup"
  const [form,    setForm]    = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errMsg,  setErrMsg]  = useState("");

  const { login } = useAuth();
  const toast     = useToast();
  const navigate  = useNavigate();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // Detect "org not registered" 403 so we can give a more helpful message
  const isOrgNotRegistered = (err) =>
    err.status === 403 &&
    (err.message?.toLowerCase().includes("not registered") ||
     err.message?.toLowerCase().includes("not yet registered"));

  const submit = async (e) => {
    e.preventDefault();
    setErrMsg("");
    setLoading(true);
    try {
      const data =
        mode === "signin"
          ? await AuthAPI.employeeLogin({ email: form.email, password: form.password })
          : await AuthAPI.employeeSignup(form);

      login(data);
      toast.success(mode === "signin" ? "Welcome back!" : "Account created!");
      navigate("/employee/submit");
    } catch (err) {
      if (mode === "signup" && isOrgNotRegistered(err)) {
        setErrMsg(
          "Your organisation hasn't been registered on MTS yet. " +
          "Please ask your company admin to register at the Admin page first."
        );
      } else {
        setErrMsg(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setErrMsg("");
    setForm({ name: "", email: "", password: "" });
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <Link to="/" className="auth-back">← Back</Link>

        <div className="auth-card-icon">🙋</div>
        <h2>Employee {mode === "signin" ? "Sign In" : "Sign Up"}</h2>
        <p className="auth-sub">
          {mode === "signin"
            ? "Sign in with your work email to raise or track tickets."
            : "Create your account using your work email — your organisation is matched by email domain."}
        </p>

        {/* Org-not-registered hint links to admin register */}
        {errMsg && (
          <div className="alert alert-error">
            {errMsg}
            {mode === "signup" && errMsg.includes("admin") && (
              <div style={{ marginTop: 8 }}>
                <Link to="/register/admin" style={{ color: "#fca5a5", fontWeight: 700 }}>
                  Register your company as admin →
                </Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={submit} className="auth-form">
          {mode === "signup" && (
            <div className="field">
              <label>Full name</label>
              <input
                type="text"
                value={form.name}
                onChange={set("name")}
                placeholder="Jane Doe"
                required
              />
            </div>
          )}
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
              placeholder={mode === "signup" ? "At least 8 characters" : "••••••••"}
              minLength={8}
              required
            />
          </div>
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <Spinner /> : mode === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <div className="auth-toggle">
          {mode === "signin" ? (
            <>
              New here?{" "}
              <button className="link-btn" onClick={() => switchMode("signup")}>
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button className="link-btn" onClick={() => switchMode("signin")}>
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}