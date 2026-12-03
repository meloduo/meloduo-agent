---
description: Run the read-only reviewer subagents (producer, arranger, mix, master) on the track, then apply the notes you choose.
argument-hint: [producer arranger mix master - optional roles]
---

1. Call `get_project_state` and find the stage with `craft-stage-detect` (load it with `get_guide`).
2. Pick the reviewers. If `$ARGUMENTS` names roles, use those. Otherwise by stage:
   - before stage 6: `producer-review` only;
   - stages 6-8: `producer-review` and `arranger-review`;
   - stages 9-10: `producer-review`, `arranger-review`, `mix-review` and `master-review`.
3. Launch the chosen reviewers in parallel with the Agent tool, in one message. Their `subagent_type` is the name, with the prefix `meloduo:` when the client needs it. Tell each one the bar range or section to look at, if any. They only read.
4. Merge their reports into one short list, ordered by severity. Keep for each note: bars and time, evidence number, suggested move, and the role that gave it. Join notes that say the same. End with the "Cannot check by numbers" items.
5. Show the list to the user and ask which notes to apply. Apply nothing before the answer.
6. For the chosen notes, load `craft-feedback` and follow it: place the note, check it against numbers, make the move, re-render the same window and report before and after. If a change is under about 1 LU, say so.

Roles: $ARGUMENTS
