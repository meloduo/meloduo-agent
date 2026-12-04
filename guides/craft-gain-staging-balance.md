---
name: craft-gain-staging-balance
description: Gain staging and static balance by measured LU offsets against the mix, the lead as the anchor, bass rhythm, the mix table.
---

# Gain staging and static balance

A human starts with all faders down and brings parts up by ear. You cannot hear, so you measure: each part's loudness against the mix in LU, compared with offsets from published mixes. The numbers are orientation; a reference track and the genre win.

Order: gain staging, then bass rhythm and tone (craft-mix-diagnosis), then levels by LU. A level set on a part with a wrong rhythm or a muddy tone is set twice.

## 1. Gain staging

1. The master fader stays at 0 dB and never goes above it. The master chain can stay on: `lu` is measured before it.
2. Channel and bus faders sit at 0 dB or below (preferred). A part that needs more level gets it in its chain: instrument Level or `gain`, comp makeup, limit `gain`. A trim up stops at 0 dB. An instrument `gain` and the fader move the stem peak the same dB; `gain` sits before the chain (comps and limiters react to it), the fader after it.
3. To make room, lower everything with `set_mix` `allTrimDb`. A channel `trimDb` in the same call adds to it: "everything −7, bass +5" is one call.
4. Headroom before the master: mix `peakDb` about −6 dBFS (−6…−3), `mix.clippedSamples` 0. Single stems peak at about −8 dBFS or lower (proposal).

5. Headroom is fine: a mix peak of −6…−3 dBFS is not a quiet mix. Loudness comes from a low crest before the master, not from a higher peak. Pre-master PLR = mix `peakDb` − `mix.stemSumLufs`, read with the master limiter `gain` at 0 (mix `peakDb` is after the master chain, so a driven limiter puts it at the ceiling). For a loud genre (craft-loudness-lufs) aim for about 9–11 dB (proposal): the master limiter then pulls about PLR + target − ceiling dB at the peaks (−8 LUFS, ceiling −1: PLR 11 gives 4 dB), at most 6. To lower the PLR, compress the peaky parts and tame their transients (below, tool-compressor); a quieter fader does not change it.

Stop: master fader 0 dB, no channel above 0 dB, mix peak −6…−3 dBFS; for a loud genre also PLR 9–11 dB.

## 2. Bass rhythm

A bass or 808 on every beat, with the kick on every beat, works like a second kick and takes the attention, even at −9 LU. Fix it before you move levels.
- Count the 808 or bass note starts that fall on kick steps (`get_notation`, or the notes in `get_project_state`). Stop when fewer than half of the kicks have one (proposal). `activePct` is not this count: a bass with long notes reads 100 %.
- Over four-on-the-floor or dembow the bass plays the root on beat 1 and the genre's syncopations, or one long note per chord, and rests between (role-808).
- A `duck` from the kick: `dynamics` `maxDb` 2–4 dB separates. Above 4 dB it pumps. If the brief does not want a pump, lower `depth` or thin the notes.
- Peaks: the bass peak sits 1.5–4 dB below the kick peak. With a `duck` or a dynamic band on the bass the peak misleads: compare `lu`.

## 3. Measure LU against the stem sum

1. Render one dense section, at most 40 s: `render_preview` with `fromBar`/`toBar` of the hook and stems. Stems and mix then cover the same window.
2. Read `lu` on each stem: its loudness against the mix before the master chain. Stems render without the master chain but with the master fader, so `mix.stemSumLufs` is the sum of the stems. Do not compare a stem with the mix `lufs`: that is measured after the master chain.
3. `lu` is ungated K-weighted loudness over the whole stem window, quiet gaps included. The published offsets are loudness of each stem over the song; whether those studies gated is not checked, so allow a tolerance of 1–2 LU. A stem's own `lufs` is gated (BS.1770, 400 ms blocks, −70 and −10 LU gates): a short-hit part such as a kick reads higher in `lufs` than in `lu`. `activePct` is the share of 50 ms windows within 30 dB of the stem's loudest window; use it for rhythm, never to correct a level.
4. Move a fader by the gap in dB: the stem moves 1:1. A large part also moves the sum, so render again and repeat once.

## 4. Offsets: the lead is the anchor

Set the lead (vocal or hook carrier) first: it has the narrowest spread in published mixes. Then bring the others in, in this order: kick and bass, the other drums, harmony, the rest.

| Part | `lu` against the mix | Source |
|---|---|---|
| Lead vocal | −3…−5 | published: −2.7 ±1.6, −3.6 ±1.3; Spotify top 25 about −4.5 |
| Instrumental lead over a dense wall | −4…−6 | proposal |
| Guitars, keys, other harmony (each) | −4…−7 | published: −5.0 ±1.9 |
| Bass, 808 | −8…−10 | published: −9.5 ±3.5, −8.1 ±3.0 |
| Kick | −9…−17 | published: −13.2 ±4.1 |
| Snare, clap | −11…−20 | published: −16.8 ±6.2 |
| Drums as a group | −4…−9 | published: −6.5 ±2.5 |
| Pads | −10…−16 | proposal |
| Hats, shakers | −14…−20 | proposal |

Sources: De Man et al., ISMIR 2014 and Ward et al., 2017 (stem offsets in released mixes); Mastering The Mix, 2023 (Spotify top 25, vocal about −4.5).

Genre proposals (check on a reference): trap and drill may put the 808 at −6…−8. Reggaeton and Latin pop keep the 808 at −8…−10 and the kick at −9…−12, under the lead. Lead −3…−5 for a vocal, −4…−6 for an instrumental lead.

`render_preview` warns with `leadQuiet` when the lead is under −6, the kick above −7 or a bass above −5. It takes the loudest melody line as the lead (the loudest tonal part when no line plays), so a quiet hook among several lines can hide: check each line's `lu`. Level is not audibility: a line stem gets `heardPct`, and `masked` names who covers it and where.

Equal loudness is only the start. A part inside the range can still sound too big: the cause is then its spectrum or its rhythm, not its fader. After a tone change, read `lu` again: a cut lowers it.

Stop: the lead inside its range; every other part inside its range or a named reason.

## Mix table

| Part | High-pass (`Low cut` band, freq) | Compressor | Pan |
|---|---|---|---|
| Kick | none or 25–30 Hz | 3–4:1, attack 10–30 ms, 3–6 dB | 0 |
| Bass | none: a 30 Hz cut shifts the phase and can raise the peak (`chainPeak`) | 3–4:1, attack 10–30 ms, 3–6 dB | 0 |
| Snare, clap | 80–100 Hz | 4:1, attack 10–30 ms, 3–6 dB | 0 |
| Hats, shakers | 200–400 Hz | none | ±0.15–0.3 |
| Percussion | 150–300 Hz | none | ±0.3–0.6 |
| Guitars over a bass or 808 | 100–150 Hz; acoustic or nylon rhythm 150–250 Hz | 2–4:1, 2–4 dB | rhythm ±0.3–1 |
| Plucked or nylon lead (crest over 20 dB) | 150–250 Hz | attack 1–3 ms (or `lookahead` 1–5 ms) and/or `sat` `shape` Hard, then limit 3–4 dB at most (tool-guitar) | 0 |
| Pads, chords | 150–200 Hz, a 2–4 dB cut at 200–500 Hz | none or 2:1, 1–3 dB | 0, width 110–140 % (needs unison) |
| Lead, arp | 150–250 Hz | 2–3:1, attack 5–20 ms, 2–5 dB | 0; double ±0.6–1 |
| Reverb and delay returns | `lowcut` 200–500 Hz | — | — |
| Master | — | 1.5–2:1, 30 ms, 1–2 dB | — |

If the hook sinks or sounds thin, give it density first and fader second: a double with another timbre, a layer 6–10 dB quieter, an octave layer. A thin timbre (square, sine, bell) shows almost no lowMid in its stem.

## Related

`stage-balance`, `craft-mix-diagnosis`, `craft-frequency-slots`, `role-808`, `tool-buses-sends`
