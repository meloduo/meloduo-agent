---
name: tool-808
description: The 808 instrument: presets, every knob (harmonics for phones), glide by overlap, automation at note start, the thin808 warning.
---

# The 808 instrument

5. The 808 is its own voice: `add_channel` with `voice` "808" and `preset`, edits with `set_808`, parameters with `get_808`; recipe: role-808.

The instrument is the Meloduo 808: `add_channel` with `voice` "808" and `preset`, then `set_808`; `get_808` gives parameters, presets and notes. The voice is mono: from a chord only the lowest note sounds.

Presets (20): clean Sub, Clean, Classic, Deep, Warm, Round; trap Trap (start here), Long trap, Gritty trap, Bright trap (for phones), Hard trap, Punchy; Boom bap, Drill slide, Dark drill, Plugg, Phonk, Memphis, Distorted, Rage.

Main knobs:
- `punch` and `punchTime`: a pitch drop from above at the start of the note; more than 3 semitones clicks on short notes;
- `decay`: the tail while the note is held; `release` 30–150 ms; under 20 ms clicks at the cut-off;
- `attack` 1–5 ms: zero clicks, 30 ms or more kills the hit;
- the 808 sounds only while the note is held, then fades over `release`: a one-step note is a short click even with `decay` 7 s; hold notes until the next one (`:N` in `line`, `length` in `notes`);
- `glide`: a slide happens only with an overlap of 20 ms or more (shorter retriggers): in `line` put `~` on the first note (`"F1:4~ Ab1:4"`), or start the next note half a step early, `"F1:4 Ab1:4-12t"`, or in `notes` give the first note a `length` past the start of the next; punch and attack do not repeat on a slide; `-Nt` shifts the whole note including its end, so in a chain of slides each next one needs 12t more: `"F1:4 Ab1:4-12t C2:4-24t"`;
- `glide` is the slide time, one per channel; a long overlap does not slow the slide; a `glide` curve (`set_automation`) works: the value is read at the start of each note;
- `drive` and `driveMode` give dirt, not mids: `drive` 0 is a pure sine, up to about 0.3 it is warm (mostly H2 and H3), 0.5 is classic trap grit, above 0.8 it is hard; with Soft, Tube and Hard the harmonics stay below 250 Hz; only Fold adds mids and it is steep and harsh, for rage (`drive` 0.3 or less keeps the fundamental the loudest);
- `tone` low-passes the body and the `presence` layer together and sets how fast the layer's harmonics fall: 200 Hz keeps two, 12 kHz about ten; it also tilts the `harmonics` layer (5 kHz is neutral, 1.2 kHz and under is the darkest);
- `harmonics` (0–1, default 0.45): the phone knob: a parallel layer of the note's harmonics above 200 Hz that follows the sound: `tone` tilts it, the drive type colours it (Soft, Hard, Fold mostly odd; Tube all); the sub does not move, the level rises about 0.3 LU at 0.45; Trap reads `phoneLu` −24 at 0, −17 at 0.4, −15 at 0.45, −14 at 0.5, −11 at 0.6; a dark `tone` needs 0.55–0.7 and costs about 1 LU; bright or driven sounds need 0.45–0.55; only Sub has 0; craft-808-phone;
- `presence`: colour of the bass band: a layer of soft harmonics (H2, H3, H4, falling with their number), about 90 % of it under 250 Hz on a low note; it is not the phone knob (the same `phoneLu` costs +6 LU and +7.5 dB of peak);
- `click`: the attack click; `lowCut`: cuts the rumble below 25–40 Hz.

`render_preview` warns `thin808` when an 808 stem has `phoneLu` under −18 (loudness on a phone speaker against full range): raise `harmonics` to 0.5–0.7. Every preset passes except Sub, which is a pure sine by design (skip the warning for a sub that another layer carries: craft-808-phone).

## Related

`role-808`, `craft-808-phone`, `craft-kick-bass`, `tool-automation`
