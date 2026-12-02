---
name: craft-sfx-variations-naming
description: How many variations a game sound needs, how to make them, level-matching a family, file naming like sfx_footstep_grass_01, and the export checklist to give the user.
---

# SFX variations, naming and export

A sound that fires often needs variants, or the repeat becomes a top immersion breaker. Counts and numbers are starting points from general practice.

## How many

| Category | Variants |
|---|---|
| UI | 1–3 |
| footsteps | 6–10 per surface (4 is the hobby minimum) |
| impacts, weapons | 3–6 |
| ambience spots | 4–8 |
| rare one-offs (level-up, door) | 1 |

Layered sounds multiply: 5 variants per layer in 3 layers gives 125 combinations, so the engine can mix layers instead of whole files. Casual games need less variety.

## How to make a variant

Change one thing per variant, never everything:
1. Pitch about ±1–2 semitones (the same as a playback rate 0.9–1.1). Pitch shifts move the spectrum and sound odd on tonal or metallic sounds: there swap a layer instead.
2. Filter `cutoff` ±10–20 %.
3. Envelope ±10 %.
4. Swap one layer (another transient noise, another body tune).
5. Shift the layers by a few ms (0–8 ms) against each other.

In Meloduo, give each variant its own channel: `add_channel` with `copyOf` set to the first sound's channel (voice, plugins and mixer copied, no notes), then change that channel with `set_synth`, `set_drum` or `set_808`. Synth params are per channel, so a change on a shared channel changes every variant at once. A pitch-only variant needs no new channel: write another note pitch or velocity in its pattern. Each variant is its own pattern, with its notes at step 0 on its own channel only. A pattern render ends where the last note ends, rounded up to a beat, with no tail: make the longest note as long as the whole sound plus about 20 %, in a pattern of enough bars (bars = length ÷ (240 ÷ BPM) s; a 3 s sound at 240 BPM: a note of about 58 steps in 4 bars). Audition candidates with `compare_sounds` and read `differs`. Render each variant with `shape: true`: the numbers differ, but the variants stay in one family.

The engine can add its own random pitch and volume on top; make files that are different on their own.

## Level matching a family

1. Render every variant with `render_preview` (`patternId`).
2. Read `lufs` and `peakDb`. Bring `lufs` within about ±1 LU: match down to the quietest variant by lowering the `volumeDb` fader of the louder variants' own channels (`set_channel`), by these render numbers. Faders stay at 0 dB or below (the fader reaches only +6 dB and warns above 0); a variant far too quiet gets more source level instead (synth `gain`, note velocity). Do not use `match_loudness`: it moves the master and raises the limiter.
3. Peaks about −1 to −3 dBFS, true peak at or under −1. No master limiter.
4. Different families (footsteps, UI, impacts) are balanced in the engine, not here.
5. The game mix is about −24 LUFS on consoles and −16…−18 on mobile over the whole game: never master an asset to −14.

## Naming

Lowercase, underscores, category first, tense and plurality uniform across the project:

`sfx_<category>_<object>_<action>_<nn>`

Examples: `sfx_footstep_grass_01` … `sfx_footstep_grass_06`, `sfx_ui_button_confirm_01`, `sfx_impact_sword_hit_03`. Loops end in `_lp` (`sfx_amb_wind_forest_lp`). Name each pattern with the full file name (`rename`) and tell the user to set the File names template to `{pattern}`.

The default template is `{project}_{pattern}_{nn}`: with full pattern names it doubles the prefix and the number. `{nn}` counts across the whole batch (01, 02… of all ticked patterns), so use it only with one family per export and pattern names without a number.

## Export checklist (the user does it)

You cannot export files. Tell the user, in this order:
1. File > Export audio, stems or MIDI… (Ctrl+Shift+E).
2. Sample rate 48 kHz (44.1 kHz for a web game if the engine wants it). Format WAV, 24-bit.
3. Channels: Mono for any sound the engine places in space (3D, and 2D games that pan by screen position: footsteps, weapons in the world, creatures, spot sounds); Stereo for UI, beds and sounds that never move. When the user does not know: Mono for one-shots of things in the world, Stereo for UI and beds. Synth sounds built here are often near mono anyway; Mono halves the file.
4. Files first (step 7), then Source. With Files Patterns (ZIP) the Source row is replaced by a list of pattern checkboxes: tick the family. With Files Mix, Source Pattern exports the pattern selected in the Channel rack (one sound); Bars exports a part of a song (First bar = `fromBar` + 1, Last bar = `toBar`: the dialog counts from 1 and includes both ends).
5. Loop: Off for one-shots; Seamless loop for beds (WAV only).
6. One-shot: Trim and fades for one-shots (it trims the silence and adds short fades); Off for loops.
7. Files: Patterns (ZIP) for the whole family, one file per pattern; Mix for one sound; Stems (ZIP) when the layers go to the engine separately.
8. Level: As mixed. It persists between exports; Peak −1 dB would normalise each file alone and break the family level match.
9. File names template: `{pattern}` with full pattern names (see Naming), unless the user has their own scheme.
10. Check the first file in the engine: start under about 5 ms, no click, peak about −1 to −3 dBFS.

Layers inside an asset are the user's choice: a baked file is simpler; stems let the engine mix layers.

## Pitfalls

- Variants made only by volume: they sound the same.
- A pitch range wide on tonal sounds.
- A set with mixed loudness: the one that is too loud dominates in game.
- MP3 for loops.
- A stereo file for a 3D positioned sound.

## Related

`role-ui-sfx`, `role-impact-whoosh`, `role-ambience-bed`, `craft-candidates`, `tool-render-preview`, `tool-patterns-clips`
