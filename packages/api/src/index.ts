import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { basicAuth } from 'hono/basic-auth';
import { execSync } from 'child_process';
import { readdir, readFile, stat } from 'fs/promises';
import { join } from 'path';
import os from 'os';

const app = new Hono();

// Environment configuration
const AUTH_USER = process.env.DASH_USER || 'admin';
const AUTH_PASS = process.env.DASH_PASS || 'openclaw-dashboard';
const OPENCLAW_WORKSPACE = process.env.OPENCLAW_WORKSPACE || join(os.homedir(), '.openclaw', 'workspace');
const OPENCLAW_BIN = process.env.OPENCLAW_BIN || 'openclaw';
const API_PORT = parseInt(process.env.API_PORT || '4100');
const CORS_ORIGINS = process.env.CORS_ORIGINS?.split(',') || ['http://localhost:4101'];

// Apply basic auth to all routes
app.use('/*', basicAuth({ username: AUTH_USER, password: AUTH_PASS }));

// CORS configuration
app.use('/api/*', cors({
  origin: CORS_ORIGINS,
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE'],
}));

// Simple in-memory cache with TTL
interface CacheItem<T> { data: T; expiry: number; }

class SimpleCache {
  private cache = new Map<string, CacheItem<any>>();
  set<T>(key: string, data: T, ttlSeconds: number): void {
    this.cache.set(key, { data, expiry: Date.now() + (ttlSeconds * 1000) });
  }
  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item || Date.now() > item.expiry) { this.cache.delete(key); return null; }
    return item.data as T;
  }
}

const cache = new SimpleCache();

function execOpenclaw(command: string): any {
  try {
    const result = execSync(`${OPENCLAW_BIN} ${command}`, {
      encoding: 'utf8', timeout: 30000
    });
    return JSON.parse(result);
  } catch (error: any) {
    console.error(`Failed to execute: ${OPENCLAW_BIN} ${command}`, error.message);
    return { error: error.message, data: [] };
  }
}

// === API Routes ===

app.get('/api/sessions', (c) => {
  const cached = cache.get('sessions');
  if (cached) return c.json(cached);
  const result = execOpenclaw('sessions list --json');
  cache.set('sessions', result, 10);
  return c.json(result);
});

app.get('/api/crons', (c) => {
  const cached = cache.get('crons');
  if (cached) return c.json(cached);
  const result = execOpenclaw('cron list --json');
  cache.set('crons', result, 10);
  return c.json(result);
});

app.get('/api/crons/:id/runs', (c) => {
  const id = c.req.param('id');
  const key = `cron_runs_${id}`;
  const cached = cache.get(key);
  if (cached) return c.json(cached);
  const result = execOpenclaw(`cron runs ${id} --json`);
  cache.set(key, result, 10);
  return c.json(result);
});

app.get('/api/memory', async (c) => {
  const cached = cache.get('memory_files');
  if (cached) return c.json(cached);
  try {
    const workspaceDir = OPENCLAW_WORKSPACE;
    const memoryDir = join(workspaceDir, 'memory');
    const files: any[] = [];
    try {
      const p = join(workspaceDir, 'MEMORY.md');
      const s = await stat(p);
      files.push({ filename: 'MEMORY.md', path: p, size: s.size, mtime: s.mtime, isMemoryRoot: true });
    } catch {}
    try {
      const memoryFiles = await readdir(memoryDir);
      for (const f of memoryFiles) {
        if (f.endsWith('.md') || f.endsWith('.json')) {
          const p = join(memoryDir, f);
          const s = await stat(p);
          files.push({ filename: f, path: p, size: s.size, mtime: s.mtime, isMemoryRoot: false });
        }
      }
    } catch {}
    const result = { files };
    cache.set('memory_files', result, 30);
    return c.json(result);
  } catch (error: any) {
    return c.json({ error: error.message, files: [] });
  }
});

app.get('/api/memory/search', async (c) => {
  const query = c.req.query('q');
  if (!query) return c.json({ error: 'Query parameter q is required', results: [] });
  try {
    const workspaceDir = OPENCLAW_WORKSPACE;
    const results: any[] = [];
    const searchFile = async (filePath: string, filename: string) => {
      try {
        const content = await readFile(filePath, 'utf8');
        content.split('\n').forEach((line, i) => {
          if (line.toLowerCase().includes(query.toLowerCase())) {
            results.push({ filename, lineNumber: i + 1, line: line.trim() });
          }
        });
      } catch {}
    };
    await searchFile(join(workspaceDir, 'MEMORY.md'), 'MEMORY.md');
    try {
      const memoryDir = join(workspaceDir, 'memory');
      const files = await readdir(memoryDir);
      for (const f of files) {
        if (f.endsWith('.md')) await searchFile(join(memoryDir, f), f);
      }
    } catch {}
    return c.json({ query, results });
  } catch (error: any) {
    return c.json({ error: error.message, query, results: [] });
  }
});

app.get('/api/memory/:filename', async (c) => {
  const filename = c.req.param('filename');
  const key = `memory_file_${filename}`;
  const cached = cache.get(key);
  if (cached) return c.json(cached);
  try {
    const workspaceDir = OPENCLAW_WORKSPACE;
    const filePath = filename === 'MEMORY.md' 
      ? join(workspaceDir, 'MEMORY.md') 
      : join(workspaceDir, 'memory', filename);
    const content = await readFile(filePath, 'utf8');
    const result = { filename, content };
    cache.set(key, result, 30);
    return c.json(result);
  } catch (error: any) {
    return c.json({ error: error.message, filename, content: '' });
  }
});

app.get('/api/gateway/status', (c) => {
  const cached = cache.get('gateway_status');
  if (cached) return c.json(cached);
  const statusResult = execOpenclaw('gateway status --json');
  let config = null;
  try {
    const gatewayConfigPath = join(os.homedir(), '.openclaw', 'gateway.json');
    const configContent = require('fs').readFileSync(gatewayConfigPath, 'utf8');
    config = JSON.parse(configContent);
  } catch {}
  const result = { status: statusResult, config };
  cache.set('gateway_status', result, 60);
  return c.json(result);
});

app.get('/api/system', (c) => {
  const cached = cache.get('system_info');
  if (cached) return c.json(cached);
  try {
    const systemInfo = {
      hostname: os.hostname(),
      uptime: os.uptime(),
      nodeVersion: process.version,
      platform: os.platform(),
      arch: os.arch(),
      totalMemory: os.totalmem(),
      freeMemory: os.freemem(),
      loadAverage: os.loadavg(),
      cpus: os.cpus().length,
    };
    let diskUsage = null;
    try {
      const dfResult = execSync('df -h /', { encoding: 'utf8' });
      const lines = dfResult.trim().split('\n');
      if (lines.length > 1) {
        const p = lines[1].split(/\s+/);
        diskUsage = { filesystem: p[0], size: p[1], used: p[2], available: p[3], usedPercent: p[4], mountpoint: p[5] };
      }
    } catch {}
    const result = { ...systemInfo, diskUsage };
    cache.set('system_info', result, 60);
    return c.json(result);
  } catch (error: any) {
    return c.json({ error: error.message });
  }
});

app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }));

// === Serve frontend static files ===
app.use('/*', serveStatic({ root: '../web/dist' }));
// SPA fallback
app.get('/*', async (c) => {
  try {
    const html = await readFile(join(__dirname, '../../web/dist/index.html'), 'utf8');
    return c.html(html);
  } catch {
    return c.text('Not found', 404);
  }
});

const port = API_PORT;
console.log(`🚀 Agent Dashboard on http://localhost:${port}`);
console.log(`📁 Workspace: ${OPENCLAW_WORKSPACE}`);
console.log(`🔧 OpenClaw Binary: ${OPENCLAW_BIN}`);
serve({ fetch: app.fetch, port });
