---
name: craft-delivery-report
description: Finish the session: the report to the user, export steps, notes for the next session.
---

# Delivery report

## Report to the user

Briefly, in the user's language. First lines, before anything else: the defaults you took while the user was away, every sound you left as a preset, and in a study copy any part you did not copy note for note.
1. What you made: genre, tempo, key, form in bars and minutes.
2. The card in one line: main choices, signature sound, memorable detail.
3. Numbers from the final render: LUFS, true peak, limiter reduction, remaining warnings and why.
4. What to listen to first: the places where you decided by numbers.
5. The user does the export: File > Export (Ctrl+Shift+E), WAV 24-bit, with tail, Level "As mixed". Stems: Files: Stems (ZIP); notes: MIDI.
6. What you could not do because of the limits.
7. In teach mode, or whenever the user said they are new: "What to learn from this track", 3–5 lessons, each the idea in one line, where to look (window, knob) and one thing to try with Undo turn and Redo turn as before and after (craft-teach). It is required: the `why` lines alone are not the lesson.

Before the report, write `notes` with `set_project_info`: the stage reached, the decisions the user made, and what is left, so the next session starts from there.

## Related

`stage-master`, `tool-project-session`
