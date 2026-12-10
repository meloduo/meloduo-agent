---
name: tool-render-sound
description: render_sound: a sound from your own JavaScript DSP code, as a one-shot for the sampler or a wavetable for the synth; the call, helpers, limits and the check loop (recipes: tool-render-sound-recipes).
---

# Sound by code (render_sound)

Use it when presets and synth knobs cannot give the timbre: metal, glass, strings, FM bells, a kick or riser built to measure, a wavetable that morphs by formula. You write JavaScript, the tab renders it into a project sample, and `to` puts it on a channel. Same code and `seed` give the same audio.

Do not use it for realistic recordings (voices, live instruments, street or room ambience) or for engines, vehicles, crowds, nature and any other sound whose realism comes from a recording: they come out as toys. Those are the user's samples (`tool-sampler`). Code makes synthetic and physical-model sounds, not recordings.

## Call

`render_sound({name, kind, code, seconds?, bars?, root?, frames?, seed?, sampleId?, to?})`
- `kind: "shot"`: a one-shot of `seconds` (0.05–10, default 2) for a sampler, or of `bars` (> 0): bars × the bar length of the project tempo and time signature, not together with `seconds`; more than 10 s is an error that names the most bars at this tempo. The tab removes the DC offset, normalizes to −1 dBFS and fades the last 5 ms. Level in your code does not matter, shape does.
- `kind: "table"`: a wavetable of `frames` (8, 16, 32 or 64, default 64), 2048 samples per frame. Each frame is normalized by itself. For a synth oscillator.
- `to`: `{"synth":{"channelId":"c4","osc":"A"}}` (table only, osc A, B or C), `{"sampler":{"channelId":"c9"}}` or `"newSampler"` (a new sampler channel). Without `to` the sample is only added to the project.
- `root` (MIDI 0–127): with a sampler target (`to.sampler` or `"newSampler"`) it sets the sampler root in the same edit, as `set_sampler` does. With a table or without a sampler target it is an error.
- `seed` (integer ≥ 0, default 1) seeds `h.rand` and `h.noise`.
- `sampleId`: re-render the code into that existing code sample (same `kind`) instead of adding a new one. The sample keeps its id, so every channel and table slot that uses it plays the new sound at once; `name` renames it. Use it for every variant of one sound: no unused samples. A missing sample, an imported file or the other kind is an error before the render; so is a result identical to another sample.
- The result has `sampleId`, `bound` (the channel it was set on) and `warnings`; the same code again reuses the sample. A **shot** also has `seconds`; `lufs` (integrated loudness of the finished sample: every shot is normalized to −1 dBFS, so judge the level by this and set the channel gain from it; `null` when too quiet to measure, then `rmsDb` gives the loudest 50 ms); `bands` (the six band shares in %, as in `render_preview`) measured on the body, from 30 ms after the onset to the end; `attack` (`bands` and `peakHz` of the first 30 ms from the onset, left out for sounds under 0.1 s, where `bands` is the whole file); `peakHz` (the loudest spectral peak of the body); and `shape` (`lengthMs`, `decay20Ms`, and `pitchStartHz`/`pitchEndHz` only when the tracked pitch explains the spectrum: `peakHz` is within 3 % of n × the pitch for some n in 1–8). `peakHz` is the loudest partial, not the pitch: tune by `pitchStartHz`/`pitchEndHz`. When a pitch was tracked but does not explain the spectrum (glass, bells, metal), the pitch fields are left out and `inharmonic: true` is set. When they are missing and `inharmonic` is not set, the sound is harmonic but its pitch could not be read (often a strong resonance): tune by the frequency in your own code. A **table** has `frames`, `bright` (the spectral centroid of the first, middle and last frame in harmonic numbers: 1 = a sine, a saw of 512 harmonics is about 75) and `h1Pct` (the share in % of harmonic 1 in the energy of harmonics 1–512: about 100 for a sine, about 60 for a saw, near 0 for a pulse; a low value means a thin lead with a weak fundamental), so you see how the morph moves without rendering a pattern. A silent frame gives `null`. A re-render that changes the length leaves audio clips at their length (a warning says so).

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
- `NaN` or `Infinity` is an error with the sample index: check divisions and `exp`.
- Almost silent output is an error and no sample is made: a shot below −80 dBFS (check that the code writes to `out`), a table with every frame silent. Some silent frames are a warning.
- A table body must end with `return <sample>`: a call that returns a non-number is an error naming the frame and `x`.
- A syntax error names its line and column in your code (`line 3, column 13`).
- A code error returns its message. Renders run one at a time.
- `seconds` or `bars` with a table, or `frames` with a shot, is ignored with a warning. A shot cannot go to a synth oscillator.

Recipes (shots: metal, glass, string, FM bell, kick, riser, impact; tables: vowel, folds, sync, odd to even, steps) and a full kick: `tool-render-sound-recipes`.

## Where to use what

- Tables for synth leads, basses and pads: the morph runs over the table position (`pos`, an LFO or an envelope); the synth sets the pitch.
- Shots for impacts, hits, risers, bells and plucks, played from the sampler. For a tuned shot set `f` in code to the root you want and play it from that note.

## Check loop

You cannot hear the result: measure it.
1. `render_sound` with `to: "newSampler"` (shot) or a synth channel (table). Read `warnings`, then `lufs`, `bands`, `attack` and `shape` (shot) or `bright` and `h1Pct` (table): is the level, the weight, the click, the length and the morph what the role needs? On the Max budget, `spectrogram: true` adds a picture of a shot: the pitch sweep, the decay of each partial and the noise burst show there.
2. Write a pattern where the sound plays in its role, then `render_preview` on it: spectrum, `clash`, level against the neighbours.
3. Vary one decision in the code (decay, ratios, index) and call `render_sound` again. Put each variant on its own channel and compare their stems in `render_preview`.
4. Pick by the role recipe, then ask the user to listen to the signature sound. The user can open and edit the code in the app (Browser, sample menu, Edit code).

## Related

`tool-render-sound-recipes`, `tool-sampler`, `tool-wavetable`, `tool-synth`, `tool-render-preview`, `role-riser-impact`, `craft-candidates`
