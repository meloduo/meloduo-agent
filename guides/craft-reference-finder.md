---
name: craft-reference-finder
description: Find reference tracks when the user names a mood, a genre or an artist but no track - pick 2-3 candidates, confirm tempo, key and the defining timbre from sources, let the user choose, then hand over to reference analysis.
---

# Find references

## When

The user wants a sound but names no track: "like Rosalía", "dark phonk", "what should a pop-punk chorus sound like", "find me references". Also when you are about to build "from memory": find first.

## Practices

- Producers pick references on purpose and write down why: one for the groove, one for the mix, one for the sound. Different stages can use different references.
- Tempo and key from one source are often wrong (half or double time, relative major or minor). Confirm with a second source or the feel of the genre.
- The defining timbre makes a record recognisable more than its chords: a pluck is not a piano, an acoustic is not an electric guitar, a log drum is not a tom. Find it first.
- Do not count on audio-analysis APIs (Spotify closed its audio features to new apps in 2024; AcousticBrainz stopped in 2022). Use song databases, articles and the user's ears.

## Meloduo recipe

1. **Ask nothing yet.** From the user's words pick 2–3 candidate tracks: the artist's best-known track in that style, one more recent, one that fits the mood. Without web access, say so and give candidates from memory, marked unconfirmed.
2. **Look up each** (web search or fetch): tempo, key, the form, the defining timbre and instruments, the era. Sources in order: what the user says, BPM and key databases (check half or double time), chord and tab sites, interviews and "how it was made" articles, Wikipedia.
3. **Offer the choice** in one message: per candidate one line with tempo, key and what defines it ("Saoko: 97 BPM, distorted reggaeton drums, dry voice, piano stabs"). One question: which one, or a mix of their parts.
4. **Write the reference card** in `set_project_info` and go on with craft-reference-analysis (part map, timbre targets). The user can import the audio of their pick: then compare with tool-match-eq.
5. **Check the engine** for the defining timbre (craft-engine-limits). If it cannot be made, say so before building.

## Corner cases

- **User away** (Inspiration): skip step 3. Take the first candidate, say it in the first lines of the report with the other two, so the user can switch.
- **No web access:** candidates from memory, every fact marked unconfirmed. Tempo and key from the genre guide's ranges if you are not sure. Ask the user for the 2–3 facts that matter most only if they are around.
- **Only an artist, many styles** (an artist who changed genre over the years): pick from the era that matches the user's other words (genre, mood); without such words, their best-known era.
- **A mood, no artist, no genre** ("something sad for the night"): turn it into a genre and tempo first (one question if the user is around), then candidates.
- **The user names a track you do not know:** say so, ask for tempo, key or a link once; meanwhile build from the genre the user named.
- **Two references that disagree** (one at 95 BPM, one at 140): name what each is for (groove from one, sound from the other); the tempo comes from the groove reference.
- **The defining timbre is out of reach** (a real voice, a brass section): pick the nearest marker the engine makes well and say what is missing (craft-engine-limits, role-vocal-substitute).

## Check

- Every fact has a source or is marked unconfirmed.
- The defining timbre is named and the engine can make it, or the user knows it cannot.
- The user chose, or the default (the first candidate) is stated.

## Pitfalls

- Building from memory → the wrong instrument (piano for a pluck) → look it up first.
- One reference for everything → its mix and its groove pull different ways → name what each reference is for.
- Trusting one BPM site → a half-time track at double speed → confirm with the genre's feel.

## Related

`craft-reference-analysis`, `craft-artist-core`, `tool-match-eq`, `craft-engine-limits`, `stage-track-card`
