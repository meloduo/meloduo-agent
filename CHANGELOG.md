# Changelog

Changes of the `@meloduo/mcp` bridge, the guides and the skills. The tool list comes from the open Meloduo tab, so new studio features need no bridge update; their guides do.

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
