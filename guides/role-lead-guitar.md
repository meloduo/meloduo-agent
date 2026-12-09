---
name: role-lead-guitar
description: Lead or melody guitar and clean picked parts: lead tone, octave melodies, fingerstyle.
---

# Lead guitar

Lead guitar: take the rig `Solo lead` (drive Clean boost at `drive` 15, amp Lead US at `gain` 34, 2x12 cab, echo, plate) or the preset `Lead` (dark neck lead, Classic `gain` 40, `bass` −6, `treble` +4). Over a guitar wall it needs its own range: cut the rhythm guitars 2–4 dB where the lead's presence sits (1.5–3 kHz), and no synth lead in the same register at the same time. Check `heardPct` in `render_preview`.

## Gain and tone

- A single note enters the amp about 15 dB lower than a chord, so a lead amp needs about 10 dB more `gain` than the rhythm: Crunch UK 36–40, Lead US 32–36. Render the stem with `render_preview` and check that a held note keeps its level for about 2 s.
- No gate on a lead: a gate before the drive closes on a held high note after about 1.5 s. If you need one, use a long `release` and `range` 20–30 dB.
- No Overdrive mode before a lead that plays above B4: that pedal adds gain only above 720 Hz, so high notes lose their fundamental. Use Boost mode for more push.
- Fizz: `treble` −3…−8, `presence` 0, cab 2x12 or 1x12 Open US. Do not use 4x12 Modern or 4x12 Vintage for a lead.

## Playing

- Vary the velocity: picked accents 105–115, passing notes 80–90.
- The guitar voice has no bend, vibrato or legato yet. A bend is not possible: write the target note as a plain note. Do not fake it with a grace note below it, that sounds like a second pick.

## Meloduo recipe

- `pluck` Finger, Pick or Thumb; `hardness` for the attack; `pickPos` (0.04–0.5) toward the bridge for a meaner tone.
- Fingerstyle and bossa: `pluck` Finger or Thumb, `noise` 0.1–0.2 for live fret noise.
- 12-string sound: raise `course` (detune between the strings of a course).
- `position` (0–12) picks the fret area; an octave melody in pop-punk: the same line `copy_notes` +12 on a second guitar channel.
- Space: a 1/4 or 1/8D echo on a send rather than a long hall; a chorus (Post-punk clean guitar, BBD I) or a phaser on a clean lead, flanger for a solo sweep (tool-modulation-fx).

## Related

`tool-guitar`, `role-rhythm-guitar`, `tool-delay`
