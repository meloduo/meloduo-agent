// Live routing eval: asks a model (Claude Code CLI, headless) to pick the skill and the guides for each request of evals/routing*.json.
//   tsx src/eval-routing.ts [--models haiku,sonnet] [--k 3] [--set dev|holdout|holdout2|all] [--context] [--limit N] [--ids r01,r02] [--concurrency 3] [--dry-run] [--self-check]
// Raw answers are cached in ~/.cache/meloduo/evals; aggregates go to evals/data/routing-results.json. Logs go to stderr.
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getGuide } from './guides.js';

type Item = { id: string; request: string; skill: string; guides: string[] };
export type Rec = { id: string; rep: number; expected: string; expGuides: string[]; first?: string; got?: string; picked?: string[]; failed?: boolean };

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const r3 = (n: number | null) => (n === null ? null : Math.round(n * 1000) / 1000);
const wilson = (x: number, n: number): [number, number] | null => {
  if (!n) return null;
  const z = 1.96, p = x / n, d = 1 + (z * z) / n, c = (p + (z * z) / (2 * n)) / d, h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [r3(c - h)!, r3(c + h)!];
};
// A model answer is valid when field is one of allowed, or (no allowed list) a list of at most 10 strings.
export const valid = (o: any, field: string, allowed?: string[]) => (allowed ? typeof o?.[field] === 'string' && allowed.includes(o[field]) : Array.isArray(o?.[field]) && o[field].length <= 10 && o[field].every((x: unknown) => typeof x === 'string'));

export function aggregate(input: Rec[], opts: { known?: Set<string>; holdout?: boolean } = {}) {
  const recs = [...input].sort((a, b) => a.id.localeCompare(b.id) || a.rep - b.rep);
  const ok = recs.filter((r) => !r.failed).map((r) => ({ ...r, picked: [...new Set(r.picked ?? [])] }));
  const hit = (r: (typeof ok)[number]) => r.picked.filter((g) => r.expGuides.includes(g)).length;
  const precs = ok.filter((r) => r.picked.length);
  const answer = (r: (typeof ok)[number]) => `${r.got}|${[...r.picked].sort().join(',')}`;
  const byId = new Map<string, typeof ok>();
  for (const r of ok) byId.set(r.id, [...(byId.get(r.id) ?? []), r]);
  const confusion: Record<string, number> = {};
  for (const r of ok) if (r.got !== r.expected) confusion[`${r.expected}->${r.got}`] = (confusion[`${r.expected}->${r.got}`] ?? 0) + 1;
  // Majority vote per item: the most frequent final skill; a tie counts as wrong.
  const majority = [...byId.values()].map((rs) => {
    const c = new Map<string, number>();
    for (const r of rs) c.set(r.got ?? '', (c.get(r.got ?? '') ?? 0) + 1);
    const top = [...c.entries()].sort((a, b) => b[1] - a[1]);
    return top.length === 1 || top[0][1] > top[1][1] ? top[0][0] === rs[0].expected : false;
  });
  return {
    n: new Set(recs.map((r) => r.id)).size,
    scored: byId.size,
    failed: recs.length - ok.length,
    skillAccuracy: r3(mean(ok.map((r) => +(r.got === r.expected)))),
    majoritySkillAccuracy: r3(mean(majority.map(Number))),
    majorityCI95: wilson(majority.filter(Boolean).length, majority.length),
    routerFirstRate: r3(mean(ok.map((r) => +(r.first === 'meloduo')))),
    directHit: r3(mean(ok.map((r) => +(r.first === r.expected)))),
    guideRecall: r3(mean(ok.map((r) => (r.expGuides.length ? hit(r) / r.expGuides.length : 1)))),
    guidePrecision: r3(mean(precs.map((r) => hit(r) / r.picked.length))),
    noGuidePicks: ok.length - precs.length,
    unknownIds: opts.known ? ok.reduce((n, r) => n + r.picked.filter((g) => !opts.known!.has(g)).length, 0) : null,
    unstable: [...byId].filter(([, rs]) => new Set(rs.map(answer)).size > 1).map(([id]) => id),
    unstableSkill: [...byId].filter(([, rs]) => new Set(rs.map((r) => r.got)).size > 1).map(([id]) => id),
    ...(opts.holdout ? {} : {
      confusion,
      misses: ok.flatMap((r) => {
        const missing = r.expGuides.filter((g) => !r.picked.includes(g));
        return r.got !== r.expected || missing.length ? [{ id: r.id, rep: r.rep, expected: r.expected, got: r.got, missing }] : [];
      }),
    }),
  };
}

function selfCheck() {
  const a = (c: boolean, m: string) => { if (!c) throw new Error('self-check failed: ' + m); };
  const rec = (o: Partial<Rec>): Rec => ({ id: 'r1', rep: 0, expected: 'x', expGuides: ['a', 'b'], first: 'x', got: 'x', picked: ['a', 'b'], ...o });
  const g = aggregate([rec({ id: 'r4', failed: true, got: undefined }), rec({ id: 'r3', picked: [] }), rec({ id: 'r2', got: 'y', first: 'meloduo', picked: ['a', 'z'] }), rec({})], { known: new Set(['a', 'b']) });
  a(g.n === 4 && g.failed === 1 && g.scored === 3, 'n, failed, scored');
  a(g.skillAccuracy === 0.667 && g.directHit === 0.667 && g.routerFirstRate === 0.333, 'accuracy ignores failed: ' + g.skillAccuracy);
  a(g.guideRecall === 0.5, 'recall ' + g.guideRecall); // (1 + 0.5 + 0) / 3
  a(g.guidePrecision === 0.75 && g.noGuidePicks === 1, 'precision ' + g.guidePrecision); // (1 + 0.5) / 2, the 0-pick row is separate
  a(g.unknownIds === 1, 'unknown ids');
  a(g.confusion?.['x->y'] === 1 && g.misses?.length === 2 && g.misses[0].id === 'r2' && g.misses[0].missing[0] === 'b', 'confusion and misses (sorted by id)');
  const d = aggregate([rec({ picked: ['a', 'a', 'b'] })]);
  a(d.guidePrecision === 1 && d.guideRecall === 1, 'dedupe');
  const u = aggregate([rec({}), rec({ rep: 1, picked: ['a'] }), rec({ id: 'r2' }), rec({ id: 'r2', rep: 1 })]);
  a(u.unstable.join() === 'r1', 'unstable');
  // r1: x, x, y -> majority x (right); r2: x, y -> tie (wrong)
  const m = aggregate([rec({}), rec({ rep: 1 }), rec({ rep: 2, got: 'y' }), rec({ id: 'r2' }), rec({ id: 'r2', rep: 1, got: 'y' })]);
  a(m.majoritySkillAccuracy === 0.5 && m.majorityCI95![0] === 0.095 && m.majorityCI95![1] === 0.905, 'majority and wilson ' + JSON.stringify(m.majorityCI95));
  a(!('misses' in aggregate([rec({ got: 'y' })], { holdout: true })) && !('confusion' in aggregate([rec({})], { holdout: true })), 'holdout has no misses or confusion');
  a(valid({ skill: 'x' }, 'skill', ['x', 'none']) && !valid({ skill: 'q' }, 'skill', ['x']) && !valid({}, 'next', ['x']), 'enum validation');
  a(valid({ guides: ['a'] }, 'guides') && !valid({ guides: [1] }, 'guides') && !valid({ guides: 'a' }, 'guides') && !valid({ guides: Array(11).fill('a') }, 'guides'), 'guides validation');
  console.error('eval-routing self-check ok');
}

const args = process.argv.slice(2);
const flag = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
if (args.includes('--self-check')) (selfCheck(), process.exit(0));

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (p: string) => readFileSync(root + p, 'utf8').replace(/\r\n/g, '\n');
const skills = readdirSync(root + 'skills').filter((d) => existsSync(`${root}skills/${d}/SKILL.md`)).sort().map((name) => {
  const text = read(`skills/${name}/SKILL.md`);
  return { name, description: /^description: (.*)$/m.exec(text)?.[1] ?? '', body: text.replace(/^---\n[\s\S]*?\n---\n+/, '') };
});
const names = skills.map((s) => s.name);
const skillBy = (n: string) => skills.find((s) => s.name === n)!;
const guideIndex = getGuide(undefined).result as { guides: { id: string }[] };
const index = JSON.stringify(guideIndex);
const knownIds = new Set(guideIndex.guides.map((g) => g.id));
const contentHash = createHash('sha256').update(JSON.stringify(skills)).update(index).update(JSON.stringify(readdirSync(root + 'guides').sort().map((f) => read('guides/' + f)))).digest('hex').slice(0, 12);

const SYS = 'You route a user request in a client that offers skills and guides. Answer only with the requested JSON.';
const listing = skills.map((s) => `- ${s.name}: ${s.description}`).join('\n');
const schema = (o: object) => JSON.stringify({ type: 'object', properties: o, required: Object.keys(o), additionalProperties: false });
const CTX = 'The Meloduo MCP server is connected and the user\'s Meloduo project is open in the browser.';
const stages = {
  pick: (req: string) => ({ prompt: `${args.includes('--context') ? CTX + '\n\n' : ''}Available skills:\n${listing}\n\nUser request:\n${req}\n\nWhich skill starts this task? Use "none" if no skill fits.`, schema: schema({ skill: { type: 'string', enum: [...names, 'none'] } }) }),
  hop: (req: string) => ({ prompt: `You started the skill "meloduo". Its instructions:\n\n${skillBy('meloduo').body}\n\nUser request:\n${req}\n\nWhich other skill do you hand over to? Use "stay" to keep working from this skill.`, schema: schema({ next: { type: 'string', enum: [...names.filter((n) => n !== 'meloduo'), 'stay'] } }) }),
  guides: (req: string, skill: string, routed = false) => ({ prompt: `${routed ? `You started the router skill "meloduo". Its instructions:\n\n${skillBy('meloduo').body}\n\nIt handed you over.\n\n` : ''}You work from the skill "${skill}". Its instructions:\n\n${skillBy(skill).body}\n\nThe get_guide tool with no arguments returned this index:\n${index}\n\nUser request:\n${req}\n\nWhich guides do you load first (at most 10, ids from the index)?`, schema: schema({ guides: { type: 'array', items: { type: 'string' }, maxItems: 10 } }) }),
};

if (args.includes('--dry-run')) {
  const first = JSON.parse(read('evals/routing.json'))[0] as Item;
  const show = (t: string, s: { prompt: string; schema: string }) => console.error(`===== ${t} =====\n[system] ${SYS}\n[schema] ${s.schema}\n[prompt]\n${s.prompt}\n`);
  show('1 skill pick', stages.pick(first.request));
  show('2 router hop (if the pick is meloduo)', stages.hop(first.request));
  show(`3 guide pick (skill ${first.skill})`, stages.guides(first.request, first.skill));
  if (first.skill !== 'meloduo') show('3b guide pick on the routed path (router body first)', stages.guides(first.request, first.skill, true));
  process.exit(0);
}

class Abort extends Error {}
const AUTH = /Failed to authenticate|not logged in|Invalid API key|Please run \/login/i;
const LIMIT = /usage limit|rate.?limit|limit reached|too many requests/i;
const CLI = process.env.CLAUDE_BIN ?? 'claude'; // shortcut: spawn without a shell resolves claude.exe only; a claude.cmd install needs CLAUDE_BIN
const cliVersion = spawnSync(CLI, ['--version'], { encoding: 'utf8', timeout: 10_000 }).stdout?.trim() || 'unknown';
type Call = { out: unknown; cost: number; ms: number; resolved: string[] };
type Req = { prompt: string; schema: string };
// --setting-sources project plus cwd = tmpdir: no user settings, plugins, hooks or CLAUDE.md. --probe shows what is left.
const argv = (model: string, schema: string) => ['-p', '--model', model, '--output-format', 'json', '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--setting-sources', 'project', '--system-prompt', SYS, ...(schema ? ['--json-schema', schema] : [])];

function once(model: string, s: Req): Promise<Call> {
  return new Promise((resolve, reject) => {
    // The prompt goes on stdin: skill bodies and the index exceed the Windows command line limit.
    const p = spawn(CLI, argv(model, s.schema), { cwd: tmpdir(), shell: false, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, CLAUDE_CODE_DISABLE_CLAUDE_MDS: '1' } });
    let so = '', se = '';
    const timer = setTimeout(() => (p.kill(), reject(new Error('timeout after 120 s'))), 120_000);
    p.stdout.on('data', (d) => (so += d));
    p.stderr.on('data', (d) => (se += d));
    p.stdin.on('error', () => {});
    p.on('error', (e) => (clearTimeout(timer), reject(new Error(`cannot start ${CLI}: ${e.message}`))));
    p.on('close', (code) => {
      clearTimeout(timer);
      let j: { result?: string; is_error?: boolean; structured_output?: unknown; total_cost_usd?: number; duration_ms?: number; modelUsage?: object } | undefined;
      try { j = JSON.parse(so); } catch { /* handled below */ }
      if (!j || j.is_error || code !== 0) {
        const text = `${j?.result ?? ''} ${se} ${j ? '' : so}`;
        if (AUTH.test(text)) return reject(new Abort('run `claude` and log in first'));
        if (LIMIT.test(text)) return reject(new Abort('usage limit hit; rerun later, the cache resumes'));
        return reject(new Error(`CLI error (exit ${code}): ${text.trim().slice(0, 300)}`));
      }
      try { resolve({ out: s.schema ? (j.structured_output ?? JSON.parse(j.result ?? '')) : j.result, cost: j.total_cost_usd ?? 0, ms: j.duration_ms ?? 0, resolved: Object.keys(j.modelUsage ?? {}) }); } catch { reject(new Error('no structured output: ' + String(j.result).slice(0, 200))); }
    });
    p.stdin.end(s.prompt);
  });
}

const cacheDir = join(homedir(), '.cache', 'meloduo', 'evals');
mkdirSync(cacheDir, { recursive: true });
const cacheFile = join(cacheDir, `routing-${new Date().toISOString().slice(0, 10)}.jsonl`);
const cache = new Map<string, Call>();
for (const f of readdirSync(cacheDir).filter((f) => /^routing-.*\.jsonl$/.test(f)))
  for (const l of readFileSync(join(cacheDir, f), 'utf8').split('\n')) if (l) { try { const e = JSON.parse(l); cache.set(e.key, e); } catch { /* torn last line of an interrupted run */ } }

const stats = { calls: 0, cached: 0, cost: 0 };
const resolvedSeen = new Set<string>();
// The key covers everything the CLI sees (system prompt, prompt, schema, flags), so a changed skill, guide or flag runs again.
async function call(model: string, rep: number, s: Req, field: string, allowed?: string[]): Promise<any> {
  const key = `${model}|${rep}|${createHash('sha256').update(JSON.stringify([SYS, s.prompt, s.schema, argv(model, s.schema)])).digest('hex').slice(0, 16)}`;
  const hit = cache.get(key);
  if (hit) return (stats.cached++, hit.resolved.forEach((m) => resolvedSeen.add(m)), (hit.out as any));
  for (let i = 0; ; i++) {
    try {
      const r = await once(model, s);
      if (!valid(r.out, field, allowed)) throw new Error('invalid answer: ' + JSON.stringify(r.out).slice(0, 200));
      stats.calls++; stats.cost += r.cost;
      r.resolved.forEach((m) => resolvedSeen.add(m));
      cache.set(key, r);
      appendFileSync(cacheFile, JSON.stringify({ key, ...r }) + '\n');
      return r.out;
    } catch (e) {
      if (e instanceof Abort || i >= 2) throw e;
      await new Promise((r) => setTimeout(r, 3000 * 4 ** i)); // 3 s, 12 s
    }
  }
}

async function runOne(model: string, it: Item, rep: number): Promise<Rec> {
  const rec: Rec = { id: it.id, rep, expected: it.skill, expGuides: it.guides };
  try {
    rec.first = (await call(model, rep, stages.pick(it.request), 'skill', [...names, 'none'])).skill;
    rec.got = rec.first;
    if (rec.first === 'meloduo') {
      const next = (await call(model, rep, stages.hop(it.request), 'next', [...names.filter((n) => n !== 'meloduo'), 'stay'])).next as string;
      rec.got = next === 'stay' ? 'meloduo' : next;
    }
    // A pick of "none" has no body to show: the guide hop is skipped.
    rec.picked = names.includes(rec.got!) ? (await call(model, rep, stages.guides(it.request, rec.got!, rec.first === 'meloduo' && rec.got !== 'meloduo'), 'guides')).guides : [];
  } catch (e) {
    if (e instanceof Abort) throw e;
    console.error(`${model} ${it.id}#${rep} failed: ${(e as Error).message}`);
    rec.failed = true;
  }
  return rec;
}

const models = (flag('--models') ?? 'haiku').split(',');
if (args.includes('--probe')) {
  try {
    const r = await once(models[0], { schema: '', prompt: 'List verbatim the first line of every system or context block you see besides this user message (CLAUDE.md files, hook output, skill listings, plugin text). One per line. Write "none" if there are none.' });
    console.error(`probe (${models[0]}, resolved ${r.resolved.join(',')}):\n${r.out}`);
  } catch (e) { console.error((e as Error).message); process.exitCode = 1; }
  process.exit();
}
const k = Number(flag('--k') ?? 1);
const conc = Number(flag('--concurrency') ?? 3);
const setArg = flag('--set') ?? 'dev';
const ids = flag('--ids')?.split(',');
const partial = !!ids || !!flag('--limit'); // a filtered run prints only: it must not overwrite a full row
const loadSet = (f: string): Item[] => (existsSync(root + f) ? JSON.parse(read(f)) : []);
const files: Record<string, string> = { dev: 'evals/routing.json', holdout: 'evals/routing-holdout.json', holdout2: 'evals/routing-holdout-v2.json' };
const sets: Record<string, Item[]> = Object.fromEntries(Object.entries(files).map(([n, f]) => [n, loadSet(f)]));
const wanted = setArg === 'all' ? Object.keys(files) : [setArg];
const context = args.includes('--context');
if (!wanted.every((s) => s in sets) || !Number.isInteger(k) || k < 1 || !Number.isInteger(conc) || conc < 1) (console.error('usage: --set dev|holdout|holdout2|all, --k and --concurrency positive integers'), process.exit(2));

const outFile = root + 'evals/data/routing-results.json';
const results: Record<string, unknown> = existsSync(outFile) ? JSON.parse(readFileSync(outFile, 'utf8')) : {};
const rows: string[] = [];
let wrote = false;
try {
  for (const set of wanted) {
    let items = sets[set].filter((i) => !ids || ids.includes(i.id));
    if (flag('--limit')) items = items.slice(0, Number(flag('--limit')));
    if (!items.length) { console.error(`set ${set}: no items`); continue; }
    for (const model of models) {
      const t0 = Date.now();
      const before = [stats.calls, stats.cached];
      resolvedSeen.clear();
      const jobs = items.flatMap((it) => Array.from({ length: k }, (_, rep) => ({ it, rep })));
      const recs: Rec[] = [];
      try {
        await Promise.all(Array.from({ length: Math.min(conc, jobs.length) }, async () => {
          for (let j = jobs.shift(); j; j = jobs.shift()) recs.push(await runOne(model, j.it, j.rep));
        }));
      } catch (e) { jobs.length = 0; throw e; }
      const a = aggregate(recs, { known: knownIds, holdout: set !== 'dev' });
      const labelsHash = createHash('sha256').update(read(files[set])).digest('hex').slice(0, 12);
      const row = { model, set, context, labelsHash, k, complete: a.failed === 0, ...a, resolvedModels: [...resolvedSeen], calls: stats.calls - before[0], cached: stats.cached - before[1], wallSeconds: Math.round((Date.now() - t0) / 1000), cliVersion, contentHash, date: new Date().toISOString().slice(0, 10) };
      if (!partial) (results[`${model}/${set}${context ? '/context' : ''}`] = row, (wrote = true));
      rows.push(`${model.padEnd(8)} ${set.padEnd(8)} n=${a.n} k=${k} skill=${a.skillAccuracy} majority=${a.majoritySkillAccuracy} ci95=${JSON.stringify(a.majorityCI95)} routerFirst=${a.routerFirstRate} direct=${a.directHit} recall=${a.guideRecall} precision=${a.guidePrecision} unknownIds=${a.unknownIds} failed=${a.failed} unstableSkill=${a.unstableSkill.length} unstableGuides=${a.unstable.length}${row.complete ? '' : ' INCOMPLETE'}`);
    }
  }
} catch (e) {
  console.error(e instanceof Abort ? e.message : `aborted: ${(e as Error).message}`);
  process.exitCode = 1;
} finally {
  if (wrote) writeFileSync(outFile, JSON.stringify(results, null, 2) + '\n');
  console.error(rows.join('\n') + `\ncalls ${stats.calls} (cached ${stats.cached}), cost $${stats.cost.toFixed(2)} (subscription usage, not billed)${partial ? '; filtered run, results file not written' : ''}`);
}
