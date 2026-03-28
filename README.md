# OpenClaw Dashboard

A modern web dashboard for monitoring and managing your OpenClaw agents, sessions, and memory files. Built with React, TypeScript, and Hono.

![OpenClaw Dashboard](docs/screenshots/dashboard-overview.png)

## ✨ Features

- **Live Session Monitoring** - View active agent sessions in real-time
- **Memory File Management** - Browse and search through agent memory files
- **Cron Job Tracking** - Monitor scheduled tasks and their execution history  
- **Gateway Status** - Check OpenClaw gateway health and configuration
- **System Information** - View system resources and performance metrics
- **Search Functionality** - Full-text search across all memory files
- **Basic Authentication** - Secure your dashboard with username/password
- **Responsive Design** - Works on desktop, tablet, and mobile devices

## 📸 Screenshots

| Overview | Sessions | Memory Files |
|----------|----------|-------------|
| ![Dashboard Overview](docs/screenshots/dashboard-overview.png) | ![Sessions](docs/screenshots/sessions-view.png) | ![Memory Files](docs/screenshots/memory-view.png) |

| Cron Jobs | Gateway Status | System Info |
|-----------|---------------|-------------|
| ![Cron Jobs](docs/screenshots/cron-view.png) | ![Gateway](docs/screenshots/gateway-view.png) | ![System](docs/screenshots/system-view.png) |

## 🚀 Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Backend**: Hono, Node.js, TypeScript
- **Package Manager**: pnpm
- **Architecture**: Monorepo with separate API and web packages

## 🛠️ Installation

### Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm
- OpenClaw CLI installed and configured

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/kyled7/openclaw-dashboard.git
   cd openclaw-dashboard
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Configure environment** (optional)
   ```bash
   cp .env.example .env
   # Edit .env with your preferences
   ```

4. **Build and start**
   ```bash
   pnpm run build
   pnpm run dev
   ```

5. **Access the dashboard**
   - API Server: http://localhost:4100
   - Web Interface: http://localhost:4101
   - Default credentials: `admin` / `openclaw-dashboard`

### Production Deployment

For production deployment:

```bash
# Build for production
pnpm run build

# Start API server only (serves both API and static frontend)
cd packages/api
pnpm start
```

The dashboard will be available at http://localhost:4100.

## ⚙️ Configuration

Configure the dashboard using environment variables or `.env` file:

| Variable | Default | Description |
|----------|---------|-------------|
| `DASH_USER` | `admin` | Dashboard username |
| `DASH_PASS` | `openclaw-dashboard` | Dashboard password |
| `OPENCLAW_WORKSPACE` | `~/.openclaw/workspace` | Path to OpenClaw workspace |
| `OPENCLAW_BIN` | `openclaw` | OpenClaw binary path/command |
| `API_PORT` | `4100` | API server port |
| `WEB_PORT` | `4101` | Development web server port |
| `CORS_ORIGINS` | `http://localhost:4101` | Allowed CORS origins (comma-separated) |

### Example Configuration

```bash
# Authentication
DASH_USER=myadmin
DASH_PASS=my-secure-password

# Custom OpenClaw setup
OPENCLAW_WORKSPACE=/path/to/my/workspace  
OPENCLAW_BIN=/usr/local/bin/openclaw

# Production server
API_PORT=8080
CORS_ORIGINS=https://dashboard.example.com,https://api.example.com
```

## 🏗️ Architecture

```
openclaw-dashboard/
├── packages/
│   ├── api/          # Hono backend server
│   │   ├── src/
│   │   │   └── index.ts    # Main server with API routes
│   │   └── package.json
│   └── web/          # React frontend
│       ├── src/
│       │   ├── components/ # Reusable UI components
│       │   ├── pages/      # Page components
│       │   └── hooks/      # Custom React hooks
│       └── package.json
├── scripts/          # Development and demo scripts
├── docs/            # Documentation and screenshots
└── package.json     # Root package.json (monorepo)
```

### API Endpoints

- `GET /api/sessions` - List active agent sessions
- `GET /api/crons` - List cron jobs  
- `GET /api/crons/:id/runs` - Get cron job execution history
- `GET /api/memory` - List memory files
- `GET /api/memory/:filename` - Get memory file content
- `GET /api/memory/search?q=query` - Search memory files
- `GET /api/gateway/status` - Gateway status and configuration
- `GET /api/system` - System information
- `GET /health` - Health check

## 🧪 Demo Mode

Try the dashboard without OpenClaw CLI using the demo server:

```bash
# Start demo server with mock data
pnpm run demo
```

This starts a standalone server with realistic sample data for testing and screenshots.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built for the [OpenClaw](https://openclaw.com) ecosystem
- Inspired by modern web dashboard designs
- Uses the excellent [Hono](https://hono.dev) web framework

---

**Need help?** Open an issue or check the OpenClaw documentation.