---
name: craft-engine-limits
description: What Meloduo cannot do and the honest substitutes: vocals, audio import by the agent, tape, gates outside the synth, time stretch.
---

# Engine limits and substitutes

Available: eq, comp, duck, limit, sat (Soft, Tube, Hard), gate, drive (Boost, Overdrive, Dist, Fuzz) and amp for guitar (tool-guitar-rig), width, reverb, delay, chorus, flanger, phaser (tool-modulation-fx), the user's web plugins.

Not in Meloduo: bitcrusher, tape. No acoustic instrument models beyond guitars, bass, drums and 808: no accordion, acoustic piano, brass, saxophone, woodwinds (flute, gaita), orchestral strings, choir or voice. The synth has synth versions (Keys presets for piano and electric piano, synth brass, string pads, a whistle lead): fine as synths in an electronic track, but they read as synths, not as the acoustic instrument; a style built on the real instruments needs the user's recordings in the sampler, or its electronic variant (see Style against the engine). An LFO filter and tremolo exist only inside the synth (lfo → cutoff, lfo → amp); a guitar, sampler or drum channel has no LFO. Substitutes:
- trance gate: lfo2 → amp in the synth;
- gated reverb: the reverb's own `gate` (see the Gate bus below);
- autopan: a `pan` lane with points on every beat;
- lo-fi: sat Tube, EQ High cut 6–10 kHz, `warp` Quantize in the synth.

- Drum and sampler parameters cannot be automated; synth pitch moves only through the matrix (`mods` → pitch) and Legato notes, not through a lane.
- There is no bitcrusher or tape. Audio clips can be reversed (`reverse`); a synth or sampler note cannot. Gated reverb exists: the reverb's own `gate`. Substitutes: the table below.
- The 808 is a separate instrument (`voice` "808", `set_808`, `get_808`), not the synth: guides role-808 and tool-808.

| Missing | Substitute |
|---|---|
| gate on a channel | not missing: the `gate` plugin (tool-guitar-rig); a trance gate is lfo2 → amp on the synth |
| gated reverb | not missing: reverb `gate` On, `gateThreshold` −40…−30 dB, `gateRelease` 150–300 ms on a Plate or Hall bus, snare sent at −10…−6 dB |
| bitcrusher | `warp` Quantize on the synth; sat Hard and High cut |
| tape, wow | LFO → pitch, fast and light; sat Tube; High cut 6–10 kHz |
| reverse | an audio clip: `place_audio` or `edit_clips` with `reverse` true (the user's file or a rendered sound they imported); for a synth note a long attack cut on the beat, or a rising volume lane with a sharp reset |
| melodic 808 | role-808 |

## Other gaps and honest workarounds

- No generated vocals, and you cannot record: the only voice is the user's own audio, imported or recorded from their microphone (Options > Record from the microphone, in Song mode) (role-vocal-substitute).
- Time stretch and pitch shift exist for audio clips and the sampler (tool-sampler), but tempo and key are estimates (`samples[].detected`), the downbeat is not detected, and there are no warp markers inside a file: the file's tempo is one number. The warp default is the detected tempo for files of 30 s or more with confidence 0.5 or higher, else the whole-bar guess. `slice_sample` cuts a break or a vocal into notes (tool-sampler). A sampler note other than `root` still changes pitch and speed together.
- No multiband compressor, multiband saturation or clipper: a parallel crush bus (tool-saturation-amp-width), dynamic EQ bands, sat Hard and the limiter.
- Swing works on 16ths only, with no groove templates: shift off-beat eighths with `+Nt` (craft-groove-swing).
- One time signature per project; it does not change by section. The project has one key, and a pattern may have its own (`set_scale` with `patternIds`): a section in another key needs its own patterns. The tempo can change in the song (the lane `master` `tempo`, tool-automation). The signature is 2/4…12/4 or 2/8…12/8 (`set_tempo` `timeSignature`, before the notes): a passing odd bar is written as a grouping across bar lines. A key change moves no note: transpose the patterns of that section. LFO and effect divisions named in bars ("1 bar" … "8 bars") count 4 quarters per bar in every signature.
- Reverse works on audio clips only (`reverse` in `place_audio` and `edit_clips`; fades and crossfade too), not on synth, drum or sampler notes: there use a long attack cut on the beat, or a rising volume lane.
- No automation of sends, `duck`, drums, guitar, sampler or `arp*`: plugins on the channel, a Throw bus, a second channel (tool-automation).
- `render_preview` windows are no shorter than a bar: duck depth on each hit and riser movement are checked by parameters, not by sound. A short one-shot goes in a one-bar pattern (`patternId`, a higher tempo for fine timing), and `shape: true` gives `onsetMs`, `peakMs`, `decay20Ms`, `decay40Ms`, `lengthMs` and the `pitch` track (`loop: true` adds the loop `seam`). Say what you cannot measure in the report.
- Files: the agent cannot export or import them. The user exports with File > Export (sample rate 44.1 or 48 kHz, Mono or Stereo, a range of bars, Seamless loop, One-shot trim and fades, Mix, Patterns or Stems ZIP, a file names template); for game assets see craft-sfx-variations-naming.
- No field recordings, granular engine, vocoder or formant-preserving pitch shift: for realistic game sounds use the user's own samples (tool-sampler).
- The user's own web plugins (WAM): if a channel chain has one, read it with `get_web_plugin` and set it with `set_web_plugin`. Do not ask the user to install one just for the track.

## Style against the engine

Before you commit to a style, list its signature timbres and check that Meloduo has them (this guide). It has synths, 808, electronic and acoustic drum kits (Latin, Flamenco), guitars and bass, a one-sample sampler; it has no accordion, brass section, orchestral strings, woodwinds or real choir. A style whose identity is those instruments (classic cumbia, mariachi, big band, orchestral) comes out as a cheap MIDI imitation: owners rejected it. Then pick the variant the engine does well and say why (digital cumbia or nu-cumbia instead of classic cumbia, synthwave strings instead of an orchestra, a synth brass stab instead of a horn section), or ask for recordings for the sampler. Never substitute an organ for an accordion or a whistle preset for a gaita and call it the real thing.

## Related

`role-vocal-substitute`, `tool-sampler`, `tool-automation`, `tool-modulation-fx`, `craft-sfx-variations-naming`
