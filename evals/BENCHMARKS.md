# Benchmarks

What I measured about the bridge and the agent, how, and what the numbers do not show. Two kinds of numbers appear here:

- **Static and exact.** Characters of the tool list and the guides. Anyone reproduces them with one command.
- **Recorded sessions.** Four Claude Code sessions, one run each (n = 1 per row). They show what a run looks like. They are anecdotes, not results: no averages are given.

## Units

- **chars** is an exact count of characters in the JSON the client receives (name, description, input schema). Annotations and titles are not counted; they add about 5,500 chars to the 67 app tools.
- **≈tokens** is `chars / 4`. It is an estimate, not a tokenizer result, and always labelled so. `pnpm measure --count` can ask the Anthropic `count_tokens` endpoint (needs `ANTHROPIC_API_KEY`); I have not run it, so no counted number is published.
- **Session tokens** (input, cache read, cache write, output) are the real usage the API reported in the transcripts, not estimates. One assistant message is written to the transcript once per content block with the same usage, so the script counts each `message.id` once.
- **Cost** is tokens times list prices from [`data/prices.json`](data/prices.json) (read 2026-12-11 from the Anthropic pricing page, source URL in the file). It is an API list-price equivalent. The sessions ran in Claude Code, so nobody paid this. Batch discounts, fast mode and other surcharges are not included.

Claude Code loads MCP tool schemas on demand (it searches deferred tools), so it does not send the whole tool list on every request. The full-list numbers below are the cost for a client that sends every tool up front. For Claude Code they are an upper bound.

## Tool list size

From [`data/tools.json`](data/tools.json) (the list the app published when I took it) and the three tools the bridge adds itself. Reproduce: `cd mcp && pnpm measure`.

| | tools | full, chars | full, ≈tokens (estimate) | compact, chars | compact, ≈tokens (estimate) |
|---|---|---|---|---|---|
| App tools, before the lean-schema change ([`data/tools-before.json`](data/tools-before.json)) | 67 | 87,025 | 21,756 | 50,913 | 12,728 |
| App tools, now | 67 | 69,516 | 17,379 | 38,210 | 9,553 |
| Served by the bridge, now (adds `list_tabs`, `use_tab`, `get_guide`) | 70 | 71,329 | 17,832 | 39,050 | 9,763 |

- The lean-schema change cut the full list by 20.1 % (87,025 to 69,516). No description text changed; the tab now publishes a smaller schema and still validates the full shape. A test in the app fails its build above 70,000 chars.
- Now: descriptions are 30,867 chars, schemas 34,187; the rest is names and JSON syntax.
- `MELODUO_TOOLS=compact` keeps the first sentence of each description and drops parameter descriptions (`mcp/src/compact.ts`). It is off by default.
- Server instructions: 1,980 chars. Claude Code cuts them at 2,048, and `measure --check` fails above that.

### Largest tools (chars of the published JSON)

Median tool: 822 chars.

| tool | chars |
|---|---|
| `add_effect` | 3,077 |
| `add_notes` | 2,796 |
| `edit_clips` | 2,708 |
| `set_synth` | 2,636 |
| `set_effect` | 2,595 |
| `render_preview` | 2,405 |
| `place_audio` | 2,222 |
| `place_patterns` | 2,077 |
| `set_mix` | 2,048 |
| `compare_sounds` | 2,006 |

### Guides

132 guides in `guides/`: 466,491 chars in total, median 3,547 bytes, largest 8,176 bytes (cap 8,192, none over). They stay out of the context until the agent calls `get_guide`: up to 10 topics and 48,000 bytes per call.

### Annotations

Of the 67 app tools: 11 are `readOnlyHint: true`, 43 are `destructiveHint: true`, 24 are `destructiveHint: false`, all 67 are `openWorldHint: false`. The bridge passes these booleans through a whitelist (`clean` in `mcp/src/daemon.ts`); the tab decides the values.

## Recorded sessions

Each row is one run of one brief, not a repeat. The runs differ in brief, model and agent layout, so rows are not comparable as an experiment. Raw transcripts are private; [`data/sessions.json`](data/sessions.json) holds only the aggregates the script prints (no text, paths or ids).

| session (n = 1) | main model | agents | requests | calls to Meloduo tools | cache hit rate | output tokens | cost, API list-price equivalent |
|---|---|---|---|---|---|---|---|
| reference-study | Opus 5.5 | main + 8 subagents | 173 | 222 | 96.6 % | 108,154 | $13.93 |
| cloud-rap | Fable 5.2 | main + 1 | 37 | 73 | 95.4 % | 38,255 | $6.82 |
| model-split | Opus 5.5 | main + 8 | 164 | 253 | 95.4 % | 204,465 | $12.33 |
| pop-rap | Opus 5.5 | main only | 53 | 72 | 97.6 % | 37,137 | $4.55 |

Cache hit rate is cache read divided by (cache read + cache write + uncached input). The subagent models in reference-study and model-split are mixed (Fable, Opus, Sonnet, Haiku); per-agent numbers are in `sessions.json`. The sessions produced different things, so cost per session says little about cost per track.

### Errors

An error is a Meloduo tool result with `is_error`. Declined calls (the user said no to a permission prompt) and harness errors (not Meloduo tools) are not counted in the rate.

| session (n = 1) | error rate | classes | declined by the user | main-session render_preview, n, p50 / p95 |
|---|---|---|---|---|
| reference-study | 41 of 222 (18.5 %) | 35 busy render, 5 argument, 1 empty | 3 (2 Meloduo) | 6, 32.4 s / 35.4 s |
| cloud-rap | 0 of 73 | none | 0 | 5, 45.7 s / 106.3 s |
| model-split | 4 of 253 (1.6 %) | 4 argument | 0 | 1, 7.3 s |
| pop-rap | 1 of 72 (1.4 %) | 1 argument | 0 | 4, 36.2 s / 72.5 s |

Latency is the time from the tool call to its result. In the main session it includes time spent on permission prompts, so it is an upper bound. Percentiles over a handful of calls are rough.

### What changed between runs

Before the last run I changed the app: parallel renders now wait in a queue in the tab instead of failing with "another render is still running", and `get_project_state` can return one pattern (`patternId`). The busy-render errors went from 35 (reference-study) to 0 in the later run (pop-rap), which had no parallel agents. The largest `get_project_state` result in the main session also fell, from 25,024 to 3,824 chars; this is not attributable to the `patternId` option (the first run already used it, pop-rap never passed it) and follows the project size.

This is **not a controlled A/B**. The runs had a different brief, different models and a different agent layout. pop-rap used one agent, so it had no parallel renders, and the zero says nothing about the queue. The 35 busy-render errors came from several subagents rendering at once. The queue itself was not exercised in a live session. The queue code is in the app, not in this repository.

## Known problems these sessions showed

1. `match_loudness` is slow: p50 172 s over 5 calls in the main session of reference-study, up to 495 s for one call in a subagent of model-split.
2. `get_guide` results are large: up to 44,784 chars for one call with several topics.
3. `get_project_state` returned up to 29,916 chars (one call, model-split).
4. Parallel renders failed with a busy error (35 times, reference-study).
5. A few argument errors per session remain; the error text names the allowed values, and the agent called the tool again in most cases.

## Routing with a live model

`pnpm eval-routing` (method and limits in [README.md](README.md)). Claude Code CLI 2.1.310, k = 3 repeats, 2026-12-12, no failed calls in any run. Raw rows: [data/routing-results.json](data/routing-results.json). Dev = 58 requests in `routing.json`; holdout = 20 requests written without sight of the skill texts.

| Model | Set | Skill accuracy | Majority (95 % CI) | Router first | Guide recall | Guide precision | Skill unstable |
|---|---|---|---|---|---|---|---|
| Haiku 5.5 | dev | 0.72 | 0.72 (0.60–0.82) | 0.53 | 0.83 | 0.46 | 8 / 58 |
| Sonnet 5.5 | dev | 0.71 | 0.71 (0.58–0.81) | 0.66 | 0.92 | 0.40 | 6 / 58 |
| Opus 5.5 | dev | 0.72 | 0.72 (0.60–0.82) | 0.60 | 0.91 | 0.36 | 3 / 58 |
| Haiku 5.5 | holdout | 0.83 | 0.85 (0.64–0.95) | 0.40 | 0.84 | 0.49 | 1 / 20 |
| Sonnet 5.5 | holdout | 0.80 | 0.80 (0.58–0.92) | 0.50 | 0.88 | 0.45 | 0 / 20 |
| Opus 5.5 | holdout | 0.83 | 0.85 (0.64–0.95) | 0.40 | 0.89 | 0.37 | 1 / 20 |

The table above is the first ("cold") run with the first labels. It stays as it was.

What the first run showed: the three models made the same skill errors, so the errors came from the labels or the skill texts, not from model size. Most misses were edits of one part of an existing track ("make the chorus hit harder", "add some swing"): the router keeps them in its help mode, as its text said before the eval, while the labels expected `meloduo-produce`.

### Second round: label rule, router sentence, context

Steps, each measured alone (same cache, so unchanged prompts are not re-asked):

1. A label rule, written from the skill texts and committed before any relabel ([README.md](README.md#label-rule)). 13 dev rows changed by it: r12, r22, r23, r24, r25, r28, r35, r37, r40, r41 from `meloduo-produce` (r40 from `meloduo-mix`) to `meloduo`; r44, r47 from `meloduo` to `meloduo-produce`; r-ott from `meloduo-mix` to `meloduo-sound-design`. r40 also lost the guide `craft-loudness-lufs`, which no skill links to a section request. The 20 holdout v1 rows are frozen; h20 (fusion, labelled `meloduo`) conflicts with the rule and is kept as written.
2. One router sentence: a remix into a new genre hands off to `meloduo-produce`.
3. `--context`: the skill pick starts with "The Meloduo MCP server is connected and the user's Meloduo project is open in the browser.", as in a real session. The rows without it stay the main figure.
4. A second blind holdout, `routing-holdout-v2.json` (15 rows, written after the rule by an author who saw neither the skill texts nor the results), aimed at the cases the rule decides.

Skill accuracy, mean over 3 repeats; brackets: Wilson 95 % interval of the per-request majority vote:

| Model | Dev, cold | + labels | + router | + context | Holdout v1 (20) | Holdout v2 (15) |
|---|---|---|---|---|---|---|
| Haiku 5.5 | 0.72 | 0.82 | 0.82 (0.71–0.90) | 0.87 (0.75–0.93) | 0.87 | 0.82 |
| Sonnet 5.5 | 0.71 | 0.89 | 0.92 (0.84–0.97) | 0.93 (0.86–0.98) | 0.85 | 0.91 |
| Opus 5.5 | 0.72 | 0.91 | 0.92 (0.81–0.96) | 0.94 (0.84–0.97) | 0.85 | 0.89 |

Holdout columns are without `--context`. Guide recall with the new router: 0.84 / 0.92 / 0.93 on dev (Haiku / Sonnet / Opus), precision 0.46 / 0.38 / 0.35.

What it shows:

1. Most of the gain is the label fix (+0.10 to +0.19). It is a correction of the test, not of the product. The router sentence adds about +0.01 to +0.03, the context sentence +0.01 to +0.05.
2. With correct labels the models separate: Haiku trails Sonnet and Opus by about 0.10 on dev. On the holdouts (n = 15 and 20) the intervals overlap, so they do not confirm the gap.
3. Holdout v2, written for the hard cases, lands at 0.82 to 0.91, close to dev: the rule and the router agree on unseen requests.
4. Larger models load more expected guides and more extra ones (recall up, precision down).
5. Skill instability is low: at most 6 of 58 dev requests change their skill between repeats.

## Not measured

- Musical quality. No number here says a track is good.
- Routing in a real client session with many skills installed; the eval forces a choice among the four Meloduo skills.
- Clients other than Claude Code.
- Real token counts of the tool list (`measure --count` not run).
- Variance. Every session row is n = 1.

## Reproduce

```
cd mcp
pnpm measure                 # static sizes (add --json for the raw object)
pnpm measure --check         # checks the committed snapshot data/tools.json, not the live list; fails over the 70,000 chars budget, the 2,048 instruction cut, or a guide over 8 KB
pnpm measure --count         # real token counts, needs ANTHROPIC_API_KEY
pnpm session-stats <exported transcript folder> --label my-run
pnpm session-stats --self-check
pnpm eval-routing --models haiku,sonnet,opus --k 3 --set all   # live routing eval, needs a signed-in claude CLI
```

`session-stats` reads one exported Claude Code session folder (the main `.jsonl` and `<id>/subagents/agent-*.jsonl`) and prints an allow-listed JSON object: counts, token sums, latency and size statistics, error classes, and tool names that start with `mcp__meloduo__`. It copies no other string from the transcript except model ids and agent types. Run it on your own exports.

## Limits

- The tool snapshots are copies of what the app published on the day; a later app change makes `data/tools.json` stale until it is replaced.
- Errors are classed by text patterns; a class can be wrong when an error text changes.
- Cost uses list prices of 2026-12-11 and assumes standard speed.
- Session numbers come from one laptop and one person's briefs.
