---
name: role-impact-whoosh
description: Impacts, punches, sword hits, whooshes and explosions for games, layered as transient, body, sub and tail, with timing and length numbers.
---

# Impacts, whooshes and explosions

A hit is built from layers, each made separately and balanced: transient (detail), body, sub, tail. A simple cue needs 1–2 layers, a hero hit 3–4. In a game the sound fires dozens of times, so keep tails short and the transient crisp. Numbers are starting points: verify by render with `shape: true`.

## Layers

| Layer | Source in Meloduo | Length | Band |
|---|---|---|---|
| transient | noise burst (synth `noise` 1 with osc A and B filtered out, see Noise only) or a drum rim or snare click | 5–30 ms | 1–5 kHz |
| body | Acoustic kick or tom (`tool-drums`), or a synth sine with a pitch drop | 80–300 ms | 60–400 Hz |
| sub | 808 voice (`set_808`) or a sine, one low note | 200–800 ms | 30–60 Hz |
| tail | noise through a falling low-pass, or a short reverb send | 200 ms–1.5 s | falling |

Each layer on its own channel. One sound is one pattern; all layers' notes at step 0; render with `patternId` (tempo 240 BPM for fine timing). A pattern render ends where the last note ends, rounded up to a beat, so the release after it is cut: give the longest layer a note as long as the whole sound plus about 20 %, in a pattern of enough bars (bars = length ÷ (240 ÷ BPM) s; a 3 s explosion at 240 BPM: a note of about 58 steps in 4 bars).

**Noise only.** No switch turns the oscillators off: `noise` adds on top of osc A and B, and `mixB` only crossfades between A and B. For a pure noise layer play a very low note (C0–C1, under 35 Hz) and use a High-pass or Band-pass `cutoff` of 300 Hz or more: the filter removes the sine. A low-pass noise layer keeps a faint tone at the note; check `bands.sub`. Drive turns that low note into harmonics above the cutoff: keep the synth drive at 0 on a noise-only layer, and for grit add a `sat` plugin followed by an EQ high-pass at the same cutoff.

## Recipes

**Punch / body hit** (150–400 ms total). Body: a sine-like kick (`punch` exists on the Electronic kick only; on a synth use env2 → `pitch`) dropping about one octave in 30–60 ms, low end 60–120 Hz. Slap: noise 1–5 kHz for 10–30 ms. Optional cloth swish before it (see whoosh).

**Heavy impact.** Add the 808 sub at 30–60 Hz, hold the note to its length; short Room or Plate send on the body only, tail up to 1 s. If the stem shows `thin808`, raise `presence` to 0.5–0.7 and `tone` to 6–8 kHz.

**Whoosh** (200–800 ms). Synth `noise` 1, filter Band-pass (SVF), `cutoff` swept up then down, for example 300 Hz → 3 kHz → 500 Hz, with a matching amp swell; use env2 → `cutoff` plus an amp envelope, or a short `cutoff` lane in the song. A tonal layer with a falling pitch (env → `pitch`) adds a doppler feel. For a pass-by the peak sits in the middle (`peakMs` about half of `lengthMs`).

**Sword swish and hit.** Whoosh, then a metallic ring: osc B with `warp2` Ring from C or FM from C (`warpAmt2`; osc C's pitch sets the ratio, `semi3`) at an inharmonic ratio (about 1:1.41), `fModel` Comb, decay 0.5–1.5 s, plus the transient. A whoosh just before an impact adds movement: put it 40–120 ms ahead.

**Explosion** (0.8–3 s). Transient crack (noise 5–20 ms), body (noise, `cutoff` sweeping about 2 kHz → 200 Hz over 0.3–1 s), sub (sine or 808, 30–60 Hz, falling), debris tail (noise with a fast random lfo → amp, 1–3 s), `sat` or `drive` on the sum. Keep the reverb short for game use.

**Metal clang.** Acoustic cymbal or cowbell voices (inharmonic modes), short decay, or a synth with Comb filter and `warp` Ring from C.

## Measure

`render_preview` with `shape: true` on the pattern, then `stems` for each layer:
- `onsetMs` under 5 ms for the mix, and the layers' onsets within about 5 ms of each other (a late sub smears the hit);
- `peakMs` under 20 ms for hits and punches;
- `decay20Ms` and `decay40Ms` set the felt length; `lengthMs` is until −60 dBFS and runs longer;
- `pitch` of the body falls through the first 30–60 ms;
- `bands`: sub and bass carry the weight, `highMid` carries the click; a hit with nothing in `highMid` reads as muffled;
- `crestDb` high for a punchy hit.

Compare variants with `compare_sounds` on the body channel; `differs` shows where the candidates part.

## Pitfalls

- One sample covers transient, body and sub poorly: a flat hit needs another layer, not another plugin.
- Long reverb on a frequent impact: fatigue and stacking.
- The sub starting before the transient: the hit feels late.
- Whoosh with the same sweep every time: make variants with another sweep range and length.

## Related

`role-riser-impact`, `role-808`, `role-kick`, `craft-sound-layering`, `craft-sfx-variations-naming`, `tool-render-preview`, `tool-render-sound-recipes`
