// src/components/EmptyState.jsx
import React from "react";

export default function EmptyState({ icon = "📭", title, sub, action }) {
  return (
    <div className="empty-state">
      <div className="icon">{icon}</div>
      <h3>{title}</h3>
      {sub && <p>{sub}</p>}
      {action}
    </div>
  );
}