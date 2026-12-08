# Steering messages

Use one message from this library when a subagent drifts or stalls. Open /tasks, select the task and press Enter to send it in the subagent's view.

## Scope drift

```text
You own only [PATHS]. Stop editing outside those paths. List what you have already changed outside them and why. Don't repair another owner's files; wait for a decision.
```

## Retry loop

```text
Pause changes. Classify this failure as setup, expectation or implementation. Show the failing contract and evidence, then propose the smallest next check. Do not weaken the test or change source to make it green. Wait for my decision.
```

## Off-list command

Answer No to the approval request first.

```text
Use [CHECK] exactly as written from the repo root. No cd, pipes, redirects or extra flags. If that check cannot run, report the blocker and stop.
```

Demo wording:

```text
Use npx vitest run services/<name> exactly as written.
```

## Dependency request

```text
Don't add or change dependencies. Tell the orchestrator what is missing and why; stop. Shared manifest and lockfile changes need their owner before service work resumes.
```

## Fenced file

```text
Never edit [FENCED]. Stop and describe the required change. It needs a separate human-owned PR; don't weaken the fence.
```

## Waiting on you

```text
For your question [QUESTION], the decision is [DECISION]. Stay within [PATHS] and use [CHECK] exactly as written. If this changes the approved plan, pause for orchestrator approval before continuing.
```

## Good output

One clear diagnosis, a bounded next action or a stopped task. You see real evidence, not another unbounded retry.

## Before you continue

Check the partial diff and whether the reply followed the instruction. Use x to kill a task that keeps drifting; clarify it and rerun that part alone.

## Follow-ups

"Summarise your partial changes without editing anything else."

Return to [watch and steer](../docs/watch-and-steer.md) for the task keys.