---
name: stage-form
description: Stage 6 of a track: plan the form and layer table, place clips by subtraction and check the energy curve.
---

# Stage 6. Form and layer plan

Layer table and change grid are below; the forms of a genre are in its genre guide; contrast: craft-section-contrast.

1. Before placing clips, sketch the layer plan: the sections and which tracks play in each (template below). Show it to the user briefly.
2. `place_patterns` with `sections` in one call: each section has a `name` (its marker), `bars` and the clips of that part; `like` repeats an earlier section. Then remove what the plan does not need.
3. Energy rises toward the main sections and drops in the breakdown. The last chorus or drop is usually stronger than the first, through a new layer rather than volume.
4. Listeners expect change at phrase boundaries: something small every few bars, a clear change at a section boundary.
5. Neighbouring sections differ in more than one way: set of parts, register, density, low end, filter, drum pattern.
6. One-off details (a part, a sound, a line that plays only once) make the track feel alive.

**Always**: render the song with `render_preview` and get no "holds several parts" warning.

Check yourself: is there a stretch where nothing changes for a long time? Does `loudnessBySection` rise toward the main sections, with no "Flat sections" warning?

## Layer table

Write it before placing clips. Rows are sections with bars, columns are tracks, a cell holds a pattern, "—" or "A-end". A sample of the form (do not copy the line-up):

| Section (bars) | Kick | Snare | Hats | Perc | Fill | Bass | Chords | Pad | Arp | Hook | Counter | FX | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Intro 0–8 | — | — | Hats A | — | — | — | Chords A | Pad A | — | — | — | Riser | 4 |
| Verse 8–24 | Kick A | Snare A | Hats A | — | Fill A | Bass A | Chords A | — | Arp A | — | — | — | 7 |
| Build 24–32 | Kick A | Roll | Hats B | Perc A | — | — | Chords A | — | Arp A | Hook frag | — | Riser | 8 |
| Drop 32–48 | Kick A | Snare A | Hats B | Perc A | Fill A | Bass B | Stabs | Pad A | — | Hook A | Counter | Impact | 12 |

What a good table usually shows:
- density rises from the intro to the main sections;
- the breakdown is clearly sparser;
- the last drop or chorus is denser than the first;
- a long section develops inside: its halves differ (a countermelody, a clap or swells come in).

## The 4/8/16 change grid

Music breathes in 4- and 8-bar phrases. Listeners expect events at their boundaries.

| Every | What changes | Examples |
|---|---|---|
| 4 bars | something small | a double clap, a reverse hat, a part drops out for one bar, a one-shot, filter movement |
| 8 bars | one track enters, leaves or changes pattern | new hats, the pad comes in, bass "A-end" |
| 16 bars and section boundaries | 2–4 tracks and a transition | the build → drop stack, the kick drops out |

The strongest transition goes on the biggest boundary. A long stretch with no change sounds like a loop.

## Length

A genre without a guide, or a short request ("sketch a track"): intro, verse, chorus or drop, breakdown, last drop, outro in 8-bar sections, about 64 bars. Length: seconds = bars × 240 / BPM in 4/4 (in another signature, bars × stepsPerBar × 15 / BPM).

**Verify by tool:** render the full song with stems once; `loudnessBySection` shows the contrast (breakdown 2+ LU under the drop), no "Flat sections" warning, every marker where you set it. A chorus or drop less than about 1 LU over the section before is flat: in Inspiration, make the stronger move yourself (thin or drop out the bar before, add a part at the hit: `craft-feedback`) and render again; leave it to the user's ears only when the numbers already show the contrast.

## Related

`craft-section-contrast`, `tool-patterns-clips`, `craft-pattern-variation`, `craft-ear-candy`
