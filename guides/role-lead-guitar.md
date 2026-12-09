---
name: role-lead-guitar
description: Lead or melody guitar and clean picked parts: lead tone, octave melodies, fingerstyle.
---

# Lead guitar

Lead guitar: take the rig `Solo lead` (drive Clean boost at `drive` 15, amp `Solo lead` = Lead US at `gain` 34, 2x12 cab, echo, plate) or the preset `Lead` (dark neck lead, Classic `gain` 40, `bass` −6, `treble` +4). Over a guitar wall it needs its own range: cut the rhythm guitars 2–4 dB where the lead's presence sits (1.5–3 kHz), and no synth lead in the same register at the same time. Check `heardPct` in `render_preview`.

## Gain and tone

- A single note enters the amp about 15 dB lower than a chord, so a lead amp needs about 10 dB more `gain` than the rhythm: Crunch UK 36–40, Lead US 32–36. Render the stem with `render_preview` and check that a held note keeps its level for about 2 s.
- No gate on a lead: a gate before the drive closes on a held high note after about 1.5 s. If you need one, use a long `release` and `range` 20–30 dB.
- No Overdrive mode before a lead that plays above B4: that pedal adds gain only above 720 Hz, so high notes lose their fundamental. Use Boost mode for more push.
- Fizz: `treble` −3…−8, `presence` 0, cab 2x12 or 1x12 Open US. Do not use 4x12 Modern or 4x12 Vintage for a lead.

## Playing

- Vary the velocity: picked accents 105–115, passing notes 80–90.
- Vibrato is automatic: with `vibrato` above 0 (0.5 on Lead and Solo lead) every single note held past 0.25 s shakes upward, 5.5 Hz, 30 cents peak to peak at 0.5, growing over 0.3 s. Short notes, runs and chords get none, so hold the notes that should sing: a half-note or longer. `vibrato` 0.3 is subtle, 0.8 is a wide singer.
- Legato (`legato` On, on Lead and Solo lead): a single note that starts while the previous one still sounds for 20 ms or more is a hammer-on or pull-off, up to 12 semitones away: no pick, softer, the pitch moves at once. In a line write `~` on the first note of the pair: `E5:2~ G5:2 E5:2~ D5:2`. In notes, make the first note about 1/32 longer than its slot. Notes that only touch are picked, so write the picked accents without `~`. In a run, `~` on every note except the one just before a picked note.
- With `legato` On an arpeggio written with overlaps becomes hammer-ons on one string, with no let-ring: for a ringing arpeggio use a rhythm preset or set `legato` Off.
- Bend: `@bend` on a single note, on any guitar preset. The pitch glides in 0.15 s (at most 40 % of the note) from the single note that rings or ended just before it, up to 12 semitones away, else from a whole tone below. Write the grace note, then the target: `D5 E5:6@bend` (whole-tone bend), `D5:1 Eb5:6@bend` (half-tone). Bend and release: `E5:4@bend D5:4@bend` (the second note bends down). Vibrato starts on the bent note after 0.25 s. A chord ignores `@bend`. Do not bend every note: one or two per phrase, on long notes at the end of a line.

## Meloduo recipe

- `pluck` Finger, Pick or Thumb; `hardness` for the attack; `pickPos` (0.04–0.5) toward the bridge for a meaner tone.
- Fingerstyle and bossa: `pluck` Finger or Thumb, `noise` 0.1–0.2 for live fret noise.
- 12-string sound: raise `course` (detune between the strings of a course).
- `position` (0–12) picks the fret area; an octave melody in pop-punk: the same line `copy_notes` +12 on a second guitar channel.
- Space: a 1/4 or 1/8D echo on a send rather than a long hall; a chorus (Post-punk clean guitar, BBD I) or a phaser on a clean lead, flanger for a solo sweep (tool-modulation-fx).

## Related

`tool-guitar`, `role-rhythm-guitar`, `tool-delay`
