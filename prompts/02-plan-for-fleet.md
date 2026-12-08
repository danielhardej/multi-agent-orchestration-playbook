# Plan for fleet prompt

Use this prompt to turn a ready story into waves. Press Shift+Tab for plan mode; do not implement yet.

```text
Plan [STORY] as waves in [PLAN_PATH]. Don't implement.
For each workstream list its task, exact owned files or folder, exclusions, one done check from the repo root, suggested model tier and stopping condition.
Put shared manifests, lockfiles, base configs and changelog with the orchestrator. List fenced files [FENCED] and out-of-scope paths.
Put shared contracts or dependency changes in wave 0 alone. Later waves run only after their dependencies pass.
Give orchestrator before/after steps, [REPO_CHECK] once at the end, and the PR merge order. Identify unresolved checks or ownership and wait for approval.
```

## Demo example

```text
Plan validation tests for the route handlers in services/readings, services/billing and services/notifications. Tests only: don't change any source file. One workstream per service, listing the test files it will create. Each workstream checks itself with npx vitest run services/<name>. Expected values come from each route's documented contract, not from calling the code under test.
```

## Good output

A dependency graph, one owner per file and a command/stopping point per part. No implementation, undocumented expectations or hidden shared-file edits.

## Before you continue

Approve the plan yourself. Check shared lockfile ownership and passing tests for each scoped check.

## Follow-ups

"Move the dependency changes before the parallel wave."

Then [fill the worksheet](03-fill-the-worksheet.md).