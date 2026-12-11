// Static size of the Meloduo tool list: full vs compact, per tool, guides, annotations.
//   tsx src/measure.ts [--tools <file>] [--before <file>] [--guides <dir>] [--json] [--check] [--count [--model <id>]]
// --check exits 1 over budget. --count asks Anthropic count_tokens (needs ANTHROPIC_API_KEY; one run, a few requests).
// Tokens printed without --count are chars / 4: an ESTIMATE, not a tokenizer result.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BRIDGE_TOOLS, INSTRUCTIONS, type ToolDef } from './bridge-tools.js';
import { compactTool } from './compact.js';

const BUDGET_CHARS = 70_000; // same bound as descriptions.test.ts (name, description, inputSchema of the app's tools)
const INSTRUCTIONS_CUT = 2048; // Claude Code cuts server instructions here
const GUIDE_CAP_BYTES = 8192; // check-guides.ts MAX_GUIDE

const args = process.argv.slice(2);
const flag = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const read = (f: string): ToolDef[] => JSON.parse(readFileSync(f, 'utf8'));
const toolsFile = flag('--tools') ?? here('../../evals/data/tools.json');
const beforeFile = flag('--before') ?? here('../../evals/data/tools-before.json');
const guidesDir = flag('--guides') ?? here('../../guides');

// The published list is name, description, inputSchema: what descriptions.test.ts bounds. compactTool is the function index.ts serves.
const pub = ({ name, description, inputSchema }: ToolDef) => ({ name, description, inputSchema });
const size = (list: ToolDef[]) => JSON.stringify(list.map(pub)).length;
const est = (chars: number) => Math.round(chars / 4);
const compact = (list: ToolDef[]) => list.map((t) => compactTool(t as never) as ToolDef);
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor((xs.length - 1) / 2)] ?? 0;

const tab = read(toolsFile);
const served = [...tab, ...BRIDGE_TOOLS];
const per = tab.map((t) => ({ name: t.name, chars: JSON.stringify(pub(t)).length })).sort((a, b) => b.chars - a.chars);
const ann = (k: 'readOnlyHint' | 'destructiveHint' | 'openWorldHint', v: boolean) => tab.filter((t) => t.annotations?.[k] === v).length;
const before = existsSync(beforeFile) ? read(beforeFile) : null;

const guideFiles = existsSync(guidesDir) ? readdirSync(guidesDir).filter((f) => f.endsWith('.md')) : [];
// Line endings normalised like check-guides.ts, so a Windows checkout counts the same as CI.
const guideText = guideFiles.map((f) => readFileSync(`${guidesDir}/${f}`, 'utf8').replace(/\r\n/g, '\n'));
const guideBytes = guideText.map((t) => Buffer.byteLength(t));
const guideChars = guideText.map((t) => t.length);

const report = {
  snapshot: { tools: tab.length, fullChars: size(tab), compactChars: size(compact(tab)), descriptionChars: tab.reduce((s, t) => s + (t.description?.length ?? 0), 0), schemaChars: tab.reduce((s, t) => s + JSON.stringify(t.inputSchema).length, 0) },
  served: { tools: served.length, fullChars: size(served), compactChars: size(compact(served)) },
  serverInstructionsChars: INSTRUCTIONS.length,
  perTool: { top10: per.slice(0, 10), medianChars: median(per.map((p) => p.chars)) },
  before: before && { tools: before.length, fullChars: size(before), compactChars: size(compact(before)) },
  annotations: { readOnlyTrue: ann('readOnlyHint', true), destructiveTrue: ann('destructiveHint', true), destructiveFalse: ann('destructiveHint', false), openWorldFalse: ann('openWorldHint', false), none: tab.filter((t) => !t.annotations).length, titled: tab.filter((t) => t.title).length },
  guides: { count: guideFiles.length, totalChars: guideChars.reduce((a, b) => a + b, 0), medianBytes: median(guideBytes), maxBytes: Math.max(0, ...guideBytes), capBytes: GUIDE_CAP_BYTES, overCap: guideBytes.filter((b) => b > GUIDE_CAP_BYTES).length },
};

async function count() {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) (console.error('--count needs ANTHROPIC_API_KEY (set it once; nothing is sent without it).'), process.exit(2));
  const model = flag('--model') ?? 'claude-opus-5-5';
  const call = async (tools?: ToolDef[]) => {
    const r = await fetch('https://api.anthropic.com/v1/messages/count_tokens', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': process.env.ANTHROPIC_VERSION ?? '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: 'hi' }], ...(tools ? { tools: tools.map((t) => ({ name: t.name, description: t.description ?? '', input_schema: t.inputSchema })) } : {}) }),
    });
    if (!r.ok) throw new Error(`count_tokens answered ${r.status}`);
    return ((await r.json()) as { input_tokens: number }).input_tokens;
  };
  const zero = await call(); // the same request with no tools: subtract it, so the number is the tool list plus the fixed tool-use system prompt
  const net = async (l: ToolDef[]) => (await call(l)) - zero;
  const out: Record<string, unknown> = { model, date: new Date().toISOString().slice(0, 10), note: 'tokens for the tool list alone; includes the fixed tool-use system prompt (see the pricing page)', after: { full: await net(tab), compact: await net(compact(tab)) } };
  if (before) out.before = { full: await net(before), compact: await net(compact(before)) };
  console.log(JSON.stringify(out, null, 2));
}

if (args.includes('--count')) await count();
else if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
else {
  const r = report;
  const tok = (c: number) => `${c.toLocaleString('en')} chars (≈${est(c).toLocaleString('en')} tokens, estimate: chars/4)`;
  console.log(`Tool list, ${r.snapshot.tools} tools of the app (name + description + inputSchema, as descriptions.test.ts counts)`);
  console.log(`  full     ${tok(r.snapshot.fullChars)}   [descriptions ${r.snapshot.descriptionChars.toLocaleString('en')} + schemas ${r.snapshot.schemaChars.toLocaleString('en')}, rest is names and JSON syntax]`);
  console.log(`  compact  ${tok(r.snapshot.compactChars)}`);
  console.log(`Served list, ${r.served.tools} tools (adds list_tabs, use_tab, get_guide)`);
  console.log(`  full     ${tok(r.served.fullChars)}`);
  console.log(`  compact  ${tok(r.served.compactChars)}`);
  console.log(`Server instructions: ${r.serverInstructionsChars} chars (client cut: ${INSTRUCTIONS_CUT})`);
  if (r.before) console.log(`Before snapshot: ${r.before.tools} tools, full ${tok(r.before.fullChars)}; now ${(100 * (1 - r.snapshot.fullChars / r.before.fullChars)).toFixed(1)} % smaller`);
  console.log(`Per tool (chars of its published JSON), median ${r.perTool.medianChars}; top 10:`);
  for (const p of r.perTool.top10) console.log(`  ${String(p.chars).padStart(6)}  ${p.name}`);
  const a = r.annotations;
  console.log(`Annotations: readOnlyHint true ${a.readOnlyTrue}, destructiveHint true ${a.destructiveTrue}, destructiveHint false ${a.destructiveFalse}, openWorldHint false ${a.openWorldFalse}, none ${a.none}, with title ${a.titled}`);
  const g = r.guides;
  console.log(`Guides: ${g.count}, ${g.totalChars.toLocaleString('en')} chars total, median ${g.medianBytes} bytes, max ${g.maxBytes} bytes (cap ${g.capBytes}, over cap ${g.overCap})`);
}

if (args.includes('--check')) {
  const bad = [
    report.snapshot.fullChars >= BUDGET_CHARS && `full list ${report.snapshot.fullChars} chars, budget < ${BUDGET_CHARS}`,
    report.serverInstructionsChars > INSTRUCTIONS_CUT && `server instructions ${report.serverInstructionsChars} chars, client cut ${INSTRUCTIONS_CUT}`,
    report.guides.overCap > 0 && `${report.guides.overCap} guides over ${GUIDE_CAP_BYTES} bytes`,
  ].filter(Boolean);
  if (bad.length) (console.error(`measure --check failed:\n- ${bad.join('\n- ')}`), process.exit(1));
  console.error('measure --check ok');
}
