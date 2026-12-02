---
name: role-retro-sfx
description: Retro 8-bit game sounds (jump, coin, laser, explosion, powerup, hit, blip) mapped from the sfxr parameter space onto Meloduo synth parameters.
---

# Retro (sfxr-style) sound effects

The sfxr family builds every sound from one oscillator, an attack-decay envelope, a pitch slide, an optional arpeggio and a filter. Meloduo's synth has all of it. Numbers are starting points: verify by render with `shape: true` (`pitch` track, `lengthMs`).

## Map: sfxr to Meloduo

| sfxr | Meloduo synth |
|---|---|
| wave square, saw, sine, noise | oscillator A waveform Square, Saw, Sine; noise = `noise` 1, oscillators filtered out (see Noise only in `role-impact-whoosh`) |
| duty cycle | `wave` Square with `pw` 0.125, 0.25 or 0.5 (range 0.05–0.95), or `table` PWM and `pos` |
| envelope attack, sustain, decay | amp envelope: attack 0–2 ms, short decay, sustain 0 (a one-shot is mostly decay) |
| punch | a short louder start: env2 → amp with a quick `e2Decay`, or a layer |
| frequency slide | `mods` row env2 → `pitch`, `e2Decay` sets the slide time (sign rule below) |
| arpeggio | notes in the pattern at 240 BPM (62.5 ms), or the synth `arp` |
| vibrato | lfo → pitch, fast (5–8 Hz) and light |
| low-pass, high-pass | `cutoff`, `fModel`, `f2Model` HP |
| retrigger | repeated notes in the pattern |
| bit crush | `warp` Quantize, `warpAmt` 0.6–0.9 |
| flanger, phaser | `add_effect` flanger or phaser (`tool-modulation-fx`) |

**The pitch row.** env2 → `pitch` adds amount × 48 st × env2, and env2 decays from 1 to 0. So a positive amount starts above the note and falls (laser, drop, hit); a negative amount starts below the note and rises (jump, powerup, chirp). The note pitch is the end pitch. 0.25 = 12 st, 0.5 = 24 st, 1 = 48 st. Read `range` in the `set_synth` reply, then check the `pitch` track.

## Presets of the family

Use mode Mono, one short note at step 0. A pattern render ends where the last note ends, rounded up to a beat, so a release after the note is cut: make the note as long as the whole sound plus about 20 % (at 240 BPM a step is 62.5 ms, a bar 1000 ms; bars = length ÷ (240 ÷ BPM) s).

| Sound | Wave | Pitch move | Length | Notes |
|---|---|---|---|---|
| jump | Square (PWM) | rises, about +12 to +24 semitones over the sound (negative amount) | 150–300 ms | HP light |
| coin / pickup | Saw or Square | two notes, second 5–12 semitones up | 150–400 ms | short sustain, bright, punchy |
| laser | Saw, Square or Sine | falls fast, 24–48 semitones | 100–300 ms | optional second osc detuned, light High cut about 13 kHz |
| explosion | Noise | filter falls, `cutoff` 3 kHz → 200 Hz | 500–1500 ms | low sine sub under it; 8-bit length; a realistic explosion is 0.8–3 s (`role-impact-whoosh`) |
| powerup | Saw or Square | rises about +12 to +24 semitones, optional vibrato | 300–700 ms | or a rising arpeggio |
| hit / hurt | Square, Saw or Noise | falls | 80–250 ms | short, HP optional |
| blip / select | Square or Saw | flat or tiny rise | 40–100 ms | HP about 300 Hz |
| click | Noise or Square, very high | none | 5–30 ms | HP high |
| tone | Sine | none | 1 s | reference pitch |

Orientation, not law: each family member differs by random choices in sfxr, so make 3–5 candidates and compare (`craft-candidates`).

## NES-style palette (a style target, verify by ear of the user)

- 2 pulse voices with duty 12.5, 25 or 50 %, a triangle voice, a 1-bit noise voice.
- Fast pitch slides and arpeggios stepped at about 60 Hz (a step of 16–17 ms; at 240 BPM use `+Nt` tick shifts, one tick is 2.6 ms).
- Quantize warp for the crushed edge. Dry: no reverb.

## Recipe: laser

1. Synth channel, Saw, mode Mono, `cutoff` open, `noise` 0.
2. `mods`: env2 → `pitch`, amount +0.5 to +1 (a fall of 24–48 st), `e2Decay` 80–150 ms.
3. Amp decay 120–250 ms, sustain 0, attack 0.
4. Render `shape: true`: `pitch` falls through the sound, `onsetMs` under 5, `lengthMs` 150–350.
5. Variants: Square instead of Saw, a detuned osc B a few semitones off for harshness, deeper drop.

## Pitfalls

- Slide too slow: it sounds like a siren, not a laser.
- Reverb on a retro sound breaks the style.
- A tail over 400 ms on a pickup that fires every second.

## Related

`role-ui-sfx`, `role-impact-whoosh`, `tool-synth-modulation`, `tool-render-preview`, `craft-sfx-variations-naming`
