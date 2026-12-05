---
name: craft-delivery-report
description: Finish the session: the report to the user, export steps, notes for the next session.
---

# Delivery report

## Report to the user

Briefly, in the user's language. First lines, before anything else: the defaults you took while the user was away, every sound you left as a preset, and in a study copy any part you did not copy note for note.
1. What you made: genre, tempo, key, form in bars and minutes.
2. The card in one line: main choices, signature sound, memorable detail.
3. Numbers from the final render: LUFS, true peak, limiter reduction, remaining warnings and why. A warning silenced with `skipWarnings` is a remaining warning: name it and its reason. So is a warning of an earlier render that no later edit fixed. Write "no warnings" only when nothing was skipped.
4. What to listen to first: up to 3 places where you decided by numbers, each with bar numbers and the time at the current tempo.
5. The user does the export: File > Export (Ctrl+Shift+E), WAV 24-bit, with tail, Level "As mixed". Stems: Files: Stems (ZIP); notes: MIDI.
6. What you could not do because of the limits.
7. In teach mode, or whenever the user said they are new: "What to learn from this track", 3–5 lessons, each the idea in one line, where to look (window, knob) and one thing to try with Undo turn and Redo turn as before and after (craft-teach). It is required: the `why` lines alone are not the lesson.

Before the report, write `notes` as a short Checkpoint (`craft-checkpoint`): the lines `Stage:`, `Next step:`, `Open questions:`, `Mode:`, then at most 5 latest decisions; no id lists; at most about 1200 characters.

Last line of the report, when the user has not listened in this session: nobody has listened to it yet, for example "Nobody has listened to this yet: the numbers are mine, the ears are yours." Write it in the user's language.

## Related

`craft-checkpoint`, `stage-master`, `tool-project-session`
