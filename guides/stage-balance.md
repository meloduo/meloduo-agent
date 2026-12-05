---
name: stage-balance
description: Stage 9 of a track: gain staging, bass rhythm, tonal slope and masking, static balance by LU, compression, stereo, space, one edit and one render at a time.
---

# Stage 9. Balance and correction

One edit, one render. Look at the `change` field: it shows what moved since the previous render. Render the hook (`fromBar`/`toBar`, at most 40 s) with stems.

**Always**: `mix.clippedSamples` 0, master fader 0 dB or below.

## Order

Fix the rhythm and the tone before you move levels by LU: a level set on a part with a wrong rhythm or a muddy tone is set twice.

| Step | Guide | Read | Stop when |
|---|---|---|---|
| 1. Gain staging | craft-gain-staging-balance | mix `peakDb`, faders | master 0 dB, channels 0 dB or below, mix peak −6…−3 dBFS; for a loud genre PLR (mix `peakDb` − `mix.stemSumLufs`) 9–11 dB (proposal) |
| 2. Bass rhythm | craft-gain-staging-balance | 808 or bass note starts on kick steps (`get_notation`), `duck` `maxDb` | fewer than half of the kicks have a bass note start (proposal); `duck` 2–4 dB, above 4 pumps |
| 3. Tone and masking | craft-mix-diagnosis | mix and stem `spectrum`, `bands`, `clash` | slope inside the range; guitars and keys high-passed and with presence; no `clash`, no `masked` |
| 4. Static balance | craft-gain-staging-balance | stem `lu` (its loudness against the stem sum, before the master chain) | band genres: the drum group first (`mix.drumsLu`, the drum stems summed by power; genre guide, Levels); lead −3…−5 LU for a vocal, −4…−6 for an instrumental lead; others in their LU range |
| 5. Compression, stereo | tool-compressor, craft-stereo-width | `dynamics`, `stereo` | comp average under 8 dB; correlation above +0.3 |
| 6. Space | craft-space-depth | `space` `wetLu`, `dry` | main atmosphere −23…−17 LU, unless the genre is dry |

After a tone, compression or space change, read `lu` again: an EQ cut lowers the part's level. `leadQuiet` takes the loudest melody line as the lead (the loudest tonal part when no line plays), so a quiet hook among several lines can hide: check each line's `lu`, and its `heardPct`: a line can sit at a good `lu` and still be covered by guitars or a second lead.

## Starting levels

Presets do not arrive balanced: guitars and plucks can land 6–10 LU under the drums. After steps 2 and 3, read the stems once and set rough levels in one `set_mix` call by the measured gap, not by a fixed dB. A stem's LU depends on its preset, velocity and notes per bar, so the same fader gives different results.

Raise a quiet part in its own chain (instrument Level or `gain`, comp makeup), as in craft-gain-staging-balance; the fader stays at 0 dB or below. When there is no room, lower the others with `allTrimDb`. The master loudness comes back at the master stage, and it depends on the crest set here: a peaky stem costs limiter gain later (craft-gain-staging-balance, point 5).

A part with two roles, a lead in the verse and a bed in the chorus, gets its level per section: a `volume` lane (`set_automation`) or a copy on its own channel (`add_channel` `copyOf`), not velocity edits.

Silence a deliberate genre exception with `skipWarnings` and name it in `why`.

**Always** render after the last level change and report those numbers, never levels "by calculation".

**Verify by tool:** render with stems after the last level change: each role's `lu` in its range, the lead in −3…−5 (vocal) or −4…−6 (instrumental), no silent or unheard channel, no `leadQuiet`, every hook or lead line at `heardPct` 40 or more (under 25 is `masked`), measured in a section where that line plays: a lead that enters only in the last chorus is rendered there. A full song without stems does not count; render each section type that has a line (about 8 bars) with stems instead.

**Render budget:** while working render a section loop with stems (about 11–22 s). Render the full song with stems only at the form, balance and master stages. A full song without stems takes about 30 s for 1:40 of music.

## Related

`craft-gain-staging-balance`, `craft-mix-diagnosis`, `tool-eq`, `tool-compressor`, `craft-stereo-width`, `craft-space-depth`, `tool-ott`, `tool-highlight`
