// src/pages/admin/AdminUsersPage.jsx
import React, { useEffect, useState } from "react";
import { AuthAPI, AdminAPI, fmtDate } from "../../api/api";
import { RoleBadge } from "../../components/Badges";
import { Loading } from "../../components/Spinner";
import { useToast } from "../../context/ToastContext";

export default function AdminUsersPage() {
  const [users, setUsers] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "", email: "" });
  const [creating, setCreating] = useState(false);
  const [newCreds, setNewCreds] = useState(null);
  const toast = useToast();

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const data = await AdminAPI.listUsers();
      setUsers(data.users || []);
    } catch (err) {
      toast.error(err.message);
      setUsers([]);
    }
  }

  async function createSupportUser(e) {
    e.preventDefault();
    setCreating(true);
    try {
      const result = await AuthAPI.createSupportUser(createForm);
      setNewCreds(result);
      setCreateForm({ name: "", email: "" });
      toast.success("Support user created — temp password emailed");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function toggleStatus(u) {
    const newStatus = u.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      await AdminAPI.setUserStatus(u.email, newStatus);
      toast.success(`${u.email} set to ${newStatus}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function removeUser(u) {
    if (!window.confirm(`Deactivate ${u.email}? They will no longer be able to sign in.`)) return;
    try {
      await AdminAPI.deactivateUser(u.email);
      toast.success(`${u.email} deactivated`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (users === null) return <Loading label="Loading users..." />;

  return (
    <div className="page">
      <div className="page-header page-header-row">
        <div>
          <h1>Users</h1>
          <p className="text-muted">{users.length} users in your organization</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          + Add Support User
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.email}>
                <td>{u.name}</td>
                <td className="text-muted">{u.email}</td>
                <td>
                  <RoleBadge role={u.role} />
                </td>
                <td>
                  <span className={`badge ${u.status === "ACTIVE" ? "badge-RESOLVED" : "badge-ESCALATED"}`}>
                    {u.status}
                  </span>
                </td>
                <td className="text-muted">{fmtDate(u.created_at)}</td>
                <td onClick={(e) => e.stopPropagation()}>
                  {u.role !== "ADMIN" && (
                    <div className="row-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => toggleStatus(u)}>
                        {u.status === "ACTIVE" ? "Deactivate" : "Activate"}
                      </button>
                      {u.role === "SUPPORT" && (
                        <button className="btn btn-danger btn-sm" onClick={() => removeUser(u)}>
                          Remove
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreate && (
        <div
          className="modal-overlay"
          onClick={() => {
            setShowCreate(false);
            setNewCreds(null);
          }}
        >
          <div className="modal modal-narrow" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Support User</h3>
              <button
                className="modal-close"
                onClick={() => {
                  setShowCreate(false);
                  setNewCreds(null);
                }}
              >
                ×
              </button>
            </div>

            <div className="modal-body">
              {newCreds ? (
                <div className="confirmation-details">
                  <p className="text-muted" style={{ marginBottom: 12 }}>
                    Account created and temp password emailed to {newCreds.email}. You can also
                    share it directly below — it won't be shown again.
                  </p>
                  <div className="confirmation-row">
                    <span>Email</span>
                    <span>{newCreds.email}</span>
                  </div>
                  <div className="confirmation-row">
                    <span>Temp Password</span>
                    <span className="ticket-id">{newCreds.temp_password}</span>
                  </div>
                  <button
                    className="btn btn-primary btn-block"
                    style={{ marginTop: 16 }}
                    onClick={() => {
                      setShowCreate(false);
                      setNewCreds(null);
                    }}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={createSupportUser} className="auth-form">
                  <div className="field">
                    <label>Full name</label>
                    <input
                      type="text"
                      value={createForm.name}
                      onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Work email (must match your org's domain)</label>
                    <input
                      type="email"
                      value={createForm.email}
                      onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))}
                      required
                    />
                  </div>
                  <button className="btn btn-primary btn-block" disabled={creating}>
                    {creating ? "Creating..." : "Create Support User"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}