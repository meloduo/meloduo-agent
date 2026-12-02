---
name: meloduo-game-sfx
description: Design game sound effects in Meloduo (UI clicks and confirms, retro blips, impacts, whooshes, magic and sci-fi from the synth; vehicles, foley, footsteps, creatures and ambiences from the user's recordings in the sampler) as a numbered family of one-shots, measured with render numbers and handed to the user with exact export settings. Use when the user asks for game sounds, SFX, a sound pack, footsteps, coins, lasers, explosions, a UI sound set or a loop bed for a game.
---

# Game sound effects in Meloduo

A game asset is a short one-shot (or a seamless loop) that fires many times. You cannot hear it. Numbers catch breakage (clipping, a click, a wrong length); they do not tell whether a sound is a car, a door or a coin.

The rule that decides the route: **realistic sounds come from recordings, stylised sounds from the synth.** The synth makes convincing UI, retro, arcade, sci-fi and magic sounds. It does not make a convincing engine, door, footstep, fire, rain or animal: owners who listened rejected every synthesized attempt. For those, the user imports recordings and you cut, loop, layer, pitch and process them in the sampler.

Numbers in the guides are starting points. Verify them by render, and let the genre and the game style win over a recipe.

## Workflow

1. **Brief.** Ask once, briefly: game and style (retro, cartoon, realistic, sci-fi, fantasy), category and count (for example 6 footsteps, 1 coin), mono or stereo, the engine (Unity, Godot, web: it decides the format only), and whether the user has recordings or a reference sound they like. Do not ask what the guides can decide.
2. **Recording or synth.** Sort the list before you build anything, and tell the user the sort in one short list.
   - Recordings: vehicles and engines, machines, doors, footsteps, cloth and foley, impacts of real objects, weather (rain, wind gusts, thunder), fire, water, animals, voices, crowds. Ask the user to import them first: free CC0 sources are Freesound (licence filter Creative Commons 0), the Sonniss GDC bundles and Kenney packs. Name the search words for each sound ("car engine idle loop", "car door close"). Do not synthesise these, even "just to try": it wastes the user's listening. If the user insists, build one stylised (cartoon) version, say it will not sound real, and stop at the first no.
   - Synth: UI, retro and 8-bit, arcade bleeps, sci-fi, magic, abstract and stylised sounds, risers and whooshes.
   - Mixed: a recording as the body plus a synth layer for punch or sweetening (an impact with a sub drop, a magic hit on a real whoosh).
3. **Research.** For any sound without a guide, search the web before you build: how sound designers make it, how games use it (one engine loop with pitch by speed and crossfaded rpm layers, random variants per footstep), what to cut and loop. Read two or three sources. Write a short recipe in `set_project_info` `notes` with the sources. Recordings: `tool-sampler` (`slice_sample`, one-shot mode, pitch, `reverse`), plugins for shaping. Synth: `tool-synth`, `tool-synth-modulation`; a pure noise layer needs the oscillators filtered out (Noise only in `role-impact-whoosh`), or its note leaks as a whistle.
4. **One sound first.** Build the hardest or most defining sound of the set first (the engine loop from a recording, the main footstep). Measure it, then stop and ask the user to listen: name the pattern, say to select it in the Channel rack and press Space, and ask what is wrong in their words. Build the rest only after a yes, and use what they said for every later sound. Do the same once for each new family. Never deliver a whole set nobody has heard.
   - The user cannot say what is wrong: do not guess one fix. Make 2–3 variants that differ by a decision (another recording or slice, another layer set, another processing), name each in a few plain words, and ask which is closest. Then ask for a comparison ("like B, but rougher").
   - A synth sound gets a no, or the user asks for "more real": move it to recordings (step 2). More numbers will not fix it.
5. **One sound, one pattern.** Put each sound in its own pattern (`add_pattern`, name it as the asset), with the sound at step 0. A pattern render ends where the last note ends, rounded up to a beat (and never past the pattern end), with no tail: the release after the note end is cut. So give the longest note of the sound a length that covers the whole sound plus about 20 %, and the pattern enough bars for it: bars = length ÷ (240 ÷ BPM) s. At 240 BPM one bar is 1000 ms and a step 62.5 ms, so a 3 s explosion needs a note of about 58 steps in a 4-bar pattern. Render with `patternId`.
   **Tempo.** SFX work at 240 BPM; game music needs its own tempo. Keep SFX and music in separate projects (one project per asset group), or the tempo change breaks one of them.
6. **Candidates.** 3–5 that differ by a decision (waveform, filter model, pitch-drop depth, layer set). One channel: `compare_sounds` and read `differs`. Method: `craft-candidates`. Sampler channels are not supported by `compare_sounds`.
7. **Measure** with `shape: true` (`tool-render-preview`): `onsetMs` under 5, `peakMs`, `decay20Ms` and `decay40Ms`, `lengthMs` against the target for the category, `pitch` track for sweeps. For loops add `loop: true` and read `mix.seam`. With a reference recording imported on its own channel, render both with `channelIds` and `spectrum: true` and compare the third-octaves and the `shape`, not only your own targets.
8. **Variations.** Make the family: pitch about ±1–2 semitones, filter ±10–20 %, one layer swapped per variant. Each variant gets its own channel (synth params are per channel); a pitch-only variant changes the note pitch in its pattern (`craft-sfx-variations-naming`).
9. **Level-match the family.** Same category, same loudness: peaks about −1 to −3 dBFS per asset, no master limiter, `lufs` within about ±1 LU inside one family. Match down to the quietest variant: lower the loud ones with the fader of their own channel, by the render numbers. Faders stay at 0 dB or below; if a variant is far too quiet, raise its source (synth `gain`, velocity) instead. Not `match_loudness`.
10. **Naming and export.** Name patterns like the files you want. Tell the user exactly which export options to pick, with Level As mixed (the checklist is in `craft-sfx-variations-naming`). You cannot export files.

## Which guide

| Sound | Guide |
|---|---|
| hover, click, confirm, error, coin, level-up, notification | `role-ui-sfx` |
| 8-bit jump, coin, laser, explosion, powerup, hit, blip | `role-retro-sfx` |
| impact, punch, hit, sword, swish, whoosh, explosion | `role-impact-whoosh` |
| spell, power-up, laser, drone, robot, portal | `role-magic-scifi-sfx` |
| growl, roar, monster, voice-like sounds | `role-creature-sfx` |
| loop bed: room tone, a stylised wind or noise bed (realistic rain, fire, water: recordings) | `role-ambience-bed` |
| count of variants, naming, level matching, export | `craft-sfx-variations-naming` |
| a tail, a transition, ear candy that is not a game cue | `role-riser-impact`, `role-texture` |
| what Meloduo cannot do | `craft-engine-limits` |
| vehicles, machines, foley, footsteps, doors, animals, realistic weather | recordings (step 2), `tool-sampler`, `craft-game-loop` for loops |
| a sound you do not know | research it (step 3) |

Tools: `tool-synth`, `tool-synth-modulation`, `tool-drums`, `tool-808`, `tool-sampler`, `tool-reverb`, `tool-automation`, `tool-render-preview`.

## Level rule for assets

Consoles mix the whole game to about −24 LUFS and mobile to about −16…−18 LUFS. That number belongs to the game mix, measured in the engine over a long play session, not to one asset. So do not master assets to −14 LUFS, and do not put a limiter on the master.

- Peak of every asset about −1 to −3 dBFS (`peakDb`, and `truePeakDb` at or under −1).
- Inside one family the loudness is equal; between families the engine sets the balance.
- Leave a short tail: game tails are shorter than film tails.
- Song-mix warnings do not apply to an asset: `Loud`, `leadQuiet`, `longPattern`, flat sections, and `unused` for the channels of other variants (with `shape: true` the render drops the song-mix ones). Act on clipping, true peak and faders above 0 dB.

## What Meloduo cannot do

Say it early and offer the user's own samples:
- No field recordings and no recording by the agent. Real footsteps, cloth, real animal voices need files the user imports; then use the sampler (`tool-sampler`): `slice_sample`, one-shot mode, pitch and `reverse` on audio clips.
- No granular engine, no vocoder, no formant-preserving pitch shift (warp has no formant control), no bitcrusher plugin (use synth `warp` Quantize).
- No export by the agent: the user does File > Export audio, stems or MIDI… (Ctrl+Shift+E).
- A Seamless-loop WAV has an `smpl` loop over the whole file; there is no inner loop start (an intro before the loop is a separate file).

## Check yourself

1. Does every asset start under 5 ms (`onsetMs`) with its peak where the category wants it?
2. Is every `lengthMs` within the category target, with no long reverb tail on a frequent sound?
3. Do the variants of one family differ in the `differs` numbers, and sit within about ±1 LU?
4. Does a loop show `seam.click` false?
5. Did you give the user the exact export options and the file names?
6. Did the user hear the first sound of each family and say yes before you built the rest?
7. Is every realistic sound built from a recording, and did the user get the search words to find one?
8. For a sound without a guide, is the researched recipe with its sources in the project notes?
