// src/pages/admin/AdminTicketsPage.jsx
// UPDATED:
//  - Added COMPLETE to STATUS_FILTERS so admin can see completed tickets
//  - COMPLETE removed from ALL_STATUSES dropdown (only employee can set it)
//  - Status update bar hidden when ticket is COMPLETE
//  - Resolved banner updated with clear instructions

import React, { useEffect, useState } from "react";
import { TicketAPI, fmtDate, teamLabel } from "../../api/api";
import { PriorityBadge, StatusBadge, SlaBadge } from "../../components/Badges";
import EmptyState from "../../components/EmptyState";
import { Loading } from "../../components/Spinner";
import { useToast } from "../../context/ToastContext";

const STATUS_FILTERS = ["ALL", "OPEN", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "ESCALATED", "COMPLETE"];

// Admin can set these statuses — COMPLETE is intentionally excluded
// (only the employee who raised the ticket can mark COMPLETE)
const ALL_STATUSES = ["OPEN", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "ESCALATED"];

const CLOSED_STATUSES = ["RESOLVED", "COMPLETE"];

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [selected, setSelected] = useState(null);
  const [logs, setLogs] = useState(null);
  const [escalating, setEscalating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const toast = useToast();

  useEffect(() => { load(); }, [filter]);

  async function load() {
    try {
      const filters = filter !== "ALL" ? { status: filter } : undefined;
      const data = await TicketAPI.listAll(filters);
      setTickets(data.tickets || []);
    } catch (err) {
      toast.error(err.message);
      setTickets([]);
    }
  }

  async function openTicket(t) {
    setSelected(t);
    setNewStatus("");
    setLogs(null);
    try {
      const data = await TicketAPI.getById(t.ticket_id);
      setSelected(data);
      setLogs(data.logs || []);
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function applyStatus() {
    if (!newStatus || newStatus === selected.status) return;
    setUpdating(true);
    try {
      await TicketAPI.updateStatus(selected.ticket_id, newStatus);
      toast.success(`Ticket ${selected.ticket_id} → ${newStatus.replace(/_/g, " ")}`);
      setSelected((s) => ({ ...s, status: newStatus }));
      setNewStatus("");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdating(false);
    }
  }

  async function escalate(t) {
    setEscalating(true);
    try {
      await TicketAPI.escalate(t.ticket_id, "Manual escalation by admin");
      toast.success(`Ticket ${t.ticket_id} escalated`);
      setSelected((s) => ({ ...s, status: "ESCALATED" }));
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setEscalating(false);
    }
  }

  if (tickets === null) return <Loading label="Loading tickets..." />;

  return (
    <div className="page">
      <div className="page-header">
        <h1>All Tickets</h1>
        <p className="text-muted">
          {tickets.length} ticket{tickets.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="filter-bar">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            className={`filter-chip${filter === s ? " active" : ""}`}
            onClick={() => setFilter(s)}
          >
            {s.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      {tickets.length === 0 ? (
        <EmptyState icon="📭" title="No tickets" sub="Nothing matches this filter." />
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Team</th>
                <th>Raised by</th>
                <th>SLA</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr
                  key={t.ticket_id}
                  onClick={() => openTicket(t)}
                  style={{ opacity: t.status === "COMPLETE" ? 0.6 : 1 }}
                >
                  <td className="ticket-id">{t.ticket_id}</td>
                  <td>{t.title}</td>
                  <td><PriorityBadge p={t.priority} /></td>
                  <td><StatusBadge s={t.status} /></td>
                  <td>{teamLabel(t.assigned_team)}</td>
                  <td className="text-muted">{t.created_by}</td>
                  <td><SlaBadge deadline={t.sla_deadline} status={t.status} /></td>
                  <td className="text-muted">{fmtDate(t.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <span className="ticket-id">{selected.ticket_id}</span> — {selected.title}
              </h3>
              <button className="modal-close" onClick={() => setSelected(null)}>×</button>
            </div>

            <div className="modal-body">
              <p>{selected.description}</p>

              <div className="ticket-meta-grid">
                <div>
                  <span className="text-muted">Priority</span>
                  <PriorityBadge p={selected.priority} />
                </div>
                <div>
                  <span className="text-muted">Status</span>
                  <StatusBadge s={selected.status} />
                </div>
                <div>
                  <span className="text-muted">Raised by</span>
                  <span>{selected.created_by}</span>
                </div>
                <div>
                  <span className="text-muted">Team</span>
                  <span style={{ color: "var(--primary)", fontWeight: 700 }}>
                    {teamLabel(selected.assigned_team)}
                  </span>
                </div>
                <div>
                  <span className="text-muted">Escalation Level</span>
                  <span>{selected.escalation_level || 0}</span>
                </div>
                <div>
                  <span className="text-muted">SLA</span>
                  <SlaBadge deadline={selected.sla_deadline} status={selected.status} />
                </div>
              </div>

              {/* Status update — hidden when COMPLETE (fully closed) */}
              {selected.status !== "COMPLETE" && (
                <div className="status-update-bar">
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="status-select"
                  >
                    <option value="">— Update status —</option>
                    {ALL_STATUSES.filter((s) => s !== selected.status).map((s) => (
                      <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                    ))}
                  </select>
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={!newStatus || updating}
                    onClick={applyStatus}
                  >
                    {updating ? "Updating..." : "Apply"}
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    disabled={escalating || CLOSED_STATUSES.includes(selected.status)}
                    onClick={() => escalate(selected)}
                  >
                    {escalating ? "..." : "Escalate"}
                  </button>
                </div>
              )}

              {selected.status === "RESOLVED" && (
                <div className="resolved-banner">
                  ✅ Marked as Resolved. Employee has been emailed and asked to mark
                  the ticket as <strong>COMPLETE</strong> from their portal once confirmed.
                </div>
              )}

              {selected.status === "COMPLETE" && (
                <div className="resolved-banner" style={{ background: "rgba(34,197,94,0.15)" }}>
                  🎉 Fully closed. Employee confirmed their issue is resolved.
                  {selected.completed_at && (
                    <div style={{ fontSize: 12, marginTop: 4, color: "var(--muted)" }}>
                      Completed at: {fmtDate(selected.completed_at)}
                    </div>
                  )}
                </div>
              )}

              <h4 style={{ marginTop: 20 }}>Activity</h4>
              {logs === null ? (
                <Loading label="Loading activity..." />
              ) : logs.length === 0 ? (
                <p className="text-muted">No activity yet.</p>
              ) : (
                <div className="log-list">
                  {logs.map((l, i) => (
                    <div key={i} className="log-item">
                      <span className="log-action">{l.action}</span>
                      <span className="text-muted">
                        {" "}by {l.performed_by} · {fmtDate(l.timestamp)}
                      </span>
                      {l.detail && (
                        <div className="text-muted log-detail">{l.detail}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}