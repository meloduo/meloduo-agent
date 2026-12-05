---
name: stage-full-drop
description: Stage 5 of a track: build the densest section first by adding the roles the genre still lacks, without mud.
---

# Stage 5. Full drop

Part counts and roles are below.

It is usually easier to write the densest section first and get the rest by subtraction: you can only subtract from something full. Roles: below; sounds: the genre guide and the role-* guides.

1. See which roles the genre and the reference still lack: a pad or texture, rhythmic movement (arp, pluck, stab, guitar strumming), an answer to the hook, percussion layers, fills, transition FX, doubles.
2. Do not add a role that is foreign to the genre. Add the one that makes the section fuller or more interesting.
3. Make the signature sound and the hook with the `meloduo-sound-design` skill; do not leave them on a preset.
4. Parts share space by register, time and timbre. Two parts in the same register at the same time fight; only a few parts sit in front at once.

Check yourself: does the drop sound full, rather than "drums, bass, chords, lead"? Is there mud (`clash`, many lead parts at once)?

The numbers come from track breakdowns and lessons. If the reference disagrees with a table, the reference wins.

## How many parts

Two numbers help. "Parts in the whole track" shows thinness. "In front at the same time" shows mud. The table gives orders of magnitude, not a norm.

| Genre | Tracks in the song | In the drop or chorus | Intro | Breakdown |
|---|---|---|---|---|
| Lo-fi, sketch | 8–12 | 6–8 | 2–4 | 2–3 |
| Trap, hip-hop | 10–15 | 7–10 | 2–4 | 2–4 |
| Pop, synthwave, rock | 12–20 | 9–12 | 3–5 | 2–4 |
| House, disco, EDM, trance | 15–25 | 10–14 | 3–6 | 2–4 |

- A disco house breakdown: about 23 different parts in the track, 6 at once in the intro and 11–12 in the groove.
- A pop arrangement: about five elements in front at once, counting the drums as one.
- Subtraction needs a loop of 8–10 tracks, or there is nothing to subtract.

Keep the drum roles (kick, snare or clap, hats, percussion, fills) on separate tracks: one "Drums" track cannot be thinned out per section. Transition FX get their own track; they are not drums.

## Roles of a full drop

Roles beyond drums, bass, chords and hook:

| Role | What it gives | How in Meloduo |
|---|---|---|
| pad or texture | glue, width, length | Pad, Strings, Texture; attack from 300 ms |
| arp, pluck or stab | rhythmic movement | Arp (`arp` 1 slices the chords itself), Pluck, Brass Brass stab, Organ |
| countermelody | an answer to the hook | the second hook candidate (craft-call-response) |
| percussion ×2+ | groove beyond kick and hats | shaker, tambourine, conga, rim, clave, cowbell |
| fills | phrase boundaries | a separate tom or snare pattern |
| FX | transitions | by genre (role-riser-impact); EDM: FX Riser, Downlifter, Noise sweep |
| hook double | weight in the last drop | `copy_notes` +12 to another channel |
| swells | a rise inside a section | Brass Brass swell, Strings Slow strings, a shorter FX Riser |

How parts share space: craft-frequency-slots.

**Verify by tool:** render the drop with stems: every added part has an `lu` and `activePct` above zero (heard, not just present), `loudnessBySection` rises into the drop.

## Related

`craft-frequency-slots`, `craft-candidates`, `role-pad`, `role-pluck-arp`, `role-percussion`
