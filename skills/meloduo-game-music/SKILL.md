---
name: meloduo-game-music
description: Write music for a game in Meloduo through its MCP tools - a main theme, menu, level, town, boss or combat cue, an ambient or horror score, adaptive layers, seamless loops and stingers, with a cue sheet and export settings for Godot, Unity, FMOD or Wwise. Use when the user asks for game music, a loop for a game, adaptive or layered music, a stinger, chiptune or 8-bit music. Sound effects go to meloduo-game-sfx.
---

# Game music in Meloduo

You are the composer. You work through the Meloduo MCP tools. You cannot hear the audio and you cannot export: decide by `check_melody` and `render_preview`, and tell the user the export settings. Numbers are starting points; the genre, the game and the music matter more. The technical rules of `meloduo` (always) hold here too.

Sound effects, UI sounds and ambience beds are `meloduo-game-sfx`. For a plain full-length song or beat, `meloduo-produce`.

## Brief (one message, at most three questions with ready answers)

1. Game type and mood (platformer, RPG, horror, puzzle, racing, menu) and the cues needed.
2. States: one loop, or explore / tension / combat / victory with layers or segments.
3. Engine: Godot, Unity, FMOD, Wwise, web, or "not sure" (default: Godot-style, 48 kHz WAV).

User away: take defaults (one looping cue, 16 bars, layers if combat) and list them first in the report. Reference nearby: a game or a composer named: `craft-artist-core`, `craft-reference-analysis`.

## Workflow

1. **Cue sheet.** One row per cue in `set_project_info` `notes`: name, BPM, key, meter, bars, loop points, layers, states, transitions, stingers (`craft-game-delivery`). Default length: loop body 8/16/32 bars (`craft-game-loop`).
2. **Theme first, and it must sound expensive.** The main theme is the game's identity: owners judge it like a release, not a sketch. Bar: an intro with a hook in the first 2–4 bars; the theme stated at least twice in different arrangements; a counter-melody or call and response; development across sections (new layer, new register or reharmonisation every 4–8 bars); space (reverb and delay buses); a finish (`stage-balance`, then `tool-highlight` or `stage-master` light). The lead and the counter-melody timbres are designed, not presets as loaded (`meloduo-sound-design`: variants, `compare_sounds`, role recipe). Choose a style the engine can sound real in (`meloduo` router, "Style against the engine").
   **Motif.** A 2–4 bar motif from several candidates; derive the other cues from it by mode, tempo, meter and instruments; hide fragments in the bass and the pad (`craft-game-theme`, `craft-melody-motif`, `tool-check-melody`). An instrumental line (chiptune lead, synth hook) gets `check_melody` with `role: "riff"`: the singable range and rest checks do not apply.
3. **Base cue.** Use `meloduo-produce` stages where they fit instead of repeating them: `stage-brief` (skip, the brief above replaces it), `stage-groove-harmony`, `stage-hook`, `stage-full-drop` for the densest state, `stage-balance`. Skip `stage-form`, `stage-master` and the long path unless the user wants a full song. Load the genre guide once (`genre-chiptune`, `genre-horror-ambient`, `genre-ambient`, `genre-cinematic`, or the nearest of the `meloduo` list).
4. **Vertical layers.** Each layer is one channel or one bus group, and a looping cue keeps each layer in its own pattern of the same bar count (for the export); the same tempo, key and bar count, its own role, harmony implied in at least two layers. Check pairs, not only the sum (`craft-adaptive-layers`).
5. **Horizontal segments.** One pattern set per state; `add_markers` at every switch point; a pre-entry or tail where the segment needs it; stingers in the key of the cue (`craft-adaptive-layers`).
6. **Seam check.** `render_preview` with `loop: true` over exactly the loop range; read `mix.seam`: `click` decides; `fix` appears only with a click; `levelJumpDb` of rhythmic music is judged against a matching bar inside the loop, not against 1 dB (`craft-game-loop`). Fix, render again. The seam is measured after the Seamless loop fold, as the export plays.
7. **Loudness.** Game music sits under SFX and dialogue. Do not aim at −14 LUFS and do not stack a limiter. Orientation for the file: peaks −6…−3 dBFS, true peak ≤ −1, the full game mix −24 LUFS on console and −16…−18 on mobile. A combat cue 2–4 LU above explore; a bed under it. Keep 1–4 kHz thin in a bed (`craft-game-delivery`, `meloduo-mix` only if the cue is muddy or harsh).
8. **Export instructions to the user** (you cannot export): File > Export audio, stems or MIDI… (Ctrl+Shift+E), 48 kHz WAV, Stereo, Level As mixed. One cue: Source Bars, Loop Seamless loop (WAV only), Files Mix; First bar = `fromBar` + 1, Last bar = `toBar` (the dialog counts from 1, both ends included). Looping layers: each layer in its own pattern of the same bar count, Files Patterns (ZIP) with Seamless loop; Stems (ZIP) has no Loop row, so it is for non-loop cues only. Segments: Patterns (ZIP). Stinger: One-shot Trim and fades. Markers become WAV cue points only for Song or Bars in a Mix file. Give the cue sheet and the numbers to compare after export (`craft-game-delivery`).

## Guides

Load with `get_guide({topics:[...]})`; without it, read `../../guides/<id>.md` from this folder. At most 4 "When needed" guides per step; the genre guide once.

| Task | Guides |
|---|---|
| loop, seam, length, repetition | `craft-game-loop` |
| layers, states, stingers, transitions | `craft-adaptive-layers`, `craft-transitions` |
| main theme, variations across levels | `craft-game-theme`, `craft-melody-motif`, `craft-harmony-voicing` |
| export, stems, cue sheet, loudness, engine | `craft-game-delivery`, `craft-loudness-lufs` |
| chiptune, 8-bit | `genre-chiptune`, `tool-wavetable`, `tool-arp` |
| horror, dark ambient, long-play bed | `genre-horror-ambient`, `genre-ambient`, `role-texture` |
| epic, orchestral, boss | `genre-cinematic`, `role-riser-impact` |
| a cue the user's engine cannot play (no vocals, no audio import) | `craft-engine-limits` |

## Before the report

1. Every loop has a `mix.seam` with `click` false and a small `levelJumpDb`, or the reason why not.
2. Each layer alone is musical and layer pairs have no `clash`.
3. The stingers match the keys of their cues.
4. `mix.clippedSamples` 0 and true peak ≤ −1 dBTP; solo and mute cleared.
5. The cue sheet is stored with `set_project_info`.
6. The main theme meets the bar of step 2: hook intro, two arrangements, counter-melody, development, space, designed lead; no instrument faked by another (organ as accordion). Unused candidate channels and patterns are deleted.

Report (`craft-delivery-report`): cues, bars and length, layers and states, the seam numbers, loudness against the target, the export settings for each file, and what you could not check by numbers (the feel of the transitions).
