# Cost log

Use this log to compare a single-agent run with a fleet on the same task. Keep one row per run and record review work as well as model usage.

## Columns

| Column | Meaning |
| --- | --- |
| date | Run date, YYYY-MM-DD. |
| task | A stable task label shared by both comparison modes. |
| mode | single or fleet. |
| workstreams | Whole number, at least 1; use 1 for single. |
| session_model | Session tier: reasoning, mid, lighter or session; no model name in shared examples. |
| subagent_model | Subagent tier or tiers; use none for single. Quote the field if it contains a comma. |
| elapsed_min | Wall-clock minutes for implementation, recorded consistently across runs. |
| credits | Total AI credits for the run, from /usage. |
| review_min | Human review minutes for all resulting PRs. |
| rework_commits | Whole number of follow-up commits needed after review. |
| notes | Scope, changed tier, blockers and comparison caveats; label synthetic data Illustrative. |

Numeric fields must be non-negative. The summary groups by task and mode; it does not prove the runs are comparable. Keep the starting commit, approved scope and checks the same, and describe relevant differences in notes.

## Read /usage

Start a fresh session for each run. `/usage` shows per-model token totals and, on token-based billing, AI credits for each model row. Record the credits for the whole run; do not add a displayed total to its component rows. One AI credit equals US$0.01. If credits are unavailable, report the missing measurement rather than entering zero.

Keep the session model unchanged during a run. Record per-model details privately if needed and use tiers in the shareable row. Record elapsed time, review minutes and rework separately; they are not shown by /usage.

## Private logs

The supplied [cost-log.csv](cost-log.csv) contains the header only. Make your private copy a `*.local.csv` file, such as `cost-log/team.local.csv`, or keep it in a private repo. The kit ignores local CSV and JSON files in Git. Do not share customer data, tokens or secrets in notes.

## Summary

From this kit's root, run:

```bash
npm run cost -- cost-log/cost-log.csv
```

For your private copy, substitute its path. The tool validates rows before summarising averages for elapsed minutes, credits, US dollars, review minutes and rework. A header-only file is valid and reports no runs. Missing one mode is a missing baseline, not a saving.

The [example CSV](../examples/cost-log.example.csv) is Illustrative. Use it to see the summary shape, not to choose a budget.

## Share rows, not screenshots

Share synthetic or appropriately anonymised rows with the group, plus the task scope and tier choices. Use the [cost retrospective prompt](../prompts/09-cost-retro.md) to choose one adjustment. Don't quote a saving until you have a baseline.