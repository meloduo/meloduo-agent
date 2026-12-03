---
name: craft-genre-fusion
description: Build a track that fuses two or more genres - pick a host genre for drums, groove and low end, give the guest genre harmony, a signature instrument or texture, bridge the tempos with half or double time, unify the processing, and test that both genres are heard within 8 bars.
---

# Genre fusion

## When

The user names two or more genres for one track: "trap with flamenco", "phonk meets house", "lo-fi drum and bass", "reggaeton with guitars". Not a remix from one genre into another (craft-remix), and not a stand-in for a missing genre guide.

## Practices

- Working hybrids split the layers. One genre owns the drums, the groove and the low end; the other brings the harmony, a signature instrument, a rhythm figure or the texture. Trap and soul: trap drums and 808, soul chords and vocals.
- The listener hears the genre in its drums first. The host is the genre whose drums you keep.
- One palette for the whole track: the same space, saturation and bus processing over both sides, or it sounds like two songs played at once.
- Bridge tempos with half or double time: 140 trap and 70 boom-bap share a grid; 87 BPM drum and bass feel is 174 half time; reggaeton at 95 sits under 190 footwork.
- Some fusions are known: flamenco and reggaeton or trap (palmas, Spanish guitar, Phrygian chords over urban drums; `add_kit` Flamenco gives the cajón and palmas), afro house and amapiano (log drum over house drums, 110–125 BPM), jazz chords over drum and bass, phonk cowbell over house or drift beats. Start from a known pairing when there is one, then bend it.

## Meloduo recipe

1. **Load both genre guides** (`genre-<a>`, `genre-<b>`) and pick the host. Default: the genre named first, or the one whose drums the user describes.
2. **Write the split** in the track card: host → drums, groove, tempo, low end, form; guest → 1–2 markers from its "core" (a chord colour, a scale, an instrument, a rhythm figure, a sound). More than 2 guest markers blur both genres.
3. **Set the tempo** of the host; place the guest's figure in half or double time if its home tempo differs. Say the bridge in `why`.
4. **Check the engine** for the guest's signature sound (craft-engine-limits). A synth trumpet is a saw with a filter: if the defining instrument cannot be made well, pick another marker or tell the user before building.
5. **Design the guest markers** in meloduo-sound-design: they carry the fusion, so no presets.
6. **Unify**: one reverb bus and one saturation colour for both sides (tool-buses-sends); the guest's instrument sits in the host's mix balance.
7. **Test** after the first main section: render 8 bars. Both genres must be named by a listener: the host by the drums, the guest by its markers. Check the guest marker's stem is not buried (its level against the kick in LU, its band share). If one genre is missing, raise its marker, do not add more.

## Corner cases

- **A guest with no guide** (flamenco, cumbia, k-pop, folk of a country): do not load a nearest genre guide for it. Write its core yourself from what you know or find: the scale or chord colour (flamenco: Phrygian dominant, the Andalusian cadence Am–G–F–E), the rhythm figure (palmas on the 12-beat compás accents, the `Flamenco` kit of `add_kit`, cumbia's güiro and offbeat), the signature instrument (nylon guitar, accordion), the era. Mark what is unconfirmed. Then pick 1–2 markers from it as usual.
- **The host has no guide either:** the nearest guide for the drums only, and say so.
- **Three or more genres:** one host, at most two guests with one marker each. More than that, take the first two named and say so; ask which two matter most only if no other question is pending.
- **Equal partners** ("half house, half dnb"): one host still owns the drums; make the other genre own a whole section (a dnb break, a half-time bridge) instead of mixing both in every bar.
- **Tempos that do not bridge** (90 and 128, not half or double): take the host tempo, play the guest figure in the host grid (triplets or swing to keep its feel), and say so.
- **A known artist fusion** ("like Rosalía", "like Bad Bunny with rock"): the artist's core comes first (craft-artist-core); the fusion method then splits the layers.

## Check

- The track card names the host, the guest markers and the tempo bridge.
- The guest markers are built by sound design, not presets.
- Within 8 bars both genres are present in the stems and the report says which part carries each.

## Pitfalls

- Half of each genre in every layer → neither is heard → one owns the drums, the other brings markers.
- Two tempos fighting → the groove falls apart → one tempo, the other in half or double time.
- Two reverbs and two drum buses → two songs at once → one palette.
- A guest instrument the engine cannot make → the fusion fails on its signature → check first.

## Related

`craft-remix`, `craft-artist-core`, `craft-engine-limits`, `meloduo-sound-design`, `tool-buses-sends`, `stage-track-card`
