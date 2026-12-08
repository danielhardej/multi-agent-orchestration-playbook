# Wave worksheet

Use this worksheet to turn an approved story into file owners and waves. Fill it before generating a fleet prompt.

<!-- Replace every bracketed value. Use repo-relative forward-slash paths. List exact files or folders ending in /**. -->

Story: [STORY]

Approved plan: [PLAN_PATH]

Readiness verdict: [VERDICT]

## Waves

<!-- Each alone wave has one workstream. Parallel owners must not overlap after exclusions. Choose one exact repo-root check and a stopping condition in the approved plan. -->

| Wave | Runs | Workstream | Owns | Except | Done check | Model tier | Agent |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [WAVE] | [alone/parallel] | [WORKSTREAM] | [PATHS] | [EXCEPT] | [CHECK] | [TIER] | [AGENT_OR_NONE] |

## Orchestrator

<!-- Centralise manifests, lockfiles, base configs and changelog. The orchestrator must never own fenced files. -->

Owned files: [SHARED_FILES]

Before wave 0: [BEFORE_STEPS]

After all waves: [AFTER_STEPS]

Model tier: session

## Boundaries

Fenced exact files: [FENCED]

Out of scope: [OUT_OF_SCOPE]

Repo check: [REPO_CHECK]

## Launch and review

<!-- Merge dependencies first. Choose the cap from evidence, never below 30; test /limits behaviour in your CLI version. Generate and inspect the permissions rather than guessing them. -->

Merge order: [MERGE_ORDER]

Credit cap: [CREDITS]

Launch command: [GENERATED_LAUNCH_COMMAND]

| Wave/workstream | PR | Reviewer |
| --- | --- | --- |
| [WAVE/WORKSTREAM] | [PR] | [REVIEWER] |

## Check before you launch

<!-- Encode this worksheet as JSON using the kit's format. Run the checker from the kit root, not the target repo. Inspect warnings as well as errors. -->

- [ ] `npm run check -- [PLAN_JSON]` passes.
- [ ] Readiness Musts are all yes.
- [ ] Every descriptive check placeholder has a working repo-root command.
- [ ] The branch is committed, the fence is set and the reviewer is ready.