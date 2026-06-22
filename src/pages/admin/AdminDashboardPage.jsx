// src/pages/admin/AdminDashboardPage.jsx
import React, { useEffect, useState } from "react";
import { AdminAPI } from "../../api/api";
import { Loading } from "../../components/Spinner";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";

const STATUS_COLORS = {
  OPEN: "var(--blue)",
  ASSIGNED: "var(--purple)",
  IN_PROGRESS: "var(--yellow)",
  RESOLVED: "var(--green)",
  ESCALATED: "var(--red)",
};

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const toast = useToast();
  const { user } = useAuth();

  useEffect(() => {
    AdminAPI.dashboard()
      .then(setData)
      .catch((err) => toast.error(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!data) return <Loading label="Loading dashboard..." />;

  const statusEntries = Object.entries(data.tickets_by_status || {});
  const totalStatus = statusEntries.reduce((s, [, v]) => s + v, 0) || 1;
  const teamEntries = Object.entries(data.tickets_by_team || {}).sort((a, b) => b[1] - a[1]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p className="text-muted">{user?.org_id} — organization overview</p>
      </div>

      <div className="stat-grid">
        <div className="stat-card" style={{ "--accent": "var(--primary)" }}>
          <div className="num">{data.total_tickets}</div>
          <div className="label">Total Tickets</div>
        </div>
        <div className="stat-card" style={{ "--accent": "var(--green)" }}>
          <div className="num">{data.tickets_by_status?.RESOLVED || 0}</div>
          <div className="label">Resolved</div>
        </div>
        <div className="stat-card" style={{ "--accent": "var(--red)" }}>
          <div className="num">{data.tickets_by_status?.ESCALATED || 0}</div>
          <div className="label">Escalated</div>
        </div>
        <div className="stat-card" style={{ "--accent": "var(--yellow)" }}>
          <div className="num">{data.total_users}</div>
          <div className="label">Total Users</div>
        </div>
      </div>

      <div className="card-grid-2">
        <div className="card">
          <h3>Tickets by Status</h3>
          {statusEntries.length === 0 ? (
            <p className="text-muted">No tickets yet.</p>
          ) : (
            statusEntries.map(([status, count]) => (
              <div key={status} className="bar-row">
                <div className="bar-row-label">
                  <span>{status.replace(/_/g, " ")}</span>
                  <span className="text-muted">{count}</span>
                </div>
                <div style={{ background: "var(--border)", borderRadius: 4, height: 6 }}>
                  <div
                    style={{
                      width: `${Math.round((count / totalStatus) * 100)}%`,
                      height: "100%",
                      background: STATUS_COLORS[status] || "var(--primary)",
                      borderRadius: 4,
                      transition: "width 0.4s",
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <h3>Tickets by Team</h3>
          {teamEntries.length === 0 ? (
            <p className="text-muted">No tickets yet.</p>
          ) : (
            <div className="team-list">
              {teamEntries.map(([team, count]) => (
                <div key={team} className="team-row">
                  <span>{team.replace(/_/g, " ")}</span>
                  <span className="badge badge-role-ADMIN">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h3>Users by Role</h3>
        <div className="role-stat-row">
          {Object.entries(data.users_by_role || {}).map(([role, count]) => (
            <div key={role} className="role-stat">
              <div className="role-stat-num">{count}</div>
              <div className="text-muted">{role}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}