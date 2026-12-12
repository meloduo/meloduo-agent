import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { ToolListChangedNotificationSchema } from '@modelcontextprotocol/sdk/types.js';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { connect } from 'node:net';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { WebSocket } from 'ws';
import { readToken, tokenFile } from './token.js';

const PORT = '8788'; // not 8787: a live bridge may run there
rmSync(join(homedir(), '.cache', 'meloduo', `tools-${PORT}.json`), { force: true });
rmSync(tokenFile(PORT), { force: true });
const env = { ...(process.env as Record<string, string>), MELODUO_PORT: PORT, MELODUO_NO_WATCH: '1', MELODUO_PIN_WAIT_MS: '2000' };
const connectClient = async (name: string) => {
  const c = new Client({ name, version: '0.0.0' });
  await c.connect(new StdioClientTransport({ command: process.execPath, args: process.env.MELODUO_SMOKE_ENTRY ? [process.env.MELODUO_SMOKE_ENTRY] : ['--import', 'tsx', 'src/index.ts'], env }));
  return c;
};
const client = await connectClient('smoke');
let listChanged = 0;
client.setNotificationHandler(ToolListChangedNotificationSchema, async () => void listChanged++);
const names = async (c: Client) => (await c.listTools()).tools.map((t) => t.name).sort();
assert.deepEqual(await names(client), ['get_guide', 'list_tabs', 'use_tab'], 'no tab and no cache: only the bridge tools');
for (const origin of [undefined, 'https://evil.example'])
  assert.equal(await new Promise((done) => { const s = new WebSocket(`ws://127.0.0.1:${PORT}`, { origin }); s.on('open', () => (s.close(), done('open'))); s.on('error', () => done('refused')); }), 'refused', `a tab with Origin ${origin} is refused`);

const agentWs = (token?: string) => new WebSocket(`ws://127.0.0.1:${PORT}/agent`, token === undefined ? undefined : { headers: { 'x-meloduo-token': token } });
const opens = (s: WebSocket) => new Promise((done) => { s.on('open', () => (s.close(), done('open'))); s.on('error', () => done('refused')); });
assert.equal(await opens(agentWs()), 'refused', '/agent without a token is refused');
assert.equal(await opens(agentWs('0'.repeat(64))), 'refused', '/agent with a wrong token is refused');
assert.equal(await opens(agentWs('short')), 'refused', '/agent with a token of the wrong length is refused');
// A header of 64 characters that is 65 bytes must be refused without killing the daemon.
const raw = await new Promise<string>((done) => {
  const sock = connect(Number(PORT), '127.0.0.1', () => sock.write(Buffer.concat([Buffer.from(`GET /agent HTTP/1.1\r\nHost: x\r\nConnection: Upgrade\r\nUpgrade: websocket\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nx-meloduo-token: ${'a'.repeat(63)}`), Buffer.from([0xe9]), Buffer.from('\r\n\r\n')])));
  let out = '';
  sock.on('data', (d) => (out += d)).on('close', () => done(out)).on('error', () => done(out));
  setTimeout(() => (sock.destroy(), done(out)), 2000);
});
assert.match(raw, /^HTTP\/1.1 401/, 'a non-ASCII token header is refused');
assert.equal(await opens(agentWs(readToken(PORT))), 'open', 'the daemon survives a non-ASCII token header');
assert.match(readToken(PORT) ?? '', /^[0-9a-f]{64}$/, 'the daemon wrote its token file');
assert.equal(await opens(agentWs(readToken(PORT))), 'open', '/agent with the right token is accepted');

// A fake tab: the bridge knows nothing about the tools, the tab sends them and checks the arguments.
const TOOLS = [
  { name: 'get_project_state', description: 'Read the project.', inputSchema: { type: 'object', properties: {} } },
  { name: 'set_tempo', description: 'Set the tempo.', inputSchema: { type: 'object', properties: { bpm: { type: 'number' }, why: { type: 'string' } }, required: ['bpm'] } },
];
type Fake = { bpm: number };
let seenClient: unknown;
const seenCalls: { tool: string; sid: string; client: { name: string } }[] = [];

async function openTab(state: Fake, project: { id: string; name: string }, onClient = (c: unknown) => void (seenClient = c), log = true, tools: object[] = TOOLS) {
  const ws = await new Promise<WebSocket>((resolve, reject) => {
    const try_ = (n: number) => {
      const s = new WebSocket(`ws://127.0.0.1:${PORT}`, { origin: 'https://meloduo.github.io' });
      s.on('open', () => resolve(s));
      s.on('error', () => (n > 0 ? setTimeout(() => try_(n - 1), 200) : reject(new Error('bridge ws not up'))));
    };
    try_(50);
  });
  ws.send(JSON.stringify({ type: 'tools', tools }));
  ws.send(JSON.stringify({ type: 'tab', project, readOnly: false }));
  ws.on('message', (raw) => {
    const msg = JSON.parse(raw.toString());
    if (msg.type === 'client') return void onClient(msg.client);
    if (msg.type) return;
    const { id, tool, args } = msg;
    if (log) seenCalls.push(msg);
    ws.send('not json');
    if (tool === 'new_project') return (project.id = 'pa2'), (project.name = 'Untitled'), ws.send(JSON.stringify({ type: 'tab', project, readOnly: false })), ws.send(JSON.stringify({ id, result: { projectId: project.id } }));
    if (tool === 'get_project_state') return ws.send(JSON.stringify({ id, result: { bpm: state.bpm } }));
    if (tool === 'set_tempo' && typeof args?.bpm === 'number') return (state.bpm = args.bpm), ws.send(JSON.stringify({ id, result: { ok: true } }));
    ws.send(JSON.stringify({ id, error: `Invalid arguments for tool ${tool}` }));
  });
  return ws;
}
const until = async (ok: () => boolean) => {
  for (let i = 0; i < 40 && !ok(); i++) await new Promise((r) => setTimeout(r, 100));
};
const text = (r: any) => r.content[0].text as string;
const json = async (c: Client, name: string, args = {}) => {
  const r = await c.callTool({ name, arguments: args });
  assert.ok(!r.isError, text(r));
  return JSON.parse(text(r));
};
const index = await json(client, 'get_guide');
assert.ok(index.guides.length > 50 && index.guides.some((g: { id: string }) => g.id === 'role-808'), 'get_guide lists the guides');
const two = await json(client, 'get_guide', { topics: ['role-808', 'gated reverb', 'nosuchguide'] });
assert.deepEqual(two.guides.map((g: { id: string }) => g.id), ['role-808', 'tool-reverb'], 'ids and aliases resolve');
assert.equal(two.missing[0].id, 'nosuchguide');
const fin = await json(client, 'get_guide', { topics: ['finish', 'stage 10', 'master'] });
assert.deepEqual(fin.guides.map((g: { id: string }) => g.id), ['stage-master', 'stage-master', 'stage-master'], 'finish, stage 10 and master reach stage-master');
assert.match(index.stages, /stage-master/, 'the index names the stage order');
const check = await json(client, 'get_guide', { topics: ['tool-reverb'], section: 'Recipes' });
assert.match(check.guides[0].text, /^## Recipes/);
assert.equal((await client.callTool({ name: 'get_guide', arguments: { topics: 'abcdefghijk'.split('') } })).isError, true);
const stages = await json(client, 'get_guide', { topics: index.stages.match(/stage-[a-z-]+/g) });
assert.deepEqual([stages.guides.length, stages.later], [10, undefined], 'the ten stage guides fit one call');
const big = index.guides.map((g: { id: string; bytes: number }) => g).sort((x: { bytes: number }, y: { bytes: number }) => y.bytes - x.bytes).slice(0, 10).map((g: { id: string }) => g.id);
const full = await json(client, 'get_guide', { topics: big });
assert.equal(full.guides.length + full.later.length, 10, 'guides over the byte cap come back whole in the next call, not cut');

const a: Fake = { bpm: 120 };
const projA = { id: 'pa', name: 'Song A' };
let ws = await openTab(a, projA);
await until(() => listChanged > 0);
assert.ok(listChanged > 0, 'the tab brings its tools: list_changed');
assert.deepEqual(await names(client), ['get_guide', 'get_project_state', 'list_tabs', 'set_tempo', 'use_tab']);
assert.match(client.getInstructions() ?? '', /^Meloduo is a browser DAW/);

await until(() => seenClient !== undefined && seenClient !== null);
assert.deepEqual(seenClient, { name: 'smoke', version: '0.0.0' });
assert.deepEqual(await json(client, 'set_tempo', { bpm: 90, why: 'smoke' }), { ok: true });
assert.equal(a.bpm, 90);
const bad = await client.callTool({ name: 'set_tempo', arguments: { bpm: 'fast' } });
assert.equal(bad.isError, true);
assert.match(text(bad), /Invalid arguments/, 'the tab rejects bad arguments');

const second = await connectClient('smoke2');
assert.deepEqual(await names(second), await names(client));
assert.ok(!(await second.callTool({ name: 'get_project_state', arguments: {} })).isError);
await until(() => (seenClient as { name?: string } | null)?.name === 'smoke2');
assert.deepEqual(seenClient, { name: 'smoke2', version: '0.0.0' });

// Two projects in two tabs: the default is the latest tab, a session can pick a project.
const b: Fake = { bpm: 120 };
let seenB: unknown;
const tabB = await openTab(b, { id: 'pb', name: 'Song B' }, (c) => void (seenB = c));
await until(() => (seenB as { name?: string } | null)?.name === 'smoke2');
const listed = await json(client, 'list_tabs');
assert.deepEqual(listed.tabs.map((t: { project: string; latest: boolean }) => [t.project, t.latest]), [['Song A', false], ['Song B', true]]);
assert.equal(listed.using, 'latest');
await json(client, 'set_tempo', { bpm: 100, why: 'smoke' });
assert.equal(b.bpm, 100, 'default: the latest tab');
const picked = await json(client, 'use_tab', { projectId: 'pa' });
assert.deepEqual(picked.using, { projectId: 'pa', tab: listed.tabs[0].tab });
await json(client, 'set_tempo', { bpm: 111, why: 'smoke' });
assert.equal(a.bpm, 111, 'picked: tab A');
assert.equal(b.bpm, 100);
await json(second, 'set_tempo', { bpm: 122, why: 'smoke' });
assert.equal(b.bpm, 122, 'another session still goes to the latest tab');
await until(() => (seenClient as { name?: string } | null)?.name === 'smoke');
assert.deepEqual(seenClient, { name: 'smoke', version: '0.0.0' }, 'tab A shows the session that uses it');
// new_project opens another project in the picked tab: the pick follows it, so the next call neither waits nor goes elsewhere.
await json(client, 'new_project', { why: 'smoke' });
assert.equal((await json(client, 'list_tabs')).using.projectId, 'pa2', 'the pick follows new_project');
const t0 = Date.now();
await json(client, 'set_tempo', { bpm: 150, why: 'smoke' });
assert.ok(Date.now() - t0 < 2000 && a.bpm === 150, 'after new_project the call reaches the same tab at once');
Object.assign(projA, { id: 'pa', name: 'Song A' });
ws.send(JSON.stringify({ type: 'tab', project: projA, readOnly: false }));
await new Promise((r) => setTimeout(r, 300));
await json(client, 'use_tab', { projectId: 'pa' });
a.bpm = 111;
const missing = await client.callTool({ name: 'use_tab', arguments: { projectId: 'nope' } });
assert.equal(missing.isError, true);
assert.match(text(missing), /list_tabs/);

const quit = agentWs(readToken(PORT));
await new Promise((r) => quit.on('open', r));
quit.send(JSON.stringify({ type: 'quit' }));
await new Promise((r) => setTimeout(r, 300));
const third = await connectClient('smoke3');
assert.deepEqual(await names(third), ['get_guide', 'get_project_state', 'list_tabs', 'set_tempo', 'use_tab'], 'a new bridge with no tab yet serves the cached list');
// A session that started from the cache sees a newer tab's list at once (the cache can be older than the app build).
let thirdChanged = 0;
third.setNotificationHandler(ToolListChangedNotificationSchema, async () => void thirdChanged++);
const newer = await openTab({ bpm: 1 }, { id: 'pn', name: 'Newer build' }, () => {}, false, [...TOOLS, { name: 'add_effect', description: 'Add a plugin.', inputSchema: { type: 'object', properties: { type: { enum: ['eq', 'chorus'] } } } }]);
await until(() => thirdChanged > 0);
assert.ok(thirdChanged > 0, 'a newer tab list: list_changed reaches a session that started from the cache');
assert.ok((await names(third)).includes('add_effect'), 'the session lists the newer tool');
newer.close();
// Hints: valid ones pass; a non-boolean hint, an unknown annotation key and a long title are dropped.
const n = thirdChanged;
const hinted = await openTab({ bpm: 1 }, { id: 'ph', name: 'Hints' }, () => {}, false, [
  { name: 'ok_tool', description: 'x', inputSchema: { type: 'object', properties: {} }, title: 'Ok tool', annotations: { readOnlyHint: true, destructiveHint: 'yes', openWorldHint: false, idempotentHint: true } },
  { name: 'long_title', description: 'x', inputSchema: { type: 'object', properties: {} }, title: 'x'.repeat(60) },
]);
await until(() => thirdChanged > n);
const hintList = (await third.listTools()).tools;
const okTool = hintList.find((t) => t.name === 'ok_tool');
assert.deepEqual([okTool?.title, okTool?.annotations], ['Ok tool', { readOnlyHint: true, openWorldHint: false }], 'valid hints pass, bad ones are dropped');
assert.deepEqual([hintList.find((t) => t.name === 'long_title')?.title, hintList.find((t) => t.name === 'long_title')?.annotations], [undefined, undefined], 'a 60-char title is dropped');
hinted.close();
await third.close();
ws = await openTab(a, { id: 'pa', name: 'Song A' });
const tabB2 = await openTab(b, { id: 'pb', name: 'Song B' }, (c) => void (seenB = c));
await new Promise((r) => setTimeout(r, 200));
await json(client, 'set_tempo', { bpm: 133, why: 'smoke' });
assert.equal(a.bpm, 133, 'the pick survives the bridge restart');
// Reload of the pinned tab: the call waits for the project to come back.
ws.close();
const during = json(client, 'set_tempo', { bpm: 144, why: 'smoke' });
await new Promise((r) => setTimeout(r, 800));
ws = await openTab(a, { id: 'pa', name: 'Song A' });
await during;
assert.equal(a.bpm, 144, 'a pinned call waits for the reloaded tab');
const firstSid = seenCalls.find((c) => c.client.name === 'smoke')!.sid;
assert.equal(seenCalls.at(-1)!.sid, firstSid, 'the session id survives the bridge restart');
assert.equal(seenCalls.at(-1)!.client.name, 'smoke');
assert.ok(seenCalls.some((c) => c.client.name === 'smoke2' && c.sid !== firstSid), 'another session has another id');
tabB2.close();
tabB.close();
assert.equal((await json(client, 'use_tab')).using, 'latest', 'use_tab without projectId resets the pick');
assert.ok(!(await client.callTool({ name: 'get_project_state', arguments: {} })).isError, 'client after the bridge restart');
assert.ok(!(await second.callTool({ name: 'get_project_state', arguments: {} })).isError, 'second client after the bridge restart');
await second.close();

// Unpinned call right after a tab drop waits for the redial.
ws.close();
const quick = json(client, 'set_tempo', { bpm: 150, why: 'smoke' });
await new Promise((r) => setTimeout(r, 600));
ws = await openTab(a, { id: 'pa', name: 'Song A' });
await quick;
assert.equal(a.bpm, 150, 'an unpinned call waits for the reconnecting tab');

ws.close();
await new Promise((r) => setTimeout(r, 200));
const offline = await client.callTool({ name: 'get_project_state', arguments: {} });
assert.equal(offline.isError, true);
assert.match(text(offline), /No Meloduo tab is open/);

// Close the session first: a live proxy would restart the bridge after quit.
await client.close();
await new Promise((r) => setTimeout(r, 400));
const stop = agentWs(readToken(PORT));
await new Promise((r) => stop.on('open', r));
stop.send(JSON.stringify({ type: 'quit' }));
rmSync(join(homedir(), '.cache', 'meloduo', `tools-${PORT}.json`), { force: true });
rmSync(tokenFile(PORT), { force: true });
console.log('smoke ok');
process.exit(0);
