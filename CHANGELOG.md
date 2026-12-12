# Changelog

Changes of the `@meloduo/mcp` bridge, the guides and the skills. The tool list comes from the open Meloduo tab, so new studio features need no bridge update; their guides do.

## 0.4.4 (2026-12-12)

- Tab reconnect grace: any call within 10 s of a tab drop waits up to 5 s for the tab (not only a pinned one); the "No Meloduo tab is open" error now says the tab may be reloading.
- Router: load the row's guides before the first edit in every mode, a vague request included; one new routing eval.
- Guides `craft-remix`, `tool-sampler`, `craft-engine-limits`: detected tempo, key and first beat (`samples[].detected`) and the new warp default.
- Plugin freshness: `check-guides` fails when the plugin and package versions differ; README gives the plugin update commands.
- Routing evals: a label rule; 13 dev labels corrected by it (labels, not the skills, caused most first-run misses); router hands a remix to `meloduo-produce`; `--context` run; a second blind holdout of 15 requests.
- `pnpm eval-routing`: a live routing eval through the Claude Code CLI (skill pick, router hop, guide pick; accuracy, recall, precision). `check-evals` also checks the structure of `evals/routing-holdout.json` when it exists.
- Security: `/agent` needs a per-run secret token. The daemon writes it to `~/.cache/meloduo/agent-<port>.token` (mode `0o600`); the proxy and `meloduo-mcp stop` send it in the `x-meloduo-token` header. The tool cache is written with mode `0o600`. Proxies older than this release cannot connect to a newer daemon. After updating, run `npx @meloduo/mcp stop` (the new `stop` also works on an old daemon), then start new sessions. A new proxy works with an old daemon, which keeps no token check until you stop it.
- Spectrograms: the bridge passes the images of a result to the agent as MCP image content; new guide `tool-spectrogram`.
- Tool hints (`readOnlyHint`, `destructiveHint`, `openWorldHint`) and a short `title` now pass through the bridge, checked by type. This updates the 0.4.2 statement that only `name`, `description` and `inputSchema` reach the agent.
- `get_guide`: the `section` error and description no longer suggest a "Check" heading.
- `pnpm measure` (tool list, guides and annotation sizes), `pnpm session-stats` (aggregates of a recorded Claude Code session) and `evals/BENCHMARKS.md` with the numbers; `docs/DESIGN.md` and a threat model in `SECURITY.md`. `compactTool` and the bridge tools moved to `compact.ts` and `bridge-tools.ts`. `list_tabs`, `use_tab` and `get_guide` now carry annotations, and the text of the render timeout error changed.
- README and listing texts rewritten; `SECURITY.md` added.

## 0.4.3 (2026-12-10)

- Sound by code: guide `tool-render-sound` and recipes in `tool-render-sound-recipes` for the `render_sound` tool (result fields, errors, re-render into the same sample with `sampleId`).
- 808: new presence and drive ranges, 20 presets; new guide `craft-808-phone` (the Harmonics knob, `phoneLu` in `render_preview`, parallel saturation, octave layers) so an 808 is heard on a phone.
- Guitar: lead guides use the Solo lead rig with no gate; vibrato, legato hammer-ons and `@bend` notes; `compare_sounds` plays a guitar preset through its own rig.
- Synth: drive holds its level (`driveComp`), the Analog params (`analog`, `sat`, `resoSat`), `velBright`, a preset change brings its own chain; chorus mode Rotary for organs.

## 0.4.2 (2026-12-07)

- Router skill trimmed from 14.9 to 11 KB: game rows merged, "Style against the engine" moved to `craft-engine-limits`, vague sound words to `craft-feedback`, repeated rules cut.
- Security: `@modelcontextprotocol/sdk` 1.32.2 and `ws` 8.23.1 close the advisories a scanner listed for 0.3.3 (request size and memory limits, OAuth and redirect issues, ws memory exhaustion).
- Security: the bridge refuses a tab without a known Origin (a browser always sends one); before, a connection without Origin counted as a tab.
- Security: the tool cache moved from the shared temp folder to `~/.cache/meloduo`, and only `name`, `description` and `inputSchema` of each tab tool reach the agent.
- The bridge reports its version from `package.json` (it said 0.3.2).
- The READMEs are shorter: repeated lines cut, troubleshooting ordered by the message you see.

## 0.4.1 (2026-12-07)

- The bridge can send short tool descriptions: set `MELODUO_TOOLS=compact` for the first sentence of each description and no parameter notes (about 13.6K tokens instead of 23.5K per request). Ranges, presets and notes stay in the get_* tools; the new `get_guitar` gives the guitar ones.
- Preset review: the guides name the new and renamed synth, guitar and plugin presets (Acid slide merged into Acid, Chip arp is Fast chip arp, Wind is Noise bed, Table lead is Harmonic lead, Hoover is Lead/Rave, delay Guitar eighth is Guitar dotted eighth).
- Acid 303 recipe in `role-mid-bass` (register, filter, accents, slides, stem signs); acid house in `genre-house`.
- The delivery report lists every warning skipped with `skipWarnings`.

## 0.4.0 (2026-12-05)

- A Claude Code plugin with roles: `/meloduo:track`, `/meloduo:next`, `/meloduo:review` and four read-only reviewer subagents (producer, arranger, mix, master) that review in a fresh context, on Opus by default (set another model when the track was made on Opus). Install from this repository as a plugin marketplace.
- Continuing a track: the project `notes` hold a short Checkpoint (stage, next step, open questions, latest decisions, no id lists; `craft-checkpoint`), the stage is read from the project itself (`craft-stage-detect`), and the router answers "what next".
- User notes become checked actions (`craft-feedback`): a time is turned into a bar, the words are tested against render numbers (level, tone, velocity, contrast), and the change is proven by a re-render; a change under about 1 LU is called small.
- Every stage guide ends with how to verify it by a tool, and the balance stage has a render budget.
- The track card has Keep and Avoid lines and marks where each line came from; a vague request gets two or three pitches; the report gives up to three listening places with bars and ends by saying nobody has listened yet.
- The produce skill loads the delivery report, candidates, avoid-typical and reference guides when they apply, and compares the hook sound even on the short path.
- Fixes: trap preset names, the kick and 808 advice in `genre-trap`, a slide on the last note of a pattern.
- Masking: `render_preview` gives each lead or hook line a `heardPct` and warns `masked` with who covers it and where; the balance stage, the pop-punk genre and the lead guitar guides use it, and a pop-punk chorus plays one line at a time.
- Impact boom is no longer the default hit on a drop in rock and pop-punk; when used, it plays the root and is checked by `shape`.
- The brief asks the purpose (a beat for sale or a vocal added later, a beat for yourself, music without a voice) and offers Inspiration with one listen after 8 bars of the chorus. Music without a voice, the default when nobody answers, has a foreground line in every section.
- Band genres set the drum group first (pop-punk and rock Levels: snare the loudest drum, cymbals for the top); a doubled guitar is one part with one high-pass; a lead is picked in the mix, not by its solo mids; the hook carrier never stays the first preset, and in band genres the kit and guitars are compared with one alternative; a named reference keeps its tempo and key; an optional reference audio file can be measured; an independent review is offered at the end and runs on the user's yes.
- Checks: skill size, trigger sentence and closing section in `check-guides`; a live regression set in `evals/scenarios.json`.
- Lines are measured where they play: the balance check renders stems in every section type that has a lead or hook line, and reports the drum group by `mix.drumsLu`; in pop-punk a lead guitar gets bars of its own or leads its synth double, and a clean guitar line gets a thinner bed.
- `get_guide` never cuts a guide: what does not fit in 48 KB comes back in `later` for the next call. `compare_sounds` compares plugin variants of a channel (`effects`, such as an amp or cabinet). A line is judged buried only by the bars it plays, and Flat sections only for the whole song. The router no longer counts the guides of each designed sound toward its 4, and the drum guide takes preset names from `get_drum` per voice.
- A guitar channel automates `mute` (palm mute by section), and `add_notes` takes up to 64 patterns. The produce skill fixes or skips every `leadQuiet` and `masked` warning instead of asking the user, loads the sound design skill for the hook carrier, and writes the notes after the last edit; a part with two roles gets its level per section.
- The skills `meloduo-game-music` and `meloduo-game-sfx` are removed for now; game requests go to `meloduo-produce` or `meloduo-sound-design`, and the game guides stay.

## 0.3.3 (2026-12-03)

- Two new skills: `meloduo-game-music` (a cue sheet, a main theme, adaptive layers, seamless loops, stingers, export for game engines) and `meloduo-game-sfx` (sound effects: the synth for UI, retro, sci-fi and magic, the user's recordings in the sampler for realistic sounds; one sound heard before the rest).
- The router picks a mode (help, produce, teach, find references, copy a track to learn, fuse genres, game), reads the user's level, researches what no guide covers, and checks that the engine has a style's signature instruments before it commits to the style.
- Guides for teaching, finding references, study copies, genre fusion, game loops, adaptive layers, game themes and delivery, SFX roles, chiptune and horror ambient.
- Guides for the new OTT and Highlight plugins, `new_project`, the Flamenco kit and the güiro, `check_melody` in compound meters with `accents`, strum lines with several chords per bar, and loop seams measured as the game plays them.
- The bridge follows a session's pinned tab to the project that `new_project` opens. Server instructions mention Redo turn and `new_project`.

## 0.3.2 (2026-11-30)

- The bridge waits up to 5 s for the tab of a pinned project after a reload. The tab-closed error says the call may or may not have applied.
- Guides for guitar articulations, rhythm lines per bar, the Guitar view and rumba strum numbers.
- A mix and master method: gain staging (faders at or below 0 dB, the master strictly), the limiter last with a peak reduction of about 6 dB, loudness from a lower crest, rhythm and tone before levels, and loudness per stem in `lu`.
- Guides for the new `render_preview` warnings (`unused`, one `clash` per pair, master limiter peaks, `severalParts`, `leadQuiet`), the stable stem window and the `riff` role of `check_melody`.
- Guides for the Nylon rumba preset and the Latin kit with a rim.
- The mix skill, the produce skill and the router follow the new method.
- `get_guide` takes up to 10 topics, so the ten stage guides fit one call.
- Guides for batch calls (`add_channel` `channels`, `add_effect` `effects`, `set_automation` `lanes`, `check_melody` `checks`), `place_patterns` `sections` and the shorter `render_preview` channel rows.
- Shorter `stage-form` and `stage-fx-movement`; the router asks for `craft-engine-limits` only when needed.
- `compare_sounds` (a studio tool) gets the long render timeout; the sound design skill and guides use it.
- Guides for the new `render_preview` fields (`activePct`, `channelIds`), batch `humanize_notes`, volume lanes under `trimDb`, limiter gain at the master stage and palm mutes by section.

## 0.3.1 (2026-11-28)

- Guides and server instructions for time signatures, the tempo map, the key of a pattern, audio warp and the sample slicer.
- Guides for audio clip fades, crossfades and reverse, batch calls, note slides, loudness matching and microphone recording by the user.
- Guides use the new preset, mode and style names.
- The development bridge waits for calls in flight before it restarts.
- `mcpName` and `mcp/server.json` for the MCP Registry.

## 0.3.0 (2026-11-28)

- Guides for chorus, flanger, phaser, gate, drive, guitar amp models and rigs.
- A post-punk genre guide and fixes from live agent tests.

## 0.2.0 (2026-11-25)

- The skill library: a router and four skills, with about 100 guides served by the new tool `get_guide`.

## 0.1.3 (2026-11-23)

- Security: the bridge trusts only the published app, marks tab activity and checks tool lists.

## 0.1.2 (2026-11-23)

- npm README.

## 0.1.1 (2026-11-23)

- The proxy exits when its input closes.
