---
name: craft-mix-diagnosis
description: Read render numbers as symptoms and fix the cause: tonal slope, masking, dark guitars, clash, drum peaks, chainPeak.
---

# Mix diagnosis

## `clash` conflicts

At stages 3–5 notes resolve a conflict. Here a cut does.

One `clash` warning lists every pair (pair, band, shares, time together, the cut in dB and Hz) with one shared explanation. Each pair has a `clashes` row with a ready `cut`: the `channelId` of the channel with the smaller share in the band, `freq`, `gainDb` −3, `q` 1.4 and the `effectId` of its EQ if it has one.
- With `effectId`: `set_effect` with `bands: [{type:"Bell", freq, gain: gainDb, q}]`.
- Without `effectId`: `add_effect` eq on `channelId`.
- On an EQ where you ran `match_eq`, put the cut in a new EQ: the next `match_eq` erases the bands.

A static Bell or shelf of −2 dB or deeper over the band clears the warning.

Stage guidelines: no `clash`, `bassHeavy`, `subHeavy` or `thinMids`; average compressor reduction under 8 dB (`dynamics`); `change` moves the right way after each edit. Silence a deliberate genre exception (a dark genre, a heavy sub) with `skipWarnings` and name it in `why`.

## Tonal slope

Raw band shares mislead, so read the slope instead. `render_preview` with `spectrum: true` gives the mix `spectrum` in dB per third-octave band (`spectrumHz`, 0 dB = the loudest band).
1. Take the mean of 100, 125, 160 Hz and the mean of 3150, 4000, 5000 Hz.
2. Published commercial mixes fall about 2 dB per octave on third-octave bands from 100 Hz to 4 kHz (about 5 dB per octave on an FFT; Pestana, Ma and Reiss, AES 135). Over these 5 octaves that is about −10 dB.
3. Orientation (proposal, check on a reference): −6…−14 dB is in range. Below −15 the mix is dark or dull. Above −5 it is bright or harsh.
4. Above 4 kHz the spectrum falls faster. Below 30–60 Hz it falls off: a 25–31.5 Hz band at the level of 63 Hz is rumble, not bass.
5. Mud: 250–500 Hz bands 3 dB or more over a straight line from 125 Hz to 1 kHz.

Fix the part, not the master: find the stems that make the bump or the hole (step below), then EQ them. A reference the user imported wins over these numbers (tool-match-eq).

## Masking

`clash` catches two parts that share a band and play together. For a finer check:
1. Band level of a stem ≈ its `lu` + 10·log10(band share/100). It is rough: `lu` is K-weighted, the band shares are not.
2. In each band, find the loudest stem. Another stem within about 6 dB of it, playing at the same time, masks or is masked.
3. Stem `spectrum` (0 dB = that stem's loudest band) shows where the bump sits inside the band: put the cut there.
4. The part that does not own the band gets the cut or the high-pass (mix table in craft-gain-staging-balance).

## Dark, muddy guitars over a bass or 808

A guitar can sit at a normal LU and still not cut. Then the bass seems to take all the attention. Sign: a guitar or keys stem with more than about 25 % of its energy in bass and lowMid (proposal) is enough on its own. The mix slope need not be dark, and `clash` does not catch it (the part does not share a band with a louder one). Little highMid in the stem supports it.
1. High-pass the guitars at 100–150 Hz; an acoustic or nylon rhythm part at 150–250 Hz.
2. Cut 2–4 dB at 200–400 Hz.
3. Presence: a wide Bell +2…4 dB at 2–5 kHz, or a high shelf, on the lead guitar first.
4. Render, read the slope and `lu` again: a cut lowers `lu`, so bring it back in the chain.

## Drum peaks and `chainPeak`

Do not treat a peaky kick or snare with `comp` alone: with `lookahead` 0 (the default) the attack lets the hit through, and makeup raises the peak. `lookahead` 1–3 ms helps, but not on a channel that is a sidechain `source` (the key is not delayed to match). Cut peaks with a `limit` on the channel or with the source knob (`click` of an acoustic kick, `gain` in `set_drum`). The `render_preview` advice about the limiter names the knob.

`chainPeak`: the chain raises the peak by 1.5 dB or more and the output reached −1 dBFS. If only an EQ with cuts can raise the peak, that is the phase shift of the cut: keep the cut and lower the channel if it clips. Otherwise switch the plugins off one by one, or reduce the EQ boost, the drive, the makeup. Silence a deliberate boost with `skipWarnings`.

## Related

`tool-render-preview`, `tool-eq`, `craft-frequency-slots`, `tool-compressor`, `craft-gain-staging-balance`, `tool-match-eq`, `tool-ott`, `tool-highlight`
