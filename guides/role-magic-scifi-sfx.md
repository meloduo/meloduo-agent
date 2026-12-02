---
name: role-magic-scifi-sfx
description: Spells, power-ups, sci-fi lasers, drones, robots and portals for games, built from the synth's FM, ring, comb and random modulation.
---

# Magic and sci-fi sound effects

Most of this category is one oscillator or two, a modulation source, a resonant filter and a space. Numbers are starting points: verify by render with `shape: true` and the `pitch` track.

## Recipes

**Laser and zap.** One oscillator (Saw, Square or Sine) and a fast exponential pitch drop: `mods` env2 → `pitch`, `e2Decay` 60–150 ms, a drop of about 24–48 semitones for punch (amount +0.5 to +1; sign rule in `role-retro-sfx`). A second oscillator detuned a few semitones adds harshness. Short `drive`, a tight amp envelope, total a fraction of a second (100–400 ms). Tame harshness with a High cut near 13 kHz. A negative amount gives a rising laser.

**Charge-up and detonation.** FM: `warp` "FM from C", `warpAmt` rising with env2 or a macro lane; pitch rising over 0.5–2 s, then a hit (`role-impact-whoosh`).

**Magic spell / shimmer.** A rising arpeggio (major triad or pentatonic) on a bell or FM sound, a shimmer layer (noise through High cut about 6 kHz with a tremolo from lfo → amp), wavetable `pos` moving slowly, unison 5–7 with `detune`, Hall reverb with a 1–2 s tail on this layer only. A reverb with `freeze` On holds a still shimmer bed.

**Power-up.** A rising slide of +12 to +24 semitones over 300–700 ms (negative amount) or a rising arpeggio; the positive-rising rule of `role-ui-sfx` holds. Add a bright burst at the end.

**Drone and ship hum.** 2–3 detuned low oscillators or noise, filter swept slowly over bars, a high shimmer plus a low sub, long modulated reverb. Free LFOs at 0.03–0.1 Hz on `cutoff` and `detune` (`l2Free` 1) keep it from repeating; a second LFO at another rate. For a loop bed see `role-ambience-bed`.

**Robot chatter and beeps.** A random (sample-and-hold) LFO on `pitch` or `cutoff` through the `mods` matrix, short blips in the pattern at 240 BPM (pattern length: at least the sound length plus about 20 %: bars = length ÷ (240 ÷ BPM) s), optional gated delay (`tool-delay`). Formant filter with `fVowel` moving gives a "talking" robot.

**Alien and portal.** FM ratio sweeps, wavetable `pos` sweeps with an S&H LFO, a resonant filter sweep for a singing whistle, Comb filter for metal, `warp` Quantize for a damaged machine. Reverb with a long decay and `mode` Hall.

**Metallic and energy.** `warp` Ring from C or Comb filter, resonance 8+, decay 0.5–1.5 s; the presets Texture Metallic texture and FX Sci-fi bleeps as drafts.

## Measure

- `pitch` track: falling for lasers, rising for power-ups and charge-ups; the drop should be finished within `decay40Ms`.
- `lengthMs` and `decay40Ms` against the target: zap 100–400 ms, power-up 300–700 ms, spell 1–2 s with its tail.
- `bands`: a laser has most energy in `mid` and `highMid`; a drone in `bass` and `lowMid`; if a hum has no `sub`, add the low oscillator.
- A drone loop: `loop: true`, read `mix.seam` (`role-ambience-bed`).
- Variants: `compare_sounds` on the synth channel, read `differs`.

## Pitfalls

- A pitch drop that is too slow sounds like a siren.
- Reverb on a laser that fires in bursts: a smear.
- A drone with a static filter: add the slow free LFOs.
- Pitch envelopes on a melodic phrase of a track (`tool-synth`): these sounds are effects, not leads.

## Related

`role-retro-sfx`, `role-ui-sfx`, `role-texture`, `tool-synth-modulation`, `tool-wavetable`, `tool-reverb`
