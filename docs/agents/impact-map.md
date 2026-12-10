<!-- Written by tools/impact-map.mjs from the "impact" rows of .harness.json: change the rows, then run it. -->

# Impact map

What must follow a change, and what must run again after it (docs/agents/change-impact.md). `npm run check:freshness` lists, on every PR, the rows a branch sets off and the order to run them.

**More detail:** [Code coverage](coverage.md) (Library unit coverage per folder, from npm run coverage)

| Id | When these change | Made of (content) | This must follow | Command | Runs again after | Checked by |
|---|---|---|---|---|---|---|
| work-items | `docs/work/**`, `docs/agents/model-profiles.json` |  | Regenerate the source-owned ledger (npm run work:build), then check the queue. | `npm run work:build && npm run check:work && npm run check:queue` |  | check:work, check:backlog and check:queue in CI |

## Content dependencies

What each output is made of, besides code: change one of these and the output is out of date.

| Output | Made of | Redo with |
|---|---|---|
| (none listed) | | |

## Value couplings

A value that lives in more than one place: change it in one, change it in all. Best kept by one shared source, else by a test.

| Value | Where | Kept equal by |
|---|---|---|
| (none listed) | | |

## Outside the repository

What can change an output with no commit here, and how we would notice.

| What | Affects | Noticed by |
|---|---|---|
| Bricks (@voidbrain/bricks): its parts, board surface and genUI surface contract | Every Clay page, board and part mapping (F-001 to F-003) | Each step that adopts a Bricks release names the version in its record; a missing part is a Bricks record first (Bricks first) |
