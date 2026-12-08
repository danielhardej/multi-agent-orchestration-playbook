# Token matrix

Use this matrix before a fleet run to choose tiers and guardrails. Record what happened in the [cost log](cost-log/README.md), then adjust one choice at a time.

## Match capability to work

| Work | Runs on | Model tier | Guardrail | Why |
| --- | --- | --- | --- | --- |
| Plan and decompose | Main agent | Reasoning | You approve the plan | Architecture, complex debugging and system design need deeper reasoning. |
| Build a workstream | Subagent | Mid-tier | Owned files, done check | A clear plan makes execution a mid-tier task. |
| Tests, docs, renames | Subagent | Lighter | Tests and the linter | Routine, well-scoped changes need less capability; escalate when risk requires it. |
| Review a workstream | Code review, CLI or PR | Matched to risk | The Module 3 rubric | Choose as much capability as the risk requires, not a fixed tier for all reviews. |
| Combine and verify | Main agent | Session model | npm run verify, credit cap | Keep the established session model and its cache while combining results. |

The [optimisation guide](https://docs.github.com/en/copilot/tutorials/optimize-ai-usage) says: "Use as much capability as the task requires, and as little as necessary." Use the regular reasoning level by default; raise it only for harder tasks.

## How to set it

Choose the session model with `/model` before you start. Keep it unchanged for the run. Use `/subagents` (alias `/agents`) for default and per-agent subagent models. You can request a model for a particular part in the prompt.

A custom agent can use `model`, `models` in priority order, and `modelPolicy`. The default policy is `preferred`; `required` locks dispatch to the authored models. An unset model inherits the outer agent's model. See [custom-agent profiles](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli).

Precedence, highest first: an explicit per-call value; the subagents override in `~/.copilot/settings.json`; the agent definition's model, models or reasoningEffort; then the parent session's value. When the session model is Auto, subagents always inherit the resolved session model.

## Where the credits go

Mental model, not a billing formula: subagents x turns x context size x the model's rate. Each agent interacts with a model independently, so parallelising can mean more model calls and more AI credits.

- Use cheaper subagent tiers for scoped work without changing the session model.
- Give a clear task, relevant context up front and a stopping condition.
- Keep context lean: start a new conversation when you switch problems, compact long sessions, supply a repo map and enable only needed tools.
- Preserve the cache. Cached tokens are typically billed at 10% of the normal input price. Switching model, reasoning effort, context size or enabled tools/MCP servers mid-session invalidates the cache. Caches also expire after inactivity.
- Research, plan, then implement. Plan with a reasoning tier and start a new session for cheaper implementation.
- Use deterministic tests, linters and security scans to stop errors compounding.

## Measure it

Start a fresh session for each run so /usage starts at zero. `/new` or `/clear` starts a new conversation; `/compact` summarises a long session. Record elapsed time, credits per model from `/usage`, review minutes and rework commits. `/usage` shows per-model token totals and, on token-based billing, AI credits for each model row. One AI credit equals US$0.01.

Log one row in [cost-log/cost-log.csv](cost-log/cost-log.csv), then run from this kit's root:

```bash
npm run cost -- cost-log/cost-log.csv
```

Use `/context` to watch context-window usage. The optimisation guide describes `/chronicle cost-tips`; the [command reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference) lists tips but not cost-tips. Use `/chronicle cost-tips` if your version has it, and `/chronicle tips` otherwise. See the [cost retrospective prompt](prompts/09-cost-retro.md).

## Choosing a cap

Illustrative starting point: your rehearsal or baseline credits plus about 50%. Never set a session limit below 30, the documented minimum. A cap is not a budget: it does not replace organisation budgets or spending limits. The AI usage page under billing settings breaks consumption down by feature and model.

```text
/limits set max-ai-credits N
```

Replace N with your chosen cap. The [how-to page](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/set-session-limit) calls it a session-wide soft limit; the command reference calls it a soft per-response limit reset by each user message. The pages disagree. Check `/limits` in your version with a small cap first. Read the [credit seatbelt](docs/fleet-seatbelts.md) before relying on it.

## Your demo measurements

Single-agent run: [SINGLE_AGENT_RUN_MEASUREMENTS]

Fleet run: [FLEET_RUN_MEASUREMENTS]

Replace these placeholders with elapsed minutes, credits, review minutes and rework commits from comparable runs.

Don't quote a saving until you have a baseline.