---
name: craft-gain-staging-balance
description: Gain staging and static balance by measured LU offsets against the mix, the lead as the anchor, bass rhythm, the mix table.
---

# Gain staging and static balance

A human starts with all faders down and brings parts up by ear. You cannot hear, so you measure: each part's loudness against the mix in LU, compared with offsets from published mixes. The numbers are orientation; a reference track and the genre win.

## 1. Gain staging

1. Keep the master chain empty or bypassed (`set_effect` `bypass: true`) while you balance. The master fader stays at 0 dB and never goes above it.
2. Channel and bus faders sit at 0 dB or below. A part that needs more level gets it in its chain: instrument Level or `gain`, comp makeup, limit `gain`. A trim up stops at 0 dB.
3. To make room, lower everything with `set_mix` `allTrimDb`. A channel `trimDb` in the same call adds to it: "everything −7, bass +5" is one call.
4. Headroom before the master: mix `peakDb` about −6 dBFS (−6…−3), `clipped` 0. Single stems usually peak at −8 dBFS or lower (orientation from analog-style gain staging).

Stop: master fader 0 dB, no channel above 0 dB, mix peak −6…−3 dBFS.

## 2. Measure LU against the mix

1. Render one dense section, at most 40 s: `render_preview` with `fromBar`/`toBar` of the hook and stems. Stems and mix then cover the same window.
2. A stem's `lufs` counts only while the part plays. Correct it first: window LUFS = `lufs` + 10·log10(`activePct`/100). A stem at −12 LUFS with `activePct` 50 is −15 over the window.
3. With the master chain bypassed and the master fader at 0, the mix `lufs` is the sum of the stems. The part's LU = window LUFS − mix `lufs`.
4. Move a fader by the gap in dB: the stem moves 1:1. A large part also moves the mix, so render again and repeat once.

## 3. Offsets: the lead is the anchor

Set the lead (vocal or hook carrier) first: it has the narrowest spread in published mixes. Then bring the others in, in this order: kick and bass, the other drums, harmony, the rest.

| Part | LU against the mix | Source |
|---|---|---|
| Lead vocal, hook carrier | −3…−5 | published: −2.7 ±1.6, −3.6 ±1.3; Spotify top 25 about −4.5 |
| Instrumental lead over a dense wall | −4…−6 | proposal |
| Guitars, keys, other harmony (each) | −4…−7 | published: −5.0 ±1.9 |
| Bass, 808 | −8…−10 | published: −9.5 ±3.5, −8.1 ±3.0 |
| Kick | −9…−17 | published: −13.2 ±4.1 |
| Snare, clap | −11…−20 | published: −16.8 ±6.2 |
| Drums as a group | −4…−9 | published: −6.5 ±2.5 |
| Pads | −10…−16 | proposal |
| Hats, shakers | −14…−20 | proposal |

Genre proposals for trap, reggaeton and pop-rap (check on a reference): 808 −5…−8, kick −8…−12, lead −3…−5. `render_preview` warns with `leadQuiet` when the lead is under −6, the kick above −7 or a bass above −5.

Equal loudness is only the start. A part inside the range can still sound too big: the cause is then its spectrum or its rhythm, not its fader. Go on to the tonal check (craft-mix-diagnosis).

## 4. Bass rhythm

A bass or 808 on every beat, with the kick on every beat, works like a second kick and takes the attention, even at −9 LU.
- Read the bass stem `activePct`: near 100 % in a section with a busy kick is a warning sign. Read its notes (`get_notation`).
- Over four-on-the-floor or dembow the bass plays the root on beat 1 and the genre's syncopations, or one long note per chord, and rests between (role-808).
- A `duck` from the kick: `dynamics` `maxDb` 2–4 dB separates. Above about 4 dB on a bass that plays every beat, it pumps. If the brief does not want a pump, lower `depth` or thin the notes.
- Peaks: the bass peak sits 1.5–4 dB below the kick peak. With a `duck` or a dynamic band on the bass the peak misleads: compare LU.

Stop for steps 2–4: the lead inside its range and the loudest melodic part; every other part inside its range or a named reason; bass rhythm leaves gaps for the kick.

## Mix table

| Part | High-pass (`Low cut` band, freq) | Compressor | Pan |
|---|---|---|---|
| Kick | none or 25–30 Hz | 3–4:1, attack 10–30 ms, 3–6 dB | 0 |
| Bass | none: a 30 Hz cut shifts the phase and raised the peak by 6 dB | 3–4:1, attack 10–30 ms, 3–6 dB | 0 |
| Snare, clap | 80–100 Hz | 4:1, attack 10–30 ms, 3–6 dB | 0 |
| Hats, shakers | 200–400 Hz | none | ±0.15–0.3 |
| Percussion | 150–300 Hz | none | ±0.3–0.6 |
| Guitars over a bass or 808 | 100–150 Hz; acoustic or nylon rhythm 150–250 Hz | 2–4:1, 2–4 dB | rhythm ±0.3–1 |
| Pads, chords | 150–200 Hz, a 2–4 dB cut at 200–500 Hz | none or 2:1, 1–3 dB | 0, width 110–140 % (needs unison) |
| Lead, arp | 150–250 Hz | 2–3:1, attack 5–20 ms, 2–5 dB | 0; double ±0.6–1 |
| Reverb and delay returns | `lowcut` 200–500 Hz | — | — |
| Master | — | 1.5–2:1, 30 ms, 1–2 dB | — |

If the hook sinks or sounds thin, give it density first and fader second: a double with another timbre, a layer 6–10 dB quieter, an octave layer. A thin timbre (square, sine, bell) shows almost no lowMid in its stem.

## Related

`stage-balance`, `craft-mix-diagnosis`, `craft-frequency-slots`, `role-808`, `tool-buses-sends`
