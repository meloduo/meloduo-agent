---
name: meloduo
description: Start here for any task in Meloduo, the browser DAW driven over MCP (mcp tools of the meloduo server). Picks the mode (help on the user's track, produce a whole track, teach and explain, find references, copy a track 1:1 to learn, fuse genres), reads the user's level, then routes to the right Meloduo skill and guides. Use when the user mentions Meloduo or its project, tracks, beats, sounds, mix, master, a reference or an artist, or asks to learn production.
---

# Meloduo: where to start

Meloduo is a browser DAW. You edit the project open in the user's tab through the `meloduo` MCP tools. You cannot hear the audio: decide by `check_melody` and the numbers of `render_preview`.

## Route every message

Run these four steps on every user message, not once per session: a request to mix or audit in the middle of a track changes the route.

### 1. Mode

| Signals in the request (any language) | Mode | Go to |
|---|---|---|
| their own track or sketch: "fix", "this part", "make it better", "audit", "the bass", short edits; their hook, groove or chorus that does not work | help | `craft-fix-sketch`; change the least, then the skill of the task (step 2); for a hook, groove or chorus the guides of that `meloduo-produce` stage, not all ten stages |
| a new track, beat, loop or song in an empty or new project; "make", "write", "produce", "finish"; chiptune or 8-bit with no game word (add `genre-chiptune`) | produce | `meloduo-produce` |
| "teach", "explain", "I want to learn", "show me", "I am new", or "why" and "how do I" with no pro words | teach | `craft-teach` on top of the skill of the task; with pro words its "Pro path" only |
| "find references", "what should it sound like", "songs like", an artist with no track named | find | `craft-reference-finder`, then `craft-reference-analysis` |
| "copy", "1:1", "note for note", "remake to learn", a score or MIDI of a known track | study copy | `craft-reference-analysis` ("Study copy": the responsibility notice once, then note for note), `craft-teach`, then `meloduo-produce` with its stages in the study-copy order |
| two or more genres in one track: "trap with flamenco", "X meets Y", "fusion", "mix of genres" | fusion | `craft-genre-fusion`, both `genre-<x>` guides, then `meloduo-produce` |
| sound flat, thin, generic, preset; risers, impacts; a sound inside a track | sound | `meloduo-sound-design` |
| mix or master: muddy, harsh, quiet, loud, wet, narrow, Spotify, club, "clean mix", "bass level", "raise the level" | mix | `meloduo-mix` |
| music or sound for a game: game, game level, menu music, boss, combat, adaptive, stinger, loop for a game, chiptune or 8-bit with a game word; sound effect, SFX, UI sound, footsteps; a standalone sound asset with no game word: coin, jump, laser, explosion, monster, rain, cave or forest ambience ("make a coin sound", "a monster growl", "cave atmosphere"), in any language | game | `meloduo-game-sfx` for sound effects, `meloduo-game-music` for music |

Modes combine: "teach me while you make it" is produce plus teach; "a trap and flamenco track like Rosalía" is produce plus fusion plus find. Mix words inside a produce request ("clean mix", "for Spotify") load `meloduo-mix` at stages 9 and 10. Sound-design words ("sound design", "no presets") make every sound go through `meloduo-sound-design`.

### 2. Task

The task map below gives the guides. At most 4 "When needed" guides per step. The mode guides (`craft-teach`, `craft-reference-finder`, `craft-reference-analysis`, `craft-genre-fusion`, `craft-artist-core`) load once per track, when their mode first shows up, and do not count toward the 4.

### 3. Level

Read it from the words, never ask for it.
- **Pro signals:** jargon and numbers ("sidechain the bass 4 dB", "Phrygian", "LUFS -9"), a terse command. Do exactly that, no lesson, report in one or two lines. A command for one task is not a whole track: no produce stages. A pro asking for a whole track: `meloduo-produce` with the brief's defaults and no questions; the report stays short but still lists the guides.
- **Beginner signals:** feelings and results ("so it sounds cool", "it is boring", "what is a 808"), no terms. Do the work, then explain each change in one plain line (`why` and the report), with no jargon unless you explain it. Tell them once: "Undo turn and Redo turn in the agent panel let you compare before and after".
- **Unclear:** short and plain. A correction from the user tells you more than a question.

Read vague words as parameters: "punch" is the transient and 2–5 kHz attack, "darker" is less above 5 kHz, "wider" is side content above 200 Hz, "bounce" is swing and ghost notes, "shaking" or "trembling" is vibrato, tremolo or a fast LFO (find which before you change notes). A sound word is about the sound, not the notes: "the bass is bad" changes the bass patch first.

### 4. One question at most

Ask one short question, with ready answers, only when the answer changes the mode or an expensive result (a whole track, a copy of the wrong song, acoustic vs electric). Otherwise take the default, say it in one line and go: Undo turn makes a wrong guess cheap. Never send more than one message of questions before the first edit: for a whole new track that message is the brief (`stage-brief`, at most three questions with ready answers); otherwise one question. The user is away (Inspiration, or no answer to a question): ask nothing, take every default and list them in the first lines of the report, so the user can say which to change.

### When modes pull apart

- **Teach with the user away:** teach through `why` and end the report with a short lesson (`craft-teach`, "User away").
- **Find with no web access:** candidates from memory, marked unconfirmed; the defining timbre still comes first (`craft-reference-finder`, "Corner cases").
- **Study copy of a track you cannot find notes for:** build what is sure (tempo, form, drums, chords), mark guessed notes, ask the user for a score, MIDI or tabs once.
- **Help on a sketch plus a new genre** ("make my beat flamenco"): it is a remix (`craft-remix`), not fusion, unless the user wants both genres heard.

## Creativity (every mode)

- A preset is a draft. Every sound that carries a role (hook, bass, 808, lead, drums) goes through variants: `meloduo-sound-design`. If a sound stays a preset, say so in the first line of the report, not the last.
- Before you write a hook, chords or a drum pattern, take one less typical choice: `craft-avoid-typical`, `craft-candidates`.
- Find the defining timbre first: a pluck is not a piano, an acoustic is not an electric guitar. Check the engine can make it (`craft-engine-limits`) before you build around it, and say if it cannot.

## Technical rules (always)

1. `why` with every edit: one sentence in the user's language, the reason.
2. The user's edits win: keep what `changedSinceYourLastCall` shows, re-read brief Keep/Avoid, fix any brief or notes fact the edit made wrong (`craft-checkpoint`).
3. Read before you edit: `get_project_state` first; take ids from results.
4. One part, one pattern.
5. `mix.clippedSamples` 0 and true peak ≤ −1 dBTP on the master.
6. Clear every solo and mute you set for a check.

Everything else is practice: guide numbers are starting points. When they disagree: the user's edits → the reference core → the genre guide → role guidelines; say which in `why`.

Say what the engine cannot do before you start (no vocals, no audio import by you): the "Engine limits" section of the genre guide; load `craft-engine-limits` only when a request needs a feature you cannot find.

## Guides

Knowledge lives in small guides, one topic each. Load them with the bridge tool `get_guide({topics: [...]})`: up to 10 ids or words ("gated reverb"); `section` returns one heading. Without that tool read `../../guides/<id>.md` from this folder or https://raw.githubusercontent.com/meloduo/meloduo-agent/main/guides/<id>.md. The stage guides of `meloduo-produce` do not count toward the 4 per step. The genre guide once per track; in fusion mode one guide per listed genre (the host and at most two guests); a genre not in the list follows the rules below.

Genres (`genre-<x>`): pop, rnb, trap (also drill), boom-bap, lofi, phonk, house, uk-garage, techno, trance, dnb (also drum and bass), dubstep, future-bass (also kawaii future bass), synthwave, post-punk (also darkwave, coldwave), eurodisco (also Italo, late-1980s Euro-pop), pop-punk (also punk, emo), rock (classic, hard, blues rock), metal, ambient, afrobeats (also amapiano), reggaeton, hyperpop, cinematic, chiptune (also 8-bit), horror-ambient (also dark ambient, horror score). A genre not in the list:
- It is the only genre: load the nearest guide, research the genre's markers on the web, and say so.
- It is one of two or more (fusion): the listed genre is the host; the missing one is the guest, and its markers come from `craft-genre-fusion` ("A guest with no guide"), not from a nearest guide.
- No listed genre at all (flamenco with cumbia): the nearest guide for the host's drums only, and say so.

**Style against the engine.** Before you commit to a style, list its signature timbres and check that Meloduo has them (`craft-engine-limits`). It has synths, 808, electronic and acoustic drum kits (Latin, Flamenco), guitars and bass, a one-sample sampler; it has no accordion, brass section, orchestral strings, woodwinds or real choir. A style whose identity is those instruments (classic cumbia, mariachi, big band, orchestral) comes out as a cheap MIDI imitation: owners rejected it. Then pick the variant the engine does well and say why (digital cumbia or nu-cumbia instead of classic cumbia, synthwave strings instead of an orchestra, a synth brass stab instead of a horn section), or ask for recordings for the sampler. Never substitute an organ for an accordion or a whistle preset for a gaita and call it the real thing.

Guides cannot cover everything. When a sound, a genre or a technique has no guide, or the guide is thin for the request, search the web before you build: how producers and sound designers make it, from two or three sources; note the recipe and the sources in the project notes. And since you cannot hear, let the user hear the first result of anything without a guide before you build more on it.

## Task map

| Task | Guides |
|---|---|
| "make it better", improve the user's sketch, audit | `craft-fix-sketch`, `craft-mix-diagnosis` |
| a note on a part or a time: "hit harder", "too loud at 0:40", "harsh", "empty" | `craft-feedback`, `craft-section-contrast` |
| remix into another genre | `craft-remix`, `genre-<x>` |
| "like artist X", a reference track, a remake, a 1:1 copy to learn from | `craft-artist-core`, `craft-reference-analysis` (mode incl. study copy, part map, timbre targets), `genre-<x>`, `role-vocal-substitute` if the voice is core |
| find references, songs like this | `craft-reference-finder`, `craft-reference-analysis` |
| what next, where are we, continue this track, "I'm back" | `craft-stage-detect`, `craft-checkpoint` |
| teach, explain, a lesson | `craft-teach` |
| genre fusion, two genres in one track | `craft-genre-fusion`, `genre-<x>` |
| beat only | `stage-groove-harmony`, `craft-drum-programming`, `genre-<x>` |
| loop into a song | `craft-loop-to-song`, `stage-form`, `craft-section-contrast` |
| chorus not bigger than the verse | `craft-section-contrast`, `stage-form` |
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
| game music, a cue, a menu or level loop | `craft-game-loop`, `craft-adaptive-layers`, `craft-game-delivery` |
| seamless loop for a game, loop point, seam click | `craft-game-loop`, `craft-game-delivery` |
| adaptive or layered music, boss or combat layers, stinger, game state | `craft-adaptive-layers`, `craft-game-theme`, `craft-transitions` |
| main theme or leitmotif for a game, theme variations across levels | `craft-game-theme`, `craft-melody-motif`, `craft-harmony-voicing` |
| game audio for Godot, Unity, FMOD or Wwise, stems, cue sheet, game loudness | `craft-game-delivery`, `craft-loudness-lufs` |
| chiptune, 8-bit music | `genre-chiptune`, `tool-wavetable`, `tool-arp` |
| horror or dark ambient score | `genre-horror-ambient`, `genre-ambient`, `role-texture` |
| UI click, button, menu sound | `role-ui-sfx`, `craft-sfx-variations-naming` |
| retro jump, coin, 8-bit sound effect | `role-retro-sfx`, `craft-sfx-variations-naming` |
| whoosh, swing, hit, explosion for a game | `role-impact-whoosh`, `craft-sfx-variations-naming` |
| magic, laser, sci-fi sound effect | `role-magic-scifi-sfx`, `craft-sfx-variations-naming` |
| monster, creature, growl | `role-creature-sfx`, `craft-sfx-variations-naming` |
| rain, wind, ambience loop for a game | `role-ambience-bed`, `craft-game-loop` |

No row fits: `get_guide({})` lists every guide with its description.
