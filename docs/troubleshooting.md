# Troubleshooting

Use this table when a fleet drifts, stalls or costs more than expected. Inspect the affected task and its partial diff before changing the plan.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| The fleet did not parallelise | Dependencies are sequential or the split is unclear | Draw the graph; use [readiness](fleet-readiness.md); name independent waves in the prompt. |
| Approval prompt for a done check | The command differs from the exact allow rule | Answer No; steer to the agreed repo-root command. Review exact and `:*` rules separately. |
| A subagent edited outside its folder | Prompt boundaries drifted; permissions are shared | Stop that part, audit the diff and report every out-of-owner file. Clarify and rerun alone. |
| Lockfile conflicts | Several agents added dependencies | Give the shared lockfile to the orchestrator or wave 0; keep subagents dependency-free. |
| A subagent ignored an AGENTS.md rule | Its agent type does not read repo instructions | Repeat must-follow rules in the fleet prompt; check custom-agent include-custom-instructions. |
| Final answer without tools at 90% of the cap | Session-limit behaviour described by the how-to page | Inspect /usage and /limits; raise or remove the limit only deliberately. The reference page differs. |
| New subagents do not start | Plan concurrency cap reached | Wait for an active agent to finish; new requests are rejected at the cap. Do not override another plan's limits. |
| Test runner fails on a folder with no tests | The chosen filter has no passing test to run | Prepare a passing smoke test before launching; do not add flags to hide the missing coverage. |
| Costs are higher than expected | Mid-session model/reasoning change, vague prompts or an expensive subagent tier | Keep the session model unchanged; tighten stopping conditions; inspect per-model /usage and the baseline. |
| You need to undo the run | The diff is not suitable to keep | /fork first, then /rewind with the appropriate conversation/files choice; rewind cannot be undone. |
| Exercise answer will not generate a launch command | Its docs check is a descriptive placeholder | Supply one real repo-root docs check; rerun the checker before launching. |
| Money golden differs on Windows | Checkout converted line endings | Retain the golden-only [.gitattributes](../.gitattributes) rule when copying this kit. |

Use [steering messages](../prompts/05-steer.md) for the immediate intervention and [seatbelts](fleet-seatbelts.md) for the underlying control. Record recurring lessons in your repo instructions and repeat them in the next fleet prompt.