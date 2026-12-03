---
name: craft-game-loop
description: Seamless loops for games: loop lengths, ending into the start, tail wrap, the seam check with render_preview loop, how long before repetition tires.
---

# Game loops

A game cue plays for minutes, so the seam is heard hundreds of times. Numbers here are starting points unless marked as engine facts.

## When

Any cue that repeats: menu, level, town, combat, ambient bed. A one-shot (stinger, victory, defeat) is not a loop: see `craft-adaptive-layers`.

## Length

- Loop body in bars that double: 8, 16, 32 or 64. Seconds = bars × 240 / BPM in 4/4. 16 bars at 100 BPM is 38.4 s.
- Starting points: menu 1–2 min; explore 1.5–5 min; combat 1–2 min with layer changes; puzzle or casual 2+ min, thin.
- Players tire of a loop after about 5 minutes of the same material (a rule of thumb, not a standard). Fix a short loop with variation, not with more notes: layers that enter and leave, a second chord pass, an A-end variant every 4–8 bars (`craft-pattern-variation`).
- An intro of 1–4 bars is a separate segment, not part of the loop body. A menu has none: it starts at once.

## Write the ending into the start

1. The last bar leads back to bar 0: end on a pickup, a turnaround chord (V, or the chord that bar 0 expects) or a held note that bar 0 resumes.
2. No full stop, no final chord. A ritardando or a tempo lane that differs at the end breaks the loop: keep tempo flat.
3. Same density at the end as at the start, or the seam is a level step. A fill is fine; a long silence is not.
4. Reverb, delay and release tails of the last bars must fall onto bar 0. Meloduo renders a pattern loop as the middle of three passes, so the tail of the end sounds at the start. Do not stop a tail with a cut or a gate at the end.
5. A held bass or pad note may run to the end of the range: its tail rings onto bar 0.
6. A hit that starts on step 0 (kick, cajón, bass note) is fine: it is the start of the loop. Do not move it. Pre-strokes of a rasgueado or strum on step 0 sound at the end of the loop, as in the game.

## Seam check

1. `render_preview` with `loop: true`. For a pattern pass `patternId`: the loop is the whole pattern, an empty last bar included. For a song range pass `fromBar` and `toBar` set to exactly the loop range (`fromBar` counts from 0 and includes the bar; `toBar` excludes it). It adds `mix.seam`.
2. Read `mix.seam`:
   - `levelJumpDb`: the loudness jump across the seam. For a bed or a pad aim under 1 dB (starting point). Rhythmic music jumps 5–6 dB on its own at bar 0, because a downbeat follows the quiet end of a bar: compare it with the jump into another bar of the loop that starts the same way (render that bar range), not with 1 dB.
   - `stepDb`: the sample step at the seam beyond the start onset of the loop. Aim for near 0.
   - `click`: true means an audible discontinuity that the start onset does not explain. Fix it before export. This is the number that decides.
   - `fix`: the suggested remedy. It is there only when `click` is true; follow it, then render again.
3. A `click` means a sound is cut dry at the end of the loop: a note that ends exactly on the wrap, or a tone with no release. Give it a release, or let it sustain across the seam. A hit on step 0 does not click, so do not shift it.
4. A `levelJumpDb` larger than the jump into a matching bar inside the loop (or over 1 dB in a bed) means the end is quieter or louder than the start: match the density, the last automation point and the master limiter (no limiter with a long release near the seam).
5. The seam numbers are measured on the loop as the exported file plays: the tail of the last bars is already in bar 0. So a tone that sustains across the wrap does not click, whatever its period; a `click` that stays is real. Check the last and first bars as they will play.

The numbers catch a click and a level jump. They do not show a rhythmic hiccup: check the last and first bars with `get_notation` or the note list.

## Export (the user does it)

1. File > Export audio, stems or MIDI… (Ctrl+Shift+E), Source: Bars. The dialog counts bars from 1 and both ends are included: First bar = `fromBar` + 1, Last bar = `toBar`.
2. Loop: Seamless loop (WAV only; MP3 is disabled for it). The tail of the end sounds at the start, the file is exactly the range length (a pattern: all its bars), and the WAV gets an `smpl` loop over the whole file. One-shot stays Off.
3. Level: As mixed. Peak −1 dB would set the level of each file alone.
4. Sample rate 48 kHz, Stereo (Mono for a mobile bed).
5. Play the file looped once in the engine: Godot and Unity read the loop, Web Audio needs `loopStart` and `loopEnd` in seconds.
6. WAV or OGG for loops; never MP3, which adds encoder padding and opens a gap.

An intro plus a loop: export the intro as one-shot Trim and fades, the body as Seamless loop. The engine plays the intro, then the loop.

## Pitfalls

- A tail that rings to silence before the range ends: the fold has nothing to add and the seam is dry. Let the last bars carry the reverb.
- A loop of 7 or 13 bars in a cue with a pulse: the engine and the user count bars in 4s, and layers or transitions on the bar grid drift. Keep powers of two. Odd lengths are only for non-synced beds with no beat (`genre-horror-ambient`).
- Different automation at the end and the start (a filter closed at the end): the seam jumps. Return every lane to its start value.
- A clipped seam: `mix.clippedSamples` 0 still holds.

## Related

`craft-adaptive-layers`, `craft-game-delivery`, `tool-render-preview`, `craft-pattern-variation`
