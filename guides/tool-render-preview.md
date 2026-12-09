---
name: tool-render-preview
description: Read render_preview: stems, bands, spectrum, what numbers show and miss, and the threshold table.
---

# render_preview

## Measuring sound without ears

`render_preview` with stems gives for each channel:
- `bands`: energy shares: sub 20–60 Hz, bass 60–250, lowMid 250–500, mid 500–2000, highMid 2–6 kHz, high 6 kHz+;
- `lufs` (gated BS.1770 loudness of the stem alone), `peakDb`, `crestDb` (the gap between peak and average: large for a percussive sound, small for a squashed or sustained one);
- `spectrum: true`: 29 third-octave bands in dB (`spectrumHz`), 0 dB = that stem's or the mix's own loudest band, to see a bump, a hole or the slope;
- `lu`: the stem's loudness (ungated, over the whole stem window) against the sum of all stems, which is the mix before the master chain; `mix.stemSumLufs` is that sum, and `mix.drumsLu` is the drum stems together. Read it to balance parts;
- `phoneLu` (mix, stems, `compare_sounds` candidates): loudness through a phone-speaker curve minus full-range loudness, in LU, 0 or below; under −18 a phone does not play the part (`thin808` for an 808: craft-808-phone);
- `activePct`: the share of 50 ms windows within 30 dB of the stem's loudest window, the tails of its sends included. It tells rhythm, not level;
- `stereo`, unless the part is mono.

`channelIds` returns only those channels (and their spectrum) and adds `fxPeakDb`: the peak after the plugins, before the fader. Above 0 is not clipping; it matters only for a channel limiter `ceiling`. To compare presets or params of one channel, call `compare_sounds`: it renders each candidate alone, keeps the plugins (guitar presets: own rig), does not match levels and changes nothing; `differs` names the three third-octaves where each candidate differs most from the first.

`dynamics` has one row per working comp, limit, duck, gate, dynamic EQ band and `sat`: `maxDb` and `meanDb` are how deep it cuts (for `sat`, how far the peaks go into the clip), `activePct` how often. An EQ band row has `detector`; a comp row has `style`, and `direction` boost or boost and cut says the dB include a lift. `space`: `wetLu` is a reverb tail against the mix; `dry` means no reverb or delay is heard.

Stems render without the master chain but with the master fader; the mix `lufs` is after the master chain: read `lu` per stem (craft-gain-staging-balance), never a stem against the mix `lufs`. A long song measures the stems in about 40 s (`stemsWindow`): it starts at a section marker (or at a multiple of 4 bars without markers), so only a new marker moves it. Compare parts from one render or one `fromBar`–`toBar` range, never across ranges.

What these numbers show:
- "just a sub": almost all energy in sub, nothing in mid and above; on a phone the sound is gone;
- "flat guitar": little highMid and mid against the recipe, low crest, two doubles with the same spectrum;
- "thin" sound: little bass and lowMid where the role needs body;
- "harsh": a bump in highMid;
- "muddy": more lowMid than the neighbours in the same role.

What the numbers do not show: attack character, movement over time, "beauty". There, rely on the recipe and your own parameter changes.

`shape: true` adds a `shape` to each stem (null if silent): `onsetMs`, `peakMs`, `peakDb`, `decay20Ms` and `decay40Ms` (time from the peak until the level is 20 or 40 dB down), `lengthMs` (until −60 dBFS) and `pitch` (up to 6 points `{ms, hz}`: 3 from the first 150 ms after the onset (150–2000 Hz, 12 ms windows), then 3 later ones (60–2000 Hz); none for noise or chords). `shape: true` marks the render as a sound effect, so the song-mix warnings (`Loud`, `Quiet`, `Dull`, `Bass-heavy`, `Sub-heavy`, `Thin mids`, flat sections, markers and the part warnings) are left out; clipping, true peak, mono and silence stay. `loop: true` adds `mix.seam` `{levelJumpDb, stepDb, click, fix}`: the jump from the last sample to the first. It is measured on the loop as the exported file plays (a pattern renders three times and the middle pass is the loop), and a hit that starts on step 0 is not a click: only a step beyond the start onset is. With `patternId`, `loop: true` renders all bars of the pattern. A one-shot render ends where its last note ends, rounded up to a beat, with no tail: make the longest note cover the whole sound.

`change` compares only with the last render of the same target and bar range; a render of another range has nothing to compare with. The `Loud` warning, without `targetLufs`, fires only above −9 LUFS: check −13 yourself (the final `lufs` row below).

## Reference

If the user has a reference audio file (optional, one is enough): import it (File > Import audio), `place_audio` it on its own track after the song's end, and render that bar range with `spectrum: true`. Its row gives LUFS, crest, bands, the spectrum and the section curve to compare with yours; it cannot give its drum or lead `lu`.

## `render_preview` thresholds

| What | Target | Act when |
|---|---|---|
| mix `peakDb` before the master | −6…−3 dBFS | above −1 or below −10 |
| `mix.clippedSamples` | 0 | any number |
| Master fader | 0 dB or below | above 0 dB: set it to 0 and raise the limiter `gain` last |
| Channel and bus faders | 0 dB or below | above 0 dB: lower the others with `set_mix` `allTrimDb` (a soft note) |
| final `lufs` | −15…−13; a genre target only on request | louder than −13 without a request |
| `truePeakDb` | ≤ −1; −2 when louder than −14 LUFS | above −1 |
| Master limiter, peak reduction `maxDb` | up to about 6 dB (the `gain` may be higher on a quiet mix) | above 6: lower the crest of the peaky parts instead |
| Master limiter, `meanDb` | 1–3 dB; loud master up to 4 dB (a high `gain` alone is not a fault) | above 4 dB |
| Master limiter, `maxDb` | under 8 dB (proposal) with a low `meanDb`; aim for about 6 dB of peak reduction over all master stages | 8 or more: lower `gain`, or cut the crest of the part with the highest peak (details in tool-master-loudness) |
| Pre-master PLR (mix `peakDb` − `mix.stemSumLufs`, master limiter `gain` 0) | about 9–11 dB for a loud genre (proposal) | above 13: the limiter must pull more than 6 dB (craft-gain-staging-balance, point 5) |
| PLR (`truePeakDb` − `lufs`, final master) | 7 dB or more | under 7 |
| Lead `lu` | −3…−5 vocal, −4…−6 instrumental lead | under −6 (`leadQuiet`; it takes the loudest melody line as the lead (the loudest tonal part when no line plays)) |
| Line `heardPct` (a lead, hook or riff: notes mostly start alone) | 40 % or more; compare it between renders | under 25 (`masked`, a guess to recheck by ear): cut the cover at `maskedAtHz`, duck it, move an octave or rest one line |
| Mix slope, mean 100–160 Hz to mean 3150–5000 Hz | about −10 dB (−6…−14, proposal) | below −15 dark, above −5 harsh (craft-mix-diagnosis) |
| Channel limiter, `maxDb` | 2–4 dB | above 6: raise `ceiling` |
| Compressor, average reduction | 2–6 dB | from 8 dB |
| 808 or bass stem `phoneLu` | −15…−11 | under −18 (`thin808`) |
| `stereo.correlation` | above +0.3 | below 0 for long |
| `monoLossDb` | absolute value under 3 dB | from 4 dB |
| `lowSidePct` | 0–5 % | from 10 % |
| `loudnessBySection` | rising toward the drops, breakdown 2+ LU quieter than the drop before it | flat ("Flat sections") |

`unused` (skippable): channels that play no notes in any placed pattern and have no audio clips, for example a Clap left by `add_kit`. Delete them with `delete_channel`, or write notes for them. `clash` is one warning for all pairs; `clashes` keeps one row per pair. `clash` looks only below 500 Hz; masking higher up is `masked`: a line stem gets `heardPct` (its energy share, 315–6300 Hz, in third-octave cells where it is at most 3 dB under all other stems together, either side), and under 25 also `maskedAtHz` and `maskedBy`. A fader up also raises `heardPct`, so read it with the part's `lu`: room is a better `heardPct` at the same `lu`.

The numbers catch breakage, not music. The user's ears decide.

## Related

`craft-mix-diagnosis`, `craft-candidates`, `craft-loudness-lufs`
