# Batch review prompt

Use this prompt for an independent review of one workstream. Send it through /review before a person scores the PR.

```text
/review Review [WORKSTREAM] only in [PATHS] against [BASE] and approved [PLAN_PATH]. Don't change code.
Flag changed files outside [PATHS], touches to [FENCED], new dependencies, duplicate helpers and tests whose expected values are computed by calling the code under test.
Check actual done-check output and the final [REPO_CHECK] result; distinguish missing evidence from a pass. Prioritise bugs, contract edges, scope and safety findings with file references.
Suggest a 0-2 score for each criterion in [RUBRIC_PATH]: Traced, Honest, Edges, Scoped, Safe, Evidenced. Give evidence for every score and the total out of 12. Mark the merge gate: at least 10 with no zeros. The person owns the scores and merge decision; don't approve or merge.
```

## Good output

Findings first, evidence for six suggested scores and unverified checks clearly named. The code-review agent does not modify code.

## Before you continue

A person checks the findings and owns the final score. Copilot code review leaves a Comment review, not an approval. See the [batch review playbook](../docs/batch-review.md).

## Follow-ups

"Show the contract source for this expected value without calling the code under test."

"Review [NEXT_WORKSTREAM] separately against [BASE]."