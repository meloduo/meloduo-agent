---
name: role-ambience-bed
description: Ambience beds for games as seamless loops plus spot one-shots: realistic beds from recordings, stylised wind, room tone and noise layers from the synth, with loop checks.
---

# Ambience beds and spot sounds

Build a seamless loop bed and play sporadic one-shot spot sounds over it, so the loop does not reveal itself. Numbers are starting points: verify by render.

**Realistic beds come from recordings.** Synthesized rain, fire and water were rejected by ear: they read as noise, not as the thing. For a realistic bed the user imports a recording (Freesound CC0, Sonniss GDC bundles); you cut a loop range, let its tail fold over the seam (Seamless loop export) and add spot one-shots sliced from recordings. The noise recipes below are for stylised games, distant wind, room tone and a background layer under a recording.

## Noise colour

The synth `noise` knob has a colour, `noiseColor`: White, Pink or Brown. Use Pink for wind and rain, Brown for rumble and surf. Filters shape it further.

## Beds (synth channel, `noise` 1, oscillators filtered out)

No switch turns the oscillators off: `noise` adds on top of osc A and B, and `mixB` only crossfades them. Play a very low note (C0–C1, under 35 Hz) and use a High-pass or Band-pass `cutoff` of 300 Hz or more: the filter removes the sine. A low-pass bed (rumble, surf) keeps a faint tone at the note; check `bands.sub`.

| Bed | Recipe |
|---|---|
| wind | Pink noise, Band-pass 200–1500 Hz, `cutoff` and amp driven by slow random LFOs (0.05–0.5 Hz, `l2Free` 1, different rates); a narrow resonant band at 1–3 kHz for whistle gusts |
| rain | broad noise, High-pass about 500 Hz plus a Band-pass; many tiny droplets are the same noise; add spot drops (below) |
| fire | hiss: noise High-pass about 1 kHz, amp modulated by a slow random LFO (about 1 Hz); crackle: spot clicks; low "woof" a Band-pass near 30–60 Hz, soft clipped (`sat`) |
| water, stream | noise Band-pass 800–2400 Hz with a fast random LFO on `cutoff`; bubbles as spots |
| sea, surf | Brown noise, amp swell at 0.1–0.2 Hz |
| room tone | very quiet low-passed noise, 100–400 Hz, plus a faint high hiss |
| machine hum | the drone recipe of `role-magic-scifi-sfx` |

Bed `volumeDb` low and steady: it sits under all else. Keep it out of the sub: Low cut about 60–150 Hz unless it is a rumble.

## Spot sounds (separate one-shots, own pattern each)

Pattern length: at least the sound length plus about 20 % (`craft-sfx-variations-naming`).

- Bubble: Sine, env2 → `pitch` rising from about 1–3 kHz up (a short chirp: negative amount, sign rule in `role-retro-sfx`), decay 50–80 ms; smaller bubble is higher, quieter, shorter.
- Rain drop, fire crackle: a noise click 0.5–20 ms with a decay of 20 ms, random band 100–1000 Hz; make 4–8 variants.
- Bird, creak, drip, distant thunder: short synth sounds, 4–8 variants each, played by the engine at random every 3–20 s.
- Spots are mono and positioned by the engine; the bed is stereo.

## Seamless loop

1. Make the bed's modulation periodic: every LFO period divides the loop length, or use `l2Free` 0 with a `l2Sync` value that fits whole bars. Loop 4–16 bars; at 120 BPM that is 8–32 s (the game bed often is longer: 30–120 s, an orientation).
2. One pattern, the long note held for the whole loop. Render with `loop: true` and `shape: true` on that pattern.
3. Read `mix.seam`: `levelJumpDb`, `stepDb`, `click` and `fix`. Click false and jumps small (under about 1 dB) is a good seam. The numbers are measured after the Seamless loop fold, as the export plays, so a `click` is real: follow `fix`.
4. Free-running random LFOs may break the seam: set them to fixed rates or sync, or test again after each change.
5. Reverb or delay tails do not wrap: use the user's export option Loop > Seamless loop (WAV only; see `craft-sfx-variations-naming`), or keep the bed dry and add the room in the engine.
6. Do not deliver MP3: encoder padding breaks loops. WAV is the source; the engine converts.

## Measure

`render_preview`: `lufs` steady across bars (`loudnessBySection` flat on purpose), no peaks above −3 dBFS, `stereo.correlation` positive, mono-compatible (`monoLossDb` under 3 dB). A bed that "pumps" has an LFO that is too deep.

## Pitfalls

- A bed with a repeating pattern the ear catches: add the second LFO at another rate, or a longer loop.
- One loud spot in the loop: put it outside the bed.
- Wide low-end noise: `lowSidePct` rises.

## Related

`role-texture`, `role-magic-scifi-sfx`, `craft-sfx-variations-naming`, `tool-synth-modulation`, `tool-render-preview`, `tool-reverb`
