---
name: role-creature-sfx
description: Growls, roars, squeaks and monster voices from what Meloduo has (formant filter, vowel and growl tables, pitch envelopes, noise), with the honest limits.
---

# Creature and voice-like sound effects

Honest limit first. Real creature work starts from a recorded human or animal voice, then pitch shifts it with formant control and layers it. Meloduo has no vocoder, no granular engine, no formant-preserving pitch shift and cannot record. So a synthesized creature is a stylized creature: good for cartoons, monsters, aliens, robots, fantasy beasts. For a realistic animal, ask the user for recordings and use the sampler (`tool-sampler`). Say this to the user before you start.

## What a voice needs

- Pitch and formants are separate. Pitch alone sounds like a slowed-down animal or a chipmunk. Lower formants make a creature bigger.
- Layering hides the source: a snarl uses 2–3 layers, a hero roar many more.
- A low sine sub under a growl adds chest weight.

## Meloduo tools

| Need | How |
|---|---|
| vowel-like mouth | synth `fModel` Formant, `fVowel` A–E–I–O–U; an lfo or envelope on `fVowel` through `mods` opens and closes the mouth |
| growl | synth `table` Growl or Vowels, lfo2 → `pos` about 0.4 at 1/8–1/16, lfo2 → `cutoff` 0.2 (`tool-synth-modulation`) |
| pitch contour | `mods` env2 → `pitch`, or Mono with `glide`: a roar falls, a squeak rises, a snarl wobbles |
| rasp and breath | `noise` through a Band-pass at 1–4 kHz; amp-modulated by a fast random LFO |
| ugliness | `driveMode` Hard or Fold, `warp` Fold or Quantize, a channel `sat` Hard |
| body | a low Saw plus the 808 voice or a sine at 40–80 Hz |
| size | a lower `cutoff`, a lower base pitch, a longer decay |
| small, cute | higher pitch, short length, Sine or Triangle, a quick rising slide |
| speech-like | the Formant filter with step-wise `fVowel` per note; no real words |

## Recipes

**Growl (monster).** One pattern of at least the sound length plus about 20 %: bars = length ÷ (240 ÷ BPM) s (a 1.5 s growl needs 2 bars at 240 BPM). Mono synth, Saw plus a lower Saw one octave down, `fModel` Formant, `fVowel` O sliding to A over 300–600 ms, lfo2 on `pos` at 12–20 Hz (`l2Rate` tops out at 20 Hz) for a slow rattle; for a faster rattle use `warp` "Ring from C" with osc C as the modulator, its pitch (`semi3`, below the note) sets the rattle rate, `drive` Fold light, falling pitch of about 3–7 semitones. Total 0.6–1.5 s.

**Roar.** The growl plus a noise layer (Band-pass 800–3 kHz) with a loud attack, a long amp envelope (attack 20–80 ms, decay 0.8–1.5 s), an 808 or sine sub layer, then a short Room send. Two to four layers.

**Squeak / chirp.** Sine or Triangle, env2 → `pitch` rising 12–24 semitones (negative amount, sign rule in `role-retro-sfx`) in 50–150 ms, short decay, `fVowel` I.

**Hiss.** Noise, Band-pass 3–8 kHz, an envelope with attack 20–50 ms and release 100–300 ms.

**Robotic voice.** Formant plus a comb filter or `warp` "Ring from C"; see `role-magic-scifi-sfx`.

## Measure

- `pitch` track (from 60 Hz up; omitted for noise): the contour you designed, falling for roars. A flat track on a growl means the pitch row is not working.
- `bands`: body in `bass` and `lowMid`, rasp in `highMid`; a growl with nothing above 1 kHz sounds muffled.
- `lengthMs` 0.5–2 s for a call, shorter for an effort sound.
- Variants: `compare_sounds` (change `fVowel`, pitch row depth, `table`) and read `differs`.

## Pitfalls

- A single layer at a low pitch: "a pitched-down synth", not a creature.
- No contour: real calls rise and fall; add the pitch envelope.
- Promising realism. Tell the user what a synth cannot reach.

## Related

`role-magic-scifi-sfx`, `role-impact-whoosh`, `tool-synth-modulation`, `tool-sampler`, `craft-engine-limits`
