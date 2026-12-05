---
name: role-mid-bass
description: Synth bass above the sub: house and synthwave saw bass, reese, acid 303, growl and neuro bass.
---

# Mid and synth bass

| Type | Base | What makes the sound your own | Sign in the stem |
|---|---|---|---|
| Synth bass (synthwave, house) | saw, Ladder | filter envelope 150–250 ms, `drive` | lowMid and mid growl on the attack |
| Reese (DnB) | two detuned saws | slow LFO on cutoff or detune, saturation | wide mid, mono low end |
| Acid 303 (acid house, acid techno) | Diode acid, Square acid | resonance, filter envelope, accents, slides | a resonant peak that moves through mid and highMid |

## Acid 303

The squelch is the hook, not the low end. A model reads a 303 as "bass" and leaves it there.

- Register: root in octave 2 (F2 = 41), octave jumps to octave 3. A line in octave 1 is a sub, not a 303.
- Filter: low `cutoff` (300–600 Hz) with a high `resonance` (10–16) and `envAmt` 3–4. The squelch comes from the envelope sweep through the resonant peak, not from an open cutoff.
- Accents: `!` on 3–5 notes per bar; velocity → envAmt is in the preset, so accented notes open wider.
- Slides: `~` into the next note in Legato (tool-notation-lines).
- Movement: automate the Brightness macro over 8–32 bars (tool-synth-modulation); this is the genre's main motion.
- Grit or drive after the filter for the rave edge.
- If the 303 also carries the low end, the kick still owns the sub: duck 3–6 dB from the kick (tool-sidechain-duck).

Sign in the stem (orientation): `bass` under about 60 %, `mid` plus `highMid` 20 % or more, and a peak in the `spectrum` between 500 Hz and 3 kHz that differs between an accented and a plain bar. With `bass` at 75 % or more, raise `resonance` and `envAmt` first; an EQ boost on a closed filter brings no squelch.

## Meloduo recipe

- Keep the sub on its own channel (role-sub-bass) and high-pass the mid bass at 100–150 Hz, so the growl can be wide and dirty while the sub stays mono.
- Reese: two saws detuned 10–30 cents, a slow LFO on cutoff or detune (tool-synth-modulation).
- Growl and wobble: `table` Growl, lfo2 → `pos` at 1/8; `l2Sync` lanes change the speed in time.
- Neuro: `warp` FM from C (tool-wavetable).
- A parallel crush split adds mids without muddying the sub (tool-saturation-amp-width).

## Related

`role-sub-bass`, `tool-synth-modulation`, `tool-wavetable`, `craft-low-end-mono`, `tool-notation-lines`
