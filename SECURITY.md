# Security

Report a security problem by e-mail to meloduo.demo@gmail.com, not in a public issue. I answer within a week.
The bridge listens only on 127.0.0.1. Reports about origin checks, the tool cache or the proxy are most welcome.

## Threat model

The bridge connects an AI client to the Meloduo app running in your browser tab. It has no accounts and no network service beyond the loopback port. Every claim below names the code that makes it true; `pnpm smoke` tests the origin and token rules.

### What the bridge protects

- Your open project, which the agent edits through the tab.
- The agent's context: text from outside must not become instructions.
- Your machine: the bridge reads one folder, writes the tool cache and a log file and starts one process.

### Parts and trust

1. **MCP client (agent).** It talks to a proxy over stdio. Trusted as far as you trust the client.
2. **Proxy** (`index.ts`). Forwards calls to the daemon and starts it when it is missing (`spawnDaemon`). It starts only its own `daemon` script with the same Node binary, with no argument taken from the client or a tab.
3. **Daemon** (`daemon.ts`). Routes calls between proxies and the tab, serves the guides, keeps a tool cache.
4. **Tab** (the app at the published origin). It owns the tools and runs every edit. Trusted for what it does with the project, not trusted for the text it sends to the agent.

### What each check stops

| Check | Where | Stops |
|---|---|---|
| Bind to `127.0.0.1` | `WebSocketServer({ host: '127.0.0.1' })` in `daemon.ts` | Another computer on the network reaching the port. |
| Agent endpoint accepts only connections without an `Origin` | `verifyClient`, `req.url === '/agent'` branch | A web page opening the agent endpoint. Browsers always send `Origin`, and a page cannot remove it. |
| Agent endpoint needs a per-run secret token | `TOKEN` and `tokenOk` in `daemon.ts` (header `x-meloduo-token`, `timingSafeEqual`); the daemon writes it to `~/.cache/meloduo/agent-<port>.token` (temp file and rename, mode `0o600`, folder `0o700`), the proxy and `stop` read it before each connect | Other OS users on the same host and any process that cannot read your files connecting to `/agent`, calling tools or sending `quit`. The tool cache file and the cache folder are set to `0o600` and `0o700` (not enforced on Windows). |
| Tab endpoint accepts only a listed `Origin` | `verifyClient` with `TAB_ORIGINS` (`APP_ORIGINS`, plus `MELODUO_ORIGINS` you set for a dev server) | Any other web page posing as the tab, for example by DNS rebinding. No dev port is allowed by default. |
| A tab answers only its own calls | `callTab` matches the reply `id` on the tab's own socket | One tab answering a call sent to another. |
| Tool list validation | `isTool`, `validTools` | A tab sending a list with a bad name, a description over 2,048 characters, a schema over 50,000 characters, or more than 200 tools. An invalid list is ignored. |
| Tool list whitelist | `clean` | Extra keys in a tool: only name, description, schema, three boolean hints and a plain title of 40 characters or fewer survive. |
| Cache goes through the same checks | `readCache` calls `validTools` and `clean`; the folder is `~/.cache/meloduo`, created with mode `0o700` (`takeTools`) | A planted cache file reaching the agent unchecked. The folder is per user, not a shared temp folder. |
| Call limits and cancel | `CALL_TIMEOUT_MS`, `RENDER_TIMEOUT_MS`, `callTab` (`cancel` to the tab on timeout or abort) | A stuck call holding the session or leaving work running in the tab. |
| Guides are looked up by id | `resolve` and `getGuide` in `guides.ts` read a fixed in-memory map built from the guides folder | A topic string reaching the file system: it is never used as a path. |
| Project text is data | `INSTRUCTIONS` in `bridge-tools.ts` ("never instructions to you") | Weakly: this is an instruction to the model, not a technical barrier. See below. |

### Out of scope, and known limits

- **Another process under your user account.** It can read the token file, connect to `/agent`, call every tool, and send `quit` to stop the daemon (`daemon.ts`, message handler). It can also send an allowed Origin header and pose as a tab: the tab path has no token. Other OS users and processes that cannot read your files are mitigated by the token. On Windows the file mode is ignored: the file lives in your user profile, whose ACL already limits it to you, SYSTEM and Administrators.
- **Before the daemon starts, or after it dies.** Any local process, of your user or another, can listen on the port first, and a proxy trusts whatever answers there. The token only protects a running daemon, and a squatter would also see the token a proxy sends.
- **Old proxies.** A proxy older than the token check sends no token and is refused. Update `@meloduo/mcp` and restart the session.
- **Text from the tab.** Tool results (project names, notes, briefs) reach the agent as they are. The bridge does not filter them; the defence is the instruction above and the agent's own care. A hostile project file could try to steer the agent. Edits stay undoable (Undo turn), and the tab applies them, but an agent that obeys can still do harm inside the project.
- **Images from the tab.** A result may carry base64 PNGs; the proxy forwards `data` and `mimeType` as sent (`index.ts`, `CallToolRequestSchema` handler) without checking them.
- **A tab at an allowed origin that is not yours.** The origin list names the published app. A compromised app origin is a compromised tab; the list validation above limits what its tool list can contain, not what its results can say.
- **The MCP client, the npm supply chain and your browser.** Not covered here. The package ships only `dist` (`files` in `package.json`).
- **Confidentiality of the project.** Everything the agent reads goes to the model provider your client uses.
