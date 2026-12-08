# Readiness checklist

Use this checklist before you ask /fleet to implement a story. Answer with evidence from your repo, not confidence alone.

## Must: all yes to fan out

| Check | Yes/no | Evidence |
| --- | --- | --- |
| The work splits into at least two parts that do not need each other's output, or into waves where they do. | | |
| You can draw the boundaries on a whiteboard in two minutes. Illustrative timebox. | | |
| Every file that will change has exactly one owner: a workstream, the orchestrator, or nobody (fenced). | | |
| Shared files (manifests, lockfiles, base configs, the changelog) belong to the orchestrator or are fenced. | | |
| Each workstream has a done check: one command, run from the repo root, that checks only its part. | | |
| The repo has a whole-repo check that the orchestrator runs once at the end. | | |
| You are on a branch with everything committed. | | |

## Should

- Each part is worth a subagent: more than a few minutes of agent work. Illustrative sizing guide.
- You have chosen a credit cap and have a baseline or past cost-log row.
- Reviewers are lined up for a PR per wave or workstream.
- Must-follow rules are in the fleet prompt, not only AGENTS.md.
- A specialist part has a suitable custom agent.

## Verdict

All Musts yes: fan out. The first Must is no: use one agent. Ownership or shared-file Musts are no: fix the boundaries or add wave 0 first. Any other Must is no: fix it, then fan out.

## Good fits

a suite of tests for each module; the same mechanical change across several services; dependency updates package by package; documentation for each service.

Dependency changes still need a shared-file owner: put shared lockfile edits in wave 0 or with the orchestrator.

## Poor fits

inherently sequential work; work where every part edits the same files (package.json, a lockfile, a shared config); boundaries that aren't clear yet; tiny tasks.

## Rule of thumb

"Parallelise when the parts are independent, the boundaries are clear, and coordinating the results costs less than the time you save. If you can't draw the boundaries on a whiteboard in two minutes, don't fan out yet."

The timebox is Illustrative, not a completion guarantee. Use the [read-only readiness prompt](../prompts/01-readiness-check.md), then fill the [wave worksheet](../templates/wave-worksheet.md).