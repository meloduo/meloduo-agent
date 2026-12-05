---
name: tool-ott
description: The OTT mixer effect: a 3-band upward and downward compressor with a de-esser mode; params, render_preview numbers, settings by role, pitfalls.
---

# OTT (multiband up and down compressor)

## What it does

`add_effect {type:"ott"}`. Three bands (low under 88 Hz, mid, high over 2.5 kHz). In each band quiet parts come up (upward) and loud parts go down (downward). The sound gets dense, close and bright. It is the idea of the Xfer OTT plugin and the Ableton OTT preset. The crossovers are Linkwitz-Riley 4th order with no latency, and the bands sum back flat. `get_effect {type:"ott"}` has the params, presets and notes.

## Params

- `depth` 0–100 % is the dry/wet share. A new OTT has 50 %. Xfer OTT starts at 100 %, which is very aggressive.
- `time` 0–100 % scales every attack and release (×0.25 to ×4, 50 % is normal). Fast is flat and tight. Slow lets transients through.
- `upward`, `downward` 0–100 % scale the two moves. `lowGain`, `midGain`, `highGain` trim the bands after the compressor.
- Auto makeup is always on. The output follows the input loudness (K-weighted, over about 2.5 s). So `depth` and the presets change density and tone, not level, on hot and on quiet material.
- `outGain` is a manual trim on top of the makeup. `inGain` drives the bands harder, and the makeup takes the level back.
- `lowXover` and `highXover` move the crossovers.
- `mode` De-esser: only the band above `deFreq` (3000–10000 Hz) is pulled down, fast, 8:1 above `deThreshold` (band level, dBFS). `deAmount` scales it. `deListen` 1 plays only the top band.

## Numbers to read in render_preview

`dynamics` has rows per band: `band` 1 low, 2 mid, 3 high, `direction` `down` or `up`, with `maxDb`, `meanDb`, `activePct`.

- Upward mean over 6 dB in the high band: the noise floor and the reverb tail come up. Lower `upward` or `depth`.
- Downward mean over 8 dB: the sound is squashed. Lower `depth` or `downward`.
- A de-esser works when the high `down` row reaches 3–6 dB at the esses and `meanDb` stays under 2.

## Typical settings

| Role | Setting |
| --- | --- |
| Drum or mix bus | `depth` 20–40, `time` 60–80 |
| Synth, pad, lead | "Synth smash", `depth` 50–100; on an already bright part (bell, pluck, supersaw) start at 30–40: the high band can go down 15 dB at 50. Keep the high band down mean under about 8 dB |
| Drum loop | `depth` 30–50, `time` 70 or more, so the transients live |
| Vocal | mode De-esser: `deFreq` 6500, `deThreshold` −34, lower until the esses drop 3–6 dB |
| Dull sample | `depth` 40, `highGain` +2 |

Presets: Default, Light 30 %, Synth smash (low −2, high +2), Bus glue, De-ess vocal, Upward only (`downward` 0), Drum bus punch, De-ess light. Every preset has `outGain` 0. Measured on a lead and a trap beat from −15 to −37 LUFS: all land within 0.25 LU of the input.

The curve at `depth` 100: downward above −34/−30/−36 dB band level at about 40:1, upward below −41/−42/−41 dB at 4.17:1, boost up to 30 dB (the Ableton OTT preset numbers as commonly quoted). Before the makeup, the band gain of a steady 500 Hz sine is +12 dB at −55 dBFS, 0 at −35, −6.5 at −20 and −21 dB at −3 dBFS.

## Pitfalls

- It raises the noise floor, the room and the reverb tails (upward boost up to 30 dB). Put it before the reverb, not after.
- At high `depth` it kills transients. Kick and snare lose their hit.
- The loudness is matched, the peaks are not. Transients pass the attack and get the makeup. "Synth smash" on hot drums can peak 6–8 dB over the input (`chainPeak` warning). Lower `depth`, or put a limiter after it.
- The first half second of a render can be a few dB low at `depth` 100 while the match settles. Do not judge the level from a 1-bar render.
- Do not automate `outGain` to level-match an A/B. The makeup does it.
- Not on a sub-bass or an 808 alone, not on the whole master above 25 % `depth`.
- Do not stack it with a multiband comp, or with Highlight in the same chain at high amount. OTT on a channel or a drum bus and Highlight on the master is a normal pair.

## Related

`tool-compressor`, `tool-sidechain-duck`, `tool-highlight`, `stage-master`, `stage-balance`, `craft-mix-diagnosis`, `craft-loudness-lufs`, `tool-render-preview`
