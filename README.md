# meloduo-agent

Let an AI agent edit the project open in Meloduo, a browser DAW. You see every edit in your tab, and one button undoes the agent's whole turn.

- `mcp/`: the MCP bridge (`@meloduo/mcp` on npm).
- `skills/`: four agent skills in the `SKILL.md` format. `meloduo` is the entry point and routes a request; `meloduo-produce` takes an idea to a mastered track in ten stages; `meloduo-sound-design` designs sounds instead of trusting presets; `meloduo-mix` mixes and masters.
- `guides/`: over 100 short producer guides on stages, sound roles, genres, studio tools and craft. The skills load them one topic at a time.

## Getting started

You need Node.js 20 or newer, a desktop browser and an MCP client (an AI app that can call tools). We test with Claude Code, which runs in a terminal, and Cline, a VS Code extension. Cursor, VS Code and Codex take the same command but are untested; their setup is in `mcp/README.md` and at https://meloduo.github.io/#setup.

1. Add the bridge to your client.
   - Claude Code:
     ```
     claude mcp add meloduo -- npx -y @meloduo/mcp
     ```
   - Cline: in the MCP Servers panel, choose Configure MCP Servers, add this to `cline_mcp_settings.json` and save:
     ```json
     { "mcpServers": { "meloduo": { "command": "npx", "args": ["-y", "@meloduo/mcp"] } } }
     ```
   - On native Windows, if the client cannot start the server, use `cmd /c npx` instead of `npx`: `claude mcp add meloduo -- cmd /c npx -y @meloduo/mcp`, or in Cline `"command": "cmd", "args": ["/c", "npx", "-y", "@meloduo/mcp"]`.
2. Start a new session in your client (in Claude Code, quit and run `claude` again). The client starts the bridge. The first start downloads the package and can take a minute.
3. Open [meloduo.github.io/app](https://meloduo.github.io/app/) and click **Connect agent** in the agent panel on the right, or on the start screen. The panel goes from "Bridge offline" to "No agent connected" to "Connected" within a few seconds.
4. Click once anywhere in the tab. The browser blocks sound until you do.
5. Ask your agent "What is in my project?". It should name your tempo and channels. Then ask for a four-bar drum loop: the notes appear in your project, each edit with its reason.

**Undo turn** on the agent's card in the panel undoes its whole turn. Ctrl+Z undoes one call.

### Troubleshooting

- "Bridge offline": the bridge is not running. Start a new client session and check that the client lists the `meloduo` server (Claude Code: `claude mcp list`).
- "No agent connected": the bridge runs, but no client session is attached. Start a new session.
- "No Meloduo tab is open": open the app and click **Connect agent**.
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
