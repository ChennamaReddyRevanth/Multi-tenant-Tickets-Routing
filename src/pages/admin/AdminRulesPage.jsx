// src/pages/admin/AdminRulesPage.jsx
import React, { useEffect, useState } from "react";
import { AdminAPI } from "../../api/api";
import { Loading } from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import { useToast } from "../../context/ToastContext";

const RULE_TYPES = ["KEYWORD", "DEPARTMENT", "REGION", "PRIORITY", "TIME", "LOAD"];

export default function AdminRulesPage() {
  const [rules, setRules] = useState(null);
  const [form, setForm] = useState({ rule_type: "KEYWORD", match_value: "", assign_team: "" });
  const [creating, setCreating] = useState(false);
  const toast = useToast();

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const data = await AdminAPI.listRules();
      setRules(data.rules || []);
    } catch (err) {
      toast.error(err.message);
      setRules([]);
    }
  }

  async function addRule(e) {
    e.preventDefault();
    setCreating(true);
    try {
      await AdminAPI.addRule(form);
      toast.success("Rule added");
      setForm({ rule_type: "KEYWORD", match_value: "", assign_team: "" });
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function removeRule(rule) {
    if (!window.confirm(`Delete rule "${rule.rule_type}: ${rule.match_value}"?`)) return;
    try {
      await AdminAPI.deleteRule(rule.rule_type, rule.match_value);
      toast.success("Rule removed");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (rules === null) return <Loading label="Loading rules..." />;

  const grouped = rules.reduce((acc, r) => {
    (acc[r.rule_type] = acc[r.rule_type] || []).push(r);
    return acc;
  }, {});

  return (
    <div className="page">
      <div className="page-header">
        <h1>Routing Rules</h1>
        <p className="text-muted">
          Tickets are matched against these rules in order: PRIORITY → KEYWORD → DEPARTMENT →
          REGION → TIME → LOAD (fallback)
        </p>
      </div>

      <div className="card">
        <h3>Add a Rule</h3>
        <form onSubmit={addRule} className="rule-form">
          <div className="field">
            <label>Rule Type</label>
            <select
              value={form.rule_type}
              onChange={(e) => setForm((f) => ({ ...f, rule_type: e.target.value }))}
            >
              {RULE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Match Value</label>
            <input
              type="text"
              placeholder={
                form.rule_type === "KEYWORD"
                  ? "e.g. vpn"
                  : form.rule_type === "DEPARTMENT"
                  ? "e.g. HR"
                  : form.rule_type === "PRIORITY"
                  ? "e.g. P1"
                  : "value to match"
              }
              value={form.match_value}
              onChange={(e) => setForm((f) => ({ ...f, match_value: e.target.value }))}
              required
            />
          </div>
          <div className="field">
            <label>Assign to Team</label>
            <input
              type="text"
              placeholder="e.g. NETWORK_TEAM"
              value={form.assign_team}
              onChange={(e) =>
                setForm((f) => ({ ...f, assign_team: e.target.value.toUpperCase().replace(/\s+/g, "_") }))
              }
              required
            />
          </div>
          <button className="btn btn-primary" disabled={creating}>
            {creating ? "Adding..." : "Add Rule"}
          </button>
        </form>
      </div>

      {rules.length === 0 ? (
        <EmptyState icon="🧭" title="No routing rules yet" sub="Add one above to start routing tickets automatically." />
      ) : (
        Object.entries(grouped).map(([type, list]) => (
          <div className="card" key={type}>
            <h3>{type}</h3>
            <table>
              <thead>
                <tr>
                  <th>Match Value</th>
                  <th>Assigned Team</th>
                  <th>Active</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.rule_key}>
                    <td>{r.match_value}</td>
                    <td style={{ color: "var(--primary)", fontWeight: 600 }}>
                      {r.assign_team?.replace(/_/g, " ")}
                    </td>
                    <td>
                      <span className={`badge ${r.is_active ? "badge-RESOLVED" : "badge-ESCALATED"}`}>
                        {r.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => removeRule(r)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))
      )}
    </div>
  );
}