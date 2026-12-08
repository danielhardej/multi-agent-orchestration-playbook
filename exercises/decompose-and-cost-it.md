# Decompose and cost it

Use this exercise to practise ownership and tier choices before a fleet run. Draw the waves first, then encode and check your answer.

## Backlog item

"Add a correlation ID to every log line in readings, billing and notifications, using a new shared logger in packages/logging. Update the on-call runbook."

## Questions

1. What has to happen first, on its own?
2. Which workstreams run in parallel, and what does each own?
3. Which files should no subagent touch?
4. Which model tier for each part, and is /fleet worth it?

## Facilitator timing

Illustrative timing: 0:00-0:45 brief, 0:45-3:45 work, 3:45-5:30 debrief. Ask participants to name a check and a stopping point for each owner, not just draw service boxes.

<details>
<summary>Answer key</summary>

- Wave 0, alone: create packages/logging with its tests (mid-tier). Adding it to the workspace touches the root package.json and lockfile, so the orchestrator or a person does that first, not a subagent.
- Wave 1, in parallel: readings (services/readings/**), billing (services/billing/** except src/billingRun.ts) and notifications (services/notifications/**). Mid or lighter tier, each with `npx vitest run` on its own folder.
- The Python jobs folder uses a different language and logger. Leave it out, or give it its own workstream with its own check.
- No subagent touches package.json, the lockfile, the base tsconfig or billingRun.ts. Logging in the bill run becomes a separate PR.
- Plan on a reasoning model; the services on mid or lighter; the runbook update in wave 2 on a lighter model; combine and verify on the session model.
- Worth it: three independent services with clear boundaries. Set /limits before you start and record /usage afterwards.
- Red flag: "each subagent adds the logger dependency to its service" leads to three conflicting lockfile edits.

</details>

## Extension

Fill the [worksheet](../templates/wave-worksheet.md), encode your answer using the [plan format](../docs/fleet-plan-format.md), and run `npm run check -- [PLAN_JSON]` from the kit root. Compare it with the [model answer](correlation-id/model-answer.fleet-plan.json) and [red-flag plan](correlation-id/red-flag.fleet-plan.json).

The executable answer uses the sample's actual `tsconfig.json`. packages/logging and `docs/runbooks/on-call.md` are intended new target-repo artefacts. jobs/** is out of scope.

There is no docs-check script in the current sample. The runbook done check is `[DOCS_CHECK: choose one repo-root command for the runbook]`. Replace it with a real check before launch. This descriptive placeholder is intentionally not launch-ready; no pretend docs command is included.

```bash
npm run check -- exercises/correlation-id/model-answer.fleet-plan.json
```

Expect one MISSING_FIELD error for the docs-check placeholder and no warnings until you replace it. The prompt generator refuses this answer while the placeholder remains.

```bash
npm run check -- exercises/correlation-id/red-flag.fleet-plan.json
```

Expect OVERLAP and SHARED_FILE errors for the competing lockfile owners, plus that same placeholder error. Fix ownership as well as the check; do not weaken the checker.

For the cost discussion, identify the single-agent baseline, choose a cap from evidence and use tiers rather than model names. The [token matrix](../token-matrix.md) and [cost log guide](../cost-log/README.md) explain what to record; do not invent demo measurements.