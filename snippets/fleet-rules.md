# Fleet rules snippet

Use this snippet when you add fleet rules to copilot-instructions.md or AGENTS.md. Copy the Parallel work section below into the target repo's instructions.

Built-in explore, task and code-review subagents do not read these files. Custom agents read them as subagents only with `include-custom-instructions: true`. Repeat must-follow rules in the fleet prompt; the snippet alone is not enough.

## Parallel work

- Give every file one owner.
- Shared manifests, lockfiles, base configs and changelog belong to the orchestrator alone.
- Subagents must not add or change dependencies.
- Run each done check from the repo root, exactly as written: no cd, pipes, redirects or extra flags.
- Stop when your check passes.
- Report every file changed outside your owned paths; stop and say why before you need another owner's file.

See [how /fleet works](../docs/how-fleet-works.md) for which agents read repo instructions and [fan out](../prompts/04-fan-out.md) for repeating these rules in the prompt.