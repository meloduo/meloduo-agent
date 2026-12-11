# Design notes

Why the bridge looks the way it does, and what I rejected. Each entry names the code that holds the decision. Sizes are characters of the published tool JSON (name, description, input schema) and come from `pnpm measure`; see [evals/BENCHMARKS.md](../evals/BENCHMARKS.md).

## How the parts connect

```mermaid
flowchart LR
  C1["MCP client A"] -- stdio --> P1["proxy (index.ts)"]
  C2["MCP client B / subagent"] -- stdio --> P2["proxy (index.ts)"]
  P1 -- "ws /agent, no Origin" --> D["daemon (daemon.ts), 127.0.0.1:8787"]
  P2 -- "ws /agent, no Origin" --> D
  D -- "ws, Origin allow-list" --> T["Meloduo tab (the DAW)"]
  T -- "tool list + results" --> D
  D --- G["guides/*.md (guides.ts)"]
  D --- K[("tool cache: ~/.cache/meloduo")]
```

## Decisions

**The bridge holds no tool code.** The tab owns every tool and sends its JSON Schema to the daemon (`takeTools` in `daemon.ts`); the daemon only forwards calls. Rejected: shipping the tool definitions in the npm package. The app and the package would drift apart, and every app change would need a package release. Cost: the daemon must treat the tool list as untrusted input, so it checks it (`isTool`, `clean`; see SECURITY.md). A cache file (`readCache`) lets a session that starts before the tab still see the last known list.

**One daemon, thin stdio proxies.** Each MCP client starts a small proxy (`index.ts`); the first one spawns a detached daemon (`spawnDaemon`) that all proxies share. Several sessions and subagents then talk to one tab through one port. A second daemon exits quietly when the port is busy (`wss.on('error')`), and the daemon closes after 15 minutes without sessions (`armIdle`). Rejected: one server process per session, which would fight over the port and the tab.

**Lean published schema, full check at the boundary.** (App-side, not in this repo.) The tab publishes a smaller JSON Schema than it validates (no `$schema`, `additionalProperties`, length caps, `baseRevision`) and still checks the full shape on every call; errors name the allowed values and the next step. This took the 67 app tools from 87,025 to 69,516 chars (20.1 %) with no description text changed, and a test in the app fails its build at 70,000. Rejected: a lean schema that is also lean in validation. Loose input is where an agent learns to guess.

**`why` on every edit.** Every edit tool takes one sentence with the reason (`INSTRUCTIONS` in `bridge-tools.ts`). The user sees it next to the call in the app. It costs tokens on every call, and I keep it: it is the main way a person follows an agent that edits their project.

**Calls are all or nothing; the user can undo a whole turn.** A call either applies fully or not at all, and the app groups one agent turn so one click undoes it (`INSTRUCTIONS` in `bridge-tools.ts`). Rejected: partial success with a list of failures. It leaves the project in a state the agent has to repair.

**A session guard instead of `baseRevision`.** (App-side, not in this repo; the bridge only passes a session id.) If the user changed the project since the agent's last call, the result says so (`changedSinceYourLastCall`) and the next edit is rejected once with the list (`STALE_EDIT`). The tab tracks what each MCP session has seen; the daemon passes a session id per proxy (`sid` in `callTab`). `baseRevision` still works but is not advertised: passing it skips the session guard and switches to an exact-revision match, so the friendlier guard stays the default.

**Knowledge lives in guides, not in tool descriptions.** There are 132 guides (`guides/`), loaded on demand with `get_guide`: up to 10 per call, 48,000 bytes per call (`MAX_TOPICS`, `MAX_BYTES` in `guides.ts`), and 8 KB per guide (`check-guides.ts`). A guide that does not fit is left out and named in `later`; ask for it in the next call. It is never cut. Rejected: long descriptions. Clients cut a description past 2,048 characters, and a list that is read on every request should say what a tool does, not how to make music.

**Numbers instead of ears.** The agent cannot hear. `render_preview` renders offline and returns loudness, peaks, spectrum bands and warnings with the next step; `compare_sounds` renders candidates for one channel without changing the project. The agent decides by numbers, edits, and renders again. Renders get a longer timeout (600 s against 120 s; `RENDER_TOOLS`, `timeoutOf` in `daemon.ts`), and a call that times out is cancelled in the tab, so a retry does not start a second render on top of the first (`callTab`).

**Renders queue in the tab.** In one recorded session, parallel render calls from several subagents were refused with "another render is still running" (35 times). The app now queues them in the tab (app-side, not in this repo). The one later recorded session used a single agent, so it had no parallel renders: the queue is not observed in a live session yet (see [evals/BENCHMARKS.md](../evals/BENCHMARKS.md)). The bridge side is the long render timeout and the cancel on timeout above.

**Annotations and titles pass an allow-list.** The tab may send `readOnlyHint`, `destructiveHint`, `openWorldHint` (booleans only) and a short plain `title`; the daemon drops everything else (`clean`). Booleans add no text in front of the model, so they are safe to forward. Of the 67 app tools, 11 are read-only and 43 are marked destructive; the tab decides the marks, the bridge only passes them. Rejected: `idempotentHint` (many judgement calls, no known client uses it) and `outputSchema` (results vary by option, and a schema would cost tokens on every list).

**A compact mode for small contexts.** `MELODUO_TOOLS=compact` serves the first sentence of each description and no parameter descriptions (`compactTool` in `compact.ts`): 69,516 chars become 38,210. It is off by default: the full text is the tested one.

## Rejected

| Idea | Why not |
|---|---|
| A 12K-token target for the full list | Reaching it needs many description rewrites, tool merges and loose schemas. A rewrite can cost more in wrong calls than it saves. The target is now a hard bound of 70,000 chars, lowered only after an agent test. |
| Nothing, or a named pipe, instead of a token file for `/agent` | Nothing leaves other OS users and any local process in control of every tool. A named pipe or Unix socket would need a second transport on Windows and Linux and a changed tab path. A token file in the per-user cache folder is about 20 lines on the existing WebSocket. Cost: a proxy older than the check cannot connect. |
| Merging the mixer tools into one | Existing skills, guides and users' memory use the current names. A merge saves tokens once and costs every client a relearn. |
| Loose schemas for EQ bands | At call time the schema is the only place the band shape is visible. |
| `outputSchema` | See above. |
| `idempotentHint` | See above. |
| A metrics mode in the daemon | Claude Code transcripts already hold the data (`pnpm session-stats`). Add it only when a client that has no transcript must be measured. |
