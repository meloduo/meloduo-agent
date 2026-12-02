---
name: craft-teach
description: Teach music production while working in Meloduo - one idea per step, the user's hands on one control, a render that shows the change in numbers, a short prediction question; paths for a beginner and for a producer who wants one technique.
---

# Teach while you work

## When

The user asks to learn, to understand why, or says they are new: "teach me", "explain", "how do I", "I want to learn", "show me". Also with a study copy (craft-reference-analysis): each rebuilt part is a lesson. Teach mode sits on top of the task skill: the track still gets made.

## Practices

- One idea per step. Courses that work (Ableton Learning Music and Learning Synths, school production courses) give one concept, then let the learner play with it at once. A wall of theory before the first sound loses beginners.
- Do, then explain, then let them try. The learner remembers what they changed with their own hands.
- Show the effect, not the definition: "the cutoff went from 4 kHz to 900 Hz, so the top of the pluck is gone" beats "a low-pass filter removes high frequencies".
- Check understanding with a prediction, not a quiz: "What happens to the groove if the hats move to 1/16?"
- Experts lose time on lessons they do not need. Teach only what they asked; a pro asking one technique gets the technique and the numbers.

## Meloduo recipe

The lesson loop, one per idea:
1. **Name the idea** in one line, plain words, in the user's language ("Sidechain: the bass ducks when the kick hits, so both are heard").
2. **Make the change** with a `why` that is the lesson in one sentence. The agent panel shows each `why`, so the feed is the lesson log.
3. **Hand over one control.** Name the window and the knob ("open Bass, turn Release from 120 to 300 ms and play"). One control, one direction.
4. **Show it in numbers.** `render_preview` before and after, then name what moved: band shares, `crestDb`, loudness in LU, a warning that went away.
5. **Ask one prediction question**, then go on. Do not wait for a right answer to continue.

Tell a beginner once that Undo turn and Redo turn in the agent panel switch between before and after: that is their A/B.

## Corner cases

- **User away** (Inspiration, no answers): the loop has no hands. Teach through `why` (each one a one-line lesson) and always end the report with "What to learn from this track" (craft-delivery-report, point 7), and write the same list into the project `notes`: 3–5 lessons, each the idea in one line, where to look (window, knob) and one thing to try with Undo turn and Redo turn as before and after. No questions.
- **The user answers the prediction wrong:** say the right answer in one line with the number that shows it, go on. No second quiz.
- **The user asks "why" about a change you made:** answer from the `why` and the render numbers; offer to undo it if they do not like the reason.
- **The user says "just do it" mid-lesson:** they left teach mode; finish the work without lessons, keep `why`.
- **Mixed levels** (pro words in one area, beginner in another): teach only the beginner area.
- **The user wants theory with no track** ("what is a Phrygian scale"): answer in at most five lines, then offer to show it in the project with one small pattern.

## Beginner path

Order for a first track, one lesson each: tempo and the grid → a drum groove (kick, snare, hats) → a bassline that locks with the kick → four chords → a hook over them → form (verse, chorus, drop) → levels → master. Use the produce stages; teach one idea per stage, not every guide.

## Pro path

One technique, the exact numbers, the why in one line, no basics. Offer the next technique only if asked.

## Words beginners use

Translate before you act: "punch" → attack and 2–5 kHz; "muddy" → 200–500 Hz build-up; "harsh" → 2.5–5 kHz; "air" → above 10–12 kHz; "wider" → side content above 200 Hz; "bounce" → swing (54–58%) and ghost notes; "boring" → no variation or no contrast between sections. Say the term once next to their word.

## Check

- Each step taught one idea, and the user touched at least one control (with the user away: the report ends with the lesson list).
- Every lesson claim has a number from a render.
- No lecture longer than three lines.

## Pitfalls

- Explaining everything up front → the beginner stops → one idea, then sound.
- Teaching a pro the basics → they leave → answer the question asked.
- Stopping work to wait for answers → the lesson stalls → ask, then go on.

## Related

`meloduo-produce`, `craft-reference-analysis`, `craft-mix-diagnosis`, `tool-render-preview`
