# Readiness check prompt

Use this prompt to assess whether [STORY] is worth parallelising. Run it read-only in the target repo before plan mode.

```text
Assess [STORY] against the supplied docs/fleet-readiness.md checklist. Read only; don't change files.
Identify independent parts and dependencies, shared files and fenced files [FENCED]. Suggest one done check per part, from the repo root, and a whole-repo check.
Answer every Must yes or no with evidence from actual repo paths, scripts and tests. State unknowns as unknown, not yes. List the Shoulds separately.
Give the verdict: fan out, use one agent, or fix readiness first. Do not implement.
```

## Good output

All seven Musts answered, candidate owners and exact checks, and a verdict supported by repo evidence. A missing command is a blocker, not a fabricated script.

## Before you continue

Check the branch is committed and the fence is named. Verify the proposed commands exist. Supply the [checklist](../docs/fleet-readiness.md) if the target repo does not contain it.

## Follow-ups

"Show the dependency that prevents these two parts running together."

Then use [plan for fleet](02-plan-for-fleet.md).