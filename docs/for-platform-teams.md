# For platform teams

Use this guide when you standardise fleet work across squads. Standardise the ownership and evidence contract before automating launches.

## Capacity and depth

Use the plan table in [fleet seatbelts](fleet-seatbelts.md). Default maximum depth is 6, with a maximum of 256. Concurrency limits vary by plan; usage-based billing permits `subagents.maxConcurrency` up to 32 and `subagents.maxDepth` up to 256 in settings.json. Other plans ignore those settings.

At the concurrency limit, new requests are rejected until an active agent completes. The kit's `maxConcurrent` is only a planning warning, not a setting override. Read the [config reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-config-dir-reference).

## Credit controls

A session cap is not an organisation budget or spending limit. The AI usage page under billing settings breaks consumption down by feature and model. Collect [cost-log rows](../cost-log/README.md) across squads, with private data kept in local files or private repos.

Both documented /limits descriptions differ; use the small-cap version check in [seatbelts](fleet-seatbelts.md). Do not assume the cap has identical behaviour across versions.

## Automation

`--fleet -p` runs without an interactive session and exits when done. Add `--max-ai-credits=N` for the chosen cap and keep Module 4 least-privilege allow/deny rules. Start with read-only or test-only tasks and keep a person on the merge.

Use the [prompt generator](../tools/fleet-prompt.mjs) for the complete headless command, including bash and PowerShell quoting. Inspect every generated permission rule before launch. Do not give automation permission to push merely to avoid a human hand-off.

## What to standardise

Use the [plan format](fleet-plan-format.md), the [rules snippet](../snippets/fleet-rules.md) and one PR per workstream. Keep checks exact, owners explicit, shared files centralised and final verification human-visible.

Share rows, not screenshots. Compare credits, elapsed time, review time and rework together; do not turn a rehearsal into a promised saving.