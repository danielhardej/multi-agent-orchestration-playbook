# Batch review playbook

Use this playbook after workstreams pass their done checks. Review small diffs in a batch, then merge them in dependency order.

## Avoid the combined dump

Illustrative anti-pattern: one 40-file pull request that says "implemented the plan". It hides ownership, verification and the order in which changes depend on each other.

## The flow

1. Open a PR per wave or workstream. `/pr create` follows your repo's PR template.
2. Batch AI review: use `/review` on each workstream's diff, or Copilot code review on each PR. This is read-only, independent work that parallelises well.
3. A person scores each PR with the Module 3 rubric. The agent can suggest scores, not own them.
4. Merge in dependency order: shared package first, consumers next, then any dependent runbook update.

| Wave | PR | Reviewer | Rubric score | Merged |
| --- | --- | --- | --- | --- |
| [WAVE] | [PR] | [REVIEWER] | [SCORE] | [YES/NO] |

## PR quality gate

Use the Module 3 rubric: each criterion scores 0 to 2, out of 12. Merge at 10 or more with no zeros.

| Criterion | Ask |
| --- | --- |
| Traced | Can you trace the change to the approved requirement and plan? |
| Honest | Are results and limitations reported without invented evidence? |
| Edges | Do tests cover contract boundaries and failure behaviour? |
| Scoped | Did the workstream stay inside its owned paths? |
| Safe | Are the fence, dependency policy and data protections intact? |
| Evidenced | Is the exact done-check output pasted and the final check recorded? |

Module 3 rubric reference: [MODULE_3_KIT_REPOSITORY_URL]

Replace this placeholder with the link to the Module 3 kit or your team's PR quality rubric.

## Fleet-specific checks

Check owned paths only, an untouched fence, pasted done-check output and no duplicate helpers across workstreams. Flag any expected test value computed by calling the code under test. List every out-of-owner change and who approved it.

Use the [PR section](../templates/fleet-pr-section.md) and [batch review prompt](../prompts/08-batch-review.md). Small pull requests are also small reverts.

## Review layers

The CLI code-review agent does not modify code. Copilot code review leaves a Comment review, not an approval, so it does not count towards required approvals. It follows the repo's custom instructions. A person still owns the score and merge decision.

`/pr auto` drives a PR to green and stops; `/pr automerge` drives it to green and merges. Do not use /pr automerge for fleet PRs. Read [PR management](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/manage-pull-requests) and [agentic code review](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/agentic-code-review).