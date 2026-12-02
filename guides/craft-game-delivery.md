---
name: craft-game-delivery
description: Hand game music to a developer: formats, stems of equal length, cue sheet, loudness targets (console -24, mobile -16 to -18 LUFS), Meloduo export settings, Godot, Unity, FMOD and Wwise notes.
---

# Game delivery

The user exports; you cannot. You prepare the project, write the cue sheet and tell the user which settings to use. Targets are public guidance from 2013–2015 and engine habits; a platform's own rules win.

## When

Any game cue that leaves Meloduo. After the loop check (`craft-game-loop`) and the layer check (`craft-adaptive-layers`).

## Loudness

- The targets below are for the whole game mix over long play, not for each music file: music sits under SFX and dialogue.
  - Console: about −24 LUFS integrated (±2 LU), true peak −1 dBTP.
  - Mobile and handheld: −16…−18 LUFS (±2 LU). Quest standalone −16, PC VR −18.
- Do not master a game cue to −14 LUFS and do not add a loud limiter. Starting points for a cue file:
  - peaks −6…−3 dBFS, `truePeakDb` ≤ −1, `mix.clippedSamples` 0;
  - a stand-alone build with no mix pass: music about −18…−23 LUFS integrated;
  - a boss or combat cue 2–4 LU louder than the explore cue; a menu or ambient bed 2–4 LU under combat.
- Keep 1–4 kHz thin in a bed so speech has room; keep sub quiet in ambience. The engine ducks music under dialogue.
- `mix.lufs` is after the master chain; stems render without it. Set a light master (limiter off or `gain` 0) and read `lu` of each stem to balance layers.
- Layer files must sum to the intended cue. No layer file is normalised alone: Level As mixed.

## Formats

- Deliver 24-bit WAV, 48 kHz (44.1 kHz only if the platform asks). The game build converts to OGG Vorbis; never MP3 for loops.
- No normalisation, no dither tricks, no fade at a loop seam.
- Names: `<scene>_<cueType>_<layer>_v01`, for example `forest_explore_pad_v01`. Use the File names template (it shows with Patterns (ZIP)).

## Export settings to give the user

| Need | Source | Loop | One-shot | Files |
|---|---|---|---|---|
| One cue, looping | Bars (First bar to Last bar) | Seamless loop | Off | Mix |
| Intro before a loop | Bars (the intro range) | Off | Trim and fades | Mix |
| Stinger | Bars (its range) | Off | Trim and fades | Mix |
| Layers of a looping cue | one pattern per layer, same bar count | Seamless loop | Off | Patterns (ZIP) |
| Layers of a cue that does not loop | Bars | no Loop row | no One-shot row | Stems (ZIP) |
| Several segments | one pattern per segment | Off | Off | Patterns (ZIP) |

- Open it with File > Export audio, stems or MIDI… (Ctrl+Shift+E). Set Level to As mixed for every file: Level persists between exports, and Peak −1 dB normalises each file alone, which breaks the layer balance.
- Bars in the dialog: First bar = `fromBar` + 1, Last bar = `toBar` (the dialog counts from 1 and includes both ends; MCP counts from 0 and excludes `toBar`).
- Looping layers: put each layer in its own pattern of the same bar count. Patterns (ZIP) with Seamless loop folds each tail onto its own start, so all files have the same length and stay in sync. Seamless loop is WAV only.
- Stems (ZIP) writes one file per channel and has no Loop row: use it only for cues that do not loop (stingers, intros). Put one layer on one channel or one bus group.
- Markers become WAV cue points only for Song or Bars in a Mix file (not in Patterns or Stems): engines and middleware read them as switch points.
- Sample rate 48 kHz; Channels Stereo (Mono for a small mobile bed or a point-source bed).

## Cue sheet

Write it with `set_project_info` in `notes` (and give it to the user in the report). One row per cue:

| Field | Example |
|---|---|
| name | `forest_explore` |
| BPM, meter | 96, 4/4 |
| key | D dorian |
| bars, length | 32 bars, 80 s |
| loop start, end | bar 0 to bar 32 in MCP bars; dialog First bar 1, Last bar 32 (samples at 48 kHz: bars × 240 / BPM × 48000) |
| layers | pad+bass (L1), pulse (L2), drums (L3), lead (L4) |
| states | explore L1; tension L1+L2; combat L1–L4 |
| transitions | to combat on the next bar; back via the 2-bar tail |
| stingers | `win` in D, `lose` in D |

## Engine notes

- **Godot 4:** WAV uses loop begin and end in samples (the `smpl` chunk is read); OGG uses Loop and Loop Offset in seconds (the intro length). 4.3+ has AudioStreamInteractive (clips and a transition table), AudioStreamPlaylist and AudioStreamSynchronized (layers in sync, a volume each). Set BPM and bar-beats on the stream.
- **Unity:** an intro source and a loop source, started together with `PlayScheduled` on `dspTime`; layers are several AudioSources started at one dsp time.
- **FMOD:** transition regions with a parameter condition and a quantisation (beat or bar); markers are destinations.
- **Wwise:** a Music Switch Container with entry and exit cues; pre-entry 1–2 beats and post-exit 1–2 bars are typical.
- **Web Audio:** `loopStart` and `loopEnd` in seconds; decode WAV or OGG.

## Report to the user

List cues, bars, length, loop points, layers and the exact export settings per file. Say that the export is theirs to run and which numbers to compare after: `truePeakDb` ≤ −1 and the integrated level against the target.

## Related

`craft-game-loop`, `craft-adaptive-layers`, `craft-loudness-lufs`, `tool-render-preview`, `craft-delivery-report`
