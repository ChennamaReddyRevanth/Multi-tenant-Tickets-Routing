import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import RoleSelectPage from "./pages/auth/RoleSelectPage";
import EmployeeLoginPage from "./pages/auth/EmployeeLoginPage";
import SupportLoginPage from "./pages/auth/SupportLoginPage";
import AdminLoginPage from "./pages/auth/AdminLoginPage";
import AdminRegisterPage from "./pages/auth/AdminRegisterPage";
import ChangePasswordPage from "./pages/auth/ChangePasswordPage";

import SubmitTicketPage from "./pages/employee/SubmitTicketPage";
import MyTicketsPage from "./pages/employee/MyTicketsPage";

import SupportTicketsPage from "./pages/support/SupportTicketsPage";

import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminTicketsPage from "./pages/admin/AdminTicketsPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminRulesPage from "./pages/admin/AdminRulesPage";
import AdminTeamsPage from "./pages/admin/AdminTeamsPage";
import AdminSlaPage from "./pages/admin/AdminSlaPage";

import "./styles.css";

const HOME_BY_ROLE = {
  EMPLOYEE: "/employee/submit",
  SUPPORT: "/support/tickets",
  ADMIN: "/admin/dashboard",
};

function RootRedirect() {
  const { isLoggedIn, role } = useAuth();
  if (isLoggedIn) return <Navigate to={HOME_BY_ROLE[role] || "/"} replace />;
  return <RoleSelectPage />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login/employee" element={<EmployeeLoginPage />} />
      <Route path="/login/support" element={<SupportLoginPage />} />
      <Route path="/login/admin" element={<AdminLoginPage />} />
      <Route path="/register/admin" element={<AdminRegisterPage />} />
      <Route
        path="/change-password"
        element={
          <ProtectedRoute>
            <ChangePasswordPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/submit"
        element={
          <ProtectedRoute roles={["EMPLOYEE"]}>
            <SubmitTicketPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/my-tickets"
        element={
          <ProtectedRoute roles={["EMPLOYEE"]}>
            <MyTicketsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/support/tickets"
        element={
          <ProtectedRoute roles={["SUPPORT"]}>
            <SupportTicketsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/tickets"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <AdminTicketsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <AdminUsersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/rules"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <AdminRulesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/teams"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <AdminTeamsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/sla"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <AdminSlaPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function Shell() {
  const { isLoggedIn } = useAuth();
  return (
    <>
      {isLoggedIn && <Navbar />}
      <main className={isLoggedIn ? "main-area" : ""}>
        <AppRoutes />
      </main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Shell />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}