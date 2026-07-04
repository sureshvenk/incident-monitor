# Incident Monitor

A lightweight, self-hosted incident tracking web app for solo developers and small ops teams.

## Progress

| Branch | Status | Notes |
|--------|--------|-------|
| `main` | ✓ | Initial spec + CLAUDE.md |
| `feature/incident-ui` | ✓ | Frontend SPA complete (vanilla JS + Tailwind) |

## Stack

| Layer | Technology | Status |
|-------|-----------|--------|
| Runtime | Node.js 20+ | planned |
| Backend | Express | planned |
| Frontend | Vanilla JS + Tailwind CDN | ✓ complete |
| Database | SQLite (`better-sqlite3`) | planned |
| Styling | Tailwind CSS | ✓ (CDN for now) |
| Email | Nodemailer | planned |
| Deployment | Docker Compose | planned |

> **Note:** The frontend (`client/`) is currently a standalone SPA with mock data. No build step required — open `client/index.html` directly in a browser.

## Project Structure

```
incident-monitor/
├── client/               # Standalone frontend SPA
│   ├── index.html        # Shell + Tailwind CDN config
│   ├── styles.css        # Theme, badges, timeline, animations
│   └── app.js            # State, routing, rendering, actions
├── server/               # (planned) Express API + DB layer
│   ├── routes/
│   ├── db/
│   └── index.js
├── docs/
│   └── brainstorms/      # Requirements documents
├── docker-compose.yml    # (planned)
└── CLAUDE.md
```

## Running the Frontend (No Build Step)

```bash
# Open directly in browser
open client/index.html

# Or serve with any static file server
npx serve client/
python -m http.server 8080 --directory client/
```

## Dev Commands

```bash
# Install dependencies (run in both server/ and client/)
npm install

# Start backend (from server/)
npm run dev

# Start frontend (from client/)
npm run dev

# Run both together (from root)
npm run dev

# Build for production
npm run build

# Start with Docker
docker compose up
```

## Key Conventions

- All API routes prefixed with `/api/v1`
- Incidents use status enum: `open | investigating | identified | resolving | resolved | closed`
- Severity is an integer 1–4 (1 = Critical, 4 = Low)
- All timestamps stored and returned as UTC ISO 8601
- Timeline entries are immutable — never update or delete them
- Webhook and email failures are logged but do not block the response

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `DB_PATH` | Path to SQLite file | `./data/incidents.db` |
| `AUTH_PASSWORD` | Shared login password | required |
| `WEBHOOK_URL` | Webhook endpoint (optional) | — |
| `SMTP_HOST` | SMTP server host (optional) | — |
| `SMTP_PORT` | SMTP port | `587` |
| `SMTP_USER` | SMTP username | — |
| `SMTP_PASS` | SMTP password | — |
| `NOTIFY_EMAILS` | Comma-separated recipient list | — |

## Spec

Full requirements: `docs/brainstorms/2026-07-04-incident-monitor-requirements.md`
