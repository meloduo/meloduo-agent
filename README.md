# Meloduo agent bridge and skills

A free browser DAW you share with your AI agent. One click undoes its whole turn.

[![Meloduo: notes written by an AI agent, the reason for each edit and an Undo turn button](https://meloduo.github.io/og.png)](https://meloduo.github.io)

[Open the app](https://meloduo.github.io/app/) · [Website and demo](https://meloduo.github.io) · [npm](https://www.npmjs.com/package/@meloduo/mcp) · [Changelog](CHANGELOG.md)

## What it is

- [Meloduo](https://meloduo.github.io) is a music studio in your browser: channel rack, piano roll, playlist and mixer. Free, no account.
- This repository connects your AI app to it over MCP. The agent edits the project open in your tab, and you see each edit with its reason.
- It also holds producer skills and more than 100 short guides, so the agent works like a producer.

## Quick start

You need Node.js 20 or newer, Chrome or Edge on a computer, and an MCP client.

1. Add the bridge to your client, then start a new session:
   ```
   claude mcp add meloduo -- npx -y @meloduo/mcp
   ```
   Other clients: see [Clients](#clients). The first start downloads the package and can take a minute.
2. Open [meloduo.github.io/app](https://meloduo.github.io/app/) and click **Connect an AI** in the agent panel on the right, then pick your app (for example Claude Code). If the browser asks to access devices on your local network, click **Allow**: the bridge runs on your computer. Then click once anywhere in the tab, so the browser allows sound.
3. Ask your agent "What is in my project?", then "Make a four-bar drum loop." The notes appear in your tab, each edit with its reason.

No MCP client? The app has its own chat: use your key from OpenRouter, Anthropic, OpenAI or Google, or a local model in Ollama.

## Clients

| Client | Status | Setup |
|---|---|---|
| Claude Code | tested | `claude mcp add meloduo -- npx -y @meloduo/mcp` |
| Cline | tested | `cline_mcp_settings.json`: `{ "mcpServers": { "meloduo": { "command": "npx", "args": ["-y", "@meloduo/mcp"] } } }` |
| Cursor | untested | `~/.cursor/mcp.json`: same as Cline |
| VS Code | untested | `.vscode/mcp.json`: `{ "servers": { "meloduo": { "type": "stdio", "command": "npx", "args": ["-y", "@meloduo/mcp"] } } }` |
| Codex | untested | `~/.codex/config.toml`: `[mcp_servers.meloduo]`, `command = "npx"`, `args = ["-y", "@meloduo/mcp"]` |

On native Windows, if the client cannot start the server, use `cmd /c npx -y @meloduo/mcp`.

## What the agent can do

- Write and edit notes, patterns, drums, chords and the arrangement.
- Design sounds: synth, 808, guitar, drums, sampler and effects.
- Mix and master: levels, EQ, compression, buses, automation, loudness.
- Listen by numbers: it renders the track and reads loudness, peaks, spectrum and warnings.

The agent gets more than 60 tools. The tool list comes from the open tab, so it always matches your app version.

## Measured

- The 67 app tools take 69,516 characters (a test in the app fails above 70,000); the bridge adds 3 tools (71,329 in all, ≈17,800 tokens, estimate). `MELODUO_TOOLS=compact` takes 39,050. Characters count name, description and input schema; annotations and titles add about 5,500.
- A lean-schema change cut the list by 20.1 % (87,025 to 69,516 characters) with no description changed.
- 132 guides (466,491 characters) stay out of the context until the agent asks for them, up to 10 per call.
- A live routing eval (93 requests in three sets, two written blind, 3 repeats, Haiku, Sonnet and Opus through the Claude Code CLI) picks the expected skill in 0.82 to 0.94 of cases on dev and 0.82 to 0.91 on the blind sets. The first run found wrong labels, not wrong routing; the fix and each step are measured apart.
- In 4 recorded sessions (one run each, anecdotal) the cache hit rate was 95 to 98 % and 72 to 253 Meloduo tool calls per session.

Method, per-tool sizes, errors, limits and what is not measured: [evals/BENCHMARKS.md](evals/BENCHMARKS.md). Design decisions and rejected options: [docs/DESIGN.md](docs/DESIGN.md).

## Safety

- **Undo turn** on the agent's card undoes the agent's whole turn. **Redo turn** brings it back. Ctrl+Z undoes one call.
- If you edit while the agent works, it sees your change and keeps it.
- The bridge listens only on `127.0.0.1`, accepts tabs only from the Meloduo app's origin, holds no project data and sends nothing anywhere else. Projects stay in your browser.

## What is in this repository

- `mcp/`: the MCP bridge (`@meloduo/mcp` on npm).
- `skills/`: four agent skills in the `SKILL.md` format. `meloduo` is the entry point and routes a request; `meloduo-produce` takes an idea to a mastered track in ten stages; `meloduo-sound-design` designs sounds instead of trusting presets; `meloduo-mix` mixes and masters.
- `guides/`: over 100 short producer guides on stages, sound roles, genres, studio tools and craft. The skills load them one topic at a time.
- `agents/`, `commands/`: reviewer agents and commands of the Claude Code plugin.
- `evals/`: checks for the skills.

## Troubleshooting

- The panel stays on "Bridge offline" although the bridge runs: the browser may have blocked access to your local network. Open the site settings of the page (the icon left of the address), allow the local network permission, and reload.
- "Bridge offline": the bridge is not running. Start a new client session and check that the client lists the `meloduo` server (Claude Code: `claude mcp list`).
- "No agent connected": the bridge runs, but no client session is attached. Start a new session.
- "No Meloduo tab is open": open the app, click **Connect an AI** and pick your app.
- "Tab did not answer in time": keep the tab open and visible, and ask the agent to retry with a shorter bar range.
- Port 8787 is busy: set `MELODUO_PORT` for the server (Claude Code: `claude mcp add meloduo -e MELODUO_PORT=8788 -- npx -y @meloduo/mcp`; Cline: add `"env": { "MELODUO_PORT": "8788" }` to the server), set the same port in the app's Settings, and start a new session.
- Two Meloduo tabs are open: the agent works on the latest one. Close the others, or ask the agent to use `list_tabs` and `use_tab`.
- The app runs from a dev server or another address: the bridge refuses unknown origins. Add yours with `MELODUO_ORIGINS=http://localhost:5173`, set like the port above. The bridge reads it only at start, so run `npx @meloduo/mcp stop` and start a new session.
- No sound: click once in the tab.
- The tool list looks old after an app update: reload the tab.
- The bridge is stuck: run `npx @meloduo/mcp stop` and start a new session.

The log is `meloduo-bridge.log` in the system temp folder.

## Commands and settings

- `npx @meloduo/mcp stop` stops the shared bridge. With a custom port, set it for this command too: `MELODUO_PORT=8788 npx @meloduo/mcp stop` in bash, `$env:MELODUO_PORT=8788; npx @meloduo/mcp stop` in PowerShell.
- `MELODUO_PORT`: the port, 8787 by default.
- `MELODUO_ORIGINS`: more app origins allowed to connect as tabs, comma-separated.
- `MELODUO_TOOLS=compact`: short tool descriptions (first sentence, no parameter notes), about half the tokens per request. Useful for clients that send every tool each time. It takes effect in the next client session without a bridge restart.

## Skills

Copy the four folders in `skills/` into your client's skills folder. The skills load guides with the bridge tool `get_guide`; without it they read `../../guides/<id>.md` or fetch the guide from GitHub. A client without skill support can load `skills/meloduo/SKILL.md` as instructions.

## Claude Code plugin

The plugin adds three commands and four reviewer agents to Claude Code. Add the MCP server as `meloduo` first, then install:

```
/plugin marketplace add meloduo/meloduo-agent
/plugin install meloduo@meloduo
```

From a terminal: `claude plugin marketplace add meloduo/meloduo-agent`, then `claude plugin install meloduo@meloduo`.

To update: `claude plugin marketplace update meloduo`, then `claude plugin update meloduo@meloduo` (restart Claude Code), or turn on auto-update in `/plugin` > Marketplaces. Use the plugin or a copied `skills/` folder, not both: both list, as `meloduo` and `meloduo:meloduo`.

- `/meloduo:track <idea>` starts or continues a track with the `meloduo` skill.
- `/meloduo:next` shows where the track stands and the next step. It edits nothing until you agree.
- `/meloduo:review [roles]` runs the reviewers for the current stage, merges their notes and applies the ones you pick.

The reviewers are `producer-review`, `arranger-review`, `mix-review` and `master-review`. They only read, measure with `render_preview`, and start in a fresh context with the project and the track card, without the conversation that made the track. They run on Opus; if you made the track on Opus, set `model` in `agents/*.md` to another model for a second opinion.

The skills and guides work in any MCP client without the plugin.

## Develop the bridge

In `mcp/`, run `pnpm install` and point your client at the source: `{ "command": "node", "args": ["<path>/mcp/node_modules/tsx/dist/cli.mjs", "<path>/mcp/src/index.ts"] }`. From source, the daemon restarts when a `.ts` file changes.

- `pnpm smoke` tests the bridge end to end with a fake tab on port 8788. `MELODUO_SMOKE_ENTRY=<path>/dist/index.js pnpm smoke` tests a built package.
- `pnpm build` writes `dist/`. `npm publish` runs the type check and the build first.
- After `npm publish`, run the "Publish to MCP Registry" workflow on GitHub. It reads the version from `mcp/package.json`.

## How it works

Each MCP session starts a thin stdio proxy (`src/index.ts`). The proxies share one daemon per machine (`src/daemon.ts`), which holds the WebSocket port and the open tabs. The bridge has no project state and no tool code: each tab sends its tools as JSON Schema, checks the arguments and runs the calls, so the tool list always matches the app version you have open.

## License

MIT, see [LICENSE](LICENSE). It covers the bridge, the skills and the guides in this repository, not the Meloduo app.
