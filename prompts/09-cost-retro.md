# Cost retrospective prompt

Use this prompt after a run to turn usage into one measured adjustment. Paste /usage from that run before starting a fresh session.

```text
Use this pasted /usage output: [USAGE_OUTPUT]. Record one row for [TASK] in [PRIVATE_COST_LOG], following cost-log/README.md. Use [DATE], [MODE], [WORKSTREAM_COUNT], [SESSION_TIER], [SUBAGENT_TIERS], [ELAPSED_MIN], [REVIEW_MIN] and [REWORK_COMMITS]. Don't guess missing values or publish real usage data without permission.
From the kit root run npm run cost -- [PRIVATE_COST_LOG] exactly as written. Compare like tasks using the same baseline and approved scope; report elapsed time, credits, review time and rework without claiming a saving.
After the available /chronicle analysis is supplied, recommend one change for the next run: tier, prompt or cap. Explain the evidence and trade-off. Optionally propose a recurring lesson for copilot-instructions.md; don't edit it without approval.
```

Run `/chronicle cost-tips` if your version has it, or `/chronicle tips` otherwise. The optimisation guide names cost-tips; the command reference lists tips but not cost-tips. Do not silently substitute one in a recorded result.

## Good output

One real row, a neutral comparison and one evidence-based adjustment. Per-model credits come from /usage; tiers, not model names, go in the shared example.

## Before you continue

Keep your real log as `*.local.csv` or in a private repo. Confirm the baseline used the same task, check and committed starting point. Label synthetic rows Illustrative.

## Follow-ups

"Which missing baseline prevents this comparison?"

Use the [token matrix](../token-matrix.md) to apply the next choice before launching, not mid-session.