---
name: craft-game-theme
description: A game main theme as a short motif: how to build it, reuse it across levels with variations (mode, tempo, meter, instruments), hide it in bass and pad, reharmonise.
---

# Game theme

A game theme is a short motif that survives being cut into pieces, played by one layer and rearranged by the engine. Write it first; the cues come from it. Lengths and counts are starting points.

## When

A main theme, a title screen, a character or area theme, or the first cue of a game with several levels.

## Build the motif

1. 2–4 bars, one clear rhythmic cell (`craft-melody-motif`: rhythm holds a motif more than pitch). Simple pitches: mostly steps, one leap, one peak, an open or stable ending.
2. Test it alone, in the bass octave and as a single-note arpeggio. If it is not recognisable in all three, simplify.
3. Pick it from 3–4 candidates (`craft-candidates`, `tool-check-melody`). Say in `why` what the cell is.
4. Store it in the cue sheet: notes, key, the cell (`set_project_info`).

## Reuse across cues

One motif, five or six moods. Change one or two things at a time:

| Change | Example | Effect |
|---|---|---|
| Mode | major to minor, or to dorian | town to dungeon |
| Tempo | 90 to 160 BPM | field to battle |
| Meter | 4/4 to a waltz (3/4) | a lighter or a stranger scene |
| Instruments | piano to strings, to brass, to a chip lead | a place or a faction |
| Register | an octave down, slow, thin | an ending, grief |
| Fragment | the first two bars only | a stinger, a sting before a boss |

A remix-style variant of a level theme (a "B-side": same melody, new style) is a cheap way to make more cues.

## Hide it in the layers

- Bass: the motif's rhythm on the chord roots.
- Pad: the motif's top notes as long tones.
- Arpeggio: the motif's pitches in the order of the arp.
- Then a layer subset without the lead still sounds like the game (`craft-adaptive-layers`).

## Reharmonise

Keep the melody and change the chords: this alone makes a new cue.

- Minor to major: same notes, another tonic chord (`craft-harmony-voicing`).
- Replace a diatonic chord with a borrowed one (bVI, bVII) for a darker turn.
- Slow the harmonic rhythm for ambient (one chord per 4 bars); speed it for combat.
- Pedal tone: the root held under the motif while the chords above move.
- After each change `check_melody` still passes against the new scale, and the motif's peak does not clash with a chord note.

## Climax and return

- The theme returns in full at the end of the game (the final boss or the credits), in the biggest arrangement.
- Hold the full theme back in early levels: a fragment first, the whole tune later.
- Reprise it right before a key story moment.

## Pitfalls

- A theme of 8 bars of different notes: no cell to reuse. Shrink it.
- A motif that needs its own harmony: it breaks when the chords change. Keep it chord-agnostic.
- A theme only in the lead layer: the engine drops the lead and the identity is gone.

## Related

`craft-melody-motif`, `craft-adaptive-layers`, `craft-harmony-voicing`, `craft-candidates`, `tool-check-melody`
