// src/pages/employee/MyTicketsPage.jsx
// UPDATED:
//  - Employee can mark ticket as COMPLETE when status is RESOLVED
//  - Shows clear instruction when ticket is resolved waiting for confirmation

import React, { useEffect, useState } from "react";
import { TicketAPI, fmtDate, teamLabel } from "../../api/api";
import { PriorityBadge, StatusBadge, SlaBadge } from "../../components/Badges";
import EmptyState from "../../components/EmptyState";
import { Loading } from "../../components/Spinner";
import { useToast } from "../../context/ToastContext";

const STATUS_FILTERS = ["ALL", "OPEN", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "ESCALATED", "COMPLETE"];

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [selected, setSelected] = useState(null);
  const [logs, setLogs] = useState(null);
  const [completing, setCompleting] = useState(false);
  const toast = useToast();

  useEffect(() => { load(); }, [filter]);

  async function load() {
    try {
      const data = await TicketAPI.myTickets();
      let list = data.tickets || [];
      if (filter !== "ALL") list = list.filter((t) => t.status === filter);
      setTickets(list);
    } catch (err) {
      toast.error(err.message);
      setTickets([]);
    }
  }

  async function openTicket(t) {
    setSelected(t);
    setLogs(null);
    try {
      const data = await TicketAPI.getById(t.ticket_id);
      setSelected(data);
      setLogs(data.logs || []);
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function markComplete() {
    if (!selected) return;
    setCompleting(true);
    try {
      await TicketAPI.updateStatus(selected.ticket_id, "COMPLETE");
      toast.success("Ticket marked as Complete — thank you for confirming!");
      setSelected((s) => ({ ...s, status: "COMPLETE" }));
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCompleting(false);
    }
  }

  if (tickets === null) return <Loading label="Loading your tickets..." />;

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Tickets</h1>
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
        <EmptyState
          icon="🎫"
          title="No tickets"
          sub={filter === "ALL" ? "You haven't raised any tickets yet." : `No ${filter.replace(/_/g, " ")} tickets.`}
        />
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assigned Team</th>
                <th>SLA</th>
                <th>Raised</th>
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
                  <span className="text-muted">SLA Deadline</span>
                  <SlaBadge deadline={selected.sla_deadline} status={selected.status} />
                </div>
                <div>
                  <span className="text-muted">Raised at</span>
                  <span>{fmtDate(selected.created_at)}</span>
                </div>
              </div>

              {/* RESOLVED — employee can mark COMPLETE */}
              {selected.status === "RESOLVED" && (
                <div style={{
                  background: "rgba(59,130,246,0.1)",
                  border: "1px solid rgba(59,130,246,0.3)",
                  borderRadius: 8,
                  padding: "16px",
                  marginTop: 16,
                }}>
                  <p style={{ margin: "0 0 12px", fontWeight: 600 }}>
                    ✅ The support team has resolved your issue.
                  </p>
                  <p style={{ margin: "0 0 12px", fontSize: 14, color: "var(--muted)" }}>
                    If your issue has been fully resolved, please click <strong>Mark as Complete</strong>
                    below to close this ticket. If you're still experiencing the problem, please raise
                    a new ticket.
                  </p>
                  <button
                    className="btn btn-primary"
                    disabled={completing}
                    onClick={markComplete}
                  >
                    {completing ? "Closing..." : "✓ Mark as Complete"}
                  </button>
                </div>
              )}

              {selected.status === "COMPLETE" && (
                <div className="resolved-banner" style={{ background: "rgba(34,197,94,0.15)" }}>
                  🎉 This ticket is fully closed. Thank you for confirming!
                  {selected.completed_at && (
                    <div style={{ fontSize: 12, marginTop: 4, color: "var(--muted)" }}>
                      Closed at: {fmtDate(selected.completed_at)}
                    </div>
                  )}
                </div>
              )}

              {selected.status === "ESCALATED" && (
                <div style={{
                  background: "rgba(245,158,11,0.1)",
                  border: "1px solid rgba(245,158,11,0.3)",
                  borderRadius: 8,
                  padding: "12px 16px",
                  marginTop: 16,
                  fontSize: 14,
                }}>
                  ⚠️ Your ticket has been escalated for priority handling.
                  Our senior team is now looking into this.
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