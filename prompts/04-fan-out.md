# Fan-out prompt

Use this prompt after plan approval, declaration checks and permission review. Enter it in the target repo, with a committed branch and a credit cap.

## Slide version

```text
/fleet Implement the approved plan in docs/plans/money-type.md.
Wave 0, alone: packages/domain adds Money.
Wave 1, one subagent each, in parallel:
  readings       services/readings/** only
  billing        services/billing/**, but never src/billingRun.ts
  notifications  services/notifications/**
Only you edit package.json and the lockfile.
Each subagent: npx vitest run <its folder>, then stop. Finally run npm run verify once.
```

## Exactly as written

```text
/fleet Implement the approved plan in [PLAN_PATH].
Wave 0 runs alone: [SHARED_WORKSTREAM], edit only [SHARED_PACKAGE_PATHS]. Check: [SHARED_CHECK].
Wave 1 runs in parallel, one subagent per workstream, after wave 0 passes:
- [WORKSTREAM_A]: [TASK_A]. Edit only [PATHS_A], never [EXCEPT_A]. Check: [CHECK_A].
- [WORKSTREAM_B]: [TASK_B]. Edit only [PATHS_B], never [EXCEPT_B]. Check: [CHECK_B].
Rules for every subagent: run your check from the repo root, exactly as written, with no cd, pipes or extra flags. Don't add or change dependencies. Don't edit files outside your own paths; if you need to, stop and say why. Stop when your check passes.
Never edit: [FENCED].
Only you, the orchestrator, edit: [SHARED_FILES].
When every wave is done: [ORCHESTRATOR_AFTER]. Run [REPO_CHECK] once, exactly as written. Summarise what each workstream changed and list any file changed outside its own paths.
```

Remove absent exclusions and add every approved workstream before launching. Run `npm run prompt -- [PLAN_JSON]` from the kit root to generate this pattern, complete with permission rules and shell-safe headless forms. The [Money golden prompt](../examples/money-type/fleet-prompt.md) is a complete example using the actual base config path.

## Weak prompt

```text
/fleet move the services to Money
```

It leaves dependencies, owners, checks and the stopping point undecided.

## Good output

Shared work passes before service work starts; each subagent stays in its owner paths and stops on a passing check. The orchestrator reports final verification and scope exceptions.

## Before you continue

Inspect /tasks and the actual diff. Permissions are shared across subagents; ownership is enforced by the prompt and review, not separate tool rules.

## Follow-ups

Use [steering](05-steer.md) during the run, then [combine and verify](06-combine-and-verify.md).