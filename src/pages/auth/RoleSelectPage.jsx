// src/pages/auth/RoleSelectPage.jsx
// Redesigned as a professional SaaS landing page with hero, features, and role cards.

import React from "react";
import { Link } from "react-router-dom";

export default function RoleSelectPage() {
  return (
    <div className="landing-page">

      {/* ── Top nav bar ─────────────────────────────────────────── */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-brand">
            <div className="landing-brand-icon">M</div>
            <span>MTS Support</span>
          </div>
          <div className="landing-nav-links">
            <Link to="/login/admin" className="landing-nav-link">Sign in</Link>
            <Link to="/register/admin" className="btn-landing-cta">
              Register Company
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero section ─────────────────────────────────────────── */}
      <section className="landing-hero">
        <div className="landing-hero-inner">
          <div className="landing-badge">Multi-tenant Support Platform</div>

          <h1 className="landing-headline">
            Resolve issues faster.<br />
            Keep every team aligned.
          </h1>

          <p className="landing-subheadline">
            MTS routes support tickets to the right team automatically — based on keywords,
            department, priority, and workload. Built for organisations that need real
            accountability in their support operations.
          </p>

          <div className="landing-hero-actions">
            <Link to="/register/admin" className="btn-hero-primary">
              Register your company
            </Link>
            <Link to="/login/employee" className="btn-hero-secondary">
              I'm an employee
            </Link>
          </div>

          {/* Stats bar */}
          <div className="landing-stats">
            <div className="landing-stat">
              <span className="landing-stat-num">6</span>
              <span className="landing-stat-label">Routing rules</span>
            </div>
            <div className="landing-stat-divider"></div>
            <div className="landing-stat">
              <span className="landing-stat-num">P1–P3</span>
              <span className="landing-stat-label">SLA tiers</span>
            </div>
            <div className="landing-stat-divider"></div>
            <div className="landing-stat">
              <span className="landing-stat-num">Real-time</span>
              <span className="landing-stat-label">Email alerts</span>
            </div>
            <div className="landing-stat-divider"></div>
            <div className="landing-stat">
              <span className="landing-stat-num">Multi-org</span>
              <span className="landing-stat-label">Isolation</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Role cards ───────────────────────────────────────────── */}
      <section className="landing-roles">
        <div className="landing-section-inner">
          <p className="landing-section-label">Who are you?</p>
          <h2 className="landing-section-title">Sign in to your workspace</h2>

          <div className="landing-role-grid">

            {/* Employee */}
            <Link to="/login/employee" className="landing-role-card">
              <div className="landing-role-icon landing-role-icon-blue">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              </div>
              <div className="landing-role-content">
                <h3>Employee</h3>
                <p>Raise support tickets, track their status, and get notified when resolved.</p>
                <div className="landing-role-features">
                  <span>Raise tickets</span>
                  <span>Track progress</span>
                  <span>Email updates</span>
                </div>
              </div>
              <div className="landing-role-action">
                Sign up or sign in
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </div>
            </Link>

            {/* Support */}
            <Link to="/login/support" className="landing-role-card landing-role-card-teal">
              <div className="landing-role-icon landing-role-icon-teal">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
                </svg>
              </div>
              <div className="landing-role-content">
                <h3>Support Team</h3>
                <p>Manage your ticket queue, update statuses, and resolve issues for your organisation.</p>
                <div className="landing-role-features">
                  <span>Ticket queue</span>
                  <span>Status updates</span>
                  <span>SLA tracking</span>
                </div>
              </div>
              <div className="landing-role-action landing-role-action-teal">
                Sign in
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </div>
            </Link>

            {/* Admin */}
            <Link to="/login/admin" className="landing-role-card landing-role-card-orange">
              <div className="landing-role-icon landing-role-icon-orange">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </div>
              <div className="landing-role-content">
                <h3>Admin</h3>
                <p>Configure routing rules, manage teams, view dashboards, and oversee all tickets.</p>
                <div className="landing-role-features">
                  <span>Routing rules</span>
                  <span>Team management</span>
                  <span>Analytics</span>
                </div>
              </div>
              <div className="landing-role-action landing-role-action-orange">
                Sign in
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </div>
            </Link>

          </div>

          {/* Register callout */}
          <div className="landing-register-callout">
            <div>
              <p className="landing-callout-title">New to MTS?</p>
              <p className="landing-callout-sub">Register your company and become the admin for your organisation's support desk in minutes.</p>
            </div>
            <Link to="/register/admin" className="btn-callout">
              Register your company
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Feature highlights ───────────────────────────────────── */}
      <section className="landing-features">
        <div className="landing-section-inner">
          <p className="landing-section-label">Why MTS</p>
          <h2 className="landing-section-title">Everything you need to run a support desk</h2>

          <div className="landing-feature-grid">
            <div className="landing-feature-card">
              <div className="landing-feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                </svg>
              </div>
              <h4>Smart routing</h4>
              <p>Tickets are routed automatically based on keywords, department, priority level, time of day, and team workload.</p>
            </div>

            <div className="landing-feature-card">
              <div className="landing-feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
              </div>
              <h4>SLA management</h4>
              <p>Define P1, P2, and P3 response targets. Breached tickets are automatically escalated with email alerts.</p>
            </div>

            <div className="landing-feature-card">
              <div className="landing-feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <h4>Email notifications</h4>
              <p>Employees are notified when tickets are received, updated, and resolved. 24-hour follow-ups ensure nothing is missed.</p>
            </div>

            <div className="landing-feature-card">
              <div className="landing-feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
                  <line x1="8" y1="21" x2="16" y2="21"/>
                  <line x1="12" y1="17" x2="12" y2="21"/>
                </svg>
              </div>
              <h4>Admin dashboard</h4>
              <p>Real-time overview of ticket volumes, team performance, resolution rates, and SLA compliance across your organisation.</p>
            </div>

            <div className="landing-feature-card">
              <div className="landing-feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <h4>Multi-organisation</h4>
              <p>Each company gets a fully isolated workspace. Employees, teams, and tickets are always scoped to their organisation.</p>
            </div>

            <div className="landing-feature-card">
              <div className="landing-feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 11 12 14 22 4"/>
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                </svg>
              </div>
              <h4>Full audit trail</h4>
              <p>Every status change, assignment, and escalation is logged with timestamps and actor details for complete accountability.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="landing-footer">
        <div className="landing-section-inner">
          <div className="landing-footer-inner">
            <div className="landing-brand" style={{ color: "#6b7280" }}>
              <div className="landing-brand-icon" style={{ background: "#e5e7eb", color: "#374151", fontSize: 13 }}>M</div>
              <span style={{ fontSize: 14, fontWeight: 600 }}>MTS Support</span>
            </div>
            <p style={{ color: "#9ca3af", fontSize: 12, margin: 0 }}>
              Multi-tenant support ticket routing platform
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}