# Fleet prompt: money-type
<!-- Generated from examples/money-type/fleet-plan.json. Do not edit by hand. -->

Use this generated prompt after approving your plan in the target repo.

## Before you start

Commit your branch. Switch to plan mode with Shift+Tab and get the plan in docs/plans/money-type.md approved. Choose the session model with /model and keep it for the whole run.

## The /fleet prompt

```text
/fleet Implement the approved plan in docs/plans/money-type.md.
Wave 0 runs alone:
- domain: Add the Money type and its tests. Edit only packages/domain/**. Check: npx vitest run packages/domain
Wave 1 runs in parallel, one subagent per workstream, after wave 0 passes:
- readings: Adopt Money. Edit only services/readings/**. Check: npx vitest run services/readings
- billing: Adopt Money. Edit only services/billing/**, never services/billing/src/billingRun.ts. Check: npx vitest run services/billing
- notifications: Adopt Money. Edit only services/notifications/**. Check: npx vitest run services/notifications
Rules for every subagent: run your check from the repo root, exactly as written, with no cd, pipes or extra flags. Don't add or change dependencies. Don't edit files outside your own paths; if you need to, stop and say why. Stop when your check passes.
Never edit: services/billing/src/billingRun.ts.
Only you, the orchestrator, edit: package.json, package-lock.json, tsconfig.json, CHANGELOG.md.
When every wave is done: Update CHANGELOG.md. Run npm run verify once, exactly as written. Summarise what each workstream changed and list any file changed outside its own paths.
```

## Launch command

```bash
copilot --allow-tool='write, shell(npx vitest run packages/domain), shell(npx vitest run packages/domain:*), shell(npx vitest run services/readings), shell(npx vitest run services/readings:*), shell(npx vitest run services/billing), shell(npx vitest run services/billing:*), shell(npx vitest run services/notifications), shell(npx vitest run services/notifications:*), shell(npm run verify), shell(npm run verify:*), shell(git status), shell(git diff), shell(git diff:*)' --deny-tool='shell(git push), shell(git push:*), write(services/billing/src/billingRun.ts)'
```

Permission rules apply to every subagent equally. Ownership between workstreams lives in the prompt and in review, not in the rules.

## Headless form

```bash
copilot --fleet -p 'Implement the approved plan in docs/plans/money-type.md.
Wave 0 runs alone:
- domain: Add the Money type and its tests. Edit only packages/domain/**. Check: npx vitest run packages/domain
Wave 1 runs in parallel, one subagent per workstream, after wave 0 passes:
- readings: Adopt Money. Edit only services/readings/**. Check: npx vitest run services/readings
- billing: Adopt Money. Edit only services/billing/**, never services/billing/src/billingRun.ts. Check: npx vitest run services/billing
- notifications: Adopt Money. Edit only services/notifications/**. Check: npx vitest run services/notifications
Rules for every subagent: run your check from the repo root, exactly as written, with no cd, pipes or extra flags. Don'"'"'t add or change dependencies. Don'"'"'t edit files outside your own paths; if you need to, stop and say why. Stop when your check passes.
Never edit: services/billing/src/billingRun.ts.
Only you, the orchestrator, edit: package.json, package-lock.json, tsconfig.json, CHANGELOG.md.
When every wave is done: Update CHANGELOG.md. Run npm run verify once, exactly as written. Summarise what each workstream changed and list any file changed outside its own paths.' --allow-tool='write, shell(npx vitest run packages/domain), shell(npx vitest run packages/domain:*), shell(npx vitest run services/readings), shell(npx vitest run services/readings:*), shell(npx vitest run services/billing), shell(npx vitest run services/billing:*), shell(npx vitest run services/notifications), shell(npx vitest run services/notifications:*), shell(npm run verify), shell(npm run verify:*), shell(git status), shell(git diff), shell(git diff:*)' --deny-tool='shell(git push), shell(git push:*), write(services/billing/src/billingRun.ts)'
```

In PowerShell, use this form instead:

```powershell
copilot --fleet -p 'Implement the approved plan in docs/plans/money-type.md.
Wave 0 runs alone:
- domain: Add the Money type and its tests. Edit only packages/domain/**. Check: npx vitest run packages/domain
Wave 1 runs in parallel, one subagent per workstream, after wave 0 passes:
- readings: Adopt Money. Edit only services/readings/**. Check: npx vitest run services/readings
- billing: Adopt Money. Edit only services/billing/**, never services/billing/src/billingRun.ts. Check: npx vitest run services/billing
- notifications: Adopt Money. Edit only services/notifications/**. Check: npx vitest run services/notifications
Rules for every subagent: run your check from the repo root, exactly as written, with no cd, pipes or extra flags. Don''t add or change dependencies. Don''t edit files outside your own paths; if you need to, stop and say why. Stop when your check passes.
Never edit: services/billing/src/billingRun.ts.
Only you, the orchestrator, edit: package.json, package-lock.json, tsconfig.json, CHANGELOG.md.
When every wave is done: Update CHANGELOG.md. Run npm run verify once, exactly as written. Summarise what each workstream changed and list any file changed outside its own paths.' --allow-tool='write, shell(npx vitest run packages/domain), shell(npx vitest run packages/domain:*), shell(npx vitest run services/readings), shell(npx vitest run services/readings:*), shell(npx vitest run services/billing), shell(npx vitest run services/billing:*), shell(npx vitest run services/notifications), shell(npx vitest run services/notifications:*), shell(npm run verify), shell(npm run verify:*), shell(git status), shell(git diff), shell(git diff:*)' --deny-tool='shell(git push), shell(git push:*), write(services/billing/src/billingRun.ts)'
```

## Model tiers

| Workstream | Wave | Tier | Agent |
| --- | --- | --- | --- |
| domain | 0 | mid | none |
| readings | 1 | mid | none |
| billing | 1 | mid | none |
| notifications | 1 | mid | none |
| orchestrator | after all waves | session | none |

Set subagent models with /subagents before you start; keep the session model unchanged.
