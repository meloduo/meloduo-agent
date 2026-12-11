import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, type Tool } from '@modelcontextprotocol/sdk/types.js';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { closeSync, openSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocket } from 'ws';
import { INSTRUCTIONS } from './bridge-tools.js';
import { compactTool } from './compact.js';
import { readToken } from './token.js';

// `meloduo-mcp stop` stops the shared bridge; stop exits the process, so the server below never starts.
if (process.argv[2] === 'stop') { await import(new URL(import.meta.url.endsWith('.ts') ? './stop.ts' : './stop.js', import.meta.url).href); await new Promise(() => {}); }

// stdout carries the MCP protocol: log only to stderr.
const log = (...a: unknown[]) => console.error('[proxy]', ...a);
const PORT = Number(process.env.MELODUO_PORT ?? 8787);
const ENDPOINT = `ws://127.0.0.1:${PORT}/agent`;

function spawnDaemon() {
  const logFile = openSync(join(tmpdir(), 'meloduo-bridge.log'), 'a');
  // From source (.ts) the daemon runs through tsx; the npm package ships plain .js.
  const dev = import.meta.url.endsWith('.ts');
  const daemon = fileURLToPath(new URL(dev ? './daemon.ts' : './daemon.js', import.meta.url));
  const child = spawn(process.execPath, dev ? ['--import', 'tsx', daemon] : [daemon], {
    // tsx resolves from the package folder; the package runs from temp so it never locks the npx cache folder on Windows.
    cwd: dev ? fileURLToPath(new URL('..', import.meta.url)) : tmpdir(),
    detached: true,
    windowsHide: true,
    stdio: ['ignore', logFile, logFile],
  });
  child.unref();
  closeSync(logFile);
  log(`started the shared bridge (log: ${join(tmpdir(), 'meloduo-bridge.log')})`);
}

type Reply = { id?: number; type?: string; tools?: Tool[]; result?: unknown; error?: string; pick?: string | null };
let daemon: WebSocket | undefined;
let defs: Tool[] = [];
let known = false;
let lastSpawn = 0;
let refused = 0;
let nextId = 1;
const pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();
let client: { name: string; version: string } | null = null;
let pick: string | undefined;
// The daemon numbers connections anew after each restart; this id names the MCP session for its whole life.
const sid = randomUUID();

// From package.json (one level up from src/ and dist/), so the reported version never drifts from the release.
const VERSION: string = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
const server = new Server({ name: 'meloduo', version: VERSION }, { capabilities: { tools: { listChanged: true } }, instructions: INSTRUCTIONS });

function connect() {
  const token = readToken(PORT);
  const ws = new WebSocket(ENDPOINT, token ? { headers: { 'x-meloduo-token': token } } : undefined);
  ws.on('open', () => {
    refused = 0;
    daemon = ws;
    ws.send(JSON.stringify({ type: 'hello', client, pick, sid }));
    ws.send(JSON.stringify({ type: 'tools' }));
  });
  ws.on('message', (raw) => {
    let msg: Reply;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }
    if (msg.type === 'pick') return void (pick = msg.pick ?? undefined);
    if (msg.type === 'tools') {
      const changed = known && JSON.stringify(msg.tools) !== JSON.stringify(defs);
      defs = msg.tools ?? [];
      known = true;
      if (changed) void server.sendToolListChanged().catch(() => {});
      return;
    }
    const call = msg.id === undefined ? undefined : pending.get(msg.id);
    if (!call || msg.id === undefined) return;
    pending.delete(msg.id);
    msg.error ? call.reject(new Error(msg.error)) : call.resolve(msg.result);
  });
  // A fresh daemon may not have written its token yet: stay quiet for a few tries.
  ws.on('error', (e) => /401/.test(e.message) && ++refused === 5 && log('the bridge refuses this proxy: wrong or missing token. If the bridge is newer than this proxy, update @meloduo/mcp and restart the session'));
  ws.on('close', () => {
    if (daemon === ws) daemon = undefined;
    for (const [id, call] of pending) (pending.delete(id), call.reject(new Error('The bridge restarted during the call. Call get_project_state, then retry.')));
    // A refusal means a daemon is up (stale token or old bridge): no spawn, back off.
    if (!refused && Date.now() - lastSpawn > 3000) {
      lastSpawn = Date.now();
      spawnDaemon();
    }
    setTimeout(connect, refused ? Math.min(400 * 2 ** (refused - 1), 5000) : 400);
  });
}

const whenReady = async () => {
  const deadline = Date.now() + 20_000;
  while (!(daemon && daemon.readyState === WebSocket.OPEN && defs.length)) {
    if (Date.now() > deadline) throw new Error(`The Meloduo bridge did not start. See its log in ${join(tmpdir(), 'meloduo-bridge.log')}, then retry.`);
    await new Promise((r) => setTimeout(r, 100));
  }
};

const COMPACT = process.env.MELODUO_TOOLS === 'compact';
server.setRequestHandler(ListToolsRequestSchema, async () => (await whenReady(), { tools: COMPACT ? defs.map(compactTool) : defs }));
server.setRequestHandler(CallToolRequestSchema, async ({ params }, extra) => {
  try {
    await whenReady();
    const id = nextId++;
    const result = await new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      daemon!.send(JSON.stringify({ id, tool: params.name, args: params.arguments ?? {} }));
      extra.signal.addEventListener('abort', () => daemon?.send(JSON.stringify({ type: 'cancel', id })), { once: true });
    });
    // A spectrogram comes as result.images (base64 PNG): MCP carries it as image content after its caption.
    const { images, ...rest } = (result && typeof result === 'object' && !Array.isArray(result) ? result : {}) as { images?: { caption: string; mimeType: string; data: string }[] };
    if (!images?.length) return { content: [{ type: 'text' as const, text: JSON.stringify(result) }] };
    return { content: [{ type: 'text' as const, text: JSON.stringify(rest) }, ...images.flatMap((i) => [{ type: 'text' as const, text: i.caption }, { type: 'image' as const, data: i.data, mimeType: i.mimeType }])] };
  } catch (e) {
    return { isError: true, content: [{ type: 'text' as const, text: String(e instanceof Error ? e.message : e) }] };
  }
});

server.oninitialized = () => {
  const v = server.getClientVersion();
  client = v ? { name: v.name, version: v.version } : null;
  log(`client ${client?.name ?? '?'} ${client?.version ?? ''}`);
  if (daemon?.readyState === WebSocket.OPEN) daemon.send(JSON.stringify({ type: 'hello', client, pick, sid }));
};
server.onclose = () => setTimeout(() => process.exit(0), 100);
// The SDK transport ignores stdin EOF; without this a proxy orphaned by its client (npx on Windows) keeps restarting the daemon.
process.stdin.on('end', () => setTimeout(() => process.exit(0), 100));

connect();
await server.connect(new StdioServerTransport());
log('ready');
