# Across repos

Use this guide when one change spans several repositories. Keep one cross-repo plan in a shared specification repo if you have one.

## Contract first

/fleet works inside one session. For work across repos, use a cloud-agent task per repo: `/delegate` from the CLI, or assign an issue to Copilot.

Change and release the shared API or package as wave 0. Approve that contract before updating its consumers in parallel. Each consumer task gets its own owned files, check and PR; record the dependency order in the shared plan.

## Human review and merge

The cloud agent's draft PRs must be reviewed and merged by a person. It cannot approve or merge. The user who asked it to create a PR cannot approve that PR. Branch protections and required checks still apply.

Do not confuse remote delegation with a cross-repo permission boundary inside one fleet. Keep each repo's fence, verification evidence and reviewer explicit.

Read [delegating to the cloud agent](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/delegate-tasks-to-cca), then use the [batch review playbook](batch-review.md).