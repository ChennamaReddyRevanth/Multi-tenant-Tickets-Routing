// src/pages/admin/AdminSlaPage.jsx
import React, { useEffect, useState } from "react";
import { AdminAPI } from "../../api/api";
import { Loading } from "../../components/Spinner";
import { useToast } from "../../context/ToastContext";

const PRIORITIES = ["P1", "P2", "P3"];

function fmtMinutes(m) {
  if (m == null) return "—";
  if (m < 60) return `${m}m`;
  if (m % 60 === 0) return `${m / 60}h`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

export default function AdminSlaPage() {
  const [sla, setSla] = useState(null);
  const [forms, setForms] = useState({});
  const [saving, setSaving] = useState(null);
  const toast = useToast();

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const data = await AdminAPI.listSla();
      const list = data.sla || [];
      setSla(list);
      const f = {};
      PRIORITIES.forEach((p) => {
        const existing = list.find((s) => s.priority === p);
        f[p] = {
          response_minutes: existing?.response_minutes ?? "",
          resolution_minutes: existing?.resolution_minutes ?? "",
        };
      });
      setForms(f);
    } catch (err) {
      toast.error(err.message);
      setSla([]);
    }
  }

  async function save(priority) {
    setSaving(priority);
    try {
      await AdminAPI.upsertSla({
        priority,
        response_minutes: Number(forms[priority].response_minutes),
        resolution_minutes: Number(forms[priority].resolution_minutes),
      });
      toast.success(`${priority} SLA saved`);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(null);
    }
  }

  if (sla === null) return <Loading label="Loading SLA config..." />;

  return (
    <div className="page">
      <div className="page-header">
        <h1>SLA Configuration</h1>
        <p className="text-muted">Response and resolution targets per priority level</p>
      </div>

      <div className="card-grid-2">
        {PRIORITIES.map((p) => (
          <div className="card" key={p}>
            <div className="sla-card-header">
              <span className={`badge badge-${p}`}>
                <span className={`dot dot-${p}`} />
                {p}
              </span>
              <span className="text-muted">
                Current: {fmtMinutes(sla.find((s) => s.priority === p)?.response_minutes)} response
                / {fmtMinutes(sla.find((s) => s.priority === p)?.resolution_minutes)} resolution
              </span>
            </div>

            <div className="field-row" style={{ marginTop: 12 }}>
              <div className="field">
                <label>Response (minutes)</label>
                <input
                  type="number"
                  min={1}
                  value={forms[p]?.response_minutes ?? ""}
                  onChange={(e) =>
                    setForms((f) => ({
                      ...f,
                      [p]: { ...f[p], response_minutes: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="field">
                <label>Resolution (minutes)</label>
                <input
                  type="number"
                  min={1}
                  value={forms[p]?.resolution_minutes ?? ""}
                  onChange={(e) =>
                    setForms((f) => ({
                      ...f,
                      [p]: { ...f[p], resolution_minutes: e.target.value },
                    }))
                  }
                />
              </div>
            </div>

            <button
              className="btn btn-primary"
              style={{ marginTop: 8 }}
              disabled={saving === p}
              onClick={() => save(p)}
            >
              {saving === p ? "Saving..." : `Save ${p} SLA`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}