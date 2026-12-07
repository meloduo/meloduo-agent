---
name: tool-guitar
description: The guitar instrument: presets, parts and how to write them, chords, doubles, humanize and feel, amp, ranges.
---

# Guitar

`add_channel` guitar with `preset`, edits with `set_guitar`, ranges with `get_guitar`.

| Part | Preset | How to write the notes |
|---|---|---|
| Acoustic strumming | Steel strum, Muted strum, Jangle 12, Uke strum, Gypsy jazz | open chords (G 43 47 50 55 59 67, C 48 52 55 60 64, D 50 57 62 66, Em 40 47 52 55 59 64), strum D-DU-UDU in eighths, upstrokes 15–25 quieter; another pattern via `strum` on the chord notes |
| Fingerpicking | Steel fingerpick, Nylon classical | bass on the beats, top strings between them, length 1–2 beats |
| Bossa, jazz | Nylon bossa, Clean neck, Jazz box | bass on the beats, a 3–4 note chord on the syncopations |
| Funk | Clean funk | a chord on every sixteenth, velocity 110 / 50 / 70 / 50, length 1 step |
| Rock rhythm, chug | Crunch rhythm, Palm-mute chug | 2–3 note power chords (40 47 52); `add_channel` sets the amp itself; a rig preset (Punk, Grunge, Metal...) adds the whole chain |
| Bass | Finger bass, Pick bass, Muted bass, Jazz bass, Reggae bass; rigs Rock bass, Metal bass, Post-punk bass | one note at a time, 28–55 (Post-punk bass 40–57), root on strong beats |
| Banjo, mandolin | Bluegrass banjo, Mandolin | a roll in eighths; mandolin tremolo in sixteenths |

- A guitar chord is notes on one step: the voice spreads them over the strings itself.
- Fix `add_notes` range and fingering warnings right away: revoice the chord or shift `position`.
- A double: role-rhythm-guitar.
- `humanize` blurs chord timing; `feel` shifts it (below 0 rushes).
- Amp: `gain` crunch 20, lead 30, above 34 aliasing. A 4x12 cabinet gives more low end, 1x12 is brighter, 8x10 is for bass. A bass without an amp is a clean DI; for dirt take the rig Rock or Metal bass. Amp models, gate, drive and rig presets: `tool-guitar-rig`.
- Ranges: guitar 40–86 (Electric; Steel 40–84, Nylon 40–83), bass 28–64, banjo 50–89, ukulele 60–84, mandolin 55–96.

## Articulations

A note can carry `art`: `golpe` (a hand knock on the body; pitch and length do not matter), `chuck` (a muted slap of the step's chord), `rasgueado` (the step's chord as a fan of 4 fast finger strokes), `scrape` (a nail dragged along the strings; length is the scrape length), `roll` (a tremolo rasgueado: one accented stroke, then light strokes about 14 a second over the top strings for the note length, `Am@roll:4`), `rasg3` (a triplet stroke, down, down, up, spread over the note length, `{E2m@rasg3}x4`). A rasgueado or roll starts up to 30 ms before the note so its last stroke lands on the beat. Notes of one step with different arts play each their own way: a note without `art` stays plain beside a chuck chord. Only a guitar channel plays them; `add_notes` warns on another channel.

- In `lines` write the suffix `@golpe`, `@chuck`, `@rasgueado`, `@scrape`, `@roll` or `@rasg3` after the pitch: `E2m@chuck . E2m@chuck .`, `x@golpe`. `get_project_state` with notation writes them back the same way.
- In `notes` pass `art`; `edit_notes` sets it, `art: "none"` clears it.
- Flamenco and rumba: a `golpe` on the off-beats or the beat that the palmas would hit, a `rasgueado` chord on the downbeat of the phrase, plain notes or arpeggios between. Keep a golpe at velocity 60–90 so it stays a knock, not a drum. For rumba strums use `Nylon rumba` (nail, 8 % of energy at 2–6 kHz; `Nylon bossa` is a thumb, dark in a Latin mix); keep `hardness` ≤ 0.6, `noise` ≤ 0.2: at 0.65 and 0.35 the strums turn harsh. `L` (roll) is a tremolo for a short burst or a held climax chord, not for every held chord: a chord that should just ring is `D...` or `R...`.
- Funk and folk: a `chuck` on the backbeat (steps 4 and 12 of 16) with open chords on the others. A `scrape` on a bar's last step leads into the next chord.
- Notes of one step are grouped by `art`: a plain note plays plainly beside a chuck chord. A chuck or scrape note alone on its step plays all open strings; beside other notes it plays just its own.
- Use them sparingly: one or two per bar, or the part sounds like percussion.

## Chord shapes and strum rhythm

- In a `line` on a guitar channel, a chord name without an octave is a guitar voicing (`B7` and other X7 are shapes there, a note of octave 7 elsewhere): `Em`, `B7`, `C`, `F#m`, `Bm7`, `Gsus4` (open shapes for E A D G C, barre shapes for the other roots; types maj m 7 m7 maj7 sus2 sus4). With an octave (`E2m`) it stays a close-position chord; other types (dim, 9) need the octave. `get_project_state` notation writes exact shapes back by name. On a bass channel a shape plays its root only, an octave down.
- `=` repeats the previous chord or note: `{"line":"Em↓ =↑ B7↓:2 =↑","unit":"1/8"}`.
- A strum rhythm line writes chords and a pattern apart: `{"channelId","chords","rhythm","unit"}`. `chords` is one bar per `|`; two chords in a bar split it; unequal parts take `:N`, counted in the line's `unit` (`Em:3 D:3 C:2` at 1/8 is `Em:6 D:6 C:4` at 1/16). `rhythm` fills one bar and repeats for every bar (to change it per bar, split bars with `|` like `chords`: `D... .... .... .... | D.UC GUDC D.UC GURU`; fewer segments than bars cycle): `D` down, `U` up, `C` chuck, `G` golpe (the root, no string), `R` rasgueado, `L` roll, `T` triplet stroke (`rasg3`), `S` scrape, `.` no stroke, `M` the hand stops the strings, `-` hold the last stroke (extends C, G, L, T, S), `!` after a symbol accents it. D, U and R ring like a held chord: until the next stroke on the strings, an `M` or a chord change (a golpe does not stop them), so `D...` rings 4 units and `D.M.` is a stab of 2; a reggae skank is `..UM`. Strokes get natural dynamics from the line `velocity` (default 100): a down on a beat as is, an offbeat down and a chuck 8 lower, an up 20 lower, `!` 127. `L` is a repeating fan for short bursts; a ringing chord is just `D` or `R` with dots after it. Chords written as notes or in a `line` keep the lengths you give: write `Am↓:4` for a chord that rings, a short note is a muted stab.
- Rumba: `{"channelId":"c7","chords":"Em D | C B7","rhythm":"D.UC GUDC D.UC GURU","unit":"1/16"}` (`phrygian_dominant` in `set_scale` for flamenco and Spanish keys). For rumba rhythm guitar set `strum` (0–80 ms, default 14) to 12–22 ms: a tight rasgueado. Above 30 ms the strum drags behind the beat. A ballad can go to 25–35 ms; fingerpicking uses 0.
- Pop strum: `{"channelId":"c7","chords":"C G | Am F","rhythm":"D... D.U. .U.U D.U.","unit":"1/16"}`.
- Vary a section for one instrument with `clone_pattern` and `channelIds` (copy only the guitar's notes), then edit the copy.
- `~` (slide) does nothing on a guitar yet: no slides or hammer-ons.

## Guitar view

The user can see a guitar channel as chords and hand strokes (Guitar view). You get the same text: `get_notation` with `patternId` and `channelId` returns `{chords, rhythm, exact}` (`exact` false means off-grid, mixed or single-note strikes the text cannot repeat). Rewrite only some bars with `add_notes` `replace` true, `replaceFromBar`, `replaceToBar` (notes that start in bars [from, to)) and a `chords` and `rhythm` line with the same `fromBar`; the other bars keep their notes.

## Peaky plucked lead

Crest 20–25 dB alone, 25–30 in the mix: a channel limiter cuts 8 dB or more (`limiter` warning). Take the crest down first:
1. Comp `attack` 1–3 ms (or `lookahead` 1–5 ms), 3–6 dB.
2. Or a clip stage: `sat` `shape` Hard, low `drive`, `out` trims back (the limiter has none).
3. Then `limit` 3–4 dB at most (proposal).
4. `skipWarnings` `["limiter"]` only when the cut is musical; say so in `why`.

## More knobs

`pluck` (Finger, Pick, Thumb), `hardness`, `pickPos`, `pickup` (Neck, Middle, Bridge), `stiffness`, `course` (12-string detune, 0–20 ct), `mute`, `body`, `bodySize`, `noise`, `strum` (0–80 ms), `strumDir` (Down, Up, Alternate), `position` (0–12), `humanize`, `feel`. Guitar parameters cannot be automated; `set_main_pitch` moves the guitar.

## Related

`tool-guitar-rig`, `role-rhythm-guitar`, `role-lead-guitar`, `role-bass-guitar`, `tool-saturation-amp-width`
