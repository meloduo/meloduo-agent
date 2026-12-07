---
name: tool-render-sound-recipes
description: Orientation recipes for render_sound: shots (metal, glass, string, FM bell, kick, riser to bars, pop impact, chaos) and wavetables (vowel, folds, sync), with a full kick.
---

# Recipes for sound by code

Numbers are proposals: change them and measure with `render_sound` (`lufs`, `bands`, `attack`, `peakHz`, `h1Pct`). Format, helpers and limits: `tool-render-sound`.

Shots:
1. **Metal plate (modal):** a sum of 6–8 sine modes with inharmonic ratios, each with its own `exp(-t / d)`; high modes die faster. Add a 3 ms noise click for the stick.
2. **Glass chime:** modes at ratios 1, 2.32, 4.25, 6.63, 9.38; each mode has a twin 1–5 Hz higher (beats). Decay 2–4 s, lower modes longer.
3. **Plucked string (Karplus–Strong):** a noise burst loops in a delay line one period long (`n = round(sr / f)`); each pass averages two neighbours (`0.5 * (x + next)`) times 0.997.
4. **FM bell:** `sin(TAU*fc*t + index * mod)`, modulator ratio about 3.5, `index = 6 * exp(-t / 0.6)`.
5. **Kick:** a sine whose pitch falls `45 + 135 * exp(-t / 0.04)`, phase by accumulation (`ph += TAU * f / sr`), body decay 0.45 s, a 2 ms noise click, `tanh(1.8 * x)`.
6. **Riser to a bar length:** set `bars` to the bars you need (at most 10 s: the error names the most bars at this tempo; for a longer riser use fewer bars or stretch it in the sampler); `u = t / T`; a band-pass noise with `fc = 200 * 40^u` (Q 6), a sine rising 110 Hz × 4^u, level × `u^1.5`.
7. **Impact (pop or urban drop):** a sub boom, a noise burst and soft clipping, not a metal clang. Sub: a sine whose pitch falls 55 → 35 Hz over 150 ms (`35 + 20 * exp(-t / 0.05)`, phase by accumulation), decay 0.8–1.5 s. Burst: noise for 5–20 ms through a low-pass (`h.svf`) whose `fc` falls from 12 kHz to 2 kHz over 300 ms. Optional tom-like body: a sine at 80–120 Hz, decay 0.2–0.4 s. Sum with the sub loudest, then `tanh`. Compare its `lufs` with the kick's, and check that `attack.bands` is high (the burst).
8. **Chaos:** the logistic map `x = r*x*(1-x)` stepped every 40 samples with `r` from 3.5 to 4, through a low-pass at 2.5 kHz: a tone that falls apart into noise.

Tables (`k`, `F`, `x`, `h`):
9. **Vowel (formant):** 40 harmonics `sin(TAU*n*x) / sqrt(n)`, each times a bump `exp(-((n - c)**2) / 8)`; move `c` from 2 to 24 over the frames.
10. **Folds:** `Math.sin(gain * Math.sin(TAU*x) * Math.PI / 2)`, `gain = 1 + 9 * u`.
11. **Sync:** `Math.sin(TAU * ratio * x) * (1 - x)`, `ratio = 1 + 7 * u`.
12. **Odd to even:** harmonic `n` has level `(n % 2 ? 1 - u : u)`, plus 0.5 on `n = 1`.
13. **Steps:** `Math.round(s * levels) / levels`, `levels = 2 + 30 * (1 - u)`; a bit-crush morph.

Here `u = k / (F - 1)`.

A full shot (kick, recipe 5):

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

## Related

`tool-render-sound`, `role-riser-impact`, `role-impact-whoosh`
