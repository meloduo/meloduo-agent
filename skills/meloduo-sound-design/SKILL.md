---
name: meloduo-sound-design
description: Design the sounds of a Meloduo track instead of trusting presets (the 808, bass, guitars, leads, pads, drums and genre transition FX) by making variants, rendering stems and comparing them against role recipes. Use from meloduo-produce (stages 3, 5 and 8), or when the user says a sound in Meloduo is flat, thin, generic, "just a sub", or asks to make or fix a sound, a riser, an impact or a transition.
---

# Sound design in Meloduo

A preset is only a draft: it sounds decent but faceless, and tracks built on presets sound alike. You cannot hear the audio, so make every main sound the way you make a hook: several variants → render stems → compare with the role recipe → pick one.

Numbers in the recipes are guidelines. Genre, reference and the role in the mix matter more than a recipe. With a named reference, start from its timbre targets in the track card (craft-reference-analysis): pick the candidates and compare their stems against those signs, not against the preset name.

Check parameters and ranges with `get_synth`, `get_effect`, `get_drum`: a misspelled name returns the list of valid ones.

## Which guide

Load the role guide and its tool guide with the bridge tool `get_guide` (without it: `../../guides/<id>.md` from this folder). What the stem numbers show: `tool-render-preview`.

| Sound | Role guide | Tool guide |
|---|---|---|
| 808 | `role-808` | `tool-808` |
| sub, synth bass, reese, acid 303 | `role-sub-bass`, `role-mid-bass` | `tool-synth`, `tool-wavetable`, `tool-synth-modulation` |
| bass guitar, guitars | `role-bass-guitar`, `role-rhythm-guitar`, `role-lead-guitar` | `tool-guitar`, `tool-guitar-rig`, `tool-saturation-amp-width` |
| lead, hook | `role-lead` | `tool-synth` |
| pad, keys, pluck, arp, stab | `role-pad`, `role-keys`, `role-pluck-arp`, `role-stab-chords` | `tool-synth-modulation`, `tool-arp` |
| kick, snare, clap, hats, percussion | `role-kick`, `role-snare-clap`, `role-hats-cymbals`, `role-percussion` | `tool-drums` |
| riser, impact, transition | `role-riser-impact` | `tool-automation` |
| texture, drone, ear candy; layering one role from several sounds | `role-texture`, `craft-sound-layering` | `tool-reverb` |
| chorus, flanger, phaser on a bass, guitar, pad or bus | `tool-modulation-fx` | `role-bass-guitar`, `role-pad` |
| OTT-style squash or density on a synth, pad or drum loop | `tool-ott` | `role-pad`, `role-lead` |
| a one-knob polish on a finished sound or beat | `tool-highlight` | `tool-ott` |
| a sound effect: UI, retro, whoosh, impact, magic, sci-fi, creature, ambience | `role-ui-sfx`, `role-retro-sfx`, `role-impact-whoosh`, `role-magic-scifi-sfx`, `role-creature-sfx`, `role-ambience-bed`; a numbered family: `craft-sfx-variations-naming`. Realistic sounds (foley, vehicles, footsteps) come from the user's recordings in the sampler, not the synth | `tool-sampler` |
| a timbre the presets and knobs cannot give (metal, glass, strings, FM bells, a morphing wavetable, a kick or riser built to measure) | `tool-render-sound` | `tool-sampler`, `tool-wavetable` |
| something Meloduo lacks (tape, bitcrusher) | `craft-engine-limits` | — |
| a sound not in this table, or a named timbre ("the Reese of Noisia", "a Juno pad", a sound from a film or game) | no guide: research it (Method, step 1) | the closest `tool-` guide |

## Method

1. **Role.** What the sound does in the track and which register it lives in (the role guide). Who its neighbours in the band are. When no guide covers the sound or the user names a specific timbre, search the web first: how sound designers make it (oscillators, filter, envelopes, modulation, effects, layers), from two or three sources. Write the recipe and the sources in one line of `set_project_info` `notes`, then map it onto Meloduo. A guide is a start, not the whole answer.
2. **Read the preset.** Look at the filter and envelopes: a low preset `cutoff` cuts the harmonics you add with drive; an arp preset may have `arp` off. `get_project_state` with `channelId` gives the parameters and the chain; `get_synth`, `get_effect` with `type` (amp, sat), `get_drum`, `get_808` give the ranges; a `set_guitar` error names the valid guitar knobs. Compare the preset with the role recipe: what is missing.
3. **Variants.** Make 2–3 variants that differ by a decision, not a detail: another preset, filter, envelope, saturation or cabinet.
4. **Render.** Variants of the voice (preset, params, synth macros) of a synth, guitar, 808 or drum: `compare_sounds` on a pattern where the part plays; the project does not change. Variants of a plugin already on the channel (amp, sat, cabinet): the same `compare_sounds` with `effects: [{effectId, preset?, params?}]` in a candidate. The six `bands` often cannot tell variants of one synth or 808 apart: read `differs` (the three third-octaves where each candidate differs most from the first, in dB) and pick by the role recipe.
5. **Compare** the variants against the role signs in the role guide and pick one. More mids or drive is not always better: take the variant that has the role signs without excess, and the simpler one when they tie. Apply the winner with the set tool; delete any extra channels (`delete_channel`). Tell the user your pick and the reason in one line.
6. **Let the user hear the signature sound.** You cannot hear; numbers do not tell whether it sounds right. When the user is in the conversation, ask them to listen to the winner of the hook or signature sound (which pattern, press Space) before you build on it, and use their words for the next sounds.
7. **Check in the mix.** A sound that is good alone can fight its neighbours: `clash`, masking, excess low end. Fix the sound itself before reaching for EQ.

**Sound by code.** When no preset or knob gives the timbre, write it: `render_sound` makes a shot for the sampler or a wavetable for the synth from JavaScript (`tool-render-sound`). Prefer tables for synth leads and pads (the morph runs over the table position), shots for impacts, hits and transitions. Realistic recordings (voices, live instruments, street) are not for code: they are the user's samples. Check the result by numbers like any variant: `warnings`, `lufs` (the level: every shot is normalized), `bands` (the body) with `attack` and `shape` (shot) or `bright` and `h1Pct` (table) from the call, then stems in `render_preview`. Re-render a variant into the same sound with `sampleId` instead of adding samples.

The comparison method in general: `craft-candidates`.

Which sounds to make this way:
- always the one that carries the hook, and the track's signature sound;
- the bass or 808, and the guitars if there are any;
- the rest when the stem looks faceless or the genre expects a characteristic timbre.

## Check yourself

1. Can you say how the main sound differs from the preset, and why?
2. Are the role signs from the role guide visible in the stem?
3. Is the bass or 808 audible on a phone: is `phoneLu` above −18 (for an 808 see craft-808-phone)? A bass guitar stem under 30% in 60–250 Hz at its register means a wrong pickup or a pedal that cuts lows.
4. Do the guitars and doubles differ in timbre as well as panning?
5. Are the transitions in the track different, and do they fit the genre?
