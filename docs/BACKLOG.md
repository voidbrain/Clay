# <a id="top"></a>🗿 Clay backlog

Current work ledger, reviewed 15 December 2026 against main `399dd75`. Closed F-015 (F-015-T01) on its merged PR #28 and green CI: the 14.4.0 reconcile is on main. Closed in the 14.5.0 reconcile (F-016), because `check:overlap` reads the two reconcile steps as alike.
Generated from [record sources](work/records) and [steps](work/tasks) by `npm run work:build`: edit those, not this file. [Rules](BACKLOG-RULES.md) · [Archive](archive/README.md) · [Reconciliation log](archive/reconciliation-2026.md) · [Reading the records](#how-to-use-this-file).

<!-- totals:start -->
**Remaining effort:** 67.5 h across 27 open steps of 9 features and 1 other record. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, in work-queue order. Steps: `effort` = remaining agent time (🟢 up to 1 h · 🟡 4 h · 🔴 8 h · 🟣 more); `h` = agent hours, owner time apart; a step status is not the record's acceptance.

### <a id="f-007"></a>[✨ F-007](#top)

**A mock starts from a brief: what exists, what it must hold, where it is saved**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟡 Medium | 3 h | — | [F-008-T01](#f-008-t01) | 🤖 | — | — |

💻 **→** Next: F-007-T01 — The brief format and Clay asking only for what is missing (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-13 in chat, after 𖣂 NERV's River was built for three days without matching its approved mock: 'clay needs context of already existing' and 'ok clay context. but for nerv ecosystem and external. page to mock can already exist, can not. inspiration folders and links? notes, element to be included, text description? yes? what else'. Today a Clay mock has no defined inputs, so it can drift from what can be built and from what the owner asked. |
| **Reproduce** | Ask Clay for a mock of a page: nothing tells it whether the page exists, which design system and theme apply, what must be on it, which mocks were already approved, or where the result is saved |
| **Check** | Every mock starts from a brief, saved beside the mock, with: the target (a 𖣂 NERV-ecosystem project or an external one; an existing page, with its URL or a screenshot taken at the start, or a new page); the design system (🧱 Bricks parts and the project's style guide, tokens and theme, or for an external project its brand or style guide, or none); mocks already approved for nearby screens; inspiration folders and links (kept as links or files by hash, never copied into Clay's public repository); notes and a text description (goal, who uses it, the main task); elements and data that must be included (with a sample data shape, invented data only) and what must be avoided; sizes (for example 1440 px and 390 px), themes, languages and states (empty, loading, error, many items); accessibility needs; and how the owner will judge it (the zones to compare). Clay asks only for what is missing. The mock and its brief are saved in the target project's repository (docs/design/<feature>/, named by the feature record's mock field, 🦺 Harness:F-145), or for an external project in a private folder the owner names, never in Clay's repository |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | PRs |
|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-007-t01"></a>F-007-T01 — The brief format and Clay asking only for what is missing | 3 h | 0 h | 3 h | Implemented; verification pending | — | [F-008-T01](#f-008-t01) | [PR #9](https://github.com/voidbrain/Clay/pull/9) recorded; [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded |
| 🟡 Medium | **Total** | 3 h | 0 h (0 of 1 steps recorded) | 3 h | 0 of 1 completed | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-007.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-007-T01: [PR #9](https://github.com/voidbrain/Clay/pull/9) recorded; [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="f-012"></a>[✨ F-012](#top)

**Reconcile Harness v14.1.0 (hand-built UI baseline)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | `bricks:F-062-T01` | — | ⏳ | — | — |

💻 **→** Next: F-012-T02 — Point conventions.uiRoles at Bricks' role map and write the first docs/ui-baseline.json (Planned).

| | |
|---|---|
| **Issue** | Harness v14.1.0 (2026-12-14) is a minor: check:conventions can report hand-built UI the shared library's role map lists (conventions.uiRoles) and hold it to docs/ui-baseline.json, which every reconcile lowers; copied tools and procedure pages changed (procedure pages split by trigger, work:close outcome fix). This repository is on 14.0.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness --strict matches v14.1.0; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-012-t02"></a>F-012-T02 — Point conventions.uiRoles at Bricks' role map and write the first docs/ui-baseline.json | — | 0 h | 0.5 h | Planned | `bricks:F-062-T01` | — | bricks-adoption | [PR #21](https://github.com/voidbrain/Clay/pull/21) Harness v14.1.0 reconcile; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.5 h | 1 of 2 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-012-t01"></a>F-012-T01 — Copy the changed files from v14.1.0, carry the adapted diffs, move the stamp | — | 0 h | Completed | [PR #21](https://github.com/voidbrain/Clay/pull/21) Harness v14.1.0 reconcile; [PR #23](https://github.com/voidbrain/Clay/pull/23) closing sweep 2026-12-14 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-012.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-012-T01: [PR #21](https://github.com/voidbrain/Clay/pull/21) Harness v14.1.0 reconcile; [PR #23](https://github.com/voidbrain/Clay/pull/23) closing sweep 2026-12-14 · F-012-T02: [PR #21](https://github.com/voidbrain/Clay/pull/21) Harness v14.1.0 reconcile; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-006"></a>[✨ F-006](#top)

**Trace view: page spec and mock for a run's steps as a tree and a waterfall**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h | `nerv:F-211-T01` | — | ⏳ | — | — |

💻 **→** Next: F-006-T01 — Draft the trace view in Clay: page spec and mock, with the Bricks parts it maps to (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, after reading Agno AgentOS (docs.agno.com/agent-os): "Their trace view ... the trace view, a draft before? ... using Clay?". NERV will show each coding job and Misato turn as a trace (nerv:F-211), drawn by a new 🧱 Bricks part (bricks:F-050); the owner wants the view drafted in Clay first |
| **Reproduce** | No page spec or mock exists for the trace view |
| **Check** | A page spec under examples/pages (validatePageSpec passes) and a mock at 1440 and 390 px: nested steps (planner, tools, model calls, child processes) on a time axis, model, tokens in and out, duration, the slowest step marked, a step's detail; which Bricks parts exist and the one to propose (bx-trace); invented data; the owner reviews the mock before Bricks builds |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-006-t01"></a>F-006-T01 — Draft the trace view in Clay: page spec and mock, with the Bricks parts it maps to | 2 h | 0 h | 2 h | Planned | `nerv:F-211-T01` | — | mocks-and-mcp | [PR #7](https://github.com/voidbrain/Clay/pull/7) recorded; [PR #8](https://github.com/voidbrain/Clay/pull/8) NERV input |
| 🟡 Medium | **Total** | 2 h | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-006.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-006-T01: [PR #7](https://github.com/voidbrain/Clay/pull/7) recorded; [PR #8](https://github.com/voidbrain/Clay/pull/8) NERV input. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### <a id="f-002"></a>[✨ F-002](#top)

**Drawing board: boxes, notes, arrows, groups, images and Bricks parts on Bricks' board surface, saved as files**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 19.5 h | [F-001-T05](#f-001-t05), `bricks:F-056-T01`, `bricks:F-082-T01`, `bricks:F-054-T02`, `bricks:F-054-T04`, `bricks:F-056-T02`, `bricks:F-054-T05`, `bricks:F-080-T01` | [F-001-T08](#f-001-t08), [F-003-T01](#f-003-t01), [F-003-T02](#f-003-t02) | 🤖 | — | — |

💻 **→** Next: F-002-T01 — Board on Bricks' board surface: boxes, notes, arrows, groups and images, saved as files (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: mocks start as drawings. Clay needs a board where the owner and agents draw boxes, notes, arrows, groups and images, place Bricks parts, and draw freehand. This moves 𖣂 NERV:F-175-T01 here, one version. |
| **Reproduce** | There is no board in this repository yet; NERV:F-175-T01 planned it inside NERV. |
| **Check** | A board on Bricks' board surface with boxes, notes, arrows, groups and images saved as files in Git; a palette of Bricks parts dragged on, moved and resized; freehand drawing where a rough rectangle snaps to a box. Tests committed with each step; axe clean. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-002-t01"></a>F-002-T01 — Board on Bricks' board surface: boxes, notes, arrows, groups and images, saved as files | 4 h | 0 h | 4 h | Implemented; verification pending | — | [F-001-T08](#f-001-t08), [F-002-T02](#f-002-t02), [F-002-T03](#f-002-t03), [F-002-T04](#f-002-t04), [F-002-T05](#f-002-t05), [F-002-T06](#f-002-t06), [F-003-T01](#f-003-t01), [F-003-T02](#f-003-t02) | app | [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded |
| 🟡 Medium | <a id="f-002-t05"></a>F-002-T05 — Ecosystem schema board: project cards from the solution list | 2 h | 0 h | 2 h | Implemented; verification pending | [F-002-T01](#f-002-t01), [F-001-T05](#f-001-t05), `bricks:F-054-T02`, `bricks:F-054-T04` | — | — | [PR #11](https://github.com/voidbrain/Clay/pull/11) recorded; [PR #37](https://github.com/voidbrain/Clay/pull/37) recorded; [PR #38](https://github.com/voidbrain/Clay/pull/38) recorded |
| 🔴 Large | <a id="f-002-t02"></a>F-002-T02 — A palette of Bricks parts: drag onto the board, move and resize | 5 h | 0 h | 5 h | Planned | [F-002-T01](#f-002-t01), `bricks:F-056-T01` | — | app | [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056 |
| 🟡 Medium | <a id="f-002-t03"></a>F-002-T03 — Freehand drawing: a rough rectangle snaps to a box | 3 h | 0 h | 3 h | Planned | [F-002-T01](#f-002-t01), `bricks:F-082-T01` | — | app | [PR #35](https://github.com/voidbrain/Clay/pull/35) skipped |
| 🟡 Medium | <a id="f-002-t06"></a>F-002-T06 — Tool palette wired to the board: select, line, arrow, rectangle, ellipse, text, lasso, pan and zoom | 2.5 h | 0 h | 2.5 h | Planned | [F-002-T01](#f-002-t01), `bricks:F-056-T01`, `bricks:F-056-T02`, `bricks:F-054-T05` | — | — | [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056 |
| 🟡 Medium | <a id="f-002-t07"></a>F-002-T07 — Images on the board, once Bricks' board surface has an image item | — | 0 h | 1.5 h | Planned | `bricks:F-080-T01` | [F-002-T04](#f-002-t04) | app | [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #34](https://github.com/voidbrain/Clay/pull/34) Queue CL2 skip recorded |
| 🟡 Medium | <a id="f-002-t04"></a>F-002-T04 — A board attached to a blueprint, saved in the blueprint's private folder | 1.5 h | 0 h | 1.5 h | Planned | [F-002-T01](#f-002-t01), [F-002-T07](#f-002-t07) | — | app | [PR #3](https://github.com/voidbrain/Clay/pull/3) planned; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded |
| 🟣 Very large | **Total** | 18 h (6 of 7 steps) | 0 h (0 of 7 steps recorded) | 19.5 h | 0 of 7 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-002.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-002-T01: [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded · F-002-T02: [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056 · F-002-T03: [PR #35](https://github.com/voidbrain/Clay/pull/35) skipped · F-002-T04: [PR #3](https://github.com/voidbrain/Clay/pull/3) planned; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded · F-002-T05: [PR #11](https://github.com/voidbrain/Clay/pull/11) recorded; [PR #37](https://github.com/voidbrain/Clay/pull/37) recorded; [PR #38](https://github.com/voidbrain/Clay/pull/38) recorded · F-002-T06: [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056 · F-002-T07: [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #34](https://github.com/voidbrain/Clay/pull/34) Queue CL2 skip recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-001"></a>[✨ F-001](#top)

**Page spec and mocks: a page written as Bricks parts with invented data, rendered, edited by agents and compared with the built page**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟣 Very large | 20.5 h | [F-002-T01](#f-002-t01), `bricks:F-052-T02`, `bricks:F-056-T03` | [F-002-T05](#f-002-t05), [F-004-T02](#f-004-t02), [F-008-T01](#f-008-t01) | 🤖 | — | — |

💻 **→** Next: F-001-T02 — Renderer: a spec becomes a real interactive Bricks page with invented data (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: before a page is built there is no mock to agree on. Clay describes a page as Bricks parts with invented data, renders it as a real interactive page, lets agents read and edit it through validated operations, and compares the built page with its mock. |
| **Reproduce** | There is no spec format, renderer, MCP server or compare view in this repository yet (only the empty `@voidbrain/clay` library). |
| **Check** | A documented spec format and file layout saved in Git; a spec renders as an interactive Bricks page with invented data; an MCP server (Node 24 TypeScript) reads and edits specs and boards only through validated operations; a live page screenshot shows beside or over its mock with a fade slider, before and after a build. Tests committed with each step; axe clean on rendered pages. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-001-t02"></a>F-001-T02 — Renderer: a spec becomes a real interactive Bricks page with invented data | 4 h | 0 h | 4 h | Implemented; verification pending | — | [F-001-T04](#f-001-t04), [F-001-T05](#f-001-t05) | mocks-and-mcp | [PR #6](https://github.com/voidbrain/Clay/pull/6) Queue A batch 21; [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded |
| 🟡 Medium | <a id="f-001-t03"></a>F-001-T03 — MCP server: agents read and edit specs and boards by validated operations | 4 h | 0 h | 4 h | Implemented; verification pending | — | [F-001-T07](#f-001-t07), [F-001-T08](#f-001-t08), [F-004-T02](#f-004-t02), [F-008-T01](#f-008-t01) | mocks-and-mcp | [PR #6](https://github.com/voidbrain/Clay/pull/6) Queue A batch 21; [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded |
| 🟡 Medium | <a id="f-001-t05"></a>F-001-T05 — Open a mock: a small Clay app shows a spec file from a path, in its theme and mode, at its sizes; Playwright with axe in CI | 3 h | 0 h | 3 h | Implemented; verification pending | [F-001-T02](#f-001-t02) | [F-001-T04](#f-001-t04), [F-001-T06](#f-001-t06), [F-002-T05](#f-002-t05), [F-008-T01](#f-008-t01) | — | [PR #10](https://github.com/voidbrain/Clay/pull/10) recorded; [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #27](https://github.com/voidbrain/Clay/pull/27) implemented |
| 🟡 Medium | <a id="f-001-t04"></a>F-001-T04 — Compare: a live page screenshot beside or over its mock, with a fade slider, before and after a build | 3 h | 0 h | 3 h | Implemented; verification pending | [F-001-T02](#f-001-t02), [F-001-T05](#f-001-t05), `bricks:F-052-T02` | — | mocks-and-mcp | [PR #10](https://github.com/voidbrain/Clay/pull/10) recorded; [PR #35](https://github.com/voidbrain/Clay/pull/35) implemented |
| 🟡 Medium | <a id="f-001-t06"></a>F-001-T06 — Style switcher: the board and the mock in any Bricks theme, live | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | [F-001-T05](#f-001-t05), `bricks:F-056-T03` | — | — | [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056; [PR #37](https://github.com/voidbrain/Clay/pull/37) recorded |
| 🟡 Medium | <a id="f-001-t07"></a>F-001-T07 — Gauntlet cases for Clay's MCP server (clay-v1), Italian and English | — | 0 h | 2 h | Implemented; verification pending | [F-001-T03](#f-001-t03) | [F-001-T09](#f-001-t09) | mocks-and-mcp | [PR #16](https://github.com/voidbrain/Clay/pull/16) 2026-12-13 gap review proposals 9, 12; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded |
| 🟡 Medium | <a id="f-001-t08"></a>F-001-T08 — MCP server: board operations on board files | — | 0 h | 2 h | Implemented; verification pending | [F-001-T03](#f-001-t03), [F-002-T01](#f-002-t01) | [F-001-T09](#f-001-t09) | mocks-and-mcp | [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #31](https://github.com/voidbrain/Clay/pull/31) queue CL3 |
| 🟢 Small | <a id="f-001-t09"></a>F-001-T09 — Gauntlet cases for the MCP server's board tools (clay-v1) | — | 0 h | 1 h | Implemented; verification pending | [F-001-T07](#f-001-t07), [F-001-T08](#f-001-t08) | — | mocks-and-mcp | [PR #31](https://github.com/voidbrain/Clay/pull/31) queue CL3; [PR #33](https://github.com/voidbrain/Clay/pull/33) queue CL |
| 🟣 Very large | **Total** | 17.5 h (6 of 9 steps) | 0 h (0 of 9 steps recorded) | 20.5 h | 1 of 9 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-001-t01"></a>F-001-T01 — Design the spec format: a page as Bricks parts with invented data, its file layout and storage in Git | 2 h | 0 h | Completed | [PR #5](https://github.com/voidbrain/Clay/pull/5) Queue A batch 19 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-001.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-001-T01: [PR #5](https://github.com/voidbrain/Clay/pull/5) Queue A batch 19 · F-001-T02: [PR #6](https://github.com/voidbrain/Clay/pull/6) Queue A batch 21; [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded · F-001-T03: [PR #6](https://github.com/voidbrain/Clay/pull/6) Queue A batch 21; [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded · F-001-T04: [PR #10](https://github.com/voidbrain/Clay/pull/10) recorded; [PR #35](https://github.com/voidbrain/Clay/pull/35) implemented · F-001-T05: [PR #10](https://github.com/voidbrain/Clay/pull/10) recorded; [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #27](https://github.com/voidbrain/Clay/pull/27) implemented · F-001-T06: [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056; [PR #37](https://github.com/voidbrain/Clay/pull/37) recorded · F-001-T07: [PR #16](https://github.com/voidbrain/Clay/pull/16) 2026-12-13 gap review proposals 9, 12; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded · F-001-T08: [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #31](https://github.com/voidbrain/Clay/pull/31) queue CL3 · F-001-T09: [PR #31](https://github.com/voidbrain/Clay/pull/31) queue CL3; [PR #33](https://github.com/voidbrain/Clay/pull/33) queue CL. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="b-001"></a>[🐞 B-001](#top)

**MCP server reads a stdin line of any length**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-001-T01 — Bound the stdin line length in the MCP server (Implemented; verification pending).

| | |
|---|---|
| **Issue** | projects/clay-mcp/src/server.ts reads JSON-RPC lines through readline with no length limit, so one huge line from a client is held in memory whole before JSON.parse (seen in the review of PR #31; pre-existing since F-001-T03) |
| **Reproduce** | Write one line of several hundred MB to the server's stdin: memory grows with the line |
| **Check** | A line over a set limit is answered with a JSON-RPC error and dropped, with a test across the stdio process |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-001-t01"></a>B-001-T01 — Bound the stdin line length in the MCP server | — | 0 h | 1 h | Implemented; verification pending | mocks-and-mcp | [PR #31](https://github.com/voidbrain/Clay/pull/31) recorded; [PR #33](https://github.com/voidbrain/Clay/pull/33) queue CL |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-001.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-001-T01: [PR #31](https://github.com/voidbrain/Clay/pull/31) recorded; [PR #33](https://github.com/voidbrain/Clay/pull/33) queue CL. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-013"></a>[✨ F-013](#top)

**Reconcile Harness 14.1.0 -> 14.2.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Harness v14.2.0 (2026-12-14) is a minor: the copied docs/agents/skills.md gains "Adopted external skills" (modern-web-guidance pinned to 1.0.4, telemetry off) and tools/behaviour.mjs a grader fix. This repository is on 14.1.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.0; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-013-t01"></a>F-013-T01 — Copy the changed files from v14.2.0 and move the stamp | — | 0 h | Completed | [PR #22](https://github.com/voidbrain/Clay/pull/22) Harness v14.2.0 reconcile |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-013.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-013-T01: [PR #22](https://github.com/voidbrain/Clay/pull/22) Harness v14.2.0 reconcile. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-016"></a>[✨ F-016](#top)

**Reconcile Harness 14.4.0 -> 14.5.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Harness v14.5.0 (2026-12-15) is a minor released at agent speed: agent lanes free their installs (parallel-work.md "Free the lane's disk", the brief rule in tools/new.mjs), a new tools/worktree-sweep.mjs (npm run worktree:sweep; --check-disk is the free-disk guard), tools/install-deps.mjs refuses below disk.minFreeGB of free disk, and tools/check-freshness.mjs lists other worktrees holding installs (F-147). This repository is on 14.4.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.0; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-016-t01"></a>F-016-T01 — Copy the changed files from v14.5.0 and move the stamp | — | 0 h | Completed | [PR #29](https://github.com/voidbrain/Clay/pull/29) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-016.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-016-T01: [PR #29](https://github.com/voidbrain/Clay/pull/29) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-017"></a>[✨ F-017](#top)

**Reconcile Harness 14.5.0 -> 14.5.1**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Harness v14.5.1 (2026-12-15) is a patch released at agent speed: the lander (tools/merge-when-green.mjs) lands ready PRs within ten rounds even while other listed PRs keep getting new heads, and docs/agents/parallel-work-landing.md says so (B-184). This repository is on 14.5.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.1; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-017-t01"></a>F-017-T01 — Copy the changed files from v14.5.1 and move the stamp | — | 0 h | Completed | [PR #30](https://github.com/voidbrain/Clay/pull/30) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-017.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-017-T01: [PR #30](https://github.com/voidbrain/Clay/pull/30) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-018"></a>[✨ F-018](#top)

**Reconcile Harness 14.5.1 -> 14.5.2**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Harness v14.5.2 (2026-12-15) is a patch released at agent speed: 15 copied tools (archive-recap, backlog-dependencies, backlog-queue, check-audits, code-map, friction, maintenance, new, overlap, reconcile-preview, task-claims, usage-launch, verification, work-items, work-usage) compared import.meta.url with argv[1] without realpath, so started through a symlinked path they printed nothing and exited 0; they now compare real paths (B-186). This repository is on 14.5.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.2; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-018-t01"></a>F-018-T01 — Copy the changed files from v14.5.2 and move the stamp | — | 0 h | Completed | [PR #32](https://github.com/voidbrain/Clay/pull/32) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-018.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-018-T01: [PR #32](https://github.com/voidbrain/Clay/pull/32) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-019"></a>[✨ F-019](#top)

**Reconcile Harness 14.5.2 -> 14.8.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-019-T01 — Copy the changed files from v14.8.0, reconcile the adapted ones and move the stamp (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Harness v14.8.0 (2026-12-16) is out; this repository is on 14.5.2. Between them: 14.5.3/14.5.4 (git and gh reads over 1 MiB, B-188), 14.6.0 (record notes and style guide entries one file each, B-189), 14.6.1 (lander gate rerun, B-191), 14.7.0 (a newer PR push cancels its older CI run, F-149-T02) and 14.8.0 (records-json.md split, live-index record numbers, F-150-T01) |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted files to reconcile |
| **Check** | check-harness --strict matches v14.8.0; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-019-t01"></a>F-019-T01 — Copy the changed files from v14.8.0, reconcile the adapted ones and move the stamp | — | 0 h | 0.5 h | Implemented; verification pending | maintenance | [PR #41](https://github.com/voidbrain/Clay/pull/41) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-019.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-019-T01: [PR #41](https://github.com/voidbrain/Clay/pull/41) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="f-008"></a>[✨ F-008](#top)

**Draft 🏗️ Blueprints' blueprint page in Clay, in Bricks' Blueprint theme**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2.5 h | [F-007-T01](#f-007-t01), [F-001-T03](#f-001-t03), [F-001-T05](#f-001-t05), `bricks:F-053-T02` | — | 🤖 | — | — |

💻 **→** Next: F-008-T01 — Brief, page spec and mock of the blueprint page, saved in 🏗️ Blueprints' docs/design/F-004/ (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~21:45 in chat: 'use clay to draft blueprints?' and 'blueprint style like paper, report, typewriter, technical drawings'. 🏗️ Blueprints:F-004-T01 builds the blueprint page with no mock to agree on first; Clay has no draft of it. |
| **Reproduce** | Look for a brief, page spec or mock of the blueprint page in Clay's examples or in 🏗️ Blueprints' docs/design/: none |
| **Check** | A brief (F-007-T01) and a page spec for the blueprint page (BOM rows, Markdown notes, drop zone and preview slot, the board slot of F-002-T04), with invented data, rendered by F-001-T05 in 🧱 Bricks' Blueprint theme (bricks:F-053) light and dark at 1440 and 390 px; saved in 🏗️ Blueprints' repository under docs/design/F-004/ (never in Clay's); the owner approves it before 🏗️ Blueprints:F-004-T01 is built and compares the built page with it (F-001-T04) |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-008-t01"></a>F-008-T01 — Brief, page spec and mock of the blueprint page, saved in 🏗️ Blueprints' docs/design/F-004/ | 2 h | 0 h | 2 h | Implemented; verification pending | [F-007-T01](#f-007-t01), [F-001-T03](#f-001-t03), [F-001-T05](#f-001-t05), `bricks:F-053-T02` | [F-008-T03](#f-008-t03) | — | [PR #10](https://github.com/voidbrain/Clay/pull/10) recorded; [PR #39](https://github.com/voidbrain/Clay/pull/39) implemented |
| 🟢 Small | <a id="f-008-t03"></a>F-008-T03 — The blueprint page mock in 🧱 Bricks' Blueprint theme, light and dark, at 1440 and 390 px | — | 0 h | 0.5 h | Planned | [F-008-T01](#f-008-t01), `bricks:F-053-T02` | — | mocks-and-mcp | — |
| 🟡 Medium | **Total** | 2.25 h (2 of 3 steps) | 0 h (0 of 3 steps recorded) | 2.5 h | 1 of 3 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-008-t02"></a>F-008-T02 — 🧑 Owner: approve the blueprint page mock (light and dark, 1440 and 390 px) | 0.25 h | 0 h | Completed | [PR #10](https://github.com/voidbrain/Clay/pull/10) recorded; [PR #39](https://github.com/voidbrain/Clay/pull/39) closed: owner approval recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-008.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-008-T01: [PR #10](https://github.com/voidbrain/Clay/pull/10) recorded; [PR #39](https://github.com/voidbrain/Clay/pull/39) implemented · F-008-T02: [PR #10](https://github.com/voidbrain/Clay/pull/10) recorded; [PR #39](https://github.com/voidbrain/Clay/pull/39) closed: owner approval recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="f-003"></a>[✨ F-003](#top)

**From drawing to Bricks: drawn boxes become the nearest Bricks parts, and a photo of a paper sketch becomes a board or a spec**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 8 h | [F-002-T01](#f-002-t01) | — | 🤖 | — | — |

💻 **→** Next: F-003-T01 — A drawn box or group becomes the nearest Bricks part, or a Bricks record proposal when none fits (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: a mock drawn on the board, or sketched on paper and photographed, should become Bricks parts; when no part fits, Clay proposes a new Bricks part. |
| **Reproduce** | A drawn box stays a box; a paper sketch cannot be brought into Clay. |
| **Check** | A drawn box or group becomes the nearest Bricks part, or Clay writes a 🧱 Bricks record proposal when none fits; a photo of a paper sketch becomes a board or a spec through a vision model, evaluated first. The owner's photo stays private and never enters Git; tests use invented sketches. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-003-t01"></a>F-003-T01 — A drawn box or group becomes the nearest Bricks part, or a Bricks record proposal when none fits | 4 h | 0 h | 4 h | Implemented; verification pending | [F-002-T01](#f-002-t01) | — | bricks-adoption | [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded |
| 🟡 Medium | <a id="f-003-t02"></a>F-003-T02 — A photo of a paper sketch becomes a board or a spec through a vision model, evaluated first | 4 h | 0 h | 4 h | Planned | [F-002-T01](#f-002-t01) | — | bricks-adoption | [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded |
| 🔴 Large | **Total** | 8 h | 0 h (0 of 2 steps recorded) | 8 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-003.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-003-T01: [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded · F-003-T02: [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-004"></a>[✨ F-004](#top)

**Prompts in Clay: one for Misato (NERV's assistant) and one for Claude (a coding agent), each changing the mock with the owner's approval**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 10 h | [F-001-T03](#f-001-t03) | — | 🤖 | — | — |

💻 **→** Next: F-004-T01 — Design two prompts like NERV's code page: Misato through NERV and Claude as a coding agent run (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: like NERV's code page, Clay has two prompts: one for Misato, NERV's assistant, through NERV, and one for Claude, a coding agent run. |
| **Reproduce** | There is no prompt in Clay yet. |
| **Check** | Two prompts designed and written down (who each reaches, what each may change, how the owner approves); the Misato prompt edits the mock through the MCP operations; the Claude prompt runs a coding agent on the mock spec and shows the diff to approve. Tests committed with each step. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-004-t01"></a>F-004-T01 — Design two prompts like NERV's code page: Misato through NERV and Claude as a coding agent run | 2 h | 0 h | 2 h | Implemented; verification pending | — | [F-004-T02](#f-004-t02), [F-004-T03](#f-004-t03) | app | [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded |
| 🟡 Medium | <a id="f-004-t02"></a>F-004-T02 — The Misato prompt edits the mock through the MCP operations | 4 h | 0 h | 4 h | Planned | [F-004-T01](#f-004-t01), [F-001-T03](#f-001-t03) | — | app | [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded |
| 🟡 Medium | <a id="f-004-t03"></a>F-004-T03 — The Claude prompt runs a coding agent on the mock spec and shows the diff to approve | 4 h | 0 h | 4 h | Planned | [F-004-T01](#f-004-t01) | — | app | — |
| 🟣 Very large | **Total** | 10 h | 0 h (0 of 3 steps recorded) | 10 h | 0 of 3 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-004.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-004-T01: [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded · F-004-T02: [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

## Other changes

None yet.

## How to use this file

| Status | Requirements | Next statuses and conditions | Priority cue |
|---|---|---|---|
| **🔴 Open** | Reproducible bug or agreed capability; scope and next action recorded. | - **Investigate** if cause/scope is uncertain<br>- **Implemented** when code is complete<br>- **Blocked** if a named dependency prevents progress<br>- **Closed** if cancelled/superseded, with reason. | Coloured |
| **🟠 Investigate** | Report and unanswered question recorded; next diagnostic identified. | - **Open** when scope/cause is established<br>- **Implemented** when fixed<br>- **Blocked** if evidence/dependency is unavailable<br>- **Closed** if duplicate/not reproducible after documented investigation, with reason. | Coloured |
| **🟡 Implemented** | Code exists; required verification remains pending. | - **Verified** when all acceptance checks pass (automated ones: the merged PR's green CI run)<br>- Open or Investigate if a check fails<br>- **Blocked** if a required check cannot proceed. | Coloured |
| **🟢 Verified** | All acceptance checks passed; date, method and evidence recorded, including human/device checks when required. | - **Closed** when no action remains and resolution is recorded<br>- **Open** or **Investigate** if new evidence invalidates verification. Do not leave completed items here indefinitely. | Coloured |
| **🟣 Blocked** | Specific blocker, affected work/check and resume condition recorded. | - Return to **Open**, **Investigate** or **Implemented** when unblocked<br>- **Verified** only after all checks pass<br>- **Closed** if cancelled/superseded, with reason. | Grey ◻️ |
| **🔵 Closed** | Resolution recorded and item archived. | - **Open** or **Investigate** if reopened by new evidence<br>Retain ID, original Opened date and historical closure record. | Grey ◻️ |

Follow [Backlog rules](BACKLOG-RULES.md) for updating records, reconciling PR/CI evidence, stale-state review, closure/archiving, human dependencies and table validation. Preserve stable IDs and existing user edits.

Each item shows its ID and title, a summary table (status with its colour, priority, effort size; with source-owned records also remaining time, Depends on, Unlocks and Procedures and Decisions, 🧑 where the record or one of its ready steps waits on that kind of human action, ⏳ before the face while that owner step still waits on earlier steps (B-156); an answered decision that outlives its record gets a page in [docs/decisions/](decisions/README.md)), the human or next action, and Issue / Reproduce / Check. Expand the closed details for next actions, estimate rationale, PR history, dates and verification. Effort, from the remaining agent hours (owner time apart): 🟢 Small ≤1 h · 🟡 Medium ≤4 h · 🔴 Large ≤8 h · 🟣 Very large more; work still estimated in days: 🟢 Small ≤1 day · 🟡 Medium 2–3 days · 🔴 Large ≥4 days. Status and verification evidence describe progress; effort is an estimate of work still required. A `---` line ends every item.
