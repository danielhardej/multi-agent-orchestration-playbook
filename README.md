# Multi-Agent /fleet Orchestration & Token Matrix

Decompose before you fan out, give every file one owner, and measure what a fleet costs before you review it in batches.

Use this kit when you turn an approved plan into independent workstreams. Copy its worksheets, prompts and rules into your own repo; meter-platform is a fictional sample repo.

## What's inside

| Item | File | Use |
| --- | --- | --- |
| 01 Readiness checklist | [docs/fleet-readiness.md](docs/fleet-readiness.md) | Is this task worth parallelising? Yes or no checks. |
| 02 Wave worksheet | [templates/wave-worksheet.md](templates/wave-worksheet.md) | Waves, file owners and a done check per workstream. |
| 03 Fleet prompt pack | [prompts/](prompts/) | Plan, fan-out, steer and batch-review prompts. |
| 04 Token matrix | [token-matrix.md](token-matrix.md) | Work type, model tier and guardrail, plus a cost log. |
| 05 Batch review playbook | [docs/batch-review.md](docs/batch-review.md) | One PR per workstream, scored with the rubric. |
| 06 Worked example | [examples/fleet-demo.md](examples/fleet-demo.md) | The Module 5 demo, replayable on meter-platform. |

Also included: the three tools below; [how /fleet works](docs/how-fleet-works.md); [decomposing in waves](docs/decompose-in-waves.md); [watching and steering](docs/watch-and-steer.md); [the six seatbelts](docs/fleet-seatbelts.md); [working across repos](docs/across-repos.md); [platform-team notes](docs/for-platform-teams.md); [troubleshooting](docs/troubleshooting.md); [the rules snippet](snippets/fleet-rules.md); [a custom-agent example](examples/agents/test-writer.agent.md); [the exercise](exercises/decompose-and-cost-it.md); and [the 30-day champion plan](docs/champion-30-days.md).

## Three rules

Decompose before you fan out.

Give every file one owner.

Measure the cost, then review in batches.

## The tools

Use Node.js 20 or later. There are no dependencies and no install step. Run these commands from this kit's root:

```bash
npm run check -- examples/money-type/fleet-plan.json
npm run prompt -- examples/money-type/fleet-plan.json
npm run cost -- cost-log/cost-log.csv
```

- `npm run check -- <plan.json>` checks overlapping owners, undecided shared-file ownership, fenced files and missing done checks.
- `npm run prompt -- <plan.json>` turns a checked plan into a fleet-ready prompt and a launch command.
- `npm run cost -- <cost-log.csv>` summarises single-agent and fleet runs.

The [plan format](docs/fleet-plan-format.md) is the kit's own. Copilot does not read it. It makes you decide ownership before you fan out. The checker checks declarations, not changed files; inspect the diff too.

Use `npm test` for the dependency-free tool tests and `npm run lint:kit` for the kit checks. Default kit lint excludes the pre-existing meter-platform submodule. The golden prompt has a narrowly scoped LF rule in [.gitattributes](.gitattributes).

## Quick start (about 25 minutes)

Illustrative timing; adjust it to your repo.

1. Run one backlog item through the [readiness checklist](docs/fleet-readiness.md).
2. Fill in the [wave worksheet](templates/wave-worksheet.md), or copy the [JSON template](templates/fleet-plan.template.json), and run `npm run check -- <plan.json>`.
3. Run `npm run prompt -- <plan.json>` and read the prompt and launch command.
4. In the target repo, plan in Copilot CLI with Shift+Tab, set a credit cap, then use the generated /fleet prompt.
5. Record /usage in [cost-log/cost-log.csv](cost-log/cost-log.csv) and run `npm run cost -- <cost-log.csv>`.
6. Open a pull request per workstream and score each with the Module 3 rubric.

Replace every descriptive check placeholder before launching. The [correlation-ID answer](exercises/correlation-id/model-answer.fleet-plan.json) deliberately needs your repo's docs check; the checker refuses it until you supply one.

## If you only do one thing this week

Run one real backlog item twice, once with a single agent and once with /fleet, and log the time and credits for both.

## How it builds on Modules 1-4

- Module 1's brief and AGENTS.md still guide the session, but not every subagent reads them.
- Module 2's plan slices and file impact become the waves and owners.
- Module 3's verify command and rubric become the done checks and the batch review.
- Module 4's fence travels with every subagent.

## Next in the series

Module 6: Custom Agents, Skills & MCP Tools, Monday 14 December 2026. That is where the @agents you can name in a fleet prompt come from.

## Contributing

Open an issue or PR with a before-and-after example, or a synthetic cost-log row. Keep real logs private and do not share customer data, tokens or secrets.

Licensed under the [MIT licence](LICENSE).
