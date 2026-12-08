# Watch and steer

Use this guide while a fleet is running. Open /tasks before scope drift or retries become expensive.

## Task keys

`/tasks` lists background tasks, including subagent subtasks. Nested subagents appear as an indented tree; completed details include a summary.

| Key | Action |
| --- | --- |
| Up or K; Down or J | Move through tasks. |
| Enter | View details or enter the selected subagent's session view. |
| a | Toggle nested subagent levels. |
| f | Toggle finished subagents and shells. |
| x | Kill the selected active task. |
| r | Remove a finished task. |
| b | Promote the selected sync task to background. |
| Esc | Close or go back. |

See the [command reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference).

## Watch for these signals

Scope drift: the subagent wants another folder or shared file. Retry loops: it keeps changing tests without resolving setup, expectation or implementation. Waiting: it has asked you a question and cannot proceed.

Open that subagent's view with Enter. Send one [steering message](../prompts/05-steer.md) through its prompt box, then inspect the next result. Keep the message specific to its task and check.

If it asks for a command outside your allow list, answer No. Steer it to the exact agreed command from the repo root. Do not broaden permissions just to end a retry loop.

## When to stop a part

Use x when the task keeps drifting, cannot resolve its contract, or depends on another workstream's unfinished output. Record what it changed. Review the partial diff, clarify the task and rerun that part alone with the same fence.

A fleet you can't see is a fleet you can't trust.

Return to the [seatbelts](fleet-seatbelts.md) if the problem is permissions, isolation or the credit cap.