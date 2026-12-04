---
name: craft-stage-detect
description: How to tell which production stage a project has reached from its own signals, and how to pick the one next step when the user asks "what next" or comes back.
---

# Stage detection

Read the stage from the project, not from `notes` alone. Call `get_project_state`; call `render_preview` when a row needs numbers.

Precedence: project signals win over `notes`. Notes give intent and open questions (`craft-checkpoint`).

## Signals

| # | Stage | Reached when |
|---|---|---|
| 1 | Brief | `info` has genre, reference, brief; the way of work is known |
| 2 | Track card | the card is in `brief` |
| 3 | Groove and harmony | drum patterns, bass and chords exist; an 8-bar groove is placed; render has no `clash` |
| 4 | Hook | a hook pattern exists and is placed in a clip |
| 5 | Full drop | the densest section has all roles (drums, bass, harmony, lead, extras) |
| 6 | Form | markers cover the form; clips span the full length; render has no "holds several parts" or "Flat sections" |
| 7 | Variations and transitions | repeated sections use different patterns; fills and risers sit at boundaries |
| 8 | FX and movement | buses, sends and automation exist, or the card says the genre is dry |
| 9 | Balance | `mix.clippedSamples` 0, no `clash`, lead level in range |
| 10 | Master | master limiter present, true peak ≤ −1 dBTP, loudness near target |

Give each stage a status: reached, partly, not yet, or cannot tell. Never give a quality verdict: you cannot hear the track.

## What next

Pick the first of these:
1. The user's latest request.
2. The first open question in `notes`.
3. The first stage not reached.

Name ONE next step. When the user asked "what next", add at most 3 options.

Only the user can listen. A step "listen to bars X–Y and tell me what you hear" is often the right next step, especially before a stage you cannot check by numbers.

## Related

`craft-checkpoint`, `craft-delivery-report`, `tool-render-preview`, `tool-project-session`
