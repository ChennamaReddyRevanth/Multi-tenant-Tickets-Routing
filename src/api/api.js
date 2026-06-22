// src/api/api.js
// Single source of truth for talking to the MTS API Gateway.

const API_URL = process.env.REACT_APP_API_URL ||
  "https://793152qwzh.execute-api.ap-south-1.amazonaws.com/prod";

// ── Session storage ──────────────────────────────────────────────────────
const STORAGE_KEY = "mts_session";

export const Auth = {
  save(data)  { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data)); },
  get()       { try { return JSON.parse(sessionStorage.getItem(STORAGE_KEY)); } catch { return null; } },
  clear()     { sessionStorage.removeItem(STORAGE_KEY); },
  token()     { return Auth.get()?.token || ""; },
  role()      { return Auth.get()?.role || ""; },
  name()      { return Auth.get()?.name || ""; },
  email()     { return Auth.get()?.email || ""; },
  orgId()     { return Auth.get()?.org_id || ""; },
  mustChangePassword() { return !!Auth.get()?.must_change_password; },
  isLoggedIn() { return !!Auth.get()?.token; },
  patch(fields) {
    const current = Auth.get() || {};
    Auth.save({ ...current, ...fields });
  },
};

// ── Core fetch wrapper ───────────────────────────────────────────────────
async function request(method, path, body = null, useAuth = false) {
  const headers = { "Content-Type": "application/json" };
  if (useAuth) {
    const token = Auth.token();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  const opts = { method, headers };
  if (body !== null) opts.body = JSON.stringify(body);

  let res;
  try {
    res = await fetch(API_URL + path, opts);
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }

  let data;
  try { data = await res.json(); } catch { data = {}; }

  if (!res.ok) {
    const message = data?.error || data?.message || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data?.data !== undefined ? data.data : data;
}

function qs(params) {
  if (!params) return "";
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
  );
  const s = new URLSearchParams(clean).toString();
  return s ? `?${s}` : "";
}

// ════════════════════════════════════════════════════════════════════════
// AUTH  —  /auth/*
// ════════════════════════════════════════════════════════════════════════
export const AuthAPI = {
  // ── NEW: company self-registration (public) ──────────────────────────
  adminRegister: (body) => request("POST", "/auth/admin/register", body, false),

  // ── Existing public routes ───────────────────────────────────────────
  employeeSignup:  (body) => request("POST", "/auth/employee/signup", body, false),
  employeeLogin:   (body) => request("POST", "/auth/employee/login",  body, false),
  supportLogin:    (body) => request("POST", "/auth/support/login",   body, false),
  adminLogin:      (body) => request("POST", "/auth/admin/login",     body, false),

  // ── Protected ────────────────────────────────────────────────────────
  createSupportUser: (body) => request("POST", "/auth/support/create", body, true),
  changePassword:    (body) => request("POST", "/auth/change-password", body, true),
  me:                ()     => request("GET",  "/auth/me", null, true),
};

// ════════════════════════════════════════════════════════════════════════
// TICKETS  —  /tickets/*  (all protected)
// ════════════════════════════════════════════════════════════════════════
export const TicketAPI = {
  create:       (body)      => request("POST", "/tickets",                   body,   true),
  listAll:      (filters)   => request("GET",  `/tickets${qs(filters)}`,     null,   true),
  myTickets:    ()          => request("GET",  "/tickets/my",                null,   true),
  getById:      (id)        => request("GET",  `/tickets/${id}`,             null,   true),
  updateStatus: (id, status)=> request("PUT",  `/tickets/${id}`,             { status }, true),
  escalate:     (id, reason)=> request("POST", `/tickets/${id}/escalate`,    { reason }, true),
  getLogs:      (id)        => request("GET",  `/tickets/${id}/logs`,        null,   true),
};

// ════════════════════════════════════════════════════════════════════════
// ADMIN  —  /admin/*  (all protected, ADMIN role required)
// ════════════════════════════════════════════════════════════════════════
export const AdminAPI = {
  dashboard:       ()            => request("GET",    "/admin/dashboard",     null, true),
  listUsers:       ()            => request("GET",    "/admin/users",         null, true),
  listSupportUsers:()            => request("GET",    "/admin/users/support", null, true),
  setUserStatus:   (email, status)=>request("PUT",   `/admin/users/${encodeURIComponent(email)}/status`, { status }, true),
  deactivateUser:  (email)       => request("DELETE", `/admin/users/${encodeURIComponent(email)}`, null, true),

  listRules:  ()     => request("GET",    "/admin/rules", null, true),
  addRule:    (body) => request("POST",   "/admin/rules", body, true),
  deleteRule: (ruleType, matchValue) =>
    request("DELETE", `/admin/rules/${encodeURIComponent(ruleType)}~${encodeURIComponent(matchValue)}`, null, true),

  listTeams:   ()           => request("GET",  "/admin/teams",        null, true),
  createTeam:  (body)       => request("POST", "/admin/teams",        body, true),
  updateTeam:  (teamId, body)=>request("PUT",  `/admin/teams/${teamId}`, body, true),

  // ── NEW: SES email verification for team notification addresses ──────
  checkTeamEmailVerification:  (teamId) => request("GET",  `/admin/teams/${teamId}/verify-email`, null, true),
  resendTeamEmailVerification: (teamId) => request("POST", `/admin/teams/${teamId}/verify-email`, null, true),

  listSla:     ()    => request("GET",  "/admin/sla", null, true),
  upsertSla:   (body)=> request("POST", "/admin/sla", body, true),
  ticketReport:(filters)=> request("GET", `/admin/reports/tickets${qs(filters)}`, null, true),
};

// ── Format helpers ───────────────────────────────────────────────────────
export function fmtDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export function timeAgo(iso) {
  if (!iso) return "—";
  const m = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (m < 1)    return "just now";
  if (m < 60)   return `${m}m ago`;
  if (m < 1440) return `${Math.floor(m / 60)}h ago`;
  return `${Math.floor(m / 1440)}d ago`;
}

export function teamLabel(t) { return (t || "UNASSIGNED").replace(/_/g, " "); }

export function minutesUntil(iso) {
  if (!iso) return null;
  return Math.round((new Date(iso) - Date.now()) / 60000);
}