---
name: genre-pop-punk
description: Pop-punk and punk numbers: fast straight eighths, power chords, double-tracked guitars, dense drums.
---

# Pop-punk and rock

Genre numbers are orientation; the reference wins. Swing values: craft-groove-swing.

## When

Use it for pop-punk, punk rock, alt rock and emo-pop: fast, driving straight eighths, distorted power chords and a sing-along chorus. Slower alt rock uses the second tempo range. Classic and hard rock (mid tempo, riffs with space): genre-rock.

## Tempo and drums

| Genre | Tempo, centre (range) | Kick | Snare / clap | Hats and other |
|---|---|---|---|---|
| Pop-punk, rock | 160 (140–190) or 100–130 | 0, 8 and syncopations | 4, 12 | eighths on hat or ride |

- Pop-punk usually sits at 160–190; many classics are near 174.
- Steps are 16th notes, 16 per bar: the beats are 0, 4, 8, 12 and the eighth-note offbeats ("and") are 2, 6, 10, 14.
- Default, the fast backbeat: kick on 0 and 8 (plus a syncopation such as 6 or 10), snare on 4 and 12, eighths on the hat. Crash or open hat in eighths in the chorus.
- Variant, the punk or polka beat (a hard, driving verse or chorus): kick on every beat 0, 4, 8, 12 and snare on the offbeats 2, 6, 10, 14, so the two alternate in eighths. Use it for a few bars of drive, not for a whole song.
- Half time for a pre-chorus or bridge: kick 0, snare 8.
- Fills on toms at the end of each 4- or 8-bar phrase; a crash on the first beat of every new section.

## Swing and groove

- Straight: `swing` 0 (craft-groove-swing). Tight to the grid is part of the style.
- Accents carry the energy: snare 115–127, hats alternate strong and weak, ghost notes rare.
- Velocity changes the tone on the Acoustic kit, so a hard chorus snare also sounds brighter.

## Harmony

- Major keys with I–V–vi–IV and its rotations; minor for darker alt rock (i–VI–III–VII).
- Power chords (root and fifth, often with the octave), down-picked in eighths.
- One chord per bar, or two per bar in a fast chorus. The bass plays the roots in eighths and doubles the guitar.

## Melody defaults

| Genre | Scale | Notes per bar | Range | Register | Phrase form |
|---|---|---|---|---|---|
| Rock riff | minor pentatonic + b7, bluesy b5 as a passing note | 4–8, eighths and sixteenths | 5–12 | riff 40–64, lead 60–84 | a 1–2 bar riff, the last bar changes |
| Pop-punk lead | natural minor, major | 6–8, straight eighths, gallop, repeated note | 5–10 | 60–84 | A A' A B or A A' B A'' |

## Form

- Song form from stage-form: Intro 4, Verse 8–16, Pre 4–8, Chorus 8–16, Verse, Pre, Chorus, Bridge 8, a double Chorus at the end. Usually 2:30–3:30.
- The chorus opens up: crash and open hats, wider guitars, open chords instead of palm mutes.

## Palette

| Genre | Defining timbre | Roles usually present | Roles usually absent |
|---|---|---|---|
| Pop-punk, rock | distorted power chords, live drums | rhythm guitar ×2, lead guitar, picked bass, live kit | pad (or quiet), arp |

## Sound candidates

| Genre | Role | Candidates | Edit for character |
|---|---|---|---|
| Pop-punk, rock | guitars | Crunch rhythm, Palm-mute chug (double with another `position` and `feel`), Lead | amp `gain` 20–30, 4x12 cabinet |
| | bass | guitar Pick bass with amp Bass grit | — |
| | drums | Acoustic Rock kit | crash and ride choice |
| | colour | Organ Drawbar organ; Lead/Rock Synth guitar lead | — |
| | hook (modern) | a synth lead (supersaw or saw lead) alone or layered with a pluck; a synth layer over a lead guitar | design it with meloduo-sound-design |

Modern internet-era pop-punk (late 2010s and on) puts synth leads, plucks and 808-style low end over the guitar wall. The Lead guitar preset alone can sound thin and dated for it: make two or three hook candidates (lead guitar, synth lead, a layer of both), render their stems and pick by role-vocal-substitute.

Role guides: role-rhythm-guitar, role-lead-guitar, role-bass-guitar, role-kick, role-snare-clap.

## FX signature

| Genre | Signature | How |
|---|---|---|
| Rock | dense drums | comp Classic on drums, Room 0.6–1 s, sat on the drum bus, a Crush bus |

- Double-tracked rhythm guitars panned hard left and right (±0.8–1); bass and kick in the centre.
- Little reverb on the guitars; a short Room on the drums.
- Low cut on the guitars at about 80–100 Hz so the bass owns the low end.

## Levels

Proposal, against the stem sum (`lu`); set the drums first, then the rest around them.
- Drum group (`mix.drumsLu`: kick, snare, hats, cymbals summed by power) about −5…−7 LU; the snare the loudest drum, at or over the kick.
- Each rhythm guitar −6…−9, the pair within 1 LU; a synth hook −4…−6 (the instrumental lead range of stage-balance).
- The top comes from cymbals: crash or ride eighths and open hats at −14…−18 LU, not from a master shelf.
- Transitions: a crash with the kick, a stop bar, a tom fill, guitar feedback (role-riser-impact). No Impact boom.

## Reference core

1. Fast straight eighths with a punk beat or a driving backbeat.
2. Two distorted rhythm guitars, wide, playing the same power chords.
3. A chorus hook that lifts: crash, open chords, a lead line on the melody. One line at a time: a lead guitar and a synth lead in one register cover each other; let them answer each other or give the second one rests. A lead guitar the listener should hear gets bars of its own (an intro riff, fills between hook phrases, a bridge or last-chorus solo); when it doubles the synth, the guitar leads and the synth sits 4–6 dB under or an octave up. A synth louder than its guitar double hides the guitar. A clean guitar line under distorted guitars is lost in a dense mix: give it a thinner bed (palm-mutes sparse or on one side, the double out), play it an octave up, or give it some crunch; check its `heardPct` in that section.
4. Picked bass locked to the kick and the guitar roots.

## Beginner mistakes

- One guitar track: no width. Always double.
- Too much amp `gain`: the chords turn to mush. Pop-punk needs less gain than metal.
- The bass fights the kick in the low end.
- The lead guitar buried under the guitar wall and a synth lead: check its `heardPct` (`masked`).
- Drums off the grid or with flat velocities.

## Engine limits for this genre

- No vocals: the hook goes to a lead guitar or a synth lead playing the vocal melody (role-vocal-substitute).
- Tidy the guitar with the gate Soft (rig Punk) and write clean note ends and rests.

The rock tempo and drum row is an estimate, not from sources.

## Related

`role-rhythm-guitar`, `tool-guitar`, `stage-track-card`, `craft-groove-swing`
