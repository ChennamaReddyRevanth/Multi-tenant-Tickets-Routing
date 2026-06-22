// src/components/ProtectedRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Wrap any page that requires login. Pass `roles` to restrict to specific
 * roles (e.g. roles={["ADMIN"]}). If the user must change their password
 * (true for SUPPORT/ADMIN on first login), every route except the
 * change-password page itself redirects there until it's done.
 */
export default function ProtectedRoute({ children, roles }) {
  const { isLoggedIn, role, mustChangePassword } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  if (mustChangePassword && location.pathname !== "/change-password") {
    return <Navigate to="/change-password" replace />;
  }

  if (roles && !roles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}