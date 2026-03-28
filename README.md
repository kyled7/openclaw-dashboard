# 🤖 OpenClaw Dashboard

A modern web dashboard for monitoring and managing your [OpenClaw](https://openclaw.ai) AI agents, sessions, cron jobs, and memory files.

![Dashboard Overview](docs/screenshots/dashboard-overview.png)

## ✨ Features

- **📊 Live Overview** — Active sessions, cron jobs, memory files, and system uptime at a glance
- **💬 Session Monitoring** — View all active agent sessions with kind, last message, and status
- **⏰ Cron Job Tracking** — Monitor scheduled tasks, their schedules, and execution history
- **🧠 Memory Explorer** — Browse, search, and read agent memory files with markdown rendering
- **🌐 Gateway Status** — Check OpenClaw gateway health, version, and configuration
- **🖥️ System Info** — CPU, memory, disk usage, load average, and uptime
- **🔐 Basic Auth** — Secure your dashboard with username/password
- **🎨 Dark Theme** — Clean, modern UI with Tailwind CSS

## 📸 Screenshots

| Overview | Sessions | Cron Jobs |
|----------|----------|-----------|
| ![Overview](docs/screenshots/dashboard-overview.png) | ![Sessions](docs/screenshots/sessions-view.png) | ![Cron Jobs](docs/screenshots/cron-view.png) |

| Memory | Gateway | System |
|--------|---------|--------|
| ![Memory](docs/screenshots/memory-view.png) | ![Gateway](docs/screenshots/gateway-view.png) | ![System](docs/screenshots/system-view.png) |

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- pnpm
- [OpenClaw](https://openclaw.ai) CLI installed and configured

### Install & Run

```bash
git clone https://github.com/kyled7/openclaw-dashboard.git
cd openclaw-dashboard
pnpm install
cp .env.example .env   # edit credentials

# Development (API + frontend with hot reload)
pnpm run dev

# Production (single server)
pnpm run build
cd packages/api && pnpm start
```

Dashboard will be at **http://localhost:4100**

### 🎭 Demo Mode (no OpenClaw needed)

```bash
pnpm install && pnpm run build
pnpm run demo
```

Starts a standalone server with mock data on port 4200 — perfect for trying it out.

## ⚙️ Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `DASH_USER` | `admin` | Dashboard username |
| `DASH_PASS` | `mochi2026!` | Dashboard password |
| `OPENCLAW_WORKSPACE` | `~/.openclaw/workspace` | Path to OpenClaw workspace |
| `OPENCLAW_BIN` | `openclaw` | OpenClaw CLI binary path |
| `PORT` | `4100` | Server port |

## 🏗️ Architecture

```
openclaw-dashboard/
├── packages/
│   ├── api/              # Hono backend (serves API + static frontend)
│   │   └── src/index.ts  # Routes, OpenClaw CLI integration, caching
│   └── web/              # React frontend (Vite + Tailwind)
│       └── src/
│           ├── pages/    # Dashboard, Sessions, CronJobs, Memory, Gateway, System
│           ├── components/
│           └── hooks/
├── scripts/
│   └── demo-server.mjs   # Standalone demo with mock data
└── start.sh              # Dev startup script
```

**Data flow:** Frontend → Hono API → OpenClaw CLI (JSON) + filesystem → cached response

No database needed — reads live data from OpenClaw CLI and memory files directly.

### API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/sessions` | List active agent sessions |
| `GET /api/crons` | List cron jobs |
| `GET /api/crons/:id/runs` | Cron job run history |
| `GET /api/memory` | List memory files |
| `GET /api/memory/:filename` | Read memory file content |
| `GET /api/memory/search?q=` | Search across memory files |
| `GET /api/gateway/status` | Gateway status + config |
| `GET /api/system` | System information |
| `GET /health` | Health check |

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 4
- **Backend:** [Hono](https://hono.dev), Node.js 22
- **Monorepo:** pnpm workspaces

## 📝 License

MIT — see [LICENSE](LICENSE)

## 🙏 Acknowledgments

Built for the [OpenClaw](https://openclaw.ai) ecosystem.
