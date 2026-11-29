---
name: tool-render-preview
description: Read render_preview: stems, bands, spectrum, what numbers show and miss, and the threshold table.
---

# render_preview

## Measuring sound without ears

`render_preview` with stems gives for each channel:
- `bands`: energy shares: sub 20–60 Hz, bass 60–250, lowMid 250–500, mid 500–2000, highMid 2–6 kHz, high 6 kHz+;
- `lufs`, `peakDb`, `crestDb` (the gap between peak and average: large for a percussive sound, small for a squashed or sustained one);
- `spectrum: true`: 29 third-octave bands in dB (`spectrumHz`), 0 dB = that stem's or the mix's own loudest band, to see a bump, a hole or the slope;
- `activePct`: the share of the stem render where the part sounds, the tails of its sends included;
- `stereo`, unless the part is mono.

`channelIds` returns only those channels (and their spectrum) and adds `fxPeakDb`: the peak after the plugins, before the fader. Above 0 is not clipping; it matters only for a channel limiter `ceiling`. To compare presets or params of one channel, call `compare_sounds`: it renders each candidate alone without changing the project. It keeps the plugins and does not match levels.

A channel `lufs` counts only the time the part sounds. Before you compare it with the mix, correct it: `lufs` + 10·log10(`activePct`/100) − mix `lufs` is the part's LU against the mix (master chain bypassed; craft-gain-staging-balance). A long song measures the stems in its loudest 40 s (`stemsWindow`), so compare parts from one render or one `fromBar`–`toBar` range, never across ranges.

What these numbers show:
- "just a sub": almost all energy in sub, nothing in mid and above; on a phone the sound is gone;
- "flat guitar": little highMid and mid against the recipe, low crest, two doubles with the same spectrum;
- "thin" sound: little bass and lowMid where the role needs body;
- "harsh": a bump in highMid;
- "muddy": more lowMid than the neighbours in the same role.

What the numbers do not show: the attack character, movement over time, "beauty". There, rely on the recipe and on what you changed in the parameters yourself.

## `render_preview` thresholds

| What | Target | Act when |
|---|---|---|
| mix `peakDb` before the master | −6…−3 dBFS | above −1 or below −10 |
| `clipped` | 0 | any number |
| Master fader | 0 dB or below | above 0 dB: set it to 0 and raise the limiter `gain` last |
| Channel and bus faders | 0 dB or below | above 0 dB: lower the others with `set_mix` `allTrimDb` (a soft note) |
| final `lufs` | −15…−13; a genre target only on request | louder than −13 without a request |
| `truePeakDb` | ≤ −1; −2 when louder than −14 LUFS | above −1 |
| Master limiter, `gain` | up to about 6 dB | above 6: lower the peaky parts instead |
| Master limiter, `meanDb` | 1–3 dB; loud master up to 4 dB (a high `gain` alone is not a fault) | from 5 dB |
| Master limiter, `maxDb` minus `gain` | up to 8 dB; aim for about 6 dB of peak reduction over all master stages | above 8: cut the peaks of the part with the highest peak |
| PLR (`truePeakDb` − `lufs`, final master) | 7–8 dB or more | under 7 |
| Lead LU against the mix (window-corrected) | −3…−5 | under −6 (`leadQuiet`) |
| Mix slope, mean 100–160 Hz to mean 3150–5000 Hz | about −10 dB (−6…−14, proposal) | below −15 dark, above −5 harsh (craft-mix-diagnosis) |
| Channel limiter, `maxDb` | 2–4 dB | above 6: raise `ceiling` |
| Compressor, average reduction | 2–6 dB | from 8 dB |
| `stereo.correlation` | above +0.3 | below 0 for long |
| `monoLossDb` | absolute value under 3 dB | from 4 dB |
| `lowSidePct` | 0–5 % | from 10 % |
| `loudnessBySection` | rising toward the drops, breakdown 2+ LU quieter than the drop before it | flat ("Flat sections") |

The numbers catch breakage, not music. The user's ears decide whether the track is good.

## Related

`craft-mix-diagnosis`, `craft-candidates`, `craft-loudness-lufs`
