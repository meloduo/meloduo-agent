---
name: craft-adaptive-layers
description: Adaptive game music: vertical layers that work in any combination, horizontal segments with markers, intensity states, stingers and transitions on the beat or bar.
---

# Adaptive layers and segments

The engine mixes your files at run time. You write parts that survive being switched on and off. Counts and times here are starting points, not standards.

## When

Combat, boss, exploration and tension that follow the player. For a single fixed cue use `craft-game-loop` only.

## Two techniques

- **Vertical layering.** Layers play in sync, the engine fades them by an intensity value. 3 layers is simple; 4–6 is the usual top.
- **Horizontal re-sequencing.** Short segments (a few bars each) the engine switches between at a beat, a bar or a marker. It handles big changes (explore to combat) and fights repetition.
- Most games use both: layers inside a segment, segments for states.

## States (starting set)

| State | Content | Notes |
|---|---|---|
| Explore | pad, bass or pulse, sparse melody | lowest density; leaves room for SFX |
| Tension | adds a pulse or ostinato; the melody drops out | a rise without drums |
| Combat | full drums, bass, lead or brass | the most layers |
| Victory | stinger of 2–4 s, then explore | same key |
| Defeat | short falling stinger | same key as the cue it interrupts |

A boss often has 2–3 escalating segments (one per phase), a stinger on each phase change and one on defeat.

## Write layers that work in any combination

1. Every layer has the same tempo, key, length and start point. Meloduo: one channel (or one bus group) per layer, all patterns the same bar count.
2. Each layer has its own role and register: rhythm, bass, harmony, melody, colour. Do not double a role across layers.
3. Imply the harmony in at least two layers (a bass root and a pad third), so the chord holds when one drops.
4. No layer needs another to resolve a phrase. Every layer ends its phrase on its own.
5. Put a simplified echo of the theme in the bass and the pad (`craft-game-theme`): any subset still sounds like the game.
6. Leave frequency room: a 4-layer mix that is full at all four is too dense at two. Render each layer alone and the full sum with `render_preview` stems: the stem `lu` of each layer should be within about 6 LU of the next, and the full mix `clippedSamples` 0.
7. Check combinations, not only the sum: mute and solo pairs (base + rhythm, base + melody) and render each. Clear every solo and mute afterwards.

## Layer plan (example, one combat cue, 16 bars, 140 BPM)

| Layer | Channel | Plays in |
|---|---|---|
| L1 base | pad + bass | explore, tension, combat |
| L2 pulse | ostinato, hats | tension, combat |
| L3 drums | kick, snare, toms | combat |
| L4 lead | theme melody | combat only |

Write the plan into the cue sheet (`craft-game-delivery`).

## Horizontal: segments, markers, transitions

1. Mark every segment start and every switch point with `add_markers`. Markers inside an export range become WAV cue points.
2. Switch on the bar or on the beat. End each segment on a cadence or a pickup into bar 1 of the next. Keep transition points at bar or 2-bar boundaries.
3. Pre-entry: a short lead-in (1–2 beats) before a segment that overlaps the end of the old one. Post-exit: a tail of 1–2 bars (a reverb decay). Render the lead-in and the tail as part of the segment.
4. A transition piece (1–2 bars) between two distant states: a riser, a drum fill or a held chord in the target key.
5. A crossfade of layers is 1–4 s in practice (a starting point). That is an engine setting, not something you render.

## Stingers

- 2–4 s for victory, defeat, discovery or a phase change; under 1 s for a "hit".
- Same key as the cue it interrupts, or a key a fifth away. Start on a beat.
- Write the stinger as its own pattern and export it as One-shot (Trim and fades), so its tail is kept.
- Make 2–3 variants of a victory stinger; the same one hundred times tires.

## Check

- Each layer alone is musical, not a fragment that only works under the others.
- Any pair of layers has no clash warning.
- Stinger keys match the cues they follow.

## Related

`craft-game-loop`, `craft-game-theme`, `craft-game-delivery`, `craft-transitions`, `craft-section-contrast`
