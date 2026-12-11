# @meloduo/mcp

A free browser DAW you share with your AI agent. One click undoes its whole turn.

![Meloduo: notes written by an AI agent, the reason for each edit and an Undo turn button](https://meloduo.github.io/og.png)

The MCP bridge for [Meloduo](https://meloduo.github.io). Your agent writes notes, shapes sounds and mixes in the project open in your browser tab, and says why for each edit. [Open the app](https://meloduo.github.io/app/) · [Skills and guides](https://github.com/meloduo/meloduo-agent)

## Getting started

You need Node.js 20 or newer, a desktop browser and an MCP client (an AI app that can call tools). We test with Claude Code, which runs in a terminal, and Cline, a VS Code extension. Other clients may work but are untested.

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
3. Open [meloduo.github.io/app](https://meloduo.github.io/app/) and click **Connect an AI** in the agent panel on the right, or on the start screen, then pick your app (for example Claude Code). If the browser asks to access devices on your local network, click **Allow**: the bridge runs on your computer. The panel goes from "Bridge offline" to "No agent connected" to "Connected" within a few seconds.
4. Click once anywhere in the tab. The browser blocks sound until you do.
5. Ask your agent "What is in my project?". It should name your tempo and channels. Then ask for a four-bar drum loop: the notes appear in your project, each edit with its reason.

**Undo turn** on the agent's card in the panel undoes its whole turn. Ctrl+Z undoes one call.

Other clients take the same command as a stdio server (untested):

| Client | Setup |
|---|---|
| Cursor | `~/.cursor/mcp.json`: `{ "mcpServers": { "meloduo": { "command": "npx", "args": ["-y", "@meloduo/mcp"] } } }` |
| VS Code | `.vscode/mcp.json`: `{ "servers": { "meloduo": { "type": "stdio", "command": "npx", "args": ["-y", "@meloduo/mcp"] } } }` |
| Codex | `~/.codex/config.toml`: `[mcp_servers.meloduo]`, `command = "npx"`, `args = ["-y", "@meloduo/mcp"]` |

### Troubleshooting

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

## Guides and skills

The bridge has its own read-only tool, `get_guide`, that serves the producer [guides](https://github.com/meloduo/meloduo-agent/tree/main/guides) and works without a tab. For the full producer workflow, add the [skills](https://github.com/meloduo/meloduo-agent/tree/main/skills) to your client.

## Commands and settings

- `npx @meloduo/mcp stop` stops the shared bridge. With a custom port, set it for this command too: `MELODUO_PORT=8788 npx @meloduo/mcp stop` in bash, `$env:MELODUO_PORT=8788; npx @meloduo/mcp stop` in PowerShell.
- `MELODUO_PORT`: the port, 8787 by default. Set the same port in the app's Settings.
- `MELODUO_ORIGINS`: more app origins allowed to connect as tabs, comma-separated.
- `MELODUO_TOOLS=compact`: short tool descriptions (first sentence, no parameter notes), about half the tokens per request. It takes effect in the next client session without a bridge restart.

## How it works and what stays local

Each MCP session starts a small stdio proxy. The proxies share one bridge process per machine on `127.0.0.1:8787`. The Meloduo tab connects to it and sends its tool list, so the tools always match the app version you have open. The bridge listens only on your computer, accepts tabs only from the Meloduo app's origin (plus `MELODUO_ORIGINS`), holds no project data and sends nothing anywhere else.

## License

MIT. Source and issues: [github.com/meloduo/meloduo-agent](https://github.com/meloduo/meloduo-agent).
