# Split into PRs prompt

Use this prompt after verification to prepare reviewable commits. Give explicit permission for staging, commits and branch operations before sending it.

```text
Prepare one commit per workstream, in wave order, staging only its owned paths from [PLAN_PATH]. Keep shared-file changes in the orchestrator's separate commit. Preserve unrelated staged and unstaged changes; never reset or sweep them into a commit.
Prepare branches by wave: wave 0 is the shared prerequisite; wave 1 workstream branches start from the wave 0 branch. Use distinct branches where separate workstream PRs are needed, so each PR stays bounded. Once wave 0 merges, retarget its dependent PRs to [BASE]. Show the proposed branch and commit mapping before changing it.
Don't push. Draft a PR per wave or workstream with the fleet PR section, done-check output, dependency order and human reviewer placeholder. A person will review, push and merge.
Don't use /pr automerge for fleet PRs.
```

`/pr create` follows your repo's PR template. Use the [fleet PR section](../templates/fleet-pr-section.md) and show the final diff against each proposed base before creating a PR.

## Good output

Only authorised paths in each commit, a dependency-aware branch map and honest PR evidence. Shared prerequisites are not duplicated across consumer diffs.

## Before you continue

Review staging, the base branch and each PR's actual diff. Do not approve destructive history changes or pushing as an automatic follow-up.

## Follow-ups

"Show which commits each proposed PR contains."

Then use [batch review](08-batch-review.md); a person merges in dependency order.