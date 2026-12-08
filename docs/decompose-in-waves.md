# Decompose in waves

Use this guide to turn your Module 2 plan slices and file impact into workstreams. The dependency graph also gives you the merge order.

## Think in waves

The Money story is: "Every meter-platform service uses a shared Money type for dollar amounts."

```text
wave 0, alone: packages/domain adds Money and tests
                         |
                         v
wave 1, parallel: readings | billing | notifications
                         |
                         v
orchestrator: shared files, changelog, npm run verify
```

Run the shared type change first. Start the service work only when that check passes. Return to the orchestrator to combine and verify.

## One owner per file

The slide ownership table is:

| Workstream | Owns (writes) | Done check |
| --- | --- | --- |
| domain | packages/domain Money type (wave 0) | npx vitest run packages/domain |
| readings | services/readings/** | npx vitest run services/readings |
| billing | services/billing/** except src/billingRun.ts | npx vitest run services/billing |
| notifications | services/notifications/** | npx vitest run services/notifications |
| orchestrator | package.json, lockfile, tsconfig, CHANGELOG | npm run verify |

The executable [Money plan](../examples/money-type/fleet-plan.json) uses full repo-relative paths, including the actual `tsconfig.json`. Its approved plan path is `docs/plans/money-type.md`; that plan document and `CHANGELOG.md` are intended new target-repo artefacts, not files supplied by this kit.

## Shared files

Two subagents editing one file is a conflict you created. The lockfile is the classic case. A subagent adding a dependency to its own package manifest still changes the shared lockfile.

Put dependency changes in wave 0 or with the orchestrator. Give package.json, package-lock.json, the base config and changelog one owner. A service-folder boundary is not enough when dependencies cross it.

## The fence

The Module 4 deny rule applies to every subagent. Nobody in the fleet edits `services/billing/src/billingRun.ts`. If a change needs that file, stop and make it a separate, human-owned PR. Do not silently weaken the fence.

## Done checks

Choose one command from the repo root, exactly as written. In Module 4, `npm run verify` with extra arguments was not allowed until the `:*` variant was added. The stem variant permits extensions; the prompt still tells the agent to use the exact check.

Do not put cd, pipes, redirects or a chain of commands in a workstream's check. Give each workstream a scoped check and stopping point. The orchestrator runs the whole-repo check once at the end.

## Red flags

- Overlapping folders in the same parallel wave.
- "Each subagent adds X" when X changes a shared manifest or lockfile.
- A done check that runs the whole repo.
- A workstream with no clear stopping point.
- Boundaries that keep moving.

## Encode and check it

Fill the [worksheet](../templates/wave-worksheet.md), then encode it using the [plan format](fleet-plan-format.md). From this kit's root:

```bash
npm run check -- examples/money-type/fleet-plan.json
npm run prompt -- examples/money-type/fleet-plan.json
```

The [checker](../tools/check-ownership.mjs) checks declarations. The [generator](../tools/fleet-prompt.mjs) refuses errors and turns the plan into a prompt and launch command. Neither replaces your [batch review](batch-review.md).