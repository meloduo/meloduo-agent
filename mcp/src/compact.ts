import type { Tool } from '@modelcontextprotocol/sdk/types.js';

// MELODUO_TOOLS=compact: first sentence of each description, no parameter descriptions (about half the tokens).
// shortcut: a copy of compactTool in meloduo/apps/web/src/chat/budget.ts, change both together.
export function compactSchema(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(compactSchema);
  if (!node || typeof node !== 'object') return node;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(node)) {
    if (k === 'description' && typeof v === 'string') continue;
    out[k] = k === 'properties' && v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([n, s]) => [n, compactSchema(s)])) : compactSchema(v);
  }
  return out;
}
export const compactTool = (t: Tool): Tool => ({ ...t, description: t.description?.split(/(?<=\.)\s/).filter((x, i) => i === 0 || /\bget_\w+/.test(x)).join(' '), inputSchema: compactSchema(t.inputSchema) as Tool['inputSchema'] });
