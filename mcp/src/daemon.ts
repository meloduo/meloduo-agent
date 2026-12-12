import { randomBytes, timingSafeEqual } from 'node:crypto';
import { chmodSync, mkdirSync, readFileSync, renameSync, rmSync, watch, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, type WebSocket } from 'ws';
import { BRIDGE_TOOLS } from './bridge-tools.js';
import { getGuide } from './guides.js';
import { CACHE_DIR, tokenFile } from './token.js';

// Never write to stdout: the proxies read this process's output; log to stderr.
const log = (...a: unknown[]) => console.error('[bridge]', ...a);

const PORT = Number(process.env.MELODUO_PORT ?? 8787);
const CALL_TIMEOUT_MS = 120_000;
const RENDER_TIMEOUT_MS = 600_000;
const RENDER_TOOLS = ['render_preview', 'compare_sounds', 'match_loudness', 'match_eq'];
const timeoutOf = (tool: string) => (RENDER_TOOLS.includes(tool) ? RENDER_TIMEOUT_MS : CALL_TIMEOUT_MS);
const IDLE_MS = Number(process.env.MELODUO_IDLE_MS ?? 15 * 60_000);

// Proxies (Node) send no Origin and a page always does, so /agent must come without one. A tab must send a known Origin: the published app or MELODUO_ORIGINS (comma-separated, for a dev server).
// No dev port by default: any other Vite project on 5173 would become a tab that answers the agent.
const APP_ORIGINS = ['https://meloduo.github.io'];
const TAB_ORIGINS = new Set([...APP_ORIGINS, ...(process.env.MELODUO_ORIGINS ?? '').split(',').filter(Boolean)]);
// /agent also needs this per-run secret in x-meloduo-token (file mode 0o600 in the user's cache folder): other OS users and web pages cannot read it. The tab path has no token.
const TOKEN = randomBytes(32).toString('hex');
const TOKEN_BYTES = Buffer.from(TOKEN);
// Compare bytes, not string length: a non-ASCII header is longer in bytes and timingSafeEqual would throw.
const tokenOk = (h: unknown) => typeof h === 'string' && ((b) => b.length === TOKEN_BYTES.length && timingSafeEqual(b, TOKEN_BYTES))(Buffer.from(h));
let lastRefusedLog = 0;
const wss = new WebSocketServer({
  host: '127.0.0.1',
  port: PORT,
  verifyClient: ({ origin, req }: { origin?: string; req: { url?: string; headers: Record<string, string | string[] | undefined> } }) => {
    try {
      if (req.url !== '/agent') return !!origin && TAB_ORIGINS.has(origin);
      const ok = !origin && tokenOk(req.headers['x-meloduo-token']);
      if (!ok && !origin && Date.now() - lastRefusedLog > 60_000) {
        lastRefusedLog = Date.now();
        log('agent connection refused: missing or wrong token (a proxy older than this bridge? update @meloduo/mcp and restart the session)');
      }
      return ok;
    } catch {
      return false;
    }
  },
});
// Written only once the port is ours: a second daemon on a busy port must not replace the token of the running one.
wss.on('listening', () => {
  try {
    mkdirSync(CACHE_DIR, { recursive: true, mode: 0o700 });
    try { chmodSync(CACHE_DIR, 0o700); } catch {}
    rmSync(`${tokenFile(PORT)}.tmp`, { force: true });
    writeFileSync(`${tokenFile(PORT)}.tmp`, TOKEN, { mode: 0o600, flag: 'wx' });
    renameSync(`${tokenFile(PORT)}.tmp`, tokenFile(PORT));
  } catch (e) {
    log('cannot write the token file, closing', e);
    process.exit(1);
  }
});

// Without a handler a busy port prints a stack. A second bridge (two sessions started at once) exits quietly.
wss.on('error', (e: NodeJS.ErrnoException) => {
  log(e.code === 'EADDRINUSE' ? `port ${PORT} is busy: a bridge is already running, or another program holds the port (set MELODUO_PORT to use another one)` : e);
  process.exit(e.code === 'EADDRINUSE' ? 0 : 1);
});

type Client = { name: string; version: string };
// pick: the project id a session chose with use_tab; without one it follows the latest open tab.
type Agent = { client: Client | null; pick?: string; sid: string };
const agents = new Map<WebSocket, Agent>();

type Hints = { readOnlyHint?: boolean; destructiveHint?: boolean; openWorldHint?: boolean };
type ToolDef = { name: string; description?: string; inputSchema: object; title?: string; annotations?: Hints };
type Tab = { ws: WebSocket; name: string; activeAt?: number; reported?: number; project?: { id: string | null; name: string }; readOnly?: boolean; tools?: ToolDef[] };
const tabs: Tab[] = [];
let tabLostAt = 0;
let nextTab = 1;
const openTabs = () => tabs.filter((t) => t.ws.readyState === t.ws.OPEN);
// The tab the user touched last wins (activeAt; a tab without it counts by connection order); when it closes the previous one takes over. Of two tabs with the project, the one that may edit it.
const latest = () => openTabs().reduce<Tab | undefined>((best, t) => (!best || (t.activeAt ?? 0) >= (best.activeAt ?? 0) ? t : best), undefined);
const tabFor = (pick?: string) => {
  if (!pick) return latest();
  const has = openTabs().filter((t) => t.project?.id === pick);
  return has.filter((t) => !t.readOnly).at(-1) ?? has.at(-1);
};
const tellTabs = () => {
  const users = [...agents.values()].reverse();
  for (const tab of openTabs()) tab.ws.send(JSON.stringify({ type: 'client', client: users.find((a) => a.client && tabFor(a.pick) === tab)?.client ?? null }));
};

const tabView = (pick?: string) => {
  const latest = tabFor();
  const used = tabFor(pick);
  return {
    tabs: openTabs().map((t) => ({ tab: t.name, projectId: t.project?.id ?? null, project: t.project?.name ?? null, readOnly: !!t.readOnly, latest: t === latest, yours: t === used })),
    using: pick ? { projectId: pick, tab: used?.name ?? null } : 'latest',
    ...(openTabs().length ? {} : { hint: 'No Meloduo tab is connected to the bridge. Ask the user to open Meloduo in the browser (or reload the open tab: a tab opened before the bridge started reconnects on reload), then call list_tabs again.' }),
  };
};

type Reply = { id: number; result?: unknown; error?: string };
let nextCall = 1;
let running = 0;
let nextSession = 1;
const BOOT = Date.now().toString(36);

// A reload closes the tab and the new one reports its project a moment later: a pinned project, or any call within 10 s of a tab drop, waits for it.
const PIN_WAIT_MS = Number(process.env.MELODUO_PIN_WAIT_MS ?? 5000);
async function waitForTab(pick: string | undefined, signal: AbortSignal) {
  if (!pick && Date.now() - tabLostAt > 10_000 && tabs.every((t) => t.ws.readyState === t.ws.OPEN)) return;
  for (let left = PIN_WAIT_MS; left > 0 && !tabFor(pick) && !signal.aborted; left -= 200) await new Promise((r) => setTimeout(r, 200));
}

async function callTab(tool: string, args: unknown, session: number, signal: AbortSignal, { pick, sid, client }: Agent): Promise<unknown> {
  await waitForTab(pick, signal);
  if (signal.aborted) throw new Error('Cancelled by the client.');
  const ws = tabFor(pick)?.ws;
  if (!ws && pick) throw new Error(`No open tab has the project you picked (${pick}), even after a short wait. The tab may be reloading: retry in a few seconds, or call list_tabs and use_tab (use_tab with no projectId follows the latest tab).`);
  if (!ws) throw new Error('No Meloduo tab is open. If it was open a moment ago it may be reloading: retry once in a few seconds. Otherwise ask the user to open Meloduo in the browser.');
  const id = nextCall++;
  return new Promise((resolve, reject) => {
    running++;
    // The tab must drop the call, or the render goes on, a retry starts a second one and the tab swells.
    const timer = setTimeout(() => done(() => (ws.send(JSON.stringify({ type: 'cancel', id })), reject(new Error('Tab did not answer in time. The call was cancelled: retry it with fromBar and toBar (a part of the song), stems false and no spectrum to make it faster, or wait: other renders in this tab may run first.')))), timeoutOf(tool));
    const onMessage = (raw: Buffer) => {
      let msg: Reply;
      try {
        msg = JSON.parse(raw.toString()) as Reply;
      } catch {
        log('tab sent invalid JSON, ignored');
        return;
      }
      if (msg.id !== id) return;
      done(() => (msg.error ? reject(new Error(msg.error)) : resolve(msg.result)));
    };
    const onClose = () => done(() => reject(new Error('The DAW tab closed during the call (a reload?), so the call may or may not have applied. Call get_project_state to see what changed before you retry.')));
    const onAbort = () => done(() => (ws.send(JSON.stringify({ type: 'cancel', id })), reject(new Error('Cancelled by the client.'))));
    const done = (finish: () => void) => {
      running--;
      clearTimeout(timer);
      ws.off('message', onMessage);
      ws.off('close', onClose);
      signal.removeEventListener('abort', onAbort);
      finish();
    };
    ws.on('message', onMessage);
    ws.on('close', onClose);
    signal.addEventListener('abort', onAbort);
    ws.send(JSON.stringify({ id, tool, args, session, sid, client }));
  });
}

// The tab owns the tools and sends their JSON Schema. The cache lets a session that starts before the tab see the full list.
const CACHE = join(CACHE_DIR, `tools-${PORT}.json`);
let cached: ToolDef[] = [];
const readCache = () => {
  try {
    const list: unknown = JSON.parse(readFileSync(CACHE, 'utf8'));
    if (validTools(list)) cached = clean(list);
  } catch {}
};
const tabTools = () => openTabs().filter((t) => t.tools).at(-1)?.tools ?? cached;
const toolDefs = () => [...tabTools(), ...BRIDGE_TOOLS];
const tellAgents = () => {
  const msg = JSON.stringify({ type: 'tools', tools: toolDefs() });
  for (const ws of agents.keys()) if (ws.readyState === ws.OPEN) ws.send(msg);
};
// Descriptions reach the agent as text it reads: a cap keeps a tab from planting a long prompt (Claude Code cuts at 2048 anyway).
const isTool = (t: unknown) =>
  !!t &&
  typeof (t as ToolDef).name === 'string' &&
  /^[a-z0-9_]{1,64}$/.test((t as ToolDef).name) &&
  ((t as ToolDef).description === undefined || (typeof (t as ToolDef).description === 'string' && (t as ToolDef).description!.length <= 2048)) &&
  typeof (t as ToolDef).inputSchema === 'object' &&
  (t as ToolDef).inputSchema !== null &&
  JSON.stringify((t as ToolDef).inputSchema).length <= 50_000;
const validTools = (list: unknown): list is ToolDef[] => Array.isArray(list) && list.length <= 200 && list.every(isTool);
// Only name, description, schema, three boolean hints and a short plain title: other keys would be more unchecked text in front of the agent.
const clean = (list: ToolDef[]): ToolDef[] =>
  list.map(({ name, description, inputSchema, title, annotations }) => {
    const hints: Hints = {};
    for (const k of ['readOnlyHint', 'destructiveHint', 'openWorldHint'] as const) if (typeof annotations?.[k] === 'boolean') hints[k] = annotations[k];
    return {
      name,
      description,
      inputSchema,
      ...(typeof title === 'string' && title.length <= 40 && /^[A-Za-z0-9 ,'&()-]+$/.test(title) ? { title } : {}),
      ...(Object.keys(hints).length ? { annotations: hints } : {}),
    };
  });
readCache();
const takeTools = (tab: Tab, list: unknown) => {
  if (!validTools(list)) return log('tab sent an invalid tool list, ignored');
  const before = JSON.stringify(tabTools());
  tab.tools = clean(list);
  if (JSON.stringify(tabTools()) === before) return;
  cached = tabTools();
  try {
    mkdirSync(CACHE_DIR, { recursive: true, mode: 0o700 });
    try { chmodSync(CACHE_DIR, 0o700); } catch {}
    writeFileSync(CACHE, JSON.stringify(cached), { mode: 0o600 });
    try { chmodSync(CACHE, 0o600); } catch {}
  } catch {}
  tellAgents();
};

let idleTimer: ReturnType<typeof setTimeout> | undefined;
const armIdle = () => {
  clearTimeout(idleTimer);
  if (agents.size === 0) idleTimer = setTimeout(() => (log('no sessions, closing'), process.exit(0)), IDLE_MS);
};

wss.on('connection', (ws, req) => {
  if (req.url !== '/agent') {
    const tab: Tab = { ws, name: `tab${nextTab++}` };
    tabs.push(tab);
    tellTabs();
    log(`tab connected (${tabs.length} open)`);
    // Replies to calls are handled in callTab; this reads the tab's project and tools.
    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        // The daemon stamps the time itself: a number from the tab could claim the future and take every call.
        if (msg.type === 'tab') {
          if (typeof msg.activeAt === 'number' && msg.activeAt !== tab.reported) (tab.reported = msg.activeAt), (tab.activeAt = Date.now());
          (tab.project = msg.project), (tab.readOnly = !!msg.readOnly), tellTabs();
        }
        if (msg.type === 'tools') takeTools(tab, msg.tools);
      } catch {}
    });
    ws.on('close', () => {
      const before = JSON.stringify(tabTools());
      tabLostAt = Date.now();
      tabs.splice(tabs.indexOf(tab), 1);
      if (JSON.stringify(tabTools()) !== before) tellAgents();
      tellTabs();
      log(`tab disconnected (${tabs.length} open)`);
    });
    return;
  }

  const session = nextSession++;
  // An old proxy sends no sid: fall back to one unique to this daemon's life.
  const me: Agent = { client: null, sid: `${BOOT}-${session}` };
  agents.set(ws, me);
  const running = new Map<number, AbortController>();
  armIdle();
  log(`session connected (${agents.size} open)`);
  ws.on('close', () => {
    for (const ctl of running.values()) ctl.abort();
    agents.delete(ws);
    tellTabs();
    armIdle();
    log(`session disconnected (${agents.size} open)`);
  });
  ws.on('message', async (raw) => {
    let msg: { id?: number; type?: string; tool?: string; args?: unknown; client?: Client | null; pick?: string; sid?: string };
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }
    // The proxy repeats the pick in hello, so a daemon restart keeps the session's project.
    if (msg.type === 'hello') return void ((me.client = msg.client ?? null), (me.pick = msg.pick || undefined), (me.sid = msg.sid || me.sid), tellTabs());
    if (msg.type === 'tools') return void ws.send(JSON.stringify({ type: 'tools', tools: toolDefs() }));
    if (msg.type === 'quit') return process.exit(0);
    if (msg.type === 'cancel') return void (msg.id !== undefined && running.get(msg.id)?.abort());
    const { id, tool, args } = msg;
    const reply = (r: object) => ws.readyState === ws.OPEN && ws.send(JSON.stringify({ id, ...r }));
    if (tool === 'list_tabs') return reply({ result: tabView(me.pick) });
    if (tool === 'get_guide') {
      log(`get_guide ${JSON.stringify((args as { topics?: unknown } | undefined)?.topics ?? 'index')}`);
      return reply(getGuide(args));
    }
    if (tool === 'use_tab') {
      const pick = (args as { projectId?: unknown } | undefined)?.projectId;
      if (pick !== undefined && typeof pick !== 'string') return reply({ error: 'projectId must be a string from list_tabs. Call list_tabs and retry.' });
      if (pick && !tabFor(pick)) return reply({ error: `No open tab has project ${pick}. Call list_tabs for the open projects, or ask the user to open it.` });
      me.pick = pick || undefined;
      ws.send(JSON.stringify({ type: 'pick', pick: me.pick ?? null }));
      tellTabs();
      return reply({ result: tabView(me.pick) });
    }
    if (typeof tool !== 'string') return reply({ error: 'A call needs a tool name.' });
    const ctl = new AbortController();
    running.set(id!, ctl);
    try {
      const result = await callTab(tool, args, session, ctl.signal, me);
      // new_project opens another project in the tab: a pinned session follows it, or its next call would wait for the old one.
      const opened = (result as { projectId?: unknown } | null)?.projectId;
      if (tool === 'new_project' && me.pick && typeof opened === 'string') {
        me.pick = opened;
        ws.send(JSON.stringify({ type: 'pick', pick: opened }));
        tellTabs();
      }
      reply({ result });
    } catch (e) {
      reply({ error: e instanceof Error ? e.message : String(e) });
    } finally {
      running.delete(id!);
    }
  });
});

if (!process.env.MELODUO_NO_WATCH && import.meta.url.endsWith('.ts')) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  watch(fileURLToPath(new URL('.', import.meta.url)), { recursive: true }, (_e, file) => {
    if (!file || !/\.ts$/.test(file) || /\.test\.ts$|smoke\.ts$|check-(guides|evals)\.ts$|measure\.ts$|session-stats\.ts$/.test(file)) return;
    clearTimeout(timer);
    // A restart fails the calls in flight (a match_loudness takes minutes): wait for them.
    const restart = () => (running ? (timer = setTimeout(restart, 1000)) : (log(`${file} changed, restarting`), process.exit(0)));
    timer = setTimeout(restart, 400);
  });
}

armIdle();
log(`ready, ws on 127.0.0.1:${PORT}`);
