---
name: tool-master-loudness
description: The master chain and match_loudness: chain order, windows on long songs, peaks and the limiter.
---

# Master chain and match_loudness

## Master chain

1. EQ when needed. To trim the edges, use the presets `Master / Clean ends 20 Hz–20 kHz`, `Master / Clean ends 30 Hz–18 kHz`, `Master / Clean ends 40 Hz–16 kHz`.
2. comp "Mastering / Gentle 1.5:1", aiming at 1–2 dB of reduction. The "Gentle glue" preset on the master reduced 3–4 dB in tests and flattened the difference between sections; if you use it, raise the threshold.
3. limit "Master -1 dB". The preset has `gain` 1: keep it at 0–2 and raise loudness with `match_loudness`. The limiter comes last. For a hard −1 dBTP use `Master strict -1 dBTP` (ceiling −1.5): the limiter can pass its ceiling by 0.3–0.7 dB.
4. Optionally `character: "Gentle"` or `"Warm"` on the master EQ for light saturation. Keep Clean for a clean master. Use Warm for the "analog warmth" character from the card.

## Faders and gain

- The master fader stays at 0 dB or below. `set_master` and `set_mix` refuse a higher value.
- Channel and bus faders may sit slightly above 0 dB, but 0 dB or below is better. A trim up stops at 0 dB (or where the fader already is), and `match_loudness` never lifts them.
- Balance by pulling the other channels down (`set_mix` `allTrimDb`). For more level on one part, raise it in its chain: comp makeup, limit `gain`, or the instrument `gain`.
- Loudness comes last, from the master limiter. Limit its peak reduction (`maxDb`), not its `gain`: about 6 dB at most. A quiet mix needs more gain before the limiter touches it; with the mix peak at about −6 dBFS and the ceiling at −1, the first 5 dB of gain cost no reduction. More reduction than that is a crest problem: pre-master PLR (mix `peakDb` − `mix.stemSumLufs`) should be about 9–11 dB for a loud genre (proposal; craft-gain-staging-balance, point 5).

## match_loudness

`match_loudness`:
1. It moves the master fader, never above 0 dB. With a limiter on the master the limiter `gain` goes up (`limiterGainDb`) until the limiter cuts about 6 dB at the peaks (`limiterPull.maxDb`); where the browser cannot measure reduction, to 6 dB of gain. A master `volume` lane moves as a whole (`masterDb` is its loudest point). `moved` says what it changed, from → to, for example "master fader -2 → 0 dB, limiter gain 0 → 2.5 dB"; `masterDb` and `limiterGainDb` are the values after. To go quieter it takes the limiter `gain` out first, then lowers the fader.
2. Run it on the whole song if the last full render without stems (`stems: false`) took under 100 seconds. Otherwise use a window of the last drop with a correction: window target = target + (window LUFS − song LUFS), both numbers from one full render with the finished master chain.
3. If the target is out of reach (the fader is at 0 dB and the limiter gain is at its cap, or the master has no limiter), it changes nothing more and gives `missingDb`. With no limiter, add one first (`add_effect` `limit` on master). The warning gives the pre-master PLR and names the peakiest stem: lower the crest there (fast comp, `sat` `shape` Hard, tamed transients), not the faders, or accept a quieter master.
4. It stops by itself (`stoppedBecause`) when 1 dB more gain gives under 0.3 LU, when the limiter pulls more than 4 dB on average (`meanDb`), or when the sections flatten. The result gives `loudnessBySection`, `limiterPull` and `changed`: check the shape without an extra render.

Final step: `render_preview` of the whole song (`stems: false`). If the loudness is outside the range, move the master by the difference with `set_master` and check again.

## Peaks and the limiter

- `truePeakDb` ≤ −1 dBTP is a hard gate. For a master louder than −14 LUFS the target is −2 dBTP (Spotify's recommendation): between −2 and −1, lower the limiter `ceiling` by the difference once. The limiter holds the ceiling on true peak: the output goes above `ceiling` only if another plugin sits after the limiter.
- Master limiter reduction: average (`meanDb`) 1–3 dB (up to 4 dB for a loud master); act above 4 dB. Peak (`maxDb`): aim for about 6 dB or less over all master stages (comp and limiter together; orientation from mastering practice).
- The master `limiter` warning needs `maxDb` of 6 dB or more. With `meanDb` under 3 dB it warns from `maxDb` 8 dB (proposal), whatever the `gain`: those are the peaks of one part. With `meanDb` of 3 dB or more it stays silent only when `gain` is above 0.5 dB, `meanDb` is 4 dB or less and `maxDb` minus `gain` is under 8 dB. The next step is a lower `gain` or less crest upstream (a fast comp or a clip stage on the peakiest part). Skip it with `skipWarnings` `limiter` only when the cut is musical.
- PLR (`truePeakDb` − `lufs`) of 7 dB or more; under 7 the master is usually over-limited.
- If the average is higher, lower the loudness target.
- If the peak is higher with a normal average, those are the peaks of one part: the warning names the stem with the highest peak. Cut them on that stem: `add_effect limit` with `gain` 0 and `ceiling` 4 dB below its `fxPeakDb`, but no higher than 0 dB. If `fxPeakDb` is above +4 dB, make the source quieter first (`set_drum` gain, `scale_velocity`).
- A channel limiter's `ceiling` is measured before the fader: compare it with `fxPeakDb` (`render_preview` with `channelIds`, or the warning text), not with `peakDb`. A channel limiter cuts 2–4 dB; if it cuts more, raise `ceiling`.
- A compressor on the hats does not help: it squashes the whole part and the peaks remain.

## Related

`craft-loudness-lufs`, `stage-master`, `tool-render-preview`
