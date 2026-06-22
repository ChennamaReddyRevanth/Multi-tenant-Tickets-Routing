// src/pages/employee/MyTicketsPage.jsx
import React, { useEffect, useState } from "react";
import { TicketAPI, fmtDate, teamLabel } from "../../api/api";
import { PriorityBadge, StatusBadge, SlaBadge } from "../../components/Badges";
import EmptyState from "../../components/EmptyState";
import { Loading } from "../../components/Spinner";
import { useToast } from "../../context/ToastContext";

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState(null);
  const [selected, setSelected] = useState(null);
  const [logs, setLogs] = useState(null);
  const toast = useToast();

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const data = await TicketAPI.myTickets();
      setTickets(data.tickets || []);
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
      setLogs(data.logs || []);
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (tickets === null) return <Loading label="Loading your tickets..." />;

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Tickets</h1>
        <p className="text-muted">{tickets.length} ticket{tickets.length !== 1 ? "s" : ""} raised</p>
      </div>

      {tickets.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No tickets yet"
          sub="Tickets you raise will show up here."
        />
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
                <th>SLA</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.ticket_id} onClick={() => openTicket(t)}>
                  <td className="ticket-id">{t.ticket_id}</td>
                  <td>{t.title}</td>
                  <td>
                    <PriorityBadge p={t.priority} />
                  </td>
                  <td>
                    <StatusBadge s={t.status} />
                  </td>
                  <td>{teamLabel(t.assigned_team)}</td>
                  <td>
                    <SlaBadge deadline={t.sla_deadline} status={t.status} />
                  </td>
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
              <button className="modal-close" onClick={() => setSelected(null)}>
                ×
              </button>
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
                  <span className="text-muted">SLA</span>
                  <SlaBadge deadline={selected.sla_deadline} status={selected.status} />
                </div>
              </div>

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
                      <span className="text-muted"> by {l.performed_by} · {fmtDate(l.timestamp)}</span>
                      {l.detail && <div className="text-muted log-detail">{l.detail}</div>}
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