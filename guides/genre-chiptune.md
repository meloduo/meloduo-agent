---
name: genre-chiptune
description: Chiptune and 8-bit game music: NES-style channels and limits mapped to Meloduo (pulse duty, triangle bass, noise drums, arpeggios as chords), tempo, form, mix.
---

# Chiptune

Genre numbers are orientation; the reference wins. Swing values: craft-groove-swing.

## When

8-bit and 16-bit game music, retro platformer and RPG themes, chip-style menus. Say early that Meloduo's synth only imitates a chip: no real console, no sample playback chip.

## The NES model (the limit is the style)

The 2A03 has 5 channels. Write for 4 and keep the rule: one voice per channel, one note at a time.

| Chip channel | Role | Meloduo version |
|---|---|---|
| Pulse 1 | lead, duty 12.5 / 25 / 50 % | synth, `wave` Square with `pw` 0.125 / 0.25 / 0.5 (range 0.05–0.95; 0.75 sounds like 0.25), `mode` Mono |
| Pulse 2 | harmony, counter, or arpeggio | a second synth, another duty than pulse 1 |
| Triangle | bass | synth Triangle, mono, no volume change; octave 1–2 |
| Noise | drums | synth `noise` or Electronic drum, short env, a high-pass tick for hats |
| DPCM (optional) | kick, snare samples | skip; most games used only 4 channels |

- `mode` Mono on every channel, `glide` 0.
- A chord is an arpeggio: cycle the chord notes in 16ths (`tool-arp`, or write 3 notes in a row). Do not play a polyphonic chord on one channel.
- At most 2 melodic voices over the bass; that is the chip's limit, and the sound.

## Sound recipes (starting points)

- Pulse lead: `warp` Off, `wave` Square (or the PWM table), amp env: attack 0, decay 100–300 ms, sustain 60–80 %, release 30–80 ms. A touch of vibrato (a pitch LFO at 5–6 Hz, small) after a long note.
- Duty by role (`pw`): 50 % (0.5) for a fat lead; 25 % for a thin, nasal line; 12.5 % for a piercing one. Change duty per section for colour.
- Triangle bass: preset Bass/Chiptune Triangle bass. Sine-like, quiet in the highs; its notes play as written, with a gate-style short release. Chord from one channel: Arp/Chiptune Fast chip arp (1/32 Up).
- 8-bit crunch: `warp` Quantize, `warpAmt` 0.6–0.9 on the triangle gives its stepped shape (`tool-wavetable`). Drive off.
- Noise hat: 20–40 ms. Noise snare: 80–120 ms, cutoff mid. Noise kick: a pitch drop on the noise, 60–100 ms. A bright noise band replaces a snare.
- Check a stem alone: little `lowMid`, `crest` low (a chip has no dynamics), `activePct` high.

## Tempo, harmony, form

- Platformer 120–160 BPM; battle 150–180; menu 90–120 (starting points).
- Major pentatonic and major for a hero line; natural minor, harmonic minor or phrygian for a castle or boss; fast arpeggios over a held bass root.
- Short loops: 8–16 bars, two or three sections (A, B, back to A). A 2-bar riff repeated with one change every 4 bars is the whole form.
- Vertical layers are rare on a chip: use whole-segment switches (`craft-adaptive-layers`).

## FX and mix signature

- Almost no reverb. `mix` 0–0.1 on pulse lead only, a short Room, or none.
- No stereo width tricks: pan pulse 1 left of centre and pulse 2 right (±0.2…0.4), bass and drums centre.
- Hard, near-constant levels: no sidechain, no dynamics. Peaks in the −6…−3 dBFS range; a game stays under −16…−24 LUFS (`craft-game-delivery`).
- Optional 4-bit feel: Quantize on the lead, a light low-pass at 8–12 kHz.

## Reference core

1. Pulse timbres with a duty change, no pads.
2. Triangle bass and noise drums.
3. A short, catchy motif and fast arpeggios for chords (`craft-game-theme`).
4. A tight loop with no long tail.

## Beginner mistakes

- A reverb wash and a fat pad: not a chip.
- A polyphonic chord on one channel: arpeggiate it.
- Too many voices (5–6 melodic layers).
- Sustained notes with a slow attack: chip notes are on or off.

## Engine limits for this genre

- No sample-accurate chip emulation, no per-frame duty envelope or hardware sweep; use `pos` automation and a pitch envelope (`craft-engine-limits`).
- Noise colour is a synth choice (`noiseColor` White, Pink, Brown), not a chip register: White is the NES hat and snare; shape it with the filter.
- No bitcrusher plugin: Quantize warp is the stand-in.

## Related

`role-lead`, `role-sub-bass`, `tool-synth`, `tool-wavetable`, `tool-arp`, `craft-game-theme`
