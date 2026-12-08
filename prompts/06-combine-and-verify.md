# Combine and verify prompt

Use this prompt when every wave's scoped check has passed. Send it to the orchestrator, not a service subagent.

```text
Audit every workstream against [PLAN_PATH] and its owned paths. List each changed file, its owner and any exception. Confirm [FENCED] is untouched.
Complete only the approved orchestrator-owned after steps. Don't fix another workstream's files: report the issue and wait for a decision.
Run [REPO_CHECK] once from the repo root, exactly as written. Paste the result; if it fails, report it rather than broadening scope or retrying silently.
Summarise per workstream: changes, exact done check and result, remaining risks. List anything outside the plan, who approved it, and anything not verified. Don't push.
```

## Good output

A per-owner summary, actual final-check evidence and an explicit list of exceptions or none. Failures stay visible.

## Before you continue

Compare the summary with the diff yourself. Check that the final command ran exactly once and no other owner's file was quietly repaired.

## Follow-ups

"Report the failed check to [WORKSTREAM]; don't edit its files."

Then [split into PRs](07-split-into-prs.md).