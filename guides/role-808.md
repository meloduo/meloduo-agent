---
name: role-808
description: Make an 808 heard on phones: tuning, note length, glide, drive, harmonics and kick separation.
---

# 808

Role: the bass and the continuation of the kick at once. The main mistake is "just a sub": a sine without harmonics is inaudible on a phone or laptop.

Knobs and presets: tool-808.

The 808 rhythm follows the genre. In an atmospheric, slow beat each hit stands apart: rests between notes, a slide as an accent rather than on every note. Notes butted together or overlapping merge into one long drone. In dense trap the 808 plays more often, but still with its own pattern rather than as a pedal.

With a four-on-the-floor or dembow kick (reggaeton, Latin pop-rap, house) the 808 does not double every kick. It plays the root on beat 1 and the genre's syncopations, or one long note per chord, and rests on the other beats. A bass on every beat sounds like a second kick and takes all the attention. Keep the kick and 808 levels below the lead or vocal: 808 at −8…−10 `lu` and kick at −9…−12 for reggaeton and Latin pop; trap and drill may put the 808 at −6…−8 (proposals; craft-gain-staging-balance). `render_preview` warns with `leadQuiet` when the lead sits below −6 `lu`, or the kick is above −7 or the 808 above −5. It takes the loudest melody line as the lead (the loudest tonal part when no line plays).

Simpler is often better: one oscillator with soft saturation hits harder than a stack of layers, filter envelopes and drive.

808 clacks and clicks, check in this order:
1. `release` and `attack` are too short;
2. a `duck` from the kick with `attack` 0–1 ms cuts the start of the note: set 5–10 ms and a depth of 2–4 dB;
3. `punch` stronger than 2–3 semitones on short notes;
4. `driveMode` Hard or Fold with a high `drive`.
The numbers barely show a click: look at the parameters.

Signs in the stem:
- a noticeable share in bass and lowMid rather than everything in sub; something in mid from saturation;
- `crestDb` not too high (the tail holds its level);
- no `clash` with the kick: the kick is short and clicky, the 808 long, or there is a `duck` from the kick.

Why drive alone does not help: the harmonics of a low note (40–60 Hz) land at 80–250 Hz, which is bass again, not mid. `harmonics` gives the mids (a layer of the note's harmonics above 200 Hz that follows `tone` and the drive type; default 0.45, `phoneLu` of Trap −24 → −15); Soft, Tube or Hard `drive`, `presence` and a `sat` on the channel do not. Fold gives them too, with a harsh sound. If `thin808` fires, or the user cannot hear the 808 on a phone: craft-808-phone.

Variants to compare: Trap as is; soft (Warm or Round, or Soft with `drive` 0.3, `harmonics` 0.4); phone-friendly (Bright trap, or `harmonics` 0.6–0.7); dirty (Distorted or Rage); with a different `punch` and `glide`.

An 808 dive for a transition: the last note before the drop is long, and the next one an octave lower overlaps it (`-12t`). `glide` sets the dive speed: a long overlap does not slow it. For a dive slower than the other slides, raise the `glide` curve before the drop (`set_automation` on the 808 channel, param `glide`) and add a long overlapping note an octave lower.

## Related

`tool-808`, `craft-808-phone`, `craft-kick-bass`, `tool-sidechain-duck`, `role-kick`
