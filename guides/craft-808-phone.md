---
name: craft-808-phone
description: Make an 808 or any sub-heavy bass heard on a phone or laptop: the phoneLu number, the harmonics knob, a parallel saturation send, an octave-up layer, and the check; use when thin808 fires.
---

# An 808 that a phone plays

## When

`render_preview` warns `thin808`, a stem has `phoneLu` under −18, or the user says "I cannot hear the 808 on my phone or laptop". A phone speaker plays little under 500 Hz and nothing under 200 Hz. The ear rebuilds the note from its harmonics (the missing fundamental), so add harmonics above 200 Hz and leave the sub alone.

## The number

`phoneLu` (on the mix and on every stem, also per candidate in `compare_sounds`) is the loudness through a phone-speaker curve minus the full-range loudness, in LU. It is 0 or below; −60 is the floor.

| `phoneLu` | Meaning |
|---|---|
| under −18 | gone on a phone (`thin808`) |
| −18…−15 | faint |
| −15…−11 | carries |
| above −9 | the 808 is mostly mid: check `lufs` and the peak |

In a mix, the 808 on a phone is about `lu + phoneLu − mix.phoneLu` against the phone mix; under −18 it is masked by everything else. The curve is a model, not a measured phone.

Judge on the notes the track plays: C1 reads lower than E2 with a plain sub.

## Step 1: the knob

`set_808` params `harmonics` (0–1, default 0.45): a parallel layer of the note's own harmonics above 200 Hz. It follows the sound: `tone` tilts it and the drive type colours it, so presets stay different. The sub does not move (under 120 Hz +0.04 dB; a dark `tone` +0.1…0.3 dB).

| `harmonics` | Trap `phoneLu` at F1 | Louder by | Peak up by |
|---|---|---|---|
| 0 | −24 | 0 | 0 |
| 0.4 | −17 | 0.2 LU | 0.7 dB |
| 0.45 | −15 | 0.3 LU | 1.0 dB |
| 0.5 | −14 | 0.5 LU | 1.5 dB |
| 0.6 | −11 | 1.1 LU | 2.2 dB |
| 0.7 | −10 | 1.8 LU | 3.1 dB |

- Dark sounds (`tone` under 1.5 kHz) need 0.55–0.7 and pay about 1–1.8 LU: re-check `lu`. Clean presets 0.4–0.45. Bright or hard-driven ones 0.45–0.55: more hides their own grit. Above 0.7 the 808 stops being a sub: lower `gain`.
- Try values with `compare_sounds` (it returns `phoneLu`). After a change of 0.2 or more, read `lu` again (craft-gain-staging-balance).
- `presence` is not the tool for this: it colours the bass band (80–250 Hz). The same `phoneLu` through `presence` costs +6 LU and +7.5 dB of peak.

## Step 2: parallel saturation on a send

For a dirtier character, or an 808 that is a sample (recipe 1 of tool-saturation-amp-width):

1. `add_bus`; `set_send` from the 808 at −12…−6 dB.
2. On the bus: `eq` Low cut 150–200 Hz, then `sat` Hard or Tube with `drive` 12–20, then `eq` High cut 1–2 kHz.
3. The return counts in the 808 stem's `phoneLu`. Aim for −15…−11.
4. Phase check: the stem's `sub` share and `lu` must not drop when the send is on. If they do, raise the Low cut.

## Step 3: an octave-up layer

For a tonal layer, when grit is wrong for the genre:

1. A synth channel with a saw or a reese, mono. `copy_notes` from the 808, then `transpose_notes` +12.
2. `eq` Low cut 150 Hz and High cut 1 kHz. No reverb, no width.
3. The same note lengths. Where the 808 slides, give the layer Legato glide of the same ms, or leave those notes out. Duck both from the kick.
4. Level: the layer's `lu` 6–9 LU under the 808's `lu`; the layer's own `phoneLu` above −9. In a model, a layer −6 under the 808 gives the pair about −14, −9 gives −16, −12 gives −18.
5. Skip `thin808` (skipWarnings): the 808 stem alone still reads low.

## Check

- `render_preview` with stems: no `thin808`, or skipped with a layer that meets step 3.
- The 808's `sub` and `bass` shares stay within 2 points of before.
- Mix `peakDb` and the limiter are not up by more than 1–2 dB.
- No new `masked` or `clash` against the lead or the pad in 200–800 Hz.
- Tell the user to play the export on a real phone: the number is a model.

## Pitfalls

- Knob, send and layer all at once: pick one, two at most.
- The same `harmonics` on every 808: set it by `phoneLu`, not by habit.
- `phoneLu` above −9: the 808 buzzes and the low mids fill up.
- A wide or reverbed layer.
- A layer under 150 Hz: two owners of the sub.

## Related

`role-808`, `tool-808`, `tool-saturation-amp-width`, `craft-sound-layering`, `tool-render-preview`, `craft-kick-bass`
