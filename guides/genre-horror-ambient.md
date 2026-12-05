---
name: genre-horror-ambient
description: Horror and dark ambient game music: drones, tone clusters, semi-silence, stingers, a score built not to tire the player over long play.
---

# Horror ambient

Genre numbers are orientation; the reference wins. Swing values: craft-groove-swing.

## When

Horror, survival, dark exploration and suspense cues, long sessions where music is a bed. For a plain calm bed use `genre-ambient`; for trailer scale use `genre-cinematic`.

## Principle: tension without fatigue

- Constant loud, dense sound tires a player in minutes (a common finding, not a number). Design for meaningful silence and few layers.
- Keep level and density low most of the time. A cue earns attention by changing, not by being loud.
- Silence is a part. A stopped drone or a held pause after tension makes the next sound hit harder (semi-silence).

## Tempo and feel

- Free or 50–80 BPM for the grid. No felt pulse; a slow heartbeat or a ticking pulse only in a chase layer.
- Notes 4–16 bars long. A 1–2 note event every few bars, then rests.
- No busy hats. Sparse percussion: a deep boom, a metal hit, a scrape, low velocity.

## Harmony

- Clusters: 3–5 adjacent notes held (a minor or major second apart) in a string or pad voice. They deny resolution.
- Minor second and tritone intervals; phrygian or locrian colour; a pitch that bends a quarter tone away from the pedal.
- A low drone (a held root or fifth, 30–60 Hz range, quiet) under everything. Harmonic rhythm: one change per 4–16 bars or none.
- Avoid a clean major triad; use an unresolved sus or a bare fifth.

## Layers

| Layer | Content | Notes |
|---|---|---|
| Drone | held root, slow filter movement | the bed; mono sub, quiet |
| Cluster | 3–5 note held chord, slow swell | enters on tension |
| Texture | noise, wind, a metal scrape | slow movement, no beat |
| Event | a single note, a bell, a reversed-feel swell | rare, in the quiet bars |
| Stinger | a sudden loud chord, an impact | 1–3 s, used rarely |

Different loop lengths per layer (for example 7, 9 and 11 bars of the same drone) avoid sync. This is the one case for odd lengths: a bed with no beat that the engine does not sync to the bar grid. A cue with a pulse keeps powers of two (`craft-game-loop`). Each layer is its own seamless file; the set drifts on purpose. To get one block instead, use a common length (the least common multiple).

## Stingers and silence

- A stinger works after a quiet stretch: cut the bed for 2–4 s, then hit. Use the same key as the bed, or a deliberate clash.
- 1–3 s, an impact + a cluster, heavy low-mid, short high band. No tail longer than the bed's.
- Do not use more than one every few minutes; used often, it stops working.
- Randomise: 2–3 variants of the same stinger.

## Sound candidates

| Role | Candidates | Edit for character |
|---|---|---|
| Drone | Pad Dark pad, Cinematic pad; Texture Dark drone, Evolving texture | slow LFO on cutoff, detune 10–25 ct |
| Cluster | Strings Slow strings, String pad | long attack, `unison` high, low cutoff |
| Texture | Texture Metallic texture; FX Noise bed | band-pass, slow `pos` |
| Event | Bell Tubular bell, Glass bell | a long reverb, a slow attack |

Role guides: `role-pad`, `role-texture`, `role-riser-impact`.

## FX and mix signature

- Hall or Plate reverb, `decay` 5–15 s, `predelay` 30–60 ms, `lowcut` 200–400 Hz on returns (`tool-reverb`).
- Slow automation: cutoff, `pos`, volume over 16–64 bars so no moment repeats exactly (`tool-automation`).
- Keep 1–4 kHz low so dialogue and footsteps are heard (`craft-game-delivery`).
- Quiet master: orientation −24…−18 LUFS in the game, no heavy limiter. Dynamics are the point.

## Reference core

1. A quiet drone and a cluster that never resolves.
2. Silence as a part of the cue.
3. Very sparse events and rare stingers.
4. Slow change, never a fast rhythm.

## Beginner mistakes

- A loud, dense bed: it tires and masks SFX.
- A stinger every 20 s: the player stops reacting.
- A resolving major chord: tension gone.
- No low cut on the reverb: a muddy low mid.

## Engine limits for this genre

- No granular or tape processing, no reverse in the synth: use a long attack and a rising volume lane. An imported audio clip can be reversed (`reverse` in `place_audio` and `edit_clips`, `tool-sampler`; `craft-engine-limits`).
- No field recordings unless the user imports them; Texture presets and FX Noise bed stand in.

## Related

`genre-ambient`, `role-pad`, `role-texture`, `craft-game-loop`, `craft-adaptive-layers`
