// src/components/Badges.jsx
import React from "react";

export function PriorityBadge({ p }) {
  if (!p) return <span>—</span>;
  return (
    <span className={`badge badge-${p}`}>
      <span className={`dot dot-${p}`} />
      {p}
    </span>
  );
}

export function StatusBadge({ s }) {
  if (!s) return <span>—</span>;
  return <span className={`badge badge-${s}`}>{s.replace(/_/g, " ")}</span>;
}

export function RoleBadge({ role }) {
  if (!role) return null;
  return <span className={`badge badge-role-${role}`}>{role}</span>;
}

export function SlaBadge({ deadline, status }) {
  if (!deadline) return <span>—</span>;
  if (status === "RESOLVED") {
    return <span className="badge badge-RESOLVED">Met</span>;
  }
  const minutesLeft = Math.round((new Date(deadline) - Date.now()) / 60000);
  if (status === "ESCALATED" || minutesLeft < 0) {
    return (
      <span className="badge badge-ESCALATED">
        {Math.abs(minutesLeft)}m overdue
      </span>
    );
  }
  if (minutesLeft < 30) {
    return <span className="badge badge-AT_RISK">{minutesLeft}m left</span>;
  }
  return <span className="badge badge-ON_TRACK">{minutesLeft}m left</span>;
}