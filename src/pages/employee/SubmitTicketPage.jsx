// src/pages/employee/SubmitTicketPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { TicketAPI } from "../../api/api";
import { useToast } from "../../context/ToastContext";
import { PriorityBadge } from "../../components/Badges";
import { teamLabel, fmtDate } from "../../api/api";
import Spinner from "../../components/Spinner";

const DEPARTMENTS = ["IT", "HR", "NETWORK", "FACILITIES", "FINANCE", "OTHER"];
const PRIORITIES = [
  { value: "P1", label: "P1 — Critical", sub: "Production down / blocking everyone" },
  { value: "P2", label: "P2 — High", sub: "Major issue, workaround exists" },
  { value: "P3", label: "P3 — Normal", sub: "Standard request" },
];

export default function SubmitTicketPage() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "P3",
    department: "IT",
    location: "",
  });
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [submitted, setSubmitted] = useState(null);

  const toast = useToast();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErrMsg("");
    setLoading(true);
    try {
      const result = await TicketAPI.create(form);
      setSubmitted(result);
      toast.success(`Ticket ${result.ticket_id} created`);
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const submitAnother = () => {
    setSubmitted(null);
    setForm({ title: "", description: "", priority: "P3", department: "IT", location: "" });
  };

  if (submitted) {
    return (
      <div className="page page-narrow">
        <div className="card confirmation-card">
          <div className="confirmation-icon">✅</div>
          <h2>Ticket Submitted</h2>
          <p className="text-muted">Your request has been routed automatically.</p>

          <div className="confirmation-details">
            <div className="confirmation-row">
              <span>Ticket ID</span>
              <span className="ticket-id">{submitted.ticket_id}</span>
            </div>
            <div className="confirmation-row">
              <span>Priority</span>
              <PriorityBadge p={submitted.priority} />
            </div>
            <div className="confirmation-row">
              <span>Assigned to</span>
              <span style={{ color: "var(--primary)", fontWeight: 700 }}>
                {teamLabel(submitted.assigned_team)}
              </span>
            </div>
            <div className="confirmation-row">
              <span>Routed by rule</span>
              <span>{submitted.rule_used}</span>
            </div>
            <div className="confirmation-row">
              <span>SLA deadline</span>
              <span>{fmtDate(submitted.sla_deadline)}</span>
            </div>
          </div>

          <div className="confirmation-actions">
            <button className="btn btn-ghost" onClick={submitAnother}>
              Submit Another
            </button>
            <button className="btn btn-primary" onClick={() => navigate("/employee/my-tickets")}>
              View My Tickets
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page page-narrow">
      <div className="page-header">
        <h1>Raise a Ticket</h1>
        <p className="text-muted">Describe your issue and we'll route it to the right team.</p>
      </div>

      <div className="card">
        {errMsg && <div className="alert alert-error">{errMsg}</div>}

        <form onSubmit={submit} className="auth-form">
          <div className="field">
            <label>Title</label>
            <input
              type="text"
              value={form.title}
              onChange={set("title")}
              placeholder="e.g. Cannot connect to VPN"
              required
            />
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              rows={5}
              value={form.description}
              onChange={set("description")}
              placeholder="Describe what's happening, when it started, and any error messages..."
              required
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label>Priority</label>
              <select value={form.priority} onChange={set("priority")}>
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <span className="field-hint">
                {PRIORITIES.find((p) => p.value === form.priority)?.sub}
              </span>
            </div>

            <div className="field">
              <label>Department</label>
              <select value={form.department} onChange={set("department")}>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label>Location (optional)</label>
            <input
              type="text"
              value={form.location}
              onChange={set("location")}
              placeholder="e.g. Mysuru Office, Floor 3"
            />
          </div>

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <Spinner /> : "Submit Ticket"}
          </button>
        </form>
      </div>
    </div>
  );
}