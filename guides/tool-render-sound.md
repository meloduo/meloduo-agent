---
name: tool-render-sound
description: render_sound: a sound from your own JavaScript DSP code, as a one-shot for the sampler or a wavetable for the synth; the helpers, limits, recipes and the check loop.
---

# Sound by code (render_sound)

Use it when the presets and synth knobs cannot give the timbre: metal, glass, strings, FM bells, a kick or riser built to measure, a wavetable that morphs by formula. You write JavaScript, the tab renders it into a project sample, and `to` puts it on a channel. Same code and same `seed` give the same audio.

Do not use it for realistic recordings (voices, live instruments, street or room ambience): those are the user's samples (`tool-sampler`). Code makes synthetic and physical-model sounds, not recordings.

## Call

`render_sound({name, kind, code, seconds?, frames?, seed?, sampleId?, to?})`
- `kind: "shot"`: a one-shot of `seconds` (0.05–10, default 2) for a sampler. The tab removes the DC offset, normalizes to −1 dBFS and fades the last 5 ms. Level in your code does not matter, shape does.
- `kind: "table"`: a wavetable of `frames` (8, 16, 32 or 64, default 64), 2048 samples per frame. Each frame is normalized by itself; a silent frame is a warning, all frames silent is an error. Meant for a synth oscillator.
- `to`: `{"synth":{"channelId":"c4","osc":"A"}}` (table only, osc A, B or C), `{"sampler":{"channelId":"c9"}}` or `"newSampler"` (a new sampler channel). Without `to` the sample is only added to the project.
- `seed` (integer ≥ 0, default 1) seeds `h.rand` and `h.noise`.
- `sampleId`: re-render the code into that existing code sample (same `kind`) instead of adding a new one. The sample keeps its id, so every channel and table slot that uses it plays the new sound at once; `name` renames it. Use this for every variant of one sound: it leaves no unused samples. A missing sample, an imported file or the other kind is an error before the render; so is a result identical to another sample.
- The result has `sampleId`, `bound` (the channel it was set on) and `warnings`; the same code again reuses the sample. A **shot** also has `seconds`, `bands` (the six band shares in %, as in `render_preview`) and `shape` (`lengthMs`, `decay20Ms`, and `pitchStartHz`/`pitchEndHz` when the sound has a pitch). A **table** has `frames` and `bright`: the spectral centroid of the first, middle and last frame in harmonic numbers (1 = a sine, a saw of 512 harmonics is about 75), so you see how the morph moves without rendering a pattern. A silent frame gives `null`. If audio clips use the sample and a re-render changes its length, the clips keep their length (a warning says so).

## The code

`sr = 48000`. The code is a function body, no `import`, no network, no `postMessage`.

- **Shot:** you get `out` (a `Float32Array`, `seconds * sr` samples), `sr` and `h`. Fill `out[i]` in a loop; time is `t = i / sr`.
- **Table:** you get `k` (frame, 0 to F−1), `F` (frame count), `x` (phase in the period, 0 to 1) and `h`. Return one sample for each call. The morph is a function of `k / (F - 1)`.

Helpers in `h`:
- `h.TAU` is 2π.
- `h.rand()` is 0 to 1; `h.noise()` is −1 to 1 (both seeded).
- `h.svf()` makes a state-variable filter: `const f = h.svf(); const {lp, bp, hp} = f(x, fc, q)`. Keep one filter per signal and call it once per sample.

Everything else is plain `Math`: `sin`, `exp`, `tanh`, `pow`, `round`.

## Limits and errors

- Code up to 16384 characters. A run longer than 5 s is stopped: use fewer partials or a shorter sound.
- `NaN` or `Infinity` in the output is an error with the sample index: check divisions and `exp` of large numbers.
- Almost silent output is an error and no sample is made: a shot below −80 dBFS before normalizing (check that the code writes to `out`), a table with every frame silent. Some silent table frames stay a warning.
- A table body must end with `return <sample>`: a call that returns a non-number is an error naming the frame and `x`.
- A syntax error names its line and column in your code (`line 3, column 13`).
- A code error returns its message: fix and call again. Renders run one at a time.
- `seconds` with a table, or `frames` with a shot, is ignored with a warning. A shot cannot go to a synth oscillator.

## Recipes (orientation numbers, change them)

Shots:
1. **Metal plate (modal):** a sum of 6–8 sine modes with inharmonic ratios, each with its own `exp(-t / d)`; high modes die faster. Add a 3 ms noise click for the stick.
2. **Glass chime:** modes at ratios 1, 2.32, 4.25, 6.63, 9.38; each mode has a twin 1–5 Hz higher, so the ring beats. Decay 2–4 s, lower modes longer.
3. **Plucked string (Karplus–Strong):** a noise burst loops in a delay line one period long (`n = round(sr / f)`); each pass averages two neighbours (`0.5 * (x + next)`) times 0.997. Highs die first, as on a real string.
4. **FM bell:** `sin(TAU*fc*t + index * mod)`, modulator ratio about 3.5, `index = 6 * exp(-t / 0.6)` (falls faster than the level), modulator feedback about 0.7.
5. **Kick:** a sine whose pitch falls `45 + 135 * exp(-t / 0.04)`, phase by accumulation (`ph += TAU * f / sr`), body decay 0.45 s, a 2 ms noise click, `tanh(1.8 * x)`.
6. **Riser to a bar length:** set `seconds` to the bars you need (bar = 240 / bpm s in 4/4; at most 10 s, for a longer riser use fewer bars or stretch it in the sampler); `u = t / T`; a band-pass noise with `fc = 200 * 40^u` (Q 6), a sine rising 110 Hz × 4^u, level × `u^1.5`.
7. **Chaos:** the logistic map `x = r*x*(1-x)` stepped every 40 samples with `r` from 3.5 to 4, through a low-pass at 2.5 kHz: a tone that falls apart into noise.

Tables (`k`, `F`, `x`, `h`):
8. **Vowel (formant):** 40 harmonics `sin(TAU*n*x) / sqrt(n)`, each times a bump `exp(-((n - c)**2) / 8)`; move `c` from 2 to 24 over the frames.
9. **Folds:** `Math.sin(gain * Math.sin(TAU*x) * Math.PI / 2)`, `gain = 1 + 9 * u`.
10. **Sync:** `Math.sin(TAU * ratio * x) * (1 - x)`, `ratio = 1 + 7 * u`; the fade hides the reset click.
11. **Odd to even:** harmonic `n` has level `(n % 2 ? 1 - u : u)`, plus 0.5 on `n = 1`; a hollow square at the start, brighter, octave-heavy at the end.
12. **Steps:** `Math.round(s * levels) / levels`, `levels = 2 + 30 * (1 - u)`; a bit-crush morph.

Here `u = k / (F - 1)`.

A full shot (kick):

```js
let ph = 0;
for (let i = 0; i < out.length; i++) {
  const t = i / sr;
  ph += h.TAU * (45 + 135 * Math.exp(-t / 0.04)) / sr;
  const body = Math.sin(ph) * Math.exp(-t / 0.45);
  const click = h.noise() * Math.exp(-t / 0.002) * 0.4;
  out[i] = Math.tanh(1.8 * (body + click));
}
```

A full table (folds):

```js
const gain = 1 + 9 * (k / (F - 1));
return Math.sin(gain * Math.sin(h.TAU * x) * Math.PI / 2);
```

## Where to use what

- Prefer tables for synth leads, basses and pads: the morph runs over the table position (`pos`, an LFO or an envelope), and the note pitch comes from the synth.
- Prefer shots for impacts, hits, risers, bells and plucks: they play from the sampler, so pitch the sample on purpose.
- A shot has its own pitch. For a tuned shot (bell, string) set `f` in code to the root you want, then play it from that note in the sampler.

## Check loop

You cannot hear the result: measure it.
1. `render_sound` with `to: "newSampler"` (shot) or a synth channel (table). Read `warnings`, then `bands` and `shape` (shot) or `bright` (table): is the weight, the length and the morph what the role needs?
2. Write a pattern where the sound plays in its role, then `render_preview` on it: spectrum, `clash`, level against the neighbours.
3. Vary one decision in the code (decay, ratios, index) and call `render_sound` again. Put each variant on its own channel and compare their stems in `render_preview`.
4. Pick by the role recipe, then ask the user to listen to the signature sound. The user can open and edit the code in the app (Browser, sample menu, Edit code).

## Related

`tool-sampler`, `tool-wavetable`, `tool-synth`, `tool-render-preview`, `role-riser-impact`, `craft-candidates`
