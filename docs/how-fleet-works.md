# How /fleet works

Use this guide when you first turn an approved plan into a fleet. Read the [readiness checklist](fleet-readiness.md) before launching.

## The workflow

1. Plan first: press Shift+Tab for plan mode and agree the boundaries. /plan can help shape the breakdown.
2. Launch: accept the plan with fleet execution, or return to interactive mode and enter a /fleet prompt.
3. The main agent analyses the prompt and dependencies. It decides whether to split the work and becomes the orchestrator when it assigns subtasks.
4. Subagents run in parallel where possible. Each has its own session and context window, without the main agent's conversation history.
5. The orchestrator combines the work. You verify, review in batches and decide what merges.

The [current workflow documentation](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/speed-up-task-completion) labels the choices "Accept plan and continue in Autopilot execution mode + /fleet" and "Exit to Interactive execution mode without running the plan". Labels have changed between versions. For the second path, enter `/fleet implement the plan` yourself. Copilot may ask questions or for decisions while it works.

## Command-line forms

`--fleet` is the command-line equivalent of /fleet. Supply a prompt with `-p`, `-i` or standard input. You cannot combine it with `--acp`.

These are the documented examples, with single-quoted prompts for bash/zsh:

```bash
copilot --fleet -p 'Refactor the utils package and update everything that calls it' --allow-tool write
```

```bash
echo "Update the project dependencies and run the tests" | copilot --fleet
```

```bash
copilot --fleet -i "Add unit tests for every module in the src directory"
```

`-p` has no interactive session and exits when done. `-i` starts an interactive session in fleet mode. The standard-input pipe above is a documented launch example, not a done check and not a command to run while building this kit.

Name a custom agent when needed: `/fleet Implement the plan. Use the @CUSTOM-AGENT-NAME agent to create tests for each component.` Copilot can also select an agent using its description. See the [test-writer example](../examples/agents/test-writer.agent.md).

## What subagents see

| Agent | Reads copilot-instructions.md, AGENTS.md and CLAUDE.md? |
| --- | --- |
| Session agent | Yes |
| general-purpose subagent | Yes |
| Built-in explore, task and code-review subagents | No |
| Custom agent spawned as a subagent | Only with `include-custom-instructions: true`; default false |

Put must-follow rules in the fleet prompt. A separate context window is not a promise that every subagent reads your repo map.

## What subagents can do

Subagents inherit the parent session's permissions and cannot escalate them. Ownership between workstreams is a prompt-and-review control, not a separate permission boundary.

| Built-in agent | Role |
| --- | --- |
| code-review | Analyses diffs for bugs, security issues and logic errors; does not modify code. |
| explore | Searches and reads code; safe to run in parallel. |
| general-purpose | Handles complex multi-step tasks in a separate context. |
| task | Runs tests, builds and lints; brief success summary, full failure output. |

## Benefits and trade-offs

The docs describe faster completion, focused context and specialisation. Each agent interacts with a model independently, so a fleet can use more model calls and AI credits. Independent tasks with clear boundaries give the most value. Inherently sequential work may get no benefit.

Use the [delegation guide](https://docs.github.com/en/copilot/concepts/agent-capabilities/choosing-and-delegating-agent-work/delegating-and-parallelizing-work-with-agents), then [decompose in waves](decompose-in-waves.md) and [measure the run](../token-matrix.md).