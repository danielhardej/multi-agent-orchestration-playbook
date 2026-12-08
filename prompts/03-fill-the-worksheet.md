# Fill the worksheet prompt

Use this prompt to encode an approved plan as checkable ownership. Run it in the kit checkout with the target repo's plan and evidence supplied.

```text
Turn the approved [PLAN_PATH] into a filled copy of templates/wave-worksheet.md and [PLAN_JSON], using docs/fleet-plan-format.md. Don't implement target-repo code.
Use the target repo's actual forward-slash paths and commands. Include shared owners, fences, exclusions, waves, checks, tiers and orchestrator steps. Don't invent a missing check: use a descriptive placeholder and report that it blocks launch.
Run npm run check -- [PLAN_JSON] exactly as written from the kit root. Fix the plan, not the checker, until it passes without warnings. If a real repo check is unknown, stop and ask for it rather than claiming readiness.
Show the merge order, chosen credit cap, generated launch command and reviewer placeholders in the worksheet.
```

## Good output

A filled worksheet and JSON that agree. Checker output is pasted; unresolved placeholders are explicit blockers.

## Before you continue

Ensure target-repo commands were actually verified there. A plan passing the kit checker proves declarations, not executable commands or changed-file scope.

## Follow-ups

"Show who owns every shared file."

Then generate the prompt with `npm run prompt -- [PLAN_JSON]` and inspect [fan out](04-fan-out.md).