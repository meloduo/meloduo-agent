---
name: stage-master
description: Stage 10 of a track: master chain, loudness target, true peak, limiter stops and the delivery report.
---

# Stage 10. Master and delivery

Follow tool-master-loudness and craft-loudness-lufs. The target is −14 LUFS; go louder only when the user asks in words. A loud genre or reference is not such a request.

**Always**: `truePeakDb` ≤ −1 dBTP and `mix.clippedSamples` 0. The master fader never goes above 0 dB.

## Before the master

The mix is balanced (stage-balance) and peaks at about −6 dBFS before the master chain (the stem sum, `mix.stemSumLufs`, is that mix). Headroom is fine; loudness comes from a low crest. Pre-master PLR = mix `peakDb` − `mix.stemSumLufs`; for a loud target aim for about 9–11 dB (proposal), so that at most 6 dB of limiting reaches it (limiting at the peaks ≈ PLR + target − ceiling). If the mix needs more than 6 dB, fix it before the master: compress the peaky parts, tame transients, or clip them (`sat` `shape` Hard); do not raise the peak or the limiter `gain` (craft-gain-staging-balance, point 5).

## Order and stops

1. EQ if needed, then comp "Mastering / Gentle 1.5:1": `dynamics` `meanDb` 1–2 dB.
2. Limiter last, `gain` 0–2 dB, then `match_loudness` sets it.
3. Read the whole song (`stems: false`) and stop when all hold:

| What | Stop | Source |
|---|---|---|
| `truePeakDb` | ≤ −1 dBTP; ≤ −2 when louder than −14 LUFS | −1 dBTP is a hard limit for encoders; −2 dBTP is Spotify's recommendation for louder masters |
| `lufs` | −15…−13; a loud target only on request | streaming normalizes to −14 |
| Limiter peak reduction (`maxDb`) | about 6 dB at most; the `gain` may be higher on a quiet mix | orientation |
| Limiter `meanDb` | 1–3 dB, a loud master up to 4; act above 4 | about 2 dB per stage (iZotope guidance); the tool and `match_loudness` stop above 4 |
| Peak reduction, all master stages | about 6 dB in the loudest section | orientation; the tool warns from `maxDb` of 8 dB with a low `meanDb` (a part's peaks, whatever the `gain`) |
| PLR = `truePeakDb` − `lufs` | 7 or more; under 7 is over-limited | released masters: about 8–9 |
| `loudnessBySection` | breakdown 2+ LU under the drop | craft-loudness-lufs |

If a stop fails, lower the target, not the stop. The shape of the track matters more than the last LU of loudness. Tell the user what was missing and why.

## Related

`tool-master-loudness`, `craft-loudness-lufs`, `craft-delivery-report`, `stage-balance`
