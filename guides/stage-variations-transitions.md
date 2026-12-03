---
name: stage-variations-transitions
description: Stage 7 of a track: vary repeated sections and design a transition at every section boundary.
---

# Stage 7. Variations and transitions

1. Give a repeated part a variant phrase ending: `clone_pattern` and edit the last bar (a fill, a dropout, an extra hit).
2. A repeated section is not a copy: a new hat pattern, a bass variant, a countermelody, a second voice.
3. The harmonic arc "bridge → build → chorus" (craft-transitions): one key for the whole arc, and the last chord of the build leads into the first chord of the chorus. Modulate at a clear boundary, not in the middle of a rise.
4. A big transition (build → drop) combines several techniques: a roll or fill, a rise (riser, filter), the low end removed, a pause, a hit on the first beat. A small boundary needs one. Do not use the same transition everywhere.
5. Groove by genre: swing, `humanize_notes` on live parts, `humanize` and `feel` on guitars.

Check yourself: does the second drop differ from the first? Can you feel every section boundary?

**Verify by tool:** render each transition window (last 2 bars before and first bar after): the change shows in `loudnessBySection` or in the stem `lu` and bands. Re-run `check_melody` on a changed melodic part.

## Related

`craft-pattern-variation`, `craft-transitions`, `craft-groove-swing`, `role-riser-impact`
