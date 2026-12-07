# Fleet plan format

Use this reference to encode an approved plan before you fan out. This is the kit's own JSON format: people and the kit tools read it; Copilot does not.

## Fields

Paths refer to the target repo, not this kit. They need not exist yet. Steps are instructions, not commands the tools execute.

| Field | Type | Required | Example |
| --- | --- | --- | --- |
| name | kebab-case string | Yes | `money-type` |
| story | non-empty string | Yes | `Every meter-platform service uses a shared Money type for dollar amounts.` |
| plan | exact repo-relative path | No | `docs/plans/money-type.md` |
| repoCheck | non-empty command string | Yes | `npm run verify` |
| fenced | array of exact file paths | Yes; may be empty | `["services/billing/src/billingRun.ts"]` |
| outOfScope | array of ownership paths | No | `["jobs/**"]` |
| maxConcurrent | positive integer | No | Illustrative: `2`; warning only, not a runtime setting |
| orchestrator | object | Yes | See below |
| orchestrator.owns | array of ownership paths | Yes; may be empty | `["package.json", "package-lock.json"]` |
| orchestrator.before | array of non-empty step strings | No | `["Commit the prepared shared files."]` |
| orchestrator.after | non-empty array of step strings including repoCheck | Yes | `["Run npm run verify once, exactly as written."]` |
| orchestrator.modelTier | tier string | Yes | `session` |
| waves | non-empty ordered array of wave objects | Yes | See the worked example |
| waves[].wave | non-negative integer, starting at 0 with no gaps | Yes | `0` |
| waves[].runs | `alone` or `parallel` | Yes | `parallel` |
| waves[].workstreams | non-empty array of workstream objects | Yes | See below |
| workstream.id | globally unique kebab-case string | Yes | `billing` |
| workstream.task | non-empty task string | Yes | `Adopt Money.` |
| workstream.owns | non-empty array of ownership paths | Yes | `["services/billing/**"]` |
| workstream.except | array of ownership paths | No | `["services/billing/src/billingRun.ts"]` |
| workstream.doneCheck | non-empty command string | Yes | `npx vitest run services/billing` |
| workstream.modelTier | `reasoning`, `mid`, `lighter` or `session` | Yes | `mid` |
| workstream.agent | custom agent name starting with @ | No | `@test-writer` |

Keep the story and each task concise. The demo task retains the supplied contract-testing instructions. Put missing repo checks in descriptive square-bracket placeholders, such as `[DOCS_CHECK: choose one repo-root command for the runbook]`. A placeholder is not a working check: replace it and rerun the checker before launching.

Unknown fields are rejected as BAD_INPUT. Wrong field types are BAD_INPUT; absent or empty required fields are MISSING_FIELD. Name and ID format errors are BAD_INPUT. A descriptive check placeholder is MISSING_FIELD until you replace it. JSON cannot contain guidance comments; keep guidance in the worksheet instead.

## Path rules

Use repo-relative paths with forward slashes, without a leading `./` or `/`, drive letters, empty segments or `.`/`..` segments. An ownership path is an exact file, such as `services/billing/src/billingRun.ts`, or a folder ending in `/**`, such as `services/readings/**`. No other wildcard is accepted.

A folder covers itself and every path below it. Exclusions subtract exact files or whole folders from ownership. Exclusions outside an owner's paths do not grant any rights. Prefix siblings, such as `services/readings-extra`, are not inside `services/readings/**`.

This restricted grammar keeps ownership checkable. `write(PATH)` deny rules do not support globs, so every fenced entry must be an exact file. Nobody edits fenced files, including the orchestrator. A workstream must explicitly exclude a fenced file covered by its folder.

Overlaps between workstreams are errors only within the same parallel wave. Different waves run in sequence and may reuse paths. Orchestrator ownership and fences apply across every wave. The checker checks declared ownership, not the actual diff or filesystem: you still review every changed file.

## Diagnostics

| Code | Severity | Meaning | How to fix |
| --- | --- | --- | --- |
| BAD_INPUT | Error, exit 2 | Unreadable input, invalid JSON, wrong shape/type or unknown field | Supply readable JSON with the documented fields and types. |
| MISSING_FIELD | Error, exit 1 | Required value absent, empty or still a check placeholder | Fill it in, including a working done check. |
| BAD_PATH | Error, exit 1 | Path violates the grammar | Use an exact file or a trailing `/**` folder. |
| BAD_TIER | Error, exit 1 | Unknown model tier | Use reasoning, mid, lighter or session. |
| BAD_AGENT | Error, exit 1 | Invalid custom agent name | Use an @-prefixed agent ID. |
| DUPLICATE_ID | Error, exit 1 | Workstream ID reused | Give each workstream a unique ID. |
| WAVE_ORDER | Error, exit 1 | Waves do not start at 0 or have gaps | Number the ordered waves consecutively. |
| ALONE_WAVE_SIZE | Error, exit 1 | An alone wave does not have exactly one workstream | Split it into successive waves. |
| OVERLAP | Error, exit 1 | Parallel owners intersect after exclusions | Assign one owner or add a wave. |
| SHARED_FILE | Error, exit 1 | Workstream intersects orchestrator ownership | Exclude the shared file or narrow the workstream. |
| FENCED | Error, exit 1 | An owner covers a fenced file | Exclude it; leave that change human-owned. |
| FENCED_NOT_EXACT | Error, exit 1 | Fence contains a folder or wildcard | List each protected file exactly. |
| OUT_OF_SCOPE | Error, exit 1 | Workstream intersects an out-of-scope path | Remove that ownership or exclude the path. |
| COMPOUND_CHECK | Warning | Check contains cd, &&, semicolon, pipe or redirect | Choose one command from the repo root. |
| REPO_CHECK_IN_SUBAGENT | Warning | Subagent runs the whole-repo check | Give it a check for its own part. |
| NOTHING_PARALLEL | Warning | Parallel wave has one workstream | Run it alone or reconsider the split. |
| OVER_CONCURRENCY | Warning | Parallel wave exceeds the declared cap | Expect some requests to wait until capacity returns. |
| NO_SHARED_FILES | Warning | Orchestrator owns and fenced are both empty | Decide who owns the manifest and lockfile. |

Errors and warnings are sorted by code, location and message. Exit 0 means no errors, including runs with warnings. Exit 1 means problems in otherwise valid input. Exit 2 means input is unreadable or invalid.

## Worked example: Money

Read the [Money plan](../examples/money-type/fleet-plan.json) and [generated prompt](../examples/money-type/fleet-prompt.md) together.

- `name` and `story` identify the shared Money change; `plan` names its approved target-repo plan document.
- Wave 0 runs alone: domain adds the type and its tests before consumers adopt it.
- Wave 1 runs readings, billing and notifications together, each checking only its own service.
- Billing excludes `services/billing/src/billingRun.ts`, which is fenced globally.
- The orchestrator owns the manifests, actual base `tsconfig.json` and changelog. It updates the changelog and runs `npm run verify` once.
- The Money plan document and changelog are intended new target-repo artefacts. The shared logging package and runbook in the [exercise answer](../exercises/correlation-id/model-answer.fleet-plan.json) are also intended new artefacts.
- The exercise answer deliberately contains a descriptive docs-check placeholder. It demonstrates the missing-check gate and is not launch-ready until you supply that check.

From this kit's root:

```bash
npm run check -- examples/money-type/fleet-plan.json
npm run prompt -- examples/money-type/fleet-plan.json
```

Use the [worksheet](../templates/wave-worksheet.md) to decide boundaries first. The generated checks run from the target repo's root, not from this kit's root.