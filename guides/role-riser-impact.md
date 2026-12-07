---
name: role-riser-impact
description: Transition sounds: risers, downlifters, impacts and swells synthesized for the genre instead of the same preset.
---

# Risers, impacts and transition sounds

The same riser and impact in every track is a preset stamp. A transition is sound design too:
1. Take 2–3 genre techniques from "Transitions by genre" below and synthesize them from what the project has: synth noise, a distorted guitar note, a kick with a long reverb, a bass pitch dive.
2. A track usually has more than one kind of transition. The same sound on every boundary turns into noise.
3. FX presets (Riser, Impact boom) are the fallback. If you take a preset, change it: pitch, length, filter, reverb.

## Transitions by genre

Synthesize a transition from what you have. Use 2–3 different techniques per track.

**Pop-punk, rock:**
- guitar feedback: a long lead guitar note, high amp `gain`, a channel volume lane rising over 1–2 bars before the drop;
- a run down the neck: a fast guitar line down in sixteenths in the mode, in the last bar;
- a tom fill in the last bar; a crash on beat one;
- a stop bar: everything rests except one hit or chord;
- a drum rise: snare eighths with rising velocity.

**Trap, hip-hop:**
- an 808 dive (role-808);
- a 1/32 hat roll with rising velocity, the last bar without kick;
- a "tape stop": High cut on the music bus sweeping down over half a bar and the bus volume going down;
- silence for one beat before the drop.

**EDM, synthwave, house:**
- a noise sweep: a synth channel with `noise` 1, everything else quiet, a `cutoff` or m1 lane rising over 4–8 bars, medium resonance, Hall reverb;
- a downlifter: noise or a saw, an env → pitch row downward, a long envelope, after the drop;
- an impact: a kick (or Tom) with a long `decay` and a Hall send on one note, plus a low sub note;
- a rise through a macro: m1 → cutoff and resonance on a pad or lead;
- a gated rise: lfo2 → amp on a pad, with a lane taking `l2Sync` from 1/8 to 1/32.

**Lo-fi:**
- "record switched off": High cut down and volume down over a bar;
- a keys phrase with a long reverb at the end of a phrase;
- a bar without drums.

**Ambient:** a slow rise in texture and reverb volume, no hits.

FX presets (Riser, Downlifter, Noise sweep, Impact boom) are the fallback. If you take a preset, change its pitch, length and space so it is not the same as in the last track.

Impact boom slides down in pitch for about 0.6 s and sounds like a low, dirty "pff" in a dense mix. In rock and pop-punk prefer a crash with the kick, a stop bar or a Room hit. If you use it: play the key's root, check `shape` pitch lands on it, keep it short, and say in the report that it is a preset nobody has listened to.

FX for every genre: FX Riser, Downlifter, Noise sweep, Impact boom.

## Related

`craft-transitions`, `tool-automation`, `tool-synth-modulation`, `role-808`, `tool-render-sound-recipes`
