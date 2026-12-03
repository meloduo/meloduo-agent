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

A fade-out or any other master volume lane overrides the master fader: `masterDb` alone does nothing audible. Raise the level with `match_loudness` or `set_mix` `masterTrimDb`, which move the lane with the fader, not with the limiter `gain`.

If a stop fails, lower the target, not the stop. The shape of the track matters more than the last LU of loudness. Tell the user what was missing and why.

## Peaky parts (plucked acoustic, nylon, palmas, percussion)

A pre-master PLR far above 11 dB usually comes from one or two parts whose transients are much higher than their body. Fix those parts, not the master, in this order and at most two rounds:
1. **Find them.** Render with stems; the parts with the highest stem `peakDb` against their loudness are the cause.
2. **Compress the part first:** a fast comp (attack 1–5 ms, release 50–100 ms, ratio 4:1), `maxDb` 3–6 dB on its `dynamics` row. A transient that is tamed this way keeps the part's tone.
3. **Then clip what is left:** `sat` `shape` Hard on that part, `maxDb` ≤ 3 dB on its `sat` row of `dynamics` in `render_preview` (the clip depth). A soft-plucked or shaken part takes less than a drum; a `maxDb` near 10 dB flattens it. If `maxDb` stays above 3 even at the lowest `drive`, the part is too hot into the clip: lower its level before the `sat` (a `gain`/trim plugin or the source), not the threshold. Acoustic material (nylon and steel guitar, palmas, cajón, strings) often should not be clipped at all: its attack is its tone. Then accept a quieter master, about −16…−15 LUFS for acoustic genres, and say so in the report.
4. **Keep the part's level:** after each step raise its fader so its stem loudness against the kick in LU is back where it was (within 1 LU). A part that gets quieter after clipping lost its role.
5. **Check:** pre-master PLR down, the part's `crestDb` lower, no new warning.

When `match_loudness` says the limiter cannot reach the target, it means this section, not more limiter `gain`. After two rounds, take the lower loudness and say which part held it back. This order wins over any shorter hint from a tool.

**Verify by tool:** the final render: `lufs` −15…−13 (or the requested target), `truePeakDb` at or below −1 dBTP (`match_loudness` lands exactly at −1.0, and that is fine), limiter `maxDb` under about 6–8 dB, `clippedSamples` 0, PLR 7 or more.

## Related

`tool-master-loudness`, `craft-loudness-lufs`, `craft-delivery-report`, `stage-balance`, `tool-highlight`
