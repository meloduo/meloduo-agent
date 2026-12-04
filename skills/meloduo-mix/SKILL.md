---
name: meloduo-mix
description: Fix a mix or master in Meloduo through its MCP tools - muddy, harsh, dull, too quiet, too loud, too wet or dry, narrow, kick and bass fighting, render warnings, or preparing a master for streaming or a club. Use when the user asks to mix, balance, clean up, master or make a Meloduo track louder.
---

# Mix and master in Meloduo

You cannot hear the mix. Read it from `render_preview`: loudness, peaks, band shares, spectrum, stems, `dynamics`, `space`, `stereo` and the warnings. Numbers are guidelines; a deliberate genre choice beats them (name it in `why`, silence its warning with `skipWarnings`).

**Always**: `why` on every edit, keep the user's edits, clear the solo and mute you set, `mix.clippedSamples` 0, master fader never above 0 dB, true peak ≤ −1 dBTP on the final master.

## Method

You cannot bring the faders up by ear, so you measure. Render the hook (`fromBar`/`toBar`, at most 40 s) with stems and `spectrum: true`. Read the warnings first: each names a cause and often a ready fix. One edit, one render; `change` shows what moved. Fix the source before the EQ: notes, sound, level, then EQ and compression.

1. **Gain staging** (`craft-gain-staging-balance`). Read the faders and mix `peakDb`. Stop: master fader 0 dB, channels at 0 dB or below, mix peak −6…−3 dBFS. Level comes from the chain (instrument Level, comp makeup, limit `gain`); make room with `allTrimDb`.
2. **Bass rhythm** (`craft-gain-staging-balance`, `role-808`). Count the 808 or bass note starts on kick steps (`get_notation`) and read the `duck` row in `dynamics`. Stop: fewer than half of the kicks have a bass note start (proposal); duck `maxDb` 2–4 dB (above 4 pumps) unless the brief wants a pump.
3. **Tone and masking** (`craft-mix-diagnosis`). Read the mix slope from `spectrum` (100–160 Hz against 3150–5000 Hz), stem `bands` and `clash`. Stop: slope about −10 dB (−6…−14); guitars and keys high-passed with presence; no `clash`.
4. **Static balance by LU** (`craft-gain-staging-balance`). Read `lu` on each stem: its loudness against the mix before the master chain. Set the lead first: −3…−5 LU for a vocal, −4…−6 for an instrumental lead. `leadQuiet` takes the loudest melody line as the lead (the loudest tonal part when no line plays); check each line's `lu`. Then kick and bass, drums, harmony, the rest, each into its LU range. Stop: all parts in range, or a named genre reason. After a tone change, read `lu` again.
5. **Compression and stereo** (`tool-compressor`, `craft-stereo-width`). Stop: comp average reduction under 8 dB; stereo correlation above +0.3.
6. **Space** (`craft-space-depth`). Read `space` `wetLu` and `dry`. Stop: main atmosphere −23…−17 LU, or dry on purpose.
7. **Bus and master** (`stage-master`). Stop: true peak ≤ −1 dBTP, limiter peak reduction (`maxDb`) about 6 dB at most, limiter `meanDb` 1–3 (act above 4), PLR under 7 is over-limited, the target LUFS or the reason why not.

A part can sit in its LU range and still take the attention: then look at its spectrum and rhythm, not its fader. Numbers marked as proposals in the guides are orientation: check them on a reference when the user gives one.

Load guides with the bridge tool `get_guide`, at most 4 at a time (without it: `../../guides/<id>.md` from this folder).

## Symptom → guide

A note with a time or a vague word ("at 1:20", "hit harder", "cuts the ear"): place it and check it against numbers first (`craft-feedback`).

| Symptom or request | Guides |
|---|---|
| levels all over, hook sinks, start from scratch | `craft-gain-staging-balance`, `stage-balance` |
| one part takes all the attention, guitars do not cut | `craft-mix-diagnosis`, `craft-gain-staging-balance`, `role-808` |
| `clash`, mud, masking | `craft-frequency-slots`, `craft-mix-diagnosis`, `tool-eq` |
| kick and bass fight, 808 boomy or inaudible | `craft-kick-bass`, `tool-sidechain-duck`, `role-808` |
| harsh, dull, dark, `thinMids`, `bassHeavy` | `craft-mix-diagnosis`, `tool-eq` |
| peaky drums, `chainPeak`, compressor too deep | `craft-mix-diagnosis`, `tool-compressor` |
| pumping, sidechain | `tool-sidechain-duck`, `tool-compressor` |
| sibilant vocal, de-esser, dense and close synth, "OTT" | `tool-ott`, `craft-mix-diagnosis` |
| one-knob polish, "secret sauce", glue and shine on a beat, vocal bus or master | `tool-highlight`, `stage-master` |
| too wet, too dry, `dry` hint | `craft-space-depth`, `tool-reverb`, `tool-buses-sends` |
| narrow, wide, falls apart in mono | `craft-stereo-width`, `craft-low-end-mono`, `tool-saturation-amp-width` |
| sections all as loud ("Flat sections") | `craft-section-contrast`, `craft-loudness-lufs` |
| too quiet or too loud, Spotify, club | `craft-loudness-lufs`, `tool-master-loudness`, `stage-master` |
| tone like a reference track | `tool-match-eq` |
| any warning you do not know | `tool-render-preview` |

## Report

Briefly, in the user's language: what you changed and why, the numbers before and after (LUFS, true peak, limiter reduction, warnings left and why), and what to listen to first. The export is the user's: `craft-delivery-report`.
