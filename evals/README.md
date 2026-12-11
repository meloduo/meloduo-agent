# Routing evals

`routing.json` holds realistic user requests. Each has the expected entry skill (`skill`), `cues` (words of the request a router keys on), and the guide ids (`guides`) a good agent loads.

## Label rule

`skill` is the skill whose body does the work, as the skill texts define it:

- One part of an existing track (a section, a line, a groove, chords, "make it better", sections that are equally loud): `meloduo`, the router's help mode.
- A whole track, new or finished, or a remix of the user's track into a new one: `meloduo-produce`.
- One sound, also inside a track (an 808, a lead, a riser, OTT on one synth): `meloduo-sound-design`.
- The whole mix, a bus or the master: `meloduo-mix`.
- A mode that ends in a whole track (teach while making, a study copy, a genre fusion): `meloduo-produce`. A mode that ends in an answer (explain, find references): `meloduo`.

The rule was written on 2026-12-12 after the first live run, from the router and skill texts as they were before that run. Labels changed by it are listed in [BENCHMARKS.md](BENCHMARKS.md). The holdout set `routing-holdout.json` (v1) stays frozen; rows written after the rule go to `routing-holdout-v2.json`.

Measured sizes and recorded sessions are in [BENCHMARKS.md](BENCHMARKS.md).

## Static check

```
cd mcp && pnpm check-evals
```

It checks that every skill and guide exists and that every cue is a substring of its request. Each expected guide must be backtick-quoted in a task-map row (router or entry skill) whose task cell holds a cue, or be named in the router's Genres line. The entry skill must be reachable from a cue. Any gap fails the run. This is a static text-matching proxy. It does not run a model and cannot show how an agent really routes.

## Live routing eval

```
cd mcp && pnpm eval-routing --models haiku,sonnet --k 3 --set dev
```

It sends each request to the Claude Code CLI in headless mode (your subscription, no API key; run `claude` and log in once). Per request it asks three questions, as a client would:

1. Which skill starts the task? The prompt lists every skill as `name: description`.
2. If the pick is the router `meloduo`, which skill does it hand over to, or does it stay? The prompt holds the router `SKILL.md`.
3. Which guides does the final skill load? The prompt holds its `SKILL.md` and the `get_guide` index.

It scores skill accuracy (final skill), `routerFirstRate` (first pick is the router `meloduo`), `directHit` (first pick is already the expected skill), guide recall (expected guides picked / expected) and guide precision (expected guides picked / picked; requests with no pick are counted apart). Guide picks are deduplicated and unknown ids are counted (`unknownIds`). These metrics are means over all repetitions. A second figure, `majoritySkillAccuracy`, takes the most frequent skill of each request (a tie counts as wrong) and comes with a Wilson 95 % interval over the `scored` requests. A run with a failed call is written with `complete: false`. The holdout rows hold aggregates only. Every row has `labelsHash`, the first 12 hex characters of the SHA-256 of its set file, so a reader can tell which label version the row used. A run with `--ids` or `--limit` prints and does not write the results file. Options: `--models`, `--k` (repeats; `unstableSkill` lists ids whose skill differs between repeats, `unstable` ids whose skill or guide set differs), `--set dev|holdout|holdout2|all` (the holdout files are checked for structure only and never tuned to; `holdout2` reads `routing-holdout-v2.json` and, like `holdout`, writes aggregates only; `all` skips a missing file), `--context` (the skill-pick prompt starts with one sentence saying the MCP server is connected and the project is open; the row key gets a `/context` suffix and the row `context: true`), `--limit`, `--ids`, `--concurrency`, `--dry-run` (print the prompts, no calls), `--self-check`, `--probe` (one call that lists the context blocks the model sees).

Raw answers are cached in `~/.cache/meloduo/evals/` by model, repeat and a hash of the full call (system prompt, prompt, schema, flags), so a stopped run resumes and a changed text runs again. Aggregates (no raw text) go to `evals/data/routing-results.json`. CLI errors are retried twice and counted as failures, never as wrong answers; a login failure or a usage limit stops the run, and the cache resumes it.

Limits:

- The agent is the Claude Code CLI, not the raw API, so the CLI's own system prompt is part of every call. It runs with `--setting-sources project` and `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1` in the temp folder, so no user settings, plugins, hooks or CLAUDE.md load. `--probe` showed that only the CLI system prompt, its environment block (platform, temp folder, date) and the account block with the signed-in email remain; without the variable the user's CLAUDE.md still loaded.
- The pick lists only the four Meloduo skills and forces a choice, unlike a real client with many skills.
- Skills appear as descriptions in a prompt, not through the client's native skill loader.
- No tool runs. The eval shows the first routing choices, not the work that follows.
- Agents vary: use `--k 3` or more and compare runs of the same content hash.

## Live regression scenarios

`scenarios.json` holds multi-step requests for live tests, run by hand. `pnpm check-evals` only checks the file shape (unique ids, a non-empty `request` and `expect`).

1. Open a fresh agent session with the `meloduo` MCP server and the full skill set installed.
2. Prepare the `setup` of the scenario: a fresh empty project, or the finished project of the named scenario plus the described hand edit.
3. Give only the `request` text.
4. Let the agent finish its report.
5. Mark each line of `expect` as pass or fail. Use the project state, the tool results and the report as evidence.
6. Keep a dated log of the results outside this repository.
7. After a change to a skill or guide, run the scenarios again and compare the logs.
