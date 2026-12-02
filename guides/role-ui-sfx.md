---
name: role-ui-sfx
description: UI sounds for games and apps: hover, click, confirm, error, coin, notification and level-up as short synth one-shots with timing numbers.
---

# UI sound effects

Role: feedback that fires hundreds of times. It must be short, clean and never tiring. Numbers are starting points from general practice: verify by render with `shape: true`.

## Rules

- Only commitments get a sound: click, confirm, toggle, error. Hovers are very soft or silent. Typing and scrolling get none.
- Rising pitch reads as positive (confirm, success). Falling or dissonant reads as negative (error, cancel). An error never reuses the confirm sound.
- Keep the whole UI set in one key and one timbre family: the same waveform and filter, different pitch and length.
- No reverb on frequent sounds. If a space is needed, a tiny Room `mix` under 0.1.

## Targets

| Sound | `lengthMs` | Body | Pitch |
|---|---|---|---|
| hover | 20–40 | very soft, high | 3–6 kHz band, `peakDb` 8–12 dB under the click |
| click | 50–100 | sine or triangle, tight envelope | about 600–1500 Hz, tiny drop |
| confirm | up to 200 | two notes, second a third or fifth higher | rising |
| error | 200–500 | square or saw, low-passed | about 200–500 Hz, falling or a tritone |
| toggle on/off | 60–120 | click pair | on higher, off lower |
| notification | up to 500 | two or three bell tones | rising, soft |
| coin | 150–400 | bright, two notes, second a fourth to octave up | around 1–2 kHz, see `role-retro-sfx` |
| level-up | 600–1500 | rising arpeggio, major triad or pentatonic | add a shimmer layer |

## Meloduo recipes

Synth channel, `mode` Mono, short notes at step 0, tempo 240 BPM. Pattern length: at least the sound length plus about 20 %: bars = length ÷ (240 ÷ BPM) s; one bar is 1000 ms, so a 1.5 s level-up needs 2 bars.

1. **Click.** Oscillator A sine or triangle, `noise` 0 (or 0.05 for a tick), amp envelope attack 0–1 ms, decay 30–60 ms, sustain 0, release under 30 ms. A `mods` row env2 → pitch with a small positive amount (0.05) and `e2Decay` 20–40 ms gives a tiny downward chirp (sign rule in `role-retro-sfx`). `cutoff` open (above 8 kHz).
2. **Hover.** Same, an octave up, 20–40 ms, channel `volumeDb` about −10 against the click.
3. **Confirm.** Two notes in the pattern: for example C6 then G6, each one step long at 240 BPM (62.5 ms), the second one with a decay of about 120 ms. Triangle or sine.
4. **Error.** Square or saw, `fModel` Ladder, `cutoff` 800–1500 Hz, two notes falling (a minor third or a tritone), 150–250 ms each, `drive` light.
5. **Coin.** Two notes about 5 or 12 semitones apart, the second held; square or saw with `cutoff` open. Sine layer one octave up adds shine.
6. **Notification.** FM bell: `warp` FM from C on osc A (a sine), osc C as the modulator (`semi3` sets the ratio, `level3` may stay 0), `warpAmt` 0.2–0.4 with env2 → `warpAmt` for a brighter strike; a decay of 300–500 ms.
7. **Level-up.** Arpeggio up the triad in sixteenths at 240 BPM, one more octave on the last note held 3–4 steps; add a second channel of noise through High cut at 6 kHz for shimmer, short Hall `mix` low only on this one.

Starting-point two-tone alerts (Hz, from classic alert tables, treat as seeds): happy blip 349 Hz; affirmative 238 then 317; message alert 619, 571, 365, 206; finished 365, 571, 619, 206.

## Measure

`render_preview` on the pattern, `shape: true`:
- `onsetMs` under 5 (no silence before the sound), `peakMs` under 15 for clicks;
- `lengthMs` within the table (it counts to −60 dBFS, so `decay40Ms` is the better length of the audible part);
- `pitch` track: rising for confirm and coin, falling for error;
- `peakDb` about −1 to −3 across the set; `lufs` within ±1 LU between clicks.

## Pitfalls

- A click with attack over 5 ms feels laggy.
- Hover as loud as click.
- Error and confirm with the same spectrum: read `compare_sounds` `differs`.
- A long tail on a click: the next click stacks on it.

## Related

`role-retro-sfx`, `craft-sfx-variations-naming`, `tool-synth-modulation`, `tool-render-preview`, `craft-candidates`
