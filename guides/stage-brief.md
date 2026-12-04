---
name: stage-brief
description: Stage 1 of a track: read the project, ask at most three brief questions in one message, offer the user's own samples, name engine limits early.
---

# Stage 1. Brief

1. Read the project. If the user has material, ask whether to build on it or next to it.
2. Ask the key questions once, in one message, at most three, the ones whose answers change the track most: usually the way of work (step by step, Inspiration, or Inspiration with one listen after 8 bars of the chorus: meloduo-produce), the purpose (a beat for sale or for a vocal added later, a beat for yourself, or music without a voice: role-vocal-substitute), then genre and reference. Skip what the user already said; take a hook carrier that fits the genre and the length, and state them. Give each question 2–3 ready answers, yours first.
3. If the request is vague ("something sad"), do not pick a genre silently. Offer 2–3 one-line pitches (genre, tempo, feel), mark the default, and let the user pick. If the user is away, take the first pitch and say so in the report.
4. Do not ask for Keep and Avoid: take them from the user's words into the track card, where the user can correct them.
5. If the user left the decisions to you, do not ask again.
6. If nobody can be asked (a sub-agent, an unattended run), or the request already fixes genre, length and mood, do not ask. Take your first ready answer for each open question: Inspiration, music without a voice (a foreground line in every section), a hook carrier that fits the genre, the length the request names. State these defaults in the track card (`set_project_info`) and in the report, so the user can change them.

Do not add a question about the user's audio. If the user mentions a vocal, a loop or a one-shot, they can import it (File > Import audio) and you can place and cut it (tool-sampler). A long stretch sounds coarse, so prefer a project tempo near the file.

If the user names an artist or a track, build its core first: craft-artist-core. You may offer, in the reference question, to measure one reference audio file the user has (tool-render-preview, Reference); it is optional, and never ask for more than 1–3. In Inspiration, say once that the track is inspired by the reference and will not match it one to one; one sentence, no list of reasons. Not in a study copy (craft-reference-analysis): there it is meant to match.

## Related

`craft-artist-core`, `tool-project-session`, `tool-sampler`, `craft-engine-limits`
