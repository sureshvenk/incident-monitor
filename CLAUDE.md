# Incident Monitor

A lightweight, self-hosted incident tracking web app for solo developers and small ops teams.

## Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 20+ |
| Backend | Express |
| Frontend | React + Vite |
| Database | SQLite (`better-sqlite3`) |
| Styling | Tailwind CSS |
| Email | Nodemailer |
| Deployment | Docker Compose |

## Project Structure

```
incident-monitor/
├── server/          # Express API + DB layer
│   ├── routes/      # Route handlers
│   ├── db/          # SQLite setup and queries
│   └── index.js     # Entry point
├── client/          # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── main.jsx
│   └── vite.config.js
├── docs/
│   └── brainstorms/ # Requirements documents
├── docker-compose.yml
└── CLAUDE.md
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
