---
name: tool-spectrogram
description: When to ask render_preview, compare_sounds or render_sound for a spectrogram, how to read it, and the budget rule.
---

# Spectrogram

`spectrogram: true` (also on `compare_sounds` and `render_sound` for a shot) adds pictures: the mix, plus up to 3 stems named in `channelIds` (compare_sounds: the first 4 candidates). x is time with dotted bar lines, y is 30 Hz–20 kHz on a log scale with dotted lines at 100 Hz, 1 kHz and 10 kHz, brightness runs from the loudest cell down to −90 dB. Each picture costs about 1.5k tokens, so it works only when the user's agent budget is Max (`get_project_state` gives `budget`); otherwise the render returns its numbers and a `spectrogram` note.

Look at a picture for what changes in time: a sweep or a riser, a filter or wavetable that moves or stays frozen, an LFO, a tail or a gap, a click at an onset, a fill, sections that repeat as copies. Read levels, balance and masking from the numbers: the colours are relative and approximate.

## Related

`tool-render-preview`, `tool-render-sound`, `craft-candidates`
