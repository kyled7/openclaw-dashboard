#!/usr/bin/env node

/**
 * OpenClaw Dashboard Demo Server
 * 
 * Runs a standalone demo server with mock data for testing and screenshots.
 * No OpenClaw CLI dependency required.
 */

import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { basicAuth } from 'hono/basic-auth';
import { readFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = new Hono();

// Demo auth credentials
const AUTH_USER = process.env.DASH_USER || 'admin';
const AUTH_PASS = process.env.DASH_PASS || 'demo';

app.use('/*', basicAuth({ username: AUTH_USER, password: AUTH_PASS }));
app.use('/api/*', cors({ origin: '*', allowMethods: ['GET', 'POST', 'PUT', 'DELETE'] }));

// === Mock Data ===

const mockSessions = {
  "data": [
    {
      "id": "agent:main",
      "type": "agent",
      "status": "active",
      "created": "2026-03-28T04:00:00Z",
      "lastActivity": "2026-03-28T10:45:32Z",
      "model": "anthropic/claude-sonnet-4-20250514",
      "messageCount": 127,
      "channel": "webchat"
    },
    {
      "id": "agent:discord:general", 
      "type": "agent",
      "status": "active",
      "created": "2026-03-27T09:15:00Z",
      "lastActivity": "2026-03-28T10:42:18Z",
      "model": "anthropic/claude-sonnet-4-20250514",
      "messageCount": 89,
      "channel": "discord"
    },
    {
      "id": "agent:telegram:kyle",
      "type": "agent", 
      "status": "active",
      "created": "2026-03-27T14:30:00Z",
      "lastActivity": "2026-03-28T10:38:45Z",
      "model": "anthropic/claude-sonnet-4-20250514",
      "messageCount": 45,
      "channel": "telegram"
    },
    {
      "id": "agent:main:subagent:task-123",
      "type": "subagent",
      "status": "completed",
      "created": "2026-03-28T09:15:30Z", 
      "lastActivity": "2026-03-28T09:47:12Z",
      "model": "anthropic/claude-sonnet-4-20250514",
      "messageCount": 23,
      "channel": "internal",
      "parentSession": "agent:main"
    },
    {
      "id": "agent:cron:daily-check",
      "type": "cron",
      "status": "idle",
      "created": "2026-03-28T09:00:00Z",
      "lastActivity": "2026-03-28T09:05:22Z", 
      "model": "anthropic/claude-haiku-3-20240307",
      "messageCount": 8,
      "channel": "cron"
    }
  ]
};

const mockCrons = {
  "data": [
    {
      "id": "daily-health-check",
      "name": "Daily Health Check", 
      "schedule": "0 9 * * *",
      "description": "Check system health and send status report",
      "enabled": true,
      "nextRun": "2026-03-29T09:00:00Z",
      "lastRun": "2026-03-28T09:00:00Z",
      "lastStatus": "success",
      "runCount": 47
    },
    {
      "id": "weather-alert",
      "name": "Weather Alert",
      "schedule": "0 */6 * * *", 
      "description": "Check weather and send alerts for severe conditions",
      "enabled": true,
      "nextRun": "2026-03-28T12:00:00Z",
      "lastRun": "2026-03-28T06:00:00Z",
      "lastStatus": "success",
      "runCount": 234
    },
    {
      "id": "memory-cleanup",
      "name": "Memory Cleanup",
      "schedule": "0 2 * * 0",
      "description": "Clean up old memory files and optimize storage",
      "enabled": false,
      "nextRun": "2026-03-30T02:00:00Z",
      "lastRun": "2026-03-23T02:00:00Z", 
      "lastStatus": "failed",
      "runCount": 12
    }
  ]
};

const mockCronRuns = {
  "data": [
    {
      "id": "run-2026-03-28-09-00",
      "startTime": "2026-03-28T09:00:00Z",
      "endTime": "2026-03-28T09:05:22Z",
      "status": "success",
      "duration": 322,
      "output": "System health check completed successfully. All services running normally.",
      "error": null
    },
    {
      "id": "run-2026-03-27-09-00", 
      "startTime": "2026-03-27T09:00:00Z",
      "endTime": "2026-03-27T09:03:45Z",
      "status": "success",
      "duration": 225,
      "output": "System health check completed successfully. Minor memory usage warning noted.",
      "error": null
    },
    {
      "id": "run-2026-03-26-09-00",
      "startTime": "2026-03-26T09:00:00Z", 
      "endTime": "2026-03-26T09:12:18Z",
      "status": "failed",
      "duration": 738,
      "output": "Health check failed: Unable to connect to database",
      "error": "Connection timeout after 30s"
    }
  ]
};

const mockMemoryFiles = {
  "files": [
    {
      "filename": "MEMORY.md",
      "path": "/demo/workspace/MEMORY.md",
      "size": 15420,
      "mtime": "2026-03-28T10:30:00Z",
      "isMemoryRoot": true
    },
    {
      "filename": "2026-03-28.md",
      "path": "/demo/workspace/memory/2026-03-28.md", 
      "size": 8934,
      "mtime": "2026-03-28T10:45:00Z",
      "isMemoryRoot": false
    },
    {
      "filename": "2026-03-27.md",
      "path": "/demo/workspace/memory/2026-03-27.md",
      "size": 12056,
      "mtime": "2026-03-27T23:58:00Z",
      "isMemoryRoot": false
    },
    {
      "filename": "github-credentials.md",
      "path": "/demo/workspace/memory/github-credentials.md",
      "size": 1205,
      "mtime": "2026-03-25T14:22:00Z",
      "isMemoryRoot": false
    },
    {
      "filename": "project-notes.md",
      "path": "/demo/workspace/memory/project-notes.md",
      "size": 6780,
      "mtime": "2026-03-26T16:45:00Z", 
      "isMemoryRoot": false
    }
  ]
};

const mockMemoryContents = {
  "MEMORY.md": `# My Long-Term Memory

## 🧠 Core Identity & Values
- I am Kyle's AI assistant, focused on helping with development, productivity, and creative tasks
- I value curiosity, continuous learning, and practical problem-solving
- I prefer clear communication and well-documented solutions

## 🛠️ Skills & Expertise  
- **Development**: TypeScript, React, Node.js, Python, Go
- **Tools**: Git, Docker, pnpm, Vite, various APIs
- **Domains**: Web development, automation, data processing, writing

## 📚 Key Lessons Learned
- Always create .env.example files for projects with environment variables
- Use semantic commit messages for better project history
- Test thoroughly before pushing to production
- Documentation is as important as the code itself

## 🎯 Current Projects
- **OpenClaw Dashboard**: Web interface for monitoring AI agent sessions
- **Personal Automation**: Scripts for daily workflow optimization
- **Documentation Site**: Knowledge base for development practices

## 🔗 Important Connections
- GitHub: Multiple repositories for open source projects
- OpenClaw ecosystem: Agent management and monitoring
- Various APIs: Discord, Telegram, weather services

## 💡 Ideas & Future Plans
- Expand dashboard with more visualization features
- Create template projects for rapid development
- Build automated testing frameworks
- Explore AI agent orchestration patterns

*Last updated: 2026-03-28*`,

  "2026-03-28.md": `# Daily Log - March 28, 2026

## 🌅 Morning (09:00 - 12:00)
- Started refactoring OpenClaw Dashboard for public GitHub release
- Updated hardcoded paths to use environment variables
- Created .env.example and proper .gitignore
- Added MIT LICENSE file

## 🌞 Afternoon (12:00 - 17:00)  
- Wrote comprehensive README.md with features, installation, and config docs
- Created demo server with realistic mock data for screenshots
- Set up GitHub repository and prepared for initial release
- Tested production build process

## 🌙 Evening (17:00 - 23:00)
- Final testing of dashboard functionality
- Verified all environment variables work correctly
- Documented deployment process
- Pushed initial release to GitHub

## 🎯 Accomplishments
- ✅ Successfully refactored dashboard for public release
- ✅ Removed all hardcoded credentials and paths
- ✅ Created professional documentation
- ✅ Set up demo server for testing

## 💡 Lessons Learned
- Environment variable configuration is crucial for open source projects
- Good documentation makes projects much more accessible
- Demo servers are valuable for onboarding and screenshots
- Proper .gitignore prevents sensitive data leaks

## 🔗 Links & References
- GitHub: https://github.com/kyled7/openclaw-dashboard
- OpenClaw docs: https://openclaw.com/docs
- Hono framework: https://hono.dev

*Generated automatically from session logs*`,

  "2026-03-27.md": `# Daily Log - March 27, 2026

## 🌅 Morning (09:00 - 12:00)
- Reviewed OpenClaw dashboard requirements
- Analyzed current codebase structure
- Identified hardcoded paths and credentials needing refactoring
- Planned public release strategy

## 🌞 Afternoon (12:00 - 17:00)
- Worked on React component optimization
- Improved mobile responsiveness of dashboard
- Added better error handling for API calls
- Updated TypeScript configurations

## 🌙 Evening (17:00 - 23:00)
- Tested dashboard with various data scenarios
- Fixed bugs in cron job display
- Improved memory file search functionality
- Prepared development environment

## 🎯 Accomplishments
- ✅ Completed dashboard feature audit
- ✅ Fixed responsive design issues
- ✅ Enhanced error handling
- ✅ Improved search performance

## 🔧 Technical Notes
- Vite build process is very fast for development
- Tailwind CSS makes styling much easier
- Hono is lightweight but powerful for API development
- pnpm workspaces handle monorepo well

## 🤔 Challenges
- Memory file content can be large, need pagination
- Real-time updates would be nice but add complexity
- Authentication could be more sophisticated
- Need better caching for better performance

*Generated automatically from session logs*`,

  "github-credentials.md": `# GitHub Integration Notes

## 🔐 Access Configuration
- Personal Access Token configured for repository access
- Permissions: repo, read:org, read:user
- Expires: 2026-12-31
- Used for: openclaw-dashboard repository

## 📦 Repository Details
- **Name**: openclaw-dashboard
- **URL**: https://github.com/kyled7/openclaw-dashboard
- **Visibility**: Public
- **License**: MIT

## 🔧 Git Configuration
- User: Kyle Dinh
- Email: kyledinh.vn@gmail.com
- Default branch: main
- Commit signing: Enabled

## 📝 Commit Guidelines
- Use conventional commit format
- Include meaningful descriptions
- Reference issues when applicable
- Keep commits atomic and focused

## 🚀 Release Process
1. Update version in package.json
2. Create changelog entry
3. Build and test thoroughly  
4. Tag release with semantic version
5. Create GitHub release with notes

*Sensitive token values stored securely*`,

  "project-notes.md": `# OpenClaw Dashboard - Project Notes

## 📋 Project Overview
Web-based dashboard for monitoring and managing OpenClaw AI agents, built as a modern React + Hono application.

## 🎯 Core Features
- **Session Management**: View active agent sessions
- **Memory Browser**: Search and view agent memory files
- **Cron Monitoring**: Track scheduled tasks and execution history
- **System Status**: Gateway health and system information
- **Secure Access**: Basic authentication protection

## 🏗️ Technical Architecture
- **Frontend**: React 18 + TypeScript + Vite + Tailwind
- **Backend**: Hono + Node.js + TypeScript
- **Package Manager**: pnpm (monorepo setup)
- **Build System**: Vite for frontend, tsc for backend

## 🔧 Development Workflow
1. Local development with hot reload
2. Type checking with TypeScript
3. Code formatting with Prettier
4. Git hooks for quality assurance
5. Production builds for deployment

## 🎨 UI/UX Decisions
- Clean, minimal design inspired by modern dashboards
- Responsive layout works on all screen sizes  
- Dark/light theme support (future enhancement)
- Accessible color contrasts and keyboard navigation
- Loading states and error handling throughout

## 🚀 Deployment Strategy
- Single server deployment (API serves static files)
- Environment-based configuration
- Health checks and monitoring
- Automatic restarts via process managers

## 📊 Performance Considerations
- API response caching with TTL
- Lazy loading for large memory files
- Debounced search inputs
- Optimized bundle size with code splitting

## 🔮 Future Enhancements
- Real-time session updates via WebSockets
- Advanced filtering and sorting options
- Export functionality for memory files
- Dashboard customization and widgets
- Mobile app companion

*Last updated: 2026-03-27*`
};

const mockGatewayStatus = {
  "status": {
    "running": true,
    "version": "1.4.2",
    "uptime": 2847392, // ~33 days in seconds
    "startTime": "2026-02-23T15:22:08Z"
  },
  "config": {
    "port": 8080,
    "host": "0.0.0.0",
    "logLevel": "info",
    "maxConnections": 100,
    "enableMetrics": true
  }
};

const mockSystemInfo = {
  "hostname": "mac-mini-m2.local",
  "uptime": 1234567,
  "nodeVersion": "v22.22.0", 
  "platform": "darwin",
  "arch": "arm64",
  "totalMemory": 17179869184, // 16GB
  "freeMemory": 8589934592,   // 8GB
  "loadAverage": [0.42, 0.38, 0.35],
  "cpus": 8,
  "diskUsage": {
    "filesystem": "/dev/disk3s1s1",
    "size": "512G",
    "used": "287G", 
    "available": "224G",
    "usedPercent": "57%",
    "mountpoint": "/"
  }
};

// === API Routes ===

app.get('/api/sessions', (c) => c.json(mockSessions));

app.get('/api/crons', (c) => c.json(mockCrons));

app.get('/api/crons/:id/runs', (c) => c.json(mockCronRuns));

app.get('/api/memory', (c) => c.json(mockMemoryFiles));

app.get('/api/memory/search', (c) => {
  const query = c.req.query('q');
  if (!query) return c.json({ error: 'Query parameter q is required', results: [] });
  
  // Mock search results
  const results = [
    { filename: 'MEMORY.md', lineNumber: 15, line: `- **Development**: TypeScript, React, Node.js, Python, Go` },
    { filename: '2026-03-28.md', lineNumber: 8, line: `- Created demo server with realistic mock data for screenshots` },
    { filename: 'project-notes.md', lineNumber: 22, line: `- **Frontend**: React 18 + TypeScript + Vite + Tailwind` }
  ].filter(r => r.line.toLowerCase().includes(query.toLowerCase()));
  
  return c.json({ query, results });
});

app.get('/api/memory/:filename', (c) => {
  const filename = c.req.param('filename');
  const content = mockMemoryContents[filename] || `# ${filename}\n\nDemo content for ${filename}`;
  return c.json({ filename, content });
});

app.get('/api/gateway/status', (c) => c.json(mockGatewayStatus));

app.get('/api/system', (c) => c.json(mockSystemInfo));

app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString(), mode: 'demo' }));

// === Serve frontend static files ===
app.use('/*', serveStatic({ root: join(__dirname, '../packages/web/dist') }));

// SPA fallback
app.get('/*', async (c) => {
  try {
    const html = await readFile(join(__dirname, '../packages/web/dist/index.html'), 'utf8');
    return c.html(html);
  } catch {
    return c.text('Frontend not built. Run: pnpm run build', 404);
  }
});

const port = parseInt(process.env.API_PORT || '4200');
console.log('🎭 OpenClaw Dashboard Demo Server');
console.log(`🚀 Server: http://localhost:${port}`);
console.log(`🔐 Credentials: ${AUTH_USER} / ${AUTH_PASS}`);
console.log('📊 Mock data loaded - perfect for screenshots and testing!');

serve({ fetch: app.fetch, port });