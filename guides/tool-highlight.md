---
name: tool-highlight
description: The Highlight mixer effect: a one-knob finisher with Beat, Vocal and Master characters, level-matched; when to use it and what to check.
---

# Highlight (one-knob finisher)

## What it does

`add_effect {type:"highlight"}`. One knob, `amount` 0–100 %, and a `character`. It is a "secret sauce" in the style of one-knob polish plugins, and it is meant to be obvious: clearly audible at 50 %, too much at 100 %. Inside, in order: saturation, a 3-band compressor that lifts quiet detail in the mids and highs (the OTT engine at low depth), a low bell, a presence bell and a saturated air shelf, stereo width, and a soft clip at −0.3 dBFS. `amount` 0 is a bit-exact bypass.

It works the same on quiet and on loud material: the input is brought to −14 LUFS inside and put back after.

The output loudness is matched to the input by a fixed makeup per character and amount plus a slow K-weighted follower (2.5 s, at most ±6 dB), so a change of `amount` or `character` settles in a few seconds. More `amount` changes the colour, not the level. The match is zero-sum: more top means less of the rest. `output` −12…12 dB trims on top. `get_effect {type:"highlight"}` has the notes.

## Characters

| Character | Tuning at `amount` 100 | Start at |
| --- | --- | --- |
| Beat | Bright, wide, dense. Air +9 dB at 5 kHz, lows +5.5 dB at 80 Hz, side +70 %, detail lift up to 9 dB | `amount` 30–50 |
| Vocal | Presence +8 dB at 3.2 kHz, air +5 dB at 10 kHz, a little de-essing, almost no width | 25–40 |
| Master | Beat at about half strength. Air +8 dB at 6 kHz, lows +3 dB, side +35 % | 15–30 |

Measured on a trap beat, level-matched, `amount` 50 / 100:

- Beat: 4–12 kHz +2.9 / +5.1 dB, side +2.7 / +5.7 dB, under 200 Hz −0.7 / −2.3 dB.
- Master: 4–12 kHz +2.2 / +4.0 dB.
- Vocal: 2–5 kHz +4.1 / +7.8 dB.

Presets: Default, Beat, Vocal, Master, Master subtle (amount 15, when Master is too much).

## How to use it

1. Fix the balance, the EQ and the compressor first.
2. Add Highlight last on a beat, a vocal bus or the master (before the limiter).
3. Start at the "Start at" value. Render with `render_preview` and compare the band shares (`high`, `highMid`) and `stereo` with `change`. LUFS should not move.
4. Raise `amount` in steps of 10 while the `spectrum` shows no new harshness at 3–8 kHz. Over 70 is an effect, not a polish.

## Numbers to read in render_preview

- LUFS stays within about 1 LU of the version without it. If it moves more, the part is very sparse: trim with `output`.
- The colour shows in the band shares with `change`: Master at 35 on a full trap mix moved `high` from 5 to 7 % (about +1.5 dB); expect the table numbers above only at 50 and over. Small numbers at 15–35 are normal: Master is meant to be subtle there.
- `dynamics` has band rows (`band`, `direction` down or up). The up rows of band 2 and 3 are the detail lift: on a dense master it is small (0.5–1 dB mean, `activePct` under 20 % at 35); it grows on sparse drums and on single parts. The low band has no lift.
- On sparse acoustic material (a guitar with percussion, a solo instrument) Highlight Master at 15–25 does almost nothing measurable (detail lift about 0.5 dB, active 5–10 % of the time). That is expected: use Vocal or Beat at 25–35 on the bus of the part you want brighter, or skip Highlight there.
- Width does not show in the mix `stereo.correlation` when the low end (kick, 808, sub) dominates it: the widening acts only on the side above 150 Hz. Check it on a bus or a channel render (`channelIds`), or read the side change there. `monoLossDb` and `lowSidePct` stay as they were.
- `peakDb` stays under −0.3 dBFS after it. The soft clip limits sample peaks, not true peaks (they can be a few dB higher), so it does not replace a limiter. On a hot part (peaks near 0 dBFS) the clip starts to work near `amount` 100.

## Pitfalls

- It is a finisher, not a fix. It does not cure mud, harshness or a bad balance.
- Beat on a vocal makes it sizzle. Use the character that matches the part.
- It makes the top brighter and the lows a little lower at high `amount`. On an already bright mix use Master at 15–25, or fix the EQ first.
- A solo or a mute changes what it hears. On the master it processes only the channels that play.
- Two Highlights in a chain over-process: use one. Highlight on the master after OTT on single channels or a drum bus is fine. Avoid it right after OTT in the same chain (the same bus or the master) at `depth` over about 50: both lift detail and the top.
- It does not make the track louder. For loudness use the limiter and `match_loudness`.

## Related

`tool-ott`, `tool-compressor`, `stage-master`, `stage-balance`, `craft-mix-diagnosis`, `craft-loudness-lufs`, `craft-stereo-width`, `tool-render-preview`
