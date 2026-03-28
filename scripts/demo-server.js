#!/usr/bin/env node
/**
 * OpenClaw Dashboard Demo Server
 * 
 * A standalone Node.js script that serves mock data for the OpenClaw Dashboard.
 * This allows people to try the dashboard without having OpenClaw installed.
 */

const { createServer } = require('http');
const { readFileSync, existsSync } = require('fs');
const { join } = require('path');
const { URL } = require('url');

// Configuration
const PORT = process.env.PORT || 4100;
const AUTH_USER = process.env.DASH_USER || 'admin';
const AUTH_PASS = process.env.DASH_PASS || 'changeme';

// Basic auth helper
function basicAuth(req) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Basic ')) return false;
  
  const credentials = Buffer.from(auth.slice(6), 'base64').toString();
  const [username, password] = credentials.split(':');
  return username === AUTH_USER && password === AUTH_PASS;
}

// CORS helper
function setCORS(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

// Mock data
const mockData = {
  sessions: {
    data: [
      { 
        id: 'agent:main:main',
        type: 'agent',
        status: 'active',
        created: '2026-03-28T10:00:00Z',
        lastActivity: '2026-03-28T11:00:00Z',
        model: 'claude-3-5-sonnet-20241022',
        channel: 'webchat'
      },
      {
        id: 'cron:daily-backup',
        type: 'cron',
        status: 'scheduled',
        created: '2026-03-27T20:00:00Z',
        lastActivity: '2026-03-28T06:00:00Z',
        model: 'claude-3-5-haiku-20241022',
        channel: 'system'
      },
      {
        id: 'agent:discord:helper',
        type: 'agent', 
        status: 'idle',
        created: '2026-03-28T08:30:00Z',
        lastActivity: '2026-03-28T09:15:00Z',
        model: 'claude-3-5-sonnet-20241022',
        channel: 'discord'
      },
      {
        id: 'agent:telegram:bot',
        type: 'agent',
        status: 'active',
        created: '2026-03-28T09:00:00Z', 
        lastActivity: '2026-03-28T10:45:00Z',
        model: 'claude-3-5-haiku-20241022',
        channel: 'telegram'
      },
      {
        id: 'agent:email:assistant',
        type: 'agent',
        status: 'paused',
        created: '2026-03-28T07:00:00Z',
        lastActivity: '2026-03-28T08:00:00Z',
        model: 'claude-3-5-sonnet-20241022',
        channel: 'email'
      }
    ]
  },

  crons: {
    data: [
      {
        id: 'daily-backup',
        name: 'Daily Workspace Backup',
        schedule: '0 6 * * *',
        enabled: true,
        lastRun: '2026-03-28T06:00:00Z',
        nextRun: '2026-03-29T06:00:00Z',
        status: 'success',
        command: 'backup workspace --compress'
      },
      {
        id: 'weather-alert',
        name: 'Morning Weather Check',
        schedule: '0 8 * * *',
        enabled: true,
        lastRun: '2026-03-28T08:00:00Z',
        nextRun: '2026-03-29T08:00:00Z',
        status: 'success',
        command: 'weather alert --location "San Francisco"'
      },
      {
        id: 'system-health',
        name: 'System Health Monitor',
        schedule: '*/15 * * * *',
        enabled: false,
        lastRun: '2026-03-28T10:45:00Z',
        nextRun: null,
        status: 'disabled',
        command: 'system check --alert-threshold 80'
      }
    ]
  },

  cronRuns: {
    'daily-backup': {
      data: [
        {
          id: 'run-001',
          startTime: '2026-03-28T06:00:00Z',
          endTime: '2026-03-28T06:02:30Z',
          status: 'success',
          output: 'Backup completed successfully. 1.2GB archived.',
          duration: 150000
        },
        {
          id: 'run-002',
          startTime: '2026-03-27T06:00:00Z',
          endTime: '2026-03-27T06:01:45Z',
          status: 'success',
          output: 'Backup completed successfully. 1.1GB archived.',
          duration: 105000
        }
      ]
    }
  },

  memoryFiles: {
    files: [
      {
        filename: 'MEMORY.md',
        path: '/demo/workspace/MEMORY.md',
        size: 2048,
        mtime: '2026-03-28T10:30:00Z',
        isMemoryRoot: true
      },
      {
        filename: '2026-03-28.md',
        path: '/demo/workspace/memory/2026-03-28.md',
        size: 1536,
        mtime: '2026-03-28T11:00:00Z',
        isMemoryRoot: false
      },
      {
        filename: '2026-03-27.md',
        path: '/demo/workspace/memory/2026-03-27.md',
        size: 2304,
        mtime: '2026-03-27T23:45:00Z',
        isMemoryRoot: false
      },
      {
        filename: 'project-notes.md',
        path: '/demo/workspace/memory/project-notes.md',
        size: 1024,
        mtime: '2026-03-28T09:15:00Z',
        isMemoryRoot: false
      },
      {
        filename: 'config.json',
        path: '/demo/workspace/memory/config.json',
        size: 512,
        mtime: '2026-03-28T08:00:00Z',
        isMemoryRoot: false
      }
    ]
  },

  memoryContents: {
    'MEMORY.md': `# My Memory

## Important Information
- OpenClaw Dashboard demo running
- User testing the system
- All data is mocked for demo purposes

## Recent Activities
- Explored the dashboard interface
- Tested various API endpoints
- Reviewed memory system functionality

## Notes
This is a demo instance - no real data is stored.`,

    '2026-03-28.md': `# Today's Activities - March 28, 2026

## Morning
- Started OpenClaw Dashboard demo
- User exploring the interface
- Testing memory file functionality

## Afternoon  
- API endpoints working well
- Frontend displaying mock data correctly
- Demo server performing as expected

## Evening
TBD - demo still running`,

    '2026-03-27.md': `# Yesterday's Activities - March 27, 2026

## Setup
- Prepared demo environment
- Created mock data sets
- Configured demo server

## Testing
- Verified all endpoints
- Checked frontend integration
- Validated authentication

## Results
- Demo ready for release
- All features working properly
- Documentation updated`,

    'project-notes.md': `# Project Notes

## Demo Features
- 5 mock sessions (various types and statuses)
- 3 cron jobs (enabled/disabled mix)
- 5 memory files with realistic content
- Gateway status simulation
- System info with mock data

## API Coverage
- ✅ /api/sessions
- ✅ /api/crons
- ✅ /api/crons/:id/runs
- ✅ /api/memory
- ✅ /api/memory/search
- ✅ /api/memory/:filename
- ✅ /api/gateway/status
- ✅ /api/system
- ✅ /health`,

    'config.json': `{
  "demo": true,
  "version": "1.0.0",
  "features": {
    "sessions": true,
    "crons": true,
    "memory": true,
    "gateway": true,
    "system": true
  },
  "mockData": {
    "sessionsCount": 5,
    "cronsCount": 3,
    "memoryFilesCount": 5
  }
}`
  },

  gatewayStatus: {
    status: {
      data: {
        running: true,
        pid: 12345,
        uptime: 86400,
        version: '1.0.0-demo',
        port: 3000
      }
    },
    config: {
      host: '127.0.0.1',
      port: 3000,
      auth: {
        enabled: true,
        method: 'basic'
      },
      features: {
        sessions: true,
        crons: true,
        memory: true
      }
    }
  },

  systemInfo: {
    hostname: 'demo-openclaw-host',
    uptime: 86400,
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch,
    totalMemory: 17179869184,
    freeMemory: 8589934592,
    loadAverage: [1.2, 1.5, 1.8],
    cpus: 8,
    diskUsage: {
      filesystem: '/dev/disk1s1',
      size: '465Gi',
      used: '234Gi', 
      available: '231Gi',
      usedPercent: '51%',
      mountpoint: '/'
    }
  }
};

// Create server
const server = createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  
  // Set CORS headers
  setCORS(res);
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }
  
  // Check authentication for all routes
  if (!basicAuth(req)) {
    res.writeHead(401, {
      'WWW-Authenticate': 'Basic realm="OpenClaw Dashboard Demo"',
      'Content-Type': 'text/plain'
    });
    res.end('Authentication required');
    return;
  }

  // API Routes
  if (url.pathname.startsWith('/api/')) {
    res.setHeader('Content-Type', 'application/json');
    
    if (url.pathname === '/api/sessions') {
      res.writeHead(200);
      res.end(JSON.stringify(mockData.sessions));
      
    } else if (url.pathname === '/api/crons') {
      res.writeHead(200);
      res.end(JSON.stringify(mockData.crons));
      
    } else if (url.pathname.startsWith('/api/crons/') && url.pathname.endsWith('/runs')) {
      const cronId = url.pathname.split('/')[3];
      const runs = mockData.cronRuns[cronId] || { data: [] };
      res.writeHead(200);
      res.end(JSON.stringify(runs));
      
    } else if (url.pathname === '/api/memory') {
      res.writeHead(200);
      res.end(JSON.stringify(mockData.memoryFiles));
      
    } else if (url.pathname === '/api/memory/search') {
      const query = url.searchParams.get('q') || '';
      const results = [];
      
      // Simple mock search
      if (query.toLowerCase().includes('demo')) {
        results.push(
          { filename: 'MEMORY.md', lineNumber: 4, line: '- OpenClaw Dashboard demo running' },
          { filename: '2026-03-28.md', lineNumber: 4, line: '- Started OpenClaw Dashboard demo' }
        );
      }
      
      res.writeHead(200);
      res.end(JSON.stringify({ query, results }));
      
    } else if (url.pathname.startsWith('/api/memory/')) {
      const filename = decodeURIComponent(url.pathname.split('/')[3]);
      const content = mockData.memoryContents[filename] || '';
      res.writeHead(200);
      res.end(JSON.stringify({ filename, content }));
      
    } else if (url.pathname === '/api/gateway/status') {
      res.writeHead(200);
      res.end(JSON.stringify(mockData.gatewayStatus));
      
    } else if (url.pathname === '/api/system') {
      res.writeHead(200);
      res.end(JSON.stringify(mockData.systemInfo));
      
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'API endpoint not found' }));
    }
    return;
  }

  // Health check
  if (url.pathname === '/health') {
    res.setHeader('Content-Type', 'application/json');
    res.writeHead(200);
    res.end(JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }));
    return;
  }

  // Serve static files
  const webDistPath = join(__dirname, '..', 'packages', 'web', 'dist');
  let filePath;
  
  if (url.pathname === '/' || url.pathname === '/index.html') {
    filePath = join(webDistPath, 'index.html');
  } else {
    filePath = join(webDistPath, url.pathname);
  }

  // Check if file exists
  if (existsSync(filePath)) {
    try {
      const content = readFileSync(filePath);
      
      // Set content type based on file extension
      const ext = filePath.split('.').pop();
      const contentTypes = {
        'html': 'text/html',
        'css': 'text/css',
        'js': 'application/javascript',
        'json': 'application/json',
        'png': 'image/png',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'gif': 'image/gif',
        'svg': 'image/svg+xml'
      };
      
      res.setHeader('Content-Type', contentTypes[ext] || 'application/octet-stream');
      res.writeHead(200);
      res.end(content);
    } catch (error) {
      res.writeHead(500);
      res.end('Internal Server Error');
    }
  } else {
    // SPA fallback - serve index.html for client-side routing
    try {
      const indexPath = join(webDistPath, 'index.html');
      if (existsSync(indexPath)) {
        const content = readFileSync(indexPath);
        res.setHeader('Content-Type', 'text/html');
        res.writeHead(200);
        res.end(content);
      } else {
        res.writeHead(404);
        res.end('Frontend not built. Run: pnpm -r build');
      }
    } catch (error) {
      res.writeHead(404);
      res.end('Not Found');
    }
  }
});

// Start server
server.listen(PORT, () => {
  console.log(`
🚀 OpenClaw Dashboard Demo Server
   http://localhost:${PORT}
   
📋 Demo Features:
   • Mock sessions, crons, memory files
   • Basic authentication (${AUTH_USER}/${AUTH_PASS})
   • All API endpoints working
   • Frontend served from packages/web/dist
   
🔧 To build frontend:
   cd /path/to/agent-dashboard
   pnpm install && pnpm -r build
   
⚠️  This is a DEMO server with mock data only!
  `);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\\n🛑 Demo server shutting down...');
  server.close(() => {
    console.log('Demo server stopped.');
    process.exit(0);
  });
});