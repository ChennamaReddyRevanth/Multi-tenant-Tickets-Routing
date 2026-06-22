// src/components/Spinner.jsx
import React from "react";

export default function Spinner() {
  return <span className="spinner" />;
}

export function Loading({ label = "Loading..." }) {
  return (
    <div className="empty-state">
      <Spinner />
      <p style={{ marginTop: 12 }}>{label}</p>
    </div>
  );
}