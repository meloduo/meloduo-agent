// Checks guides/ and skills/ (frontmatter, sizes, links, aliases) and every public .md for private text.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ALIASES } from './guides.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const MAX_GUIDE = 8192;
const MAX_SKILL = 16384;
const WARN_SKILL = 12288;
const ID = /\b(?:stage|role|genre|tool|craft)-[a-z0-9]+(?:-[a-z0-9]+)*\b/g;
const LEAK = /mini-daw|reports\/|PLAN\.md|C:\\Users|\/Users\/|Acer|IShmelS|MELODUO_BRIEF|docs\/archive|docs\/superpowers/;
const PRIVATE = new RegExp(LEAK.source + '|[\\u0400-\\u04FF]');

const errors: string[] = [];
const guides = new Map<string, string>();
const read = (p: string) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
for (const f of readdirSync(root + 'guides').filter((f) => f.endsWith('.md'))) guides.set(f.slice(0, -3), read(root + 'guides/' + f));
const skills = new Map<string, string>();
for (const d of readdirSync(root + 'skills')) skills.set(d, read(`${root}skills/${d}/SKILL.md`));

function check(file: string, name: string, text: string) {
  const fm = /^---\nname: (.+)\ndescription: (.+)\n---\n/.exec(text.replace(/\r\n/g, '\n'));
  if (!fm) errors.push(`${file}: frontmatter must be name and description, one line each`);
  else if (fm[1] !== name) errors.push(`${file}: name "${fm[1]}" differs from the file name`);
  for (const id of new Set(text.match(ID) ?? [])) if (!guides.has(id)) errors.push(`${file}: links to missing guide ${id}`);
  const bad = PRIVATE.exec(text);
  if (bad) errors.push(`${file}: private or non-English text "${bad[0]}"`);
}
for (const [id, text] of guides) {
  check(`guides/${id}.md`, id, text);
  if (Buffer.byteLength(text) > MAX_GUIDE) errors.push(`guides/${id}.md: ${Buffer.byteLength(text)} bytes, split it (max ${MAX_GUIDE})`);
  if (!/\n## Related\n+`/.test(text)) errors.push(`guides/${id}.md: no Related section`);
}
for (const [id, text] of skills) {
  const file = `skills/${id}/SKILL.md`;
  check(file, id, text);
  const size = Buffer.byteLength(text);
  if (size > MAX_SKILL) errors.push(`${file}: ${size} bytes, move detail into a guide (max ${MAX_SKILL})`);
  else if (size > WARN_SKILL) console.error(`warning: ${file} is ${size} bytes (warn over ${WARN_SKILL}, max ${MAX_SKILL})`);
  if (!/^description: .*\bUse (?:when|from)\b/m.test(text)) errors.push(`${file}: description needs a "Use when ..." (or "Use from ...") trigger sentence`);
  // The router only routes; every other skill must end with a report or self-check section.
  if (id !== 'meloduo' && !/^#+ .*(?:report|check yourself)/im.test(text)) errors.push(`${file}: no heading with "Report", "Before the report" or "Check yourself"; add the closing section`);
}
for (const [alias, id] of Object.entries(ALIASES)) if (!guides.has(id)) errors.push(`mcp/src/guides.ts: alias "${alias}" points to missing guide ${id}`);
// Plugin files and evals are public too; evals may hold non-English requests, so only leaks count there.
const inDir = (d: string, ext: string) => readdirSync(root + d).filter((f) => f.endsWith(ext)).map((f) => `${d}/${f}`);
for (const f of ['CHANGELOG.md', ...inDir('agents', '.md'), ...inDir('commands', '.md'), ...inDir('.claude-plugin', '.json'), ...inDir('evals', '.json'), ...inDir('evals', '.md')]) {
  const bad = (f.startsWith('evals/') ? LEAK : PRIVATE).exec(read(root + f));
  if (bad) errors.push(`${f}: private or non-English text "${bad[0]}"`);
}
for (const f of ['README.md', 'AGENTS.md', 'mcp/README.md']) {
  const bad = PRIVATE.exec(read(root + f));
  if (bad) errors.push(`${f}: private or non-English text "${bad[0]}"`);
}

const pluginVersion = JSON.parse(read(root + '.claude-plugin/plugin.json')).version;
const pkgVersion = JSON.parse(read(root + 'mcp/package.json')).version;
if (pluginVersion !== pkgVersion) errors.push(`.claude-plugin/plugin.json version ${pluginVersion} differs from mcp/package.json ${pkgVersion}`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.error(`guides ok: ${guides.size} guides, ${skills.size} skills`);
