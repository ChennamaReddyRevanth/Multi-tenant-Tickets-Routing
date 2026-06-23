// src/pages/support/SupportTicketsPage.jsx
// UPDATED:
//  - Added COMPLETE to STATUS_FILTERS so support can see completed tickets
//  - Status update bar hidden when ticket is COMPLETE (fully closed)
//  - Resolved banner now explains employee must mark COMPLETE

import React, { useEffect, useState } from "react";
import { TicketAPI, fmtDate, teamLabel } from "../../api/api";
import { PriorityBadge, StatusBadge, SlaBadge } from "../../components/Badges";
import EmptyState from "../../components/EmptyState";
import { Loading } from "../../components/Spinner";
import { useToast } from "../../context/ToastContext";

const STATUS_FILTERS = ["ALL", "OPEN", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "ESCALATED", "COMPLETE"];
const UPDATABLE_STATUSES = ["IN_PROGRESS", "RESOLVED", "ESCALATED"];
const CLOSED_STATUSES = ["RESOLVED", "COMPLETE"];

export default function SupportTicketsPage() {
  const [tickets, setTickets] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [selected, setSelected] = useState(null);
  const [logs, setLogs] = useState(null);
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

  if (tickets === null) return <Loading label="Loading queue..." />;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Tickets Queue</h1>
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
        <EmptyState icon="🎉" title="Queue is clear" sub="No tickets match this filter." />
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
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
                  <span className="text-muted">Assigned Team</span>
                  <span style={{ color: "var(--primary)", fontWeight: 700 }}>
                    {teamLabel(selected.assigned_team)}
                  </span>
                </div>
                <div>
                  <span className="text-muted">Department</span>
                  <span>{selected.department || "—"}</span>
                </div>
                <div>
                  <span className="text-muted">SLA</span>
                  <SlaBadge deadline={selected.sla_deadline} status={selected.status} />
                </div>
              </div>

              {/* Status update — hidden when COMPLETE or RESOLVED */}
              {!CLOSED_STATUSES.includes(selected.status) && (
                <div className="status-update-bar">
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="status-select"
                  >
                    <option value="">— Update status —</option>
                    {UPDATABLE_STATUSES.filter((s) => s !== selected.status).map((s) => (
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
                </div>
              )}

              {selected.status === "RESOLVED" && (
                <div className="resolved-banner">
                  ✅ Marked as Resolved. A confirmation email has been sent to the employee
                  asking them to mark the ticket as <strong>COMPLETE</strong> in their portal.
                </div>
              )}

              {selected.status === "COMPLETE" && (
                <div className="resolved-banner" style={{ background: "rgba(34,197,94,0.15)" }}>
                  🎉 This ticket is fully closed. The employee confirmed their issue is resolved.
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