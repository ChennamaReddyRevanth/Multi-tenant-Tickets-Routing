// src/pages/admin/AdminTeamsPage.jsx
// UPDATED:
//  • Team table now shows an "Email verified" column with a live SES status badge.
//  • "Check" button polls GET /admin/teams/{id}/verify-email and updates the badge.
//  • "Resend" button calls POST /admin/teams/{id}/verify-email.
//  • After creating a team with an email, the new row immediately shows
//    "Pending" with a Check button so the admin can confirm SES verification.

import React, { useEffect, useState } from "react";
import { AdminAPI } from "../../api/api";
import { Loading } from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import { useToast } from "../../context/ToastContext";

function VerifiedBadge({ verified }) {
  if (verified === true)
    return <span className="badge badge-RESOLVED">✓ Verified</span>;
  if (verified === false)
    return <span className="badge badge-IN_PROGRESS">Pending</span>;
  return <span className="text-muted">—</span>;
}

export default function AdminTeamsPage() {
  const [teams,   setTeams]   = useState(null);
  const [form,    setForm]    = useState({ team_id: "", name: "", email: "", max_capacity: 20 });
  const [creating,setCreating]= useState(false);
  // track per-team loading states for verify/resend buttons
  const [checking, setChecking] = useState({});   // { teamId: true }
  const [resending,setResending]= useState({});   // { teamId: true }
  const toast = useToast();

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const data = await AdminAPI.listTeams();
      setTeams(data.teams || []);
    } catch (err) {
      toast.error(err.message);
      setTeams([]);
    }
  }

  async function createTeam(e) {
    e.preventDefault();
    setCreating(true);
    try {
      await AdminAPI.createTeam(form);
      toast.success(
        form.email
          ? `Team created — verification email sent to ${form.email}`
          : "Team created"
      );
      setForm({ team_id: "", name: "", email: "", max_capacity: 20 });
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function toggleActive(team) {
    try {
      await AdminAPI.updateTeam(team.team_id, { is_active: !team.is_active });
      toast.success(`${team.name} ${team.is_active ? "deactivated" : "activated"}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  // Poll SES and update the email_verified flag on the team row in-place
  async function checkVerification(team) {
    setChecking((c) => ({ ...c, [team.team_id]: true }));
    try {
      const result = await AdminAPI.checkTeamEmailVerification(team.team_id);
      if (result.email_verified) {
        toast.success(`${team.email} is now verified — ticket notifications enabled.`);
      } else {
        toast.info("Not yet verified. Check the inbox and click the AWS link.");
      }
      // Update the local team row so the badge changes without a full reload
      setTeams((prev) =>
        prev.map((t) =>
          t.team_id === team.team_id
            ? { ...t, email_verified: result.email_verified }
            : t
        )
      );
    } catch (err) {
      toast.error(err.message);
    } finally {
      setChecking((c) => ({ ...c, [team.team_id]: false }));
    }
  }

  async function resendVerification(team) {
    setResending((r) => ({ ...r, [team.team_id]: true }));
    try {
      await AdminAPI.resendTeamEmailVerification(team.team_id);
      toast.success(`Verification email resent to ${team.email}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setResending((r) => ({ ...r, [team.team_id]: false }));
    }
  }

  if (teams === null) return <Loading label="Loading teams..." />;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Support Teams</h1>
        <p className="text-muted">
          Teams that tickets get routed to. Each team needs a verified email address
          to receive ticket notifications.
        </p>
      </div>

      {/* Create team form */}
      <div className="card">
        <h3>Create a Team</h3>
        <form onSubmit={createTeam} className="rule-form">
          <div className="field">
            <label>Team ID</label>
            <input
              type="text"
              placeholder="e.g. PAYROLL_TEAM"
              value={form.team_id}
              onChange={(e) =>
                setForm((f) => ({ ...f, team_id: e.target.value.toUpperCase().replace(/\s+/g, "_") }))
              }
              required
            />
          </div>
          <div className="field">
            <label>Display Name</label>
            <input
              type="text"
              placeholder="e.g. Payroll Team"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div className="field">
            <label>Notification Email</label>
            <input
              type="email"
              placeholder="payroll@yourcompany.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
            <span className="field-hint">
              A verification email will be sent. Tickets are emailed here once verified.
            </span>
          </div>
          <div className="field">
            <label>Max Capacity</label>
            <input
              type="number"
              min={1}
              value={form.max_capacity}
              onChange={(e) => setForm((f) => ({ ...f, max_capacity: e.target.value }))}
            />
          </div>
          <button className="btn btn-primary" disabled={creating}>
            {creating ? "Creating..." : "Create Team"}
          </button>
        </form>
      </div>

      {/* Teams table */}
      {teams.length === 0 ? (
        <EmptyState icon="🛠️" title="No teams yet" sub="Create your first support team above." />
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Team</th>
                <th>Notification Email</th>
                <th>Email Verified</th>
                <th>Load</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((t) => (
                <tr key={t.team_id}>
                  <td>
                    <strong>{t.name}</strong>
                    <div className="text-muted" style={{ fontSize: 12 }}>{t.team_id}</div>
                  </td>

                  <td className="text-muted" style={{ fontSize: 12 }}>
                    {t.email || "—"}
                  </td>

                  {/* ── SES verification column ── */}
                  <td>
                    {t.email ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <VerifiedBadge verified={t.email_verified} />
                        {!t.email_verified && (
                          <>
                            <button
                              className="btn btn-ghost btn-sm"
                              disabled={checking[t.team_id]}
                              onClick={() => checkVerification(t)}
                            >
                              {checking[t.team_id] ? "Checking..." : "Check"}
                            </button>
                            <button
                              className="btn btn-ghost btn-sm"
                              disabled={resending[t.team_id]}
                              onClick={() => resendVerification(t)}
                            >
                              {resending[t.team_id] ? "Sending..." : "Resend"}
                            </button>
                          </>
                        )}
                      </div>
                    ) : (
                      <span className="text-muted" style={{ fontSize: 12 }}>No email set</span>
                    )}
                  </td>

                  <td>{t.current_load ?? 0}</td>
                  <td>{t.max_capacity ?? "—"}</td>

                  <td>
                    <span className={`badge ${t.is_active ? "badge-RESOLVED" : "badge-ESCALATED"}`}>
                      {t.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => toggleActive(t)}>
                      {t.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Info banner if any team has unverified email */}
          {teams.some((t) => t.email && !t.email_verified) && (
            <div
              style={{
                padding: "12px 20px",
                borderTop: "1px solid var(--border)",
                fontSize: 12,
                color: "var(--yellow)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              ⚠️ Teams with unverified emails won't receive ticket notifications until
              the verification link in the AWS email is clicked. Use "Check" to refresh status.
            </div>
          )}
        </div>
      )}
    </div>
  );
}