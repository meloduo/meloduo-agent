# Routing evals

`routing.json` holds realistic user requests. Each has the expected entry skill (`skill`), `cues` (words of the request a router keys on), and the guide ids (`guides`) a good agent loads.

Measured sizes and recorded sessions are in [BENCHMARKS.md](BENCHMARKS.md).

## Static check

```
cd mcp && pnpm check-evals
```

It checks that every skill and guide exists and that every cue is a substring of its request. Each expected guide must be backtick-quoted in a task-map row (router or entry skill) whose task cell holds a cue, or be named in the router's Genres line. The entry skill must be reachable from a cue. Any gap fails the run. This is a static text-matching proxy. It does not run a model and cannot show how an agent really routes.

## How to run an agent eval

1. Open a project in Meloduo and connect an agent with the `meloduo` MCP server and the skills installed.
2. Start a fresh agent session for each request in `routing.json`. Give only the `request` text.
3. Let the agent work until it has a plan or a first edit. Note every `get_guide` call and the skill it started from.
4. Score the skill: 1 if the agent started from the expected skill, else 0.
5. Score the guides: recall is expected guides loaded divided by expected guides. Precision is expected guides loaded divided by all guides loaded.
6. Record misses. Fix the router or skill text, or the guide description, and run the request again.
7. Compare scores before and after each change to skills or guides. Run a few requests of the same genre more than once, because agents vary.

## Live regression scenarios

`scenarios.json` holds multi-step requests for live tests, run by hand. `pnpm check-evals` only checks the file shape (unique ids, a non-empty `request` and `expect`).

1. Open a fresh agent session with the `meloduo` MCP server and the full skill set installed.
2. Prepare the `setup` of the scenario: a fresh empty project, or the finished project of the named scenario plus the described hand edit.
3. Give only the `request` text.
4. Let the agent finish its report.
5. Mark each line of `expect` as pass or fail. Use the project state, the tool results and the report as evidence.
6. Keep a dated log of the results outside this repository.
7. After a change to a skill or guide, run the scenarios again and compare the logs.
