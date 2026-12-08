# Money type wave worksheet

Use this filled worksheet for the fictional Money rollout. Confirm plan approval, the committed starting branch and reviewer availability before treating it as launch-ready.

Story: Every meter-platform service uses a shared Money type for dollar amounts.

Approved plan path: `docs/plans/money-type.md` (prepare and approve this target-repo document first).

Readiness verdict: independent service consumers after the shared type passes; launch only after all Musts are confirmed in your target repo.

## Waves

| Wave | Runs | Workstream | Owns | Except | Done check | Model tier | Agent |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | alone | domain | packages/domain/** | none | npx vitest run packages/domain | mid | none |
| 1 | parallel | readings | services/readings/** | none | npx vitest run services/readings | mid | none |
| 1 | parallel | billing | services/billing/** | services/billing/src/billingRun.ts | npx vitest run services/billing | mid | none |
| 1 | parallel | notifications | services/notifications/** | none | npx vitest run services/notifications | mid | none |

## Orchestrator

Owned files: package.json, package-lock.json, tsconfig.json, CHANGELOG.md.

Before wave 0: no additional steps in this plan.

After all waves: Update CHANGELOG.md. Run npm run verify once, exactly as written.

Model tier: session.

## Boundaries

Fenced: services/billing/src/billingRun.ts.

Out of scope: anything outside the declared owners; no extra outOfScope list in the JSON.

Repo check: `npm run verify`.

The actual sample base config is `tsconfig.json`, not the slide's `tsconfig.base.json`. The plan document and changelog are intended new target-repo artefacts. Dependency changes are orchestrator-owned; subagents must stop rather than add them.

## Launch and review

Merge order: domain prerequisite, then readings/billing/notifications workstreams, then orchestrator integration as required by the shared changes.

Credit cap: [CREDITS_FROM_REHEARSAL_OR_BASELINE]. Keep it at least 30 and check your version's /limits behaviour.

Launch command:

```bash
copilot --allow-tool='write, shell(npx vitest run packages/domain), shell(npx vitest run packages/domain:*), shell(npx vitest run services/readings), shell(npx vitest run services/readings:*), shell(npx vitest run services/billing), shell(npx vitest run services/billing:*), shell(npx vitest run services/notifications), shell(npx vitest run services/notifications:*), shell(npm run verify), shell(npm run verify:*), shell(git status), shell(git diff), shell(git diff:*)' --deny-tool='shell(git push), shell(git push:*), write(services/billing/src/billingRun.ts)'
```

These permission arguments use the same quoting in PowerShell. Use the [generated prompt](fleet-prompt.md) for the complete prompt and shell-specific headless forms. Ownership is a prompt-and-review control: shared rules do not restrict each agent to its own service.

| Wave/workstream | PR | Reviewer |
| --- | --- | --- |
| 0/domain | [DOMAIN_PR] | [REVIEWER] |
| 1/readings | [READINGS_PR] | [REVIEWER] |
| 1/billing | [BILLING_PR] | [REVIEWER] |
| 1/notifications | [NOTIFICATIONS_PR] | [REVIEWER] |
| orchestrator | [INTEGRATION_PR] | [REVIEWER] |

## Check before you launch

- [ ] `npm run check -- examples/money-type/fleet-plan.json` passes from the kit root.
- [ ] Readiness Musts are all yes in the target repo.
- [ ] Plan approval, committed branch, exact working checks, cap and reviewers are confirmed.

The [plan JSON](fleet-plan.json) and [format reference](../../docs/fleet-plan-format.md) make these declarations checkable. The actual diff still needs human review.