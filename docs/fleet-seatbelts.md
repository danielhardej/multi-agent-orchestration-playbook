# Fleet seatbelts

Use these six seatbelts before launching a fleet. Each limits a different risk; none replaces ownership review.

## Your fence travels

Allow and deny rules apply to every subagent, and none can escalate. Set the Module 4 rules in the parent session. Deny takes precedence over allow.

Rules use Kind(argument). The shell `:*` suffix matches the command stem followed by a space: `shell(git:*)` matches `git push`, not `gitea`. `write(PATH)` uses exact or trailing-path-segment matching, with no glob support. List protected files exactly, such as `write(services/billing/src/billingRun.ts)`.

This does not separate workstream owners: every subagent inherits the same rules. Read [allowing tools](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/allowing-tools).

## One owner per file

Shared files belong to the orchestrator alone. Declare owned paths, exclusions and fences in the [worksheet](../templates/wave-worksheet.md), check the plan, then repeat the rules in the prompt.

This is a prompt-and-review control, not a permission. Audit the actual diff. Put shared dependency changes before the parallel wave.

## A credit cap

Set your chosen cap with `/limits set max-ai-credits N`. The minimum is 30. The [how-to page](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/set-session-limit), in public preview, describes a session-wide soft limit that depletes as messages are processed. A response already in progress completes, so usage can slightly exceed it.

That page says that at 90%, the next model call is a final response without tools unless you remove or raise the limit; interactively, you are asked before that call. At the limit the agent stops cleanly. You can raise the cap with /limits set and continue. `/limits unset` removes it. Non-interactively, use `--max-ai-credits=NUMBER`; the run ends when the limit is reached.

The [command reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference) differs: it describes a soft maximum per response, reset for each user message. `/limits` opens an interactive dialog, and `/limits unset [max-ai-credits|all]` removes limits. The two pages disagree. Check /limits in your own version with a small cap first.

A session cap does not replace user-level or organisation budgets and spending limits. Use the [token matrix](../token-matrix.md) and a real baseline before choosing it.

## Concurrency caps

Concurrency is set by plan. New subagent requests are rejected at the limit until an active agent finishes; do not assume every requested workstream starts immediately.

| Plan | Maximum concurrent subagents |
| --- | --- |
| Free and Education | 2 |
| Pro and Pro+ | 4 |
| Max | 8 |
| Business | 16 |
| Enterprise | 32 |
| Usage-based billing | 32 |

Default maximum depth is 6; the maximum is 256. Usage-based billing users can set `subagents.maxConcurrency` (capped at 32) and `subagents.maxDepth` (capped at 256) in settings.json. Other plans ignore these overrides. See the [config reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-config-dir-reference).

The kit's `maxConcurrent` only warns about your plan; it does not configure Copilot. Concurrency caps do not fix dependent or overlapping tasks.

## Isolation

Use separate sessions in separate Git worktrees. `-w` or `--worktree[=NAME]` creates or reuses an isolated worktree under `<repo>.worktrees/` by default and starts the session there.

`/fork worktree` forks the session with its context into a new worktree branched off HEAD. `/new worktree` starts an empty session in a new worktree. This isolates sessions, not automatically every workstream inside one fleet. You still need owners and a merge order.

## An undo

Commit first. `/rewind` (alias `/undo`) rolls back to an earlier turn with "Conversation only" or "Conversation + files". File changes are tracked per turn across editing tools, shell commands and subagents; Git is not required for that tracking.

A rewind cannot be undone. Use `/fork` first to keep a copy. Undo is recovery, not verification: inspect the resulting diff and run the agreed check again.