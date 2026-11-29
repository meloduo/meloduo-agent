---
name: stage-balance
description: Stage 9 of a track: gain staging, static balance by LU against the mix, tonal slope and masking, space, one edit and one render at a time.
---

# Stage 9. Balance and correction

One edit, one render. Look at the `change` field: it shows what moved since the previous render. Render the hook (`fromBar`/`toBar`, at most 40 s) with stems.

**Always**: `clipped` 0, master fader 0 dB or below.

## Order

| Step | Guide | Read | Stop when |
|---|---|---|---|
| 1. Gain staging | craft-gain-staging-balance | mix `peakDb`, faders | master 0 dB, channels 0 dB or below, mix peak −6…−3 dBFS |
| 2. Static balance | craft-gain-staging-balance | stem `lufs` + 10·log10(`activePct`/100) − mix `lufs` | lead at −3…−5 LU and the loudest melodic part; others in their LU range |
| 3. Bass rhythm | craft-gain-staging-balance | bass `activePct`, notes, `duck` `maxDb` | the bass leaves gaps for the kick; no pump the brief did not ask for |
| 4. Tone and masking | craft-mix-diagnosis | mix and stem `spectrum`, `bands`, `clash` | slope inside the range; guitars and keys high-passed and with presence; no `clash` |
| 5. Compression, stereo | tool-compressor, craft-stereo-width | `dynamics`, `stereo` | comp average under 8 dB; correlation above +0.3 |
| 6. Space | craft-space-depth | `space` `wetLu`, `dry` | main atmosphere −23…−17 LU, unless the genre is dry |

After a tone or space change, check step 2 again: an EQ cut lowers the part's LU.

## Starting levels

Presets do not arrive balanced: guitars and plucks can land 6–10 LU under the drums. Before the first EQ, read the stems once and set rough levels in one `set_mix` call by the measured gap, not by a fixed dB. A stem's LU depends on its preset, velocity and notes per bar, so the same fader gives different results.

Do not raise quiet drums through the voice `gain` to get past the fader: lower the others with `allTrimDb`. The master loudness comes back at the master stage.

Silence a deliberate genre exception with `skipWarnings` and name it in `why`.

**Always** render after the last level change and report those numbers, never levels "by calculation".

## Related

`craft-gain-staging-balance`, `craft-mix-diagnosis`, `tool-eq`, `tool-compressor`, `craft-stereo-width`, `craft-space-depth`
