---
name: craft-checkpoint
description: The format of the project notes as a short Checkpoint, what goes to brief instead, and how to keep both true after the user's own edits.
---

# Checkpoint

`notes` (set_project_info, replaced whole) holds one short Checkpoint, at most about 1200 characters. It is not a log and not a list of ids: ids change, and you read them from `get_project_state`.

## Format

First lines, in this order:
1. Stage: number and name (the `meloduo-produce` table).
2. Next step: one step.
3. Open questions: what the user still has to decide or listen to.
4. Mode: Step by step or Inspiration.

Then the latest decisions: at most 5, one line each, newest first. Drop the older ones.

```
Stage: 6 Form
Next step: place the second drop (bars 48-64), then render
Open questions: is the bridge too empty? (user to listen, bars 32-40)
Mode: Step by step
Decisions:
- Bass an octave down in the chorus (user: "too thin")
- Hook on the pluck, not the lead
- Tempo set to 142 by the user
```

## What goes where

| Kind | Place |
|---|---|
| Keep and Avoid, pinned values (tempo, key, the hook sound), the card | `brief` (max 4000 characters) |
| Stage, next step, open questions, latest decisions | `notes` |
| Channel, pattern and effect ids, clip lists | nowhere: read them from the project |

## When to write

1. Write `notes` only at the end of a stage or a session.
2. Read `notes` first, then rewrite it whole. Keep every fact that is still true.
3. A fact that must last goes to `brief`, not to `notes`.

## After the user's own edits

When a result has `changedSinceYourLastCall`:
1. Keep the user's change. Undo it only if the user asks.
2. Check `brief` and `notes` for a fact the edit made wrong (for example the tempo). Fix it with `set_project_info`.
3. Re-read Keep and Avoid in `brief` before your next edit.

## Related

`craft-stage-detect`, `craft-delivery-report`, `stage-brief`, `tool-project-session`
