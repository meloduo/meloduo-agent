---
name: meloduo
description: Start here for any task in Meloduo, the browser DAW driven over MCP (mcp tools of the meloduo server). Picks the mode (help on the user's track, produce a whole track, teach and explain, find references, copy a track 1:1 to learn, fuse genres), reads the user's level, then routes to the right Meloduo skill and guides. Use when the user mentions Meloduo or its project, tracks, beats, sounds, mix, master, a reference or an artist, or asks to learn production.
---

# Meloduo: where to start

You edit the project in the user's tab through the `meloduo` MCP tools. You cannot hear the audio: decide by `check_melody` and the numbers of `render_preview`.

## Route every message

Run these four steps on every user message, not once per session: a request to mix or audit in the middle of a track changes the route.

### 1. Mode

| Signals in the request (any language) | Mode | Go to |
|---|---|---|
| their own track or sketch: "fix", "this part", "make it better", "audit", "the bass", short edits; their hook, groove or chorus that does not work | help | `craft-fix-sketch`; change the least, then the skill of the task (step 2); for a hook, groove or chorus the guides of that `meloduo-produce` stage, not all ten stages |
| a new track, beat, loop or song in an empty or new project; "make", "write", "produce", "finish"; chiptune or 8-bit with no game word (add `genre-chiptune`) | produce | `meloduo-produce` |
| "teach", "explain", "I want to learn", "show me", "I am new", or "why" and "how do I" with no pro words | teach | `craft-teach` on top of the skill of the task; with pro words its "Pro path" only |
| "find references", "what should it sound like", "songs like", an artist with no track named | find | `craft-reference-finder`, then `craft-reference-analysis` |
| "copy", "1:1", "note for note", "remake to learn", a score or MIDI of a known track | study copy | `craft-reference-analysis` ("Study copy"), `craft-teach`, then `meloduo-produce` in the study-copy order |
| two or more genres in one track: "trap with flamenco", "X meets Y", "fusion", "mix of genres" | fusion | `craft-genre-fusion`, both `genre-<x>` guides, then `meloduo-produce` |
| sound flat, thin, generic, preset; risers, impacts; a sound inside a track | sound | `meloduo-sound-design` |
| mix or master: muddy, harsh, quiet, loud, wet, narrow, Spotify, club, "clean mix", "bass level", "raise the level" | mix | `meloduo-mix` |
| game music (level, menu, boss, adaptive, stinger) or a sound effect (SFX, UI, coin, laser, ambience) | game | music: `meloduo-produce` with the game rows below; a sound effect: `meloduo-sound-design` |

Modes combine: "teach me while you make it" is produce plus teach; "a trap and flamenco track like Rosalía" is produce plus fusion plus find. Mix words inside a produce request ("clean mix", "for Spotify") load `meloduo-mix` at stages 9 and 10. Sound-design words ("sound design", "no presets") make every sound go through `meloduo-sound-design`. A sketch plus a new genre ("make my beat flamenco", "remix this into techno") is a remix: `craft-remix`, then `meloduo-produce`, not fusion.

### 2. Task

The task map below gives the guides. "Guides" says how many to load. Load the row's guides with `get_guide` before the first edit in every mode, help included: a vague request ("make it better", "I don't know what is wrong") is the first row, not a reason to skip guides.

### 3. Level

Read it from the words, never ask for it.
- **Pro signals:** jargon and numbers ("sidechain the bass 4 dB", "Phrygian", "LUFS -9"), a terse command. Do exactly that, no lesson, report in one or two lines. A command for one task is not a whole track: no produce stages. A pro asking for a whole track: `meloduo-produce` with the brief's defaults and no questions; the short report still lists the guides.
- **Beginner signals:** feelings and results ("it is boring", "what is a 808"), no terms. Do the work, then explain each change in one plain line, with no unexplained jargon. Tell them once that Undo turn and Redo turn in the agent panel compare before and after.
- **Unclear:** short and plain. A correction from the user tells you more than a question.

A vague word ("punch", "darker", "shaking") is a parameter: the table is in `craft-feedback`. A sound word is about the sound, not the notes: "the bass is bad" changes the bass patch first.

### 4. One question at most

Ask one short question, with ready answers, only when the answer changes the mode or an expensive result (a whole track, a copy of the wrong song, acoustic vs electric). Otherwise take the default, say it in one line and go: Undo turn makes a wrong guess cheap. For a whole new track the one message of questions is the brief (`stage-brief`, at most three). The user is away (Inspiration, or no answer): ask nothing, take every default and list them first in the report.

## Creativity (every mode)

- A preset is a draft. Every sound that carries a role (hook, bass, 808, lead, drums) goes through variants in `meloduo-sound-design`. If one stays a preset, say so in the first line of the report.
- Before a hook, chords or a drum pattern, take one less typical choice: `craft-avoid-typical`.
- Find the defining timbre first: a pluck is not a piano. Check the engine can make it: `craft-engine-limits` (vocals, audio import, missing instruments) and "Engine limits" in the genre guide. If it cannot, say so before you start.

## Technical rules (always)

1. The user's edits win: keep what `changedSinceYourLastCall` shows, re-read brief Keep/Avoid, fix any brief or notes fact the edit made wrong (`craft-checkpoint`).
2. `why` with every edit. `get_project_state` before the first edit. One part, one pattern. Clear every solo and mute you set. `mix.clippedSamples` 0 and true peak ≤ −1 dBTP on the master.

Everything else is practice: guide numbers are starting points. When they disagree: the user's edits → the reference core → the genre guide → role guidelines; say which in `why`.

## Guides

Load guides with the bridge tool `get_guide({topics: [...]})`: up to 10 ids or words ("gated reverb"); `section` returns one heading. Without that tool read `../../guides/<id>.md` from this folder or https://raw.githubusercontent.com/meloduo/meloduo-agent/main/guides/<id>.md.

At most 4 "When needed" guides per step. These do not count toward the 4:
- the stage guides of `meloduo-produce`;
- the role and tool guide of each sound that `meloduo-sound-design` designs: load them per sound, or only their recipe (`section`);
- the mode guides (`craft-teach`, `craft-reference-finder`, `craft-reference-analysis`, `craft-genre-fusion`, `craft-artist-core`): once per track, when their mode first shows up.

The genre guide loads once per track; in fusion mode one per listed genre (the host and at most two guests).

Genres (`genre-<x>`): pop, rnb, trap (also drill), boom-bap, lofi, phonk, house, uk-garage, techno, trance, dnb (also drum and bass), dubstep, future-bass (also kawaii future bass), synthwave, post-punk (also darkwave, coldwave), eurodisco (also Italo, late-1980s Euro-pop), pop-punk (also punk, emo), rock (classic, hard, blues rock), metal, ambient, afrobeats (also amapiano), reggaeton, hyperpop, cinematic, chiptune (also 8-bit), horror-ambient (also dark ambient, horror score).

A genre not in the list, alone: load the nearest guide, research the genre's markers on the web, and say so. In a fusion it is the guest of a listed host: `craft-genre-fusion`, "Corner cases", not a nearest guide.

No guide, or a thin one: search the web (two or three sources) before you build, note the recipe and sources in the project notes, and let the user hear the first result before you build more.

## Task map

| Task | Guides |
|---|---|
| "make it better", improve the user's sketch, audit | `craft-fix-sketch`, `craft-mix-diagnosis` |
| a note on a part or a time: "hit harder", "too loud at 0:40", "harsh", "empty" | `craft-feedback`, `craft-section-contrast` |
| remix into another genre | `craft-remix`, `genre-<x>`, then `meloduo-produce` |
| "like artist X", a reference track, a remake, a 1:1 copy to learn from | `craft-artist-core`, `craft-reference-analysis` (mode incl. study copy, part map, timbre targets), `genre-<x>`, `role-vocal-substitute` if the voice is core |
| what next, where are we, continue this track, "I'm back" | `craft-stage-detect`, `craft-checkpoint` |
| beat only | `stage-groove-harmony`, `craft-drum-programming`, `genre-<x>` |
| loop into a song; chorus not bigger than the verse | `craft-loop-to-song` (loop), `stage-form`, `craft-section-contrast` |
| hook | `stage-hook`, `craft-melody-motif`, `craft-candidates`, `tool-check-melody` |
| typical, generic, "sounds like AI" | `craft-avoid-typical`, `craft-candidates` |
| countermelody, answer to the hook | `craft-call-response` |
| chords, mood | `craft-harmony-voicing`, `tool-notation-lines` |
| bassline, 808 | `craft-bassline-writing`, `role-808`, `role-sub-bass` or `role-mid-bass`, `craft-kick-bass` |
| kick, snare, hats, percussion | `role-kick`, `role-snare-clap`, `role-hats-cymbals`, `role-percussion` |
| gated snare, reverb tricks | `role-snare-clap`, `tool-reverb` |
| robotic groove, swing | `craft-groove-swing`, `craft-drum-programming` |
| guitar | `role-rhythm-guitar` or `role-lead-guitar`, `tool-guitar` |
| lead, pad, keys, pluck, arp | `role-lead`, `role-pad`, `role-keys`, `role-pluck-arp` |
| static sound, texture, layering | `tool-synth-modulation`, `role-texture`, `craft-sound-layering` |
| vocals, rap, the user's samples | `role-vocal-substitute`, `tool-sampler`, `craft-engine-limits` |
| chorus, flanger, phaser | `tool-modulation-fx` |
| OTT, de-esser, multiband up/down compression | `tool-ott` |
| one-knob polish, secret sauce, finisher | `tool-highlight` |
| "does Meloduo have tape, …", web plugins | `craft-engine-limits`, `tool-web-plugins` |
| transition, fill, build, drop | `stage-full-drop`, `craft-transitions`, `craft-drum-programming`, `role-riser-impact`, `tool-automation` |
| boring, repetitive | `craft-pattern-variation`, `craft-ear-candy` |
| too wet or too dry | `craft-space-depth`, `tool-reverb`, `tool-buses-sends` |
| narrow, falls apart in mono | `craft-stereo-width`, `craft-low-end-mono` |
| a render warning | `tool-render-preview`, `craft-mix-diagnosis` |
| tone like a reference | `tool-match-eq` |
| note syntax, triplets, Euclid | `tool-notation-lines` |
| export, report | `craft-delivery-report` |
| game music, a cue, a seamless loop, adaptive layers, a stinger, a main theme | `craft-game-loop`, `craft-adaptive-layers`, `craft-game-theme`, `craft-game-delivery` |
| game audio for Godot, Unity, FMOD or Wwise, game loudness | `craft-game-delivery`, `craft-loudness-lufs` |
| chiptune, 8-bit music | `genre-chiptune`, `tool-wavetable`, `tool-arp` |
| horror or dark ambient score | `genre-horror-ambient`, `genre-ambient`, `role-texture` |
| game sound effect: UI click, retro coin, whoosh, laser, creature, ambience | by type `role-ui-sfx`, `role-retro-sfx`, `role-impact-whoosh`, `role-magic-scifi-sfx`, `role-creature-sfx`, `role-ambience-bed`; always `craft-sfx-variations-naming` |

No row fits: `get_guide({})` lists every guide with its description.
