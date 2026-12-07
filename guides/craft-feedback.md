---
name: craft-feedback
description: Turn a user's note ("hit harder", "too loud at 0:40") into a checked action: place it, test the words against numbers, pick the move, verify.
---

# Turning a note into an action

Do not act on the words alone. Place the note, check it against numbers, choose the dimension, then prove the change by a tool.

## 1. Place it

A time is a bar: bar = seconds × bpm / (60 × beats per bar), counted from 0. In 4/4: seconds × bpm / 240. Example: 0:40 at 120 bpm is bar 20. Take the bpm and signature from `get_project_state`; in other signatures use `stepsPerBar`.

Find the section from the markers. If the note is unclear ("the second hook"), say which section and bar you picked, in one line.

## 2. Check the words against numbers

Render that window with stems (`fromBar`–`toBar`, a few bars each side). Then decide which dimension the words point to:

- level: the stem `lu` against the others;
- tone: `bands` and `spectrum`;
- dynamics: `crestDb`, `peakDb`, the `dynamics` rows;
- notes and velocity: `get_notation`, peak velocity, density;
- arrangement and contrast: `loudnessBySection`, how many parts play;
- space: `stereo`, `dry` hint, sends.

If the numbers contradict the obvious reading, act on the dimension that fits and say why. Example: "hats too loud", but the hat stem is already 17 LU under the mix and 99 % of its energy is above 6 kHz, with a roll at velocity 127. The fix is tone and velocity, not a fader cut.

## 3. Vague words, likely dimensions, first moves

| Words | Likely dimension | First moves |
|---|---|---|
| hit harder, bigger, more impact | arrangement and contrast | Thin or drop out the bar before (break, filter, no kick). Then add energy at the hit: a layer, a wider chord, an impact. Not a layer alone. |
| cuts the ear, harsh, sharp | tone, peak velocity | Check highMid and high share, then velocity peaks and rolls, then the sound's brightness. Level last. |
| muddy, warmer, thin, dull | tone | `craft-mix-diagnosis`, `tool-eq` |
| punchier, flat | dynamics | attack and crest, kick and bass fit (`craft-kick-bass`) |
| wider, narrow, empty | space and stereo | `craft-stereo-width`, `craft-space-depth` |
| busy, cluttered | arrangement | fewer parts or notes, `craft-frequency-slots` |
| darker, brighter | tone | less or more above 5 kHz: the sound's filter first, then EQ |
| shaking, trembling | modulation | vibrato, tremolo or a fast LFO: find which before you change notes |
| too loud, too quiet | level, but check `lu` first | read the stem `lu`; if it is already in range, look at tone |

For a symptom not here, use the symptom table in `meloduo-mix`.

## 4. Verify

1. Render the same window again with stems. Same `fromBar`–`toBar`, so `change` compares.
2. Report before and after: the stem or section `lu`, the band that was the cause, and any warning.
3. Re-run the tools the change touches: `check_melody` after a note change; the Legato or Mono warnings of the synth.
4. A change under about 1 LU, or a targeted band that barely moved, is small. Say so. Offer the stronger move instead of calling it done. "+0.2 LU" is not "hits harder".
5. A part you boosted must be audible: its stem `lu` and `activePct` must show it. If it stays inaudible, the cause is the sound or the notes, not the level.

## Related

`craft-mix-diagnosis`, `craft-section-contrast`, `craft-gain-staging-balance`, `tool-render-preview`, `craft-delivery-report`
