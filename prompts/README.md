# Fleet prompt pack

Use this pack to plan, launch, steer and review a fleet. These are plain Markdown prompts, not prompt files that Copilot loads automatically.

Replace square-bracket placeholders before sending: [STORY], [PLAN_PATH], [WAVE], [WORKSTREAM], [PATHS], [CHECK], [REPO_CHECK], [FENCED], [BASE] and [RUBRIC_PATH]. Supply the referenced kit material in your target repo or paste it into the session.

| Prompt | When | Where it runs |
| --- | --- | --- |
| [01 Readiness check](01-readiness-check.md) | Before committing to a fleet | Normal turn, read-only |
| [02 Plan for fleet](02-plan-for-fleet.md) | After readiness | Plan mode |
| [03 Fill the worksheet](03-fill-the-worksheet.md) | After plan approval | Normal turn in the kit checkout |
| [04 Fan out](04-fan-out.md) | After checks and permissions | /fleet in the target repo |
| [05 Steer](05-steer.md) | During drift or a stall | Subagent's view |
| [06 Combine and verify](06-combine-and-verify.md) | After all waves | Normal turn, orchestrator |
| [07 Split into PRs](07-split-into-prs.md) | After verification | Normal turn |
| [08 Batch review](08-batch-review.md) | Before human scoring | /review |
| [09 Cost retro](09-cost-retro.md) | After each run | Normal turn; /chronicle separately |

The [JSON template](../templates/fleet-plan.template.json) has Illustrative generic paths and commands. It passes declaration checks, but you must replace them with your repo's actual paths and working checks. The checker does not prove those files or scripts exist.