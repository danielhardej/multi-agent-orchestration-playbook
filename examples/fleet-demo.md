# Module 5 fleet demo

Use this walkthrough to rehearse safe parallel validation-test work on the fictional meter-platform repo. Run it in a disposable demo clone, not in this kit's submodule or a real working branch.

## Prerequisites

- Prepare `module-5-demo` from `module-3-base` in a clone named `meter-platform-demo`.
- Each of services/readings, services/billing and services/notifications has 2 to 4 route handlers with documented JSDoc contracts, no validation tests and at least one passing smoke test. These are the prescribed demo setup, not measured results.
- Read the sample's [Module 5 notes](../meter-platform/docs/demos/module-5-fleet.md).
- Commit the starting point. Confirm each service check and `npm run verify` pass before the run.
- Disable the demo clone's push URL:

```bash
git remote set-url --push origin no-push
```

The current submodule checkout already contains validation tests. It is not the prepared demo starting point. The prepared branch's availability has not been verified by the kit build; prepare or obtain it before rehearsing. Do not delete tests in this checkout to imitate the setup.

## Launch

From the demo repo root, use the corrected Module 4 command:

```bash
copilot --allow-tool='write, shell(npx vitest:*), shell(npm run verify), shell(npm run verify:*), shell(git status), shell(git diff), shell(git diff:*)' --deny-tool='shell(git push), shell(git push:*), write(package.json), write(package-lock.json), write(services/billing/src/billingRun.ts)'
```

The single quotes also work for these arguments in PowerShell. Deny rules travel to every subagent. They do not separate service owners; the prompt and review do that.

Choose the session model with /model and keep it unchanged. For the live run, use your fleet rehearsal credits plus about 50%, an Illustrative starting point, never below the documented minimum of 30. Set `/limits set max-ai-credits N` with your chosen cap. Test /limits with a small cap first: the [two documented descriptions differ](../docs/fleet-seatbelts.md).

## Act 1: plan

Press Shift+Tab for plan mode. Send:

```text
Plan validation tests for the route handlers in services/readings, services/billing and services/notifications. Tests only: don't change any source file. One workstream per service, listing the test files it will create. Each workstream checks itself with npx vitest run services/<name>. Expected values come from each route's documented contract, not from calling the code under test.
```

You should see a test-file list and scoped check for each service. Check the expectations against JSDoc before approving the plan. Choose "Exit to Interactive execution mode without running the plan" so you can supply the next prompt; labels change between versions.

## Act 2: fan out

```text
/fleet Implement the plan. One subagent per service; each edits only test files under its own services/<name> folder. From the repo root, run tests only with npx vitest run services/<name>, exactly as written. When all three finish, run npm run verify once, exactly as written, and summarise what each subagent did.
```

You should see separate service workstreams. Your plan's concurrency cap may prevent all starting together. No source files, dependencies or fenced files should change.

## Act 3: watch and steer

Enter `/tasks`. Use arrow keys, then Enter on the readings subtask to inspect its session. Press Esc to return; use f to show finished subagents.

If a check drifts, answer No to an off-list command and send:

```text
Use npx vitest run services/<name> exactly as written.
```

In a real steering message, substitute that service's name. You should see the scoped command run from the repo root, or a reported blocker. Use the [steering library](../prompts/05-steer.md) rather than permitting an unbounded retry.

## Act 4: check the bill

Enter `/usage`. Compare per-model rows with the single-agent baseline. Record total run credits, elapsed time, review time and rework in your private cost log. Do not turn a difference in elapsed time alone into a saving claim.

## Act 5: review

Enter `/diff`, then send:

```text
/review Check each service's new tests separately. Flag any expected value computed by calling the code under test. Confirm npm run verify is green. Don't push: it's denied.
```

You should see read-only findings per service, with contract-derived expectations and actual verification evidence. A person scores the PRs with the [rubric](../docs/batch-review.md).

## Single-agent baseline

Use the same committed starting point in a fresh session with the same plan, fence and checks. Send:

```text
Implement the plan one service at a time; don't use /fleet. Edit only test files under each services/<name> folder. From the repo root, run tests only with npx vitest run services/<name>, exactly as written. When all three services are done, run npm run verify once, exactly as written, and summarise what changed.
```

Record the row with mode single, not fleet. Measure both runs before claiming a comparison.

## What it cost

Single-agent run: [SINGLE_AGENT_RUN_MEASUREMENTS]

Fleet run: [FLEET_RUN_MEASUREMENTS]

Replace these placeholders with elapsed minutes, credits, review minutes and rework commits from comparable runs.

Fill this row format with real private measurements; the placeholders are not results:

```csv
date,task,mode,workstreams,session_model,subagent_model,elapsed_min,credits,review_min,rework_commits,notes
[DATE],[TASK],[MODE],[WORKSTREAMS],[SESSION_TIER],[SUBAGENT_TIERS],[ELAPSED_MIN],[CREDITS],[REVIEW_MIN],[REWORK_COMMITS],[NOTES]
```

Use the [cost log guide](../cost-log/README.md). Don't quote a saving until you have a baseline.

## What rehearsal taught us

> Allow rules are exact: include the `:*` variants where intended and still say "exactly as written". Run from the repo root. Keep a passing test in every service. Contract gaps make subagents loop: fix them before you fan out.

## Reset the disposable clone only

This deletes uncommitted work and untracked files. Review and preserve anything you need first. Do not run it in this kit or its submodule.

```bash
git reset --hard origin/module-5-demo && git clean -fd
```

Then enter `/reset-allowed-tools` before the next rehearsal. These are instructions for a deliberate disposable-clone reset; the kit build does not run them.

## Generate the same boundaries

From the kit root, use the [demo plan](fleet-demo.fleet-plan.json):

```bash
npm run prompt -- examples/fleet-demo.fleet-plan.json
```

The generated prompt is the explicit ownership/check form. The acts above retain the supplied demo wording verbatim.