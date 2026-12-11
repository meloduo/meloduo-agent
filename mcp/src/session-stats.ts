// Aggregates one exported Claude Code transcript folder into an allow-listed JSON object (no text, paths or ids).
// Usage: tsx src/session-stats.ts <export dir> --label <neutral name> [--prices <file>]   |   tsx src/session-stats.ts --self-check
// Reads <uuid>.jsonl (the main session) and <uuid>/subagents/agent-*.jsonl with their .meta.json. transcript.jsonl is the same file as <uuid>.jsonl.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

type Line = any; // transcript lines are untyped JSON; only the fields read below matter
type Price = { input: number; cache_write_5m: number; cache_write_1h: number; cache_read: number; output: number; longPromptThresholdTokens?: number; over100kPrompt?: Omit<Price, 'longPromptThresholdTokens' | 'over100kPrompt'> };
type Prices = { models: Record<string, Price> };

const MELODUO = /^mcp__meloduo__[a-z0-9_]{1,60}$/;
const SAFE_ID = /^[a-z0-9][a-z0-9:._-]{0,59}$/; // model ids, agent types, model aliases: anything else becomes "other"
const safe = (s: unknown) => (typeof s === 'string' && SAFE_ID.test(s) ? s : 'other');
const ANALYSIS = new Set(['render_preview', 'compare_sounds', 'match_loudness', 'match_eq', 'check_melody', 'render_sound']);
const kindOf = (n: string) => (/^(get_|list_)/.test(n) ? 'read' : ANALYSIS.has(n) ? 'analysis' : 'edit');

// Nearest-rank percentile of a sorted copy.
const pct = (xs: number[], p: number) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.max(0, Math.ceil((p / 100) * xs.length) - 1)] : null);
const dist = (xs: number[]) => ({ n: xs.length, mean: xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null, p50: pct(xs, 50), p95: pct(xs, 95), max: xs.length ? Math.max(...xs) : null });

const text = (c: unknown): string => (typeof c === 'string' ? c : Array.isArray(c) ? c.map((b: any) => (b?.type === 'text' ? String(b.text) : '')).join('') : '');
const images = (c: unknown) => (Array.isArray(c) ? c.filter((b: any) => b?.type === 'image').length : 0);

// Error classes. A decline is the user's choice, not a tool error; non-Meloduo failures are harness noise.
export function errorClass(tool: string, msg: string): string {
  if (/^The user doesn't want to take this action/.test(msg)) return 'declined';
  if (!MELODUO.test(tool)) return 'harness';
  if (/^(<tool_use_error>)?Error calling tool \([^)]*\):\s*(<\/tool_use_error>)?$/.test(msg.trim())) return 'empty';
  if (/Another render is still running/.test(msg)) return 'busy_render';
  if (/No (open )?Meloduo tab|No open tab|tab closed|did not answer in time|bridge (restarted|did not start)|Cancelled by the client/.test(msg)) return 'tab_or_bridge';
  if (/STALE_EDIT/.test(msg)) return 'stale_edit';
  if (/\b(no such|not found|does not exist|doesn't exist|unknown (channel|pattern|track|bus|clip|effect|marker|id))\b/i.test(msg)) return 'unknown_id';
  return 'argument';
}

const cost = (m: string, u: { input: number; read: number; w5: number; w1: number; output: number }, prices: Prices): number | null => {
  const p = prices.models[m];
  if (!p) return null;
  const q = p.over100kPrompt && u.input + u.read + u.w5 + u.w1 > (p.longPromptThresholdTokens ?? Infinity) ? p.over100kPrompt : p;
  return (u.input * q.input + u.read * q.cache_read + u.w5 * q.cache_write_5m + u.w1 * q.cache_write_1h + u.output * q.output) / 1e6;
};

type Meta = { agentType?: string; model?: string };
export function agentStats(lines: Line[], role: string, meta: Meta, prices: Prices) {
  const tok = { input: 0, output: 0, cache_read: 0, cache_write_5m: 0, cache_write_1h: 0 };
  const models: Record<string, number> = {};
  const unpriced = new Set<string>();
  let usd: number | null = 0;
  const seen = new Set<string>();
  const calls: { name: string; ts: number; err?: string }[] = [];
  const byId = new Map<string, number>(); // tool_use id -> index in calls
  const sizes: Record<string, number[]> = {};
  const lat: Record<string, number[]> = {};
  const errByTool: Record<string, number> = {};
  const errClass: Record<string, number> = {};
  let nImages = 0;
  let toolSearch = 0;
  let other = 0;
  const stamps: number[] = [];

  for (const o of lines) {
    const ts = Date.parse(o.timestamp);
    if (!Number.isNaN(ts)) stamps.push(ts);
    const blocks: any[] = Array.isArray(o.message?.content) ? o.message.content : [];
    if (o.type === 'assistant') {
      for (const b of blocks) {
        if (b.type !== 'tool_use') continue;
        const name = String(b.name);
        if (name === 'ToolSearch') toolSearch++;
        if (!MELODUO.test(name)) other++;
        byId.set(b.id, calls.push({ name, ts }) - 1);
      }
      // One assistant message is written once per content block with the same id and usage: count it once.
      const id = o.message?.id;
      const u = o.message?.usage;
      if (!id || !u || seen.has(id) || String(o.message.model).startsWith('<')) continue;
      seen.add(id);
      const cc = u.cache_creation ?? {};
      const w1 = cc.ephemeral_1h_input_tokens ?? 0;
      // shortcut: cache writes that carry no TTL split count as 5-minute writes; upgrade if a transcript shows another default.
      const w5 = (u.cache_creation_input_tokens ?? 0) - w1;
      const t = { input: u.input_tokens ?? 0, read: u.cache_read_input_tokens ?? 0, w5, w1, output: u.output_tokens ?? 0 };
      tok.input += t.input; tok.output += t.output; tok.cache_read += t.read; tok.cache_write_5m += w5; tok.cache_write_1h += w1;
      const m = safe(o.message.model);
      models[m] = (models[m] ?? 0) + 1;
      const c = cost(m, t, prices);
      if (c === null) (unpriced.add(m), (usd = null));
      else if (usd !== null) usd += c;
    } else if (o.type === 'user') {
      for (const b of blocks) {
        if (b.type !== 'tool_result' || !byId.has(b.tool_use_id)) continue;
        const call = calls[byId.get(b.tool_use_id)!];
        const msg = text(b.content);
        nImages += images(b.content);
        if (MELODUO.test(call.name)) {
          const n = call.name.slice('mcp__meloduo__'.length);
          (lat[n] ??= []).push(ts - call.ts);
          (sizes[n] ??= []).push(msg.length);
        }
        if (b.is_error) {
          call.err = errorClass(call.name, msg);
          errClass[call.err] = (errClass[call.err] ?? 0) + 1;
          if (MELODUO.test(call.name) && call.err !== 'declined') errByTool[call.name.slice(14)] = (errByTool[call.name.slice(14)] ?? 0) + 1;
        }
      }
    }
  }

  const mel = calls.filter((c) => MELODUO.test(c.name));
  const byTool: Record<string, number> = {};
  const kinds = { read: 0, analysis: 0, edit: 0 };
  for (const c of mel) {
    const n = c.name.slice(14);
    byTool[n] = (byTool[n] ?? 0) + 1;
    kinds[kindOf(n)]++;
  }
  const melErrors = mel.filter((c) => c.err && c.err !== 'declined').length;
  // Retry: a Meloduo error followed by a call of the same tool within the next 3 calls of this agent.
  const retries = calls.filter((c, i) => MELODUO.test(c.name) && c.err && c.err !== 'declined' && calls.slice(i + 1, i + 4).some((d) => d.name === c.name)).length;
  const hit = tok.cache_read + tok.cache_write_5m + tok.cache_write_1h + tok.input;
  const group = (names: string[]) => Object.fromEntries(Object.entries(lat).filter(([k]) => names.includes(k)).map(([k, v]) => [k, dist(v)]));
  const SLOW = ['render_preview', 'compare_sounds', 'match_loudness'];
  return {
    role: safe(role),
    agentType: safe(meta.agentType),
    modelAlias: safe(meta.model),
    requests: seen.size,
    models,
    tokens: tok,
    cacheHitRate: hit ? +(tok.cache_read / hit).toFixed(4) : null,
    costUsd: usd === null ? null : +usd.toFixed(4),
    unpricedModels: [...unpriced],
    wallMs: stamps.length ? Math.max(...stamps) - Math.min(...stamps) : 0,
    firstDate: stamps.length ? new Date(Math.min(...stamps)).toISOString().slice(0, 10) : null,
    toolCalls: { meloduoTotal: mel.length, byKind: kinds, byTool, otherClientTools: other, toolSearch },
    errors: { meloduoErrors: melErrors, meloduoErrorRate: mel.length ? +(melErrors / mel.length).toFixed(4) : null, byClass: errClass, byTool: errByTool, retries, images: nImages },
    // Main-session latency includes permission prompts; subagent latency does not.
    latencyMs: { includesPermissionPrompts: role === 'main', slow: group(SLOW), otherMeloduo: dist(Object.entries(lat).filter(([k]) => !SLOW.includes(k)).flatMap(([, v]) => v)), byTool: Object.fromEntries(Object.entries(lat).map(([k, v]) => [k, dist(v)])) },
    resultChars: Object.fromEntries(Object.entries(sizes).map(([k, v]) => [k, dist(v)])),
  };
}

const jsonl = (f: string): Line[] => readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));

export function sessionStats(dir: string, label: string, prices: Prices) {
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  const main = readdirSync(dir).find((f) => f.endsWith('.jsonl') && uuid.test(f.slice(0, -6))) ?? 'transcript.jsonl';
  const sub = join(dir, readdirSync(dir).find((f) => uuid.test(f) && existsSync(join(dir, f, 'subagents'))) ?? '', 'subagents');
  const mainStats = agentStats(jsonl(join(dir, main)), 'main', {}, prices);
  const subs = existsSync(sub)
    ? readdirSync(sub).filter((f) => f.endsWith('.jsonl')).sort().map((f) => {
        const mf = join(sub, f.replace(/\.jsonl$/, '.meta.json'));
        return agentStats(jsonl(join(sub, f)), 'subagent', existsSync(mf) ? JSON.parse(readFileSync(mf, 'utf8')) : {}, prices);
      })
    : [];
  const all = [mainStats, ...subs];
  const sum = (f: (a: (typeof all)[number]) => number) => all.reduce((s, a) => s + f(a), 0);
  const costs = all.map((a) => a.costUsd);
  const out = {
    label: safe(label),
    date: mainStats.firstDate,
    main: mainStats,
    subagents: subs,
    totals: { agents: all.length, requests: sum((a) => a.requests), outputTokens: sum((a) => a.tokens.output), cacheRead: sum((a) => a.tokens.cache_read), cacheHitRate: ((n) => (n ? +(sum((a) => a.tokens.cache_read) / n).toFixed(4) : null))(sum((a) => a.tokens.cache_read + a.tokens.cache_write_5m + a.tokens.cache_write_1h + a.tokens.input)), costUsd: costs.some((c) => c === null) ? null : +sum((a) => a.costUsd ?? 0).toFixed(4), meloduoCalls: sum((a) => a.toolCalls.meloduoTotal), meloduoErrors: sum((a) => a.errors.meloduoErrors) },
  };
  // Privacy guard: no path, drive letter, Cyrillic or uuid may reach the output.
  const s = JSON.stringify(out);
  assert.ok(!/[\\/]|[\u0400-\u04FF]|[0-9a-f]{8}-[0-9a-f]{4}-/.test(s.replace(/"label":"[^"]*",?/, '')), 'output holds a path, Cyrillic or id');
  return out;
}

function selfCheck() {
  const prices: Prices = { models: { 'claude-opus-5-5': { input: 4, cache_write_5m: 5, cache_write_1h: 8, cache_read: 0.2, output: 20 } } };
  const usage = { input_tokens: 10, output_tokens: 100, cache_read_input_tokens: 1000, cache_creation_input_tokens: 300, cache_creation: { ephemeral_1h_input_tokens: 200, ephemeral_5m_input_tokens: 100 } };
  const asst = (ts: string, blocks: any[], id = 'm1', u: any = usage) => ({ type: 'assistant', timestamp: ts, message: { id, model: 'claude-opus-5-5', usage: u, content: blocks } });
  const res = (ts: string, tid: string, content: any, is_error = false) => ({ type: 'user', timestamp: ts, message: { content: [{ type: 'tool_result', tool_use_id: tid, content, is_error }] } });
  const lines = [
    // m1 is written 3 times (one line per content block): usage must count once.
    asst('2026-12-11T10:00:00.000Z', [{ type: 'thinking' }]),
    asst('2026-12-11T10:00:00.100Z', [{ type: 'tool_use', id: 't1', name: 'mcp__meloduo__render_preview' }]),
    asst('2026-12-11T10:00:00.200Z', [{ type: 'tool_use', id: 't2', name: 'mcp__meloduo__get_project_state' }]),
    res('2026-12-11T10:00:01.100Z', 't2', 'x'.repeat(50)),
    res('2026-12-11T10:00:04.100Z', 't1', 'Another render is still running in the tab. Wait.', true),
    asst('2026-12-11T10:00:05.000Z', [{ type: 'tool_use', id: 't3', name: 'mcp__meloduo__render_preview' }], 'm2', { ...usage, output_tokens: 50 }),
    res('2026-12-11T10:00:06.000Z', 't3', [{ type: 'text', text: 'ok' }]),
    asst('2026-12-11T10:00:07.000Z', [{ type: 'tool_use', id: 't4', name: 'Bash' }], 'm3'),
    res('2026-12-11T10:00:07.500Z', 't4', 'Blocked: sleep 5', true),
    asst('2026-12-11T10:00:08.000Z', [{ type: 'tool_use', id: 't5', name: 'mcp__meloduo__rename' }], 'm4'),
    res('2026-12-11T10:00:08.500Z', 't5', "The user doesn't want to take this action right now.", true),
  ];
  const s = agentStats(lines, 'main', {}, prices);
  assert.equal(s.requests, 4, 'dedupe by message.id');
  assert.equal(s.tokens.output, 100 + 50 + 100 + 100);
  assert.equal(s.tokens.cache_read, 4000);
  assert.deepEqual([s.tokens.cache_write_5m, s.tokens.cache_write_1h], [400, 800]);
  assert.equal(s.cacheHitRate, +(4000 / (4000 + 1200 + 40)).toFixed(4));
  assert.equal(s.costUsd, +((40 * 4 + 4000 * 0.2 + 400 * 5 + 800 * 8 + 350 * 20) / 1e6).toFixed(4));
  assert.deepEqual(s.errors.byClass, { busy_render: 1, harness: 1, declined: 1 });
  assert.equal(s.errors.meloduoErrors, 1);
  assert.equal(s.errors.retries, 1);
  assert.equal(s.toolCalls.meloduoTotal, 4);
  assert.equal(s.toolCalls.otherClientTools, 1);
  assert.equal((s.latencyMs.byTool.render_preview as any).max, 4000);
  assert.equal((s.resultChars.get_project_state as any).max, 50);
  assert.equal(errorClass('mcp__meloduo__set_drum', 'engine must be 1…3, got 4.'), 'argument');
  assert.equal(errorClass('mcp__meloduo__x', '<tool_use_error>Error calling tool (mcp__meloduo__x): </tool_use_error>'), 'empty');
  assert.equal(agentStats(lines, 'main', {}, { models: {} }).costUsd, null, 'a missing price is null, never a guess');
  console.error('session-stats self-check ok');
}

if (process.argv[1]?.endsWith('session-stats.ts')) {
  const a = process.argv.slice(2);
  if (a.includes('--self-check')) selfCheck();
  else {
    const flag = (n: string) => (a.includes(n) ? a[a.indexOf(n) + 1] : undefined);
    const dir = a.find((x) => !x.startsWith('--') && x !== flag('--label') && x !== flag('--prices'));
    if (!dir || !a.includes('--label')) (console.error('usage: session-stats <export dir> --label <neutral name> [--prices <file>]'), process.exit(2));
    const prices: Prices = JSON.parse(readFileSync(a.includes('--prices') ? flag('--prices')! : fileURLToPath(new URL('../../evals/data/prices.json', import.meta.url)), 'utf8'));
    console.log(JSON.stringify(sessionStats(dir, flag('--label')!, prices), null, 2));
  }
}
