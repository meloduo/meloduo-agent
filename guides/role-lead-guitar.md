---
name: role-lead-guitar
description: Lead or melody guitar and clean picked parts: lead tone, octave melodies, fingerstyle.
---

# Lead guitar

Lead guitar: Lead with more `gain` than the rhythm, even more mids, a 1/4 or 1/8D echo on a send. Over a guitar wall it needs its own range: cut the rhythm guitars 2–4 dB where the lead's presence sits (1.5–3 kHz), and no synth lead in the same register at the same time. Check `heardPct` in `render_preview`. For a lead amp use Lead US or drive in Overdrive mode before the amp (tool-guitar-rig).

## Meloduo recipe

- `pluck` Finger, Pick or Thumb; `hardness` for the attack; `pickPos` (0.04–0.5) toward the bridge for a meaner tone.
- Fingerstyle and bossa: `pluck` Finger or Thumb, `noise` 0.1–0.2 for live fret noise.
- 12-string sound: raise `course` (detune between the strings of a course).
- `position` (0–12) picks the fret area; an octave melody in pop-punk: the same line `copy_notes` +12 on a second guitar channel.
- Space: a 1/4 or 1/8D echo on a send rather than a long hall; a chorus (Post-punk clean guitar, BBD I) or a phaser on a clean lead, flanger for a solo sweep (tool-modulation-fx).

## Related

`tool-guitar`, `role-rhythm-guitar`, `tool-delay`
