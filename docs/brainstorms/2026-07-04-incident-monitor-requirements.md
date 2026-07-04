---
title: Incident Monitor — Requirements
date: 2026-07-04
status: draft
---

# Incident Monitor — Requirements

## What We're Building

A lightweight, self-hosted web app for a solo developer (or small team) to create, track, and resolve operational incidents. The app provides a clear timeline of what happened, who did what, and when — without the overhead of enterprise tools like PagerDuty or Opsgenie.

## Primary Actor

Solo developer or small ops team managing production systems who needs a simple, no-frills place to log and track incidents as they unfold.

## Core Outcome

When something breaks, the user can open an incident in under 30 seconds, update it as the situation evolves, notify stakeholders, and close it with a timeline that can be shared or reviewed in a post-mortem.

---

## Features

### F1 — Incident Lifecycle

- **Create** an incident with: title, description, severity, and affected service(s)
- **Update** an incident at any point: add notes, change status, change severity
- **Resolve** an incident: mark as resolved with an optional resolution summary
- **Close** a resolved incident to archive it

Status transitions: `open → investigating → identified → resolving → resolved → closed`

### F2 — Severity Levels

Four levels, colour-coded throughout the UI:

| Level | Label | Meaning |
|-------|-------|---------|
| 1 | Critical | Full outage, data loss risk, revenue impact |
| 2 | High | Major degradation, significant user impact |
| 3 | Medium | Partial degradation, workaround exists |
| 4 | Low | Minor issue, minimal user impact |

### F3 — Timeline / Audit History

Every state change and update appended to an immutable timeline on the incident detail page:
- Timestamp (UTC)
- Actor (user or system)
- Event type (created, updated, status changed, note added, resolved)
- Content of the change

### F4 — Incident List / Dashboard

- List view of all open incidents, sorted by severity then recency
- Filter by: status, severity, service
- At-a-glance summary: count of open incidents by severity
- Link to resolved/closed archive

### F5 — Notifications

- **Webhook** — POST a JSON payload to a configured URL on incident create, status change, and resolve
- **Email** — Send notifications to a configured list of addresses on create and resolve
- Notifications are fire-and-forget (no retry on failure in v1); failures logged to console

### F6 — Services Registry

- Pre-configure a list of services/components (e.g., "API", "Database", "Frontend")
- Incidents are tagged to one or more services
- Dashboard can filter by service

---

## Non-Functional Requirements

| Requirement | Target |
|-------------|--------|
| Response time | Dashboard and detail pages load in < 1s on local network |
| Uptime | Self-hosted; no SLA required for v1 |
| Auth | Single shared password (HTTP Basic Auth or simple session login) — no multi-user auth in v1 |
| Data | All data persisted to a local SQLite database; no cloud dependency |
| Deployability | Runnable with a single command (`npm start` or `docker compose up`) |
| Browser support | Latest Chrome, Firefox, Safari |
| Accessibility | Semantic HTML; keyboard-navigable core flows |

---

## Scope Boundaries

### In scope (v1)
- Single-user / shared-password auth
- Web UI + REST API backend
- SQLite persistence
- Webhook + email notifications
- Timeline per incident
- Services registry

### Deferred for later
- Multi-user accounts with roles (creator, responder, viewer)
- Slack / Teams integration
- On-call schedules and paging
- SLA breach alerting
- Public status page
- Metrics and MTTR dashboards

### Outside this product's identity
- Full observability platform (metrics, traces, logs) — that's Grafana/Datadog territory
- Ticket/issue tracking — that's Jira territory
- Automated incident detection — this app is manual-trigger only in v1

---

## Tech Stack (Recommended)

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Runtime | Node.js 20+ | Single language full-stack, easy to self-host |
| Framework | Express | Minimal, well-understood |
| Frontend | React + Vite | Fast iteration; component-based UI suits the list/detail pattern |
| Database | SQLite via `better-sqlite3` | Zero-config, single file, perfect for solo use |
| Email | Nodemailer | Simple, no service dependency |
| Styling | Tailwind CSS | Utility-first, fast to prototype |
| Deployment | Docker Compose | One command to run anywhere |

---

## Success Criteria

- A developer can create and resolve an incident end-to-end in under 2 minutes
- Timeline accurately reflects every change made to an incident
- Webhook fires reliably on each status transition
- App starts from a fresh clone in under 5 minutes

---

## Outstanding Questions

- Should resolved incidents be editable (e.g., to add a post-mortem note), or read-only?
- Should the dashboard auto-refresh, or require a manual reload?
- Should services be editable from the UI, or configured via a file/env var?
