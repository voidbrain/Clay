# <a id="top"></a>🗿 Clay backlog

Current work ledger, reviewed 28 December 2026 against main `f34c21f`. #94, records only: B-009 and B-010 archived; their steps were closed already, and each check was read again on main by a reader who built none of it.
Generated from [record sources](work/records) and [steps](work/tasks) by `npm run work:build`: edit those, not this file. [Rules](BACKLOG-RULES.md) · [Archive](archive/README.md) · [Reconciliation log](archive/reconciliation-2026.md) · [Reading the records](#how-to-use-this-file).

<!-- totals:start -->
**Remaining effort:** 35 h across 28 open steps of 10 features and 8 other records. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, in work-queue order. Steps: `effort` = remaining agent time (🟢 up to 1 h · 🟡 4 h · 🔴 8 h · 🟣 more); `h` = agent hours, owner time apart; a step status is not the record's acceptance.

### <a id="f-022"></a>[✨ F-022](#top)

**Clay runs as an installed app on the Mac, and its first page lists the boards**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-022-T01 — First page: the boards and mocks of the owner's folders, each opens (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-22 in chat: "on nerv or standalone a dashboard to open apps? even run if npm not running?", then "launcher ok". NERV plans one Apps page (nerv:F-265) that starts, stops and opens each app without a terminal. Today `npm run clay:open -- <file>` builds in the checkout and serves that one file until Ctrl-C. |
| **Reproduce** | Without a terminal, open http://127.0.0.1:4310: nothing answers. With one, only the file named at the start opens. |
| **Check** | One command installs a built copy outside the checkout; it starts and stops without npm, answers with its name, version and last use, and its first page lists the boards and mocks of the folders the owner named; an edit is saved to its own file as today. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-022-t01"></a>F-022-T01 — First page: the boards and mocks of the owner's folders, each opens | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | app | [PR #72](https://github.com/voidbrain/Clay/pull/72) recorded; [PR #81](https://github.com/voidbrain/Clay/pull/81) recorded |
| 🟡 Medium | **Total** | 4.25 h | 0 h (0 of 3 steps recorded) | 1.5 h | 2 of 3 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-022-t02"></a>F-022-T02 — Install, start and stop Clay without npm | 1.25 h | 0 h | Completed | [PR #72](https://github.com/voidbrain/Clay/pull/72) recorded; [PR #82](https://github.com/voidbrain/Clay/pull/82) recorded |
| — | <a id="f-022-t03"></a>F-022-T03 — A build file, so that NERV's Update button can build Clay's next version | 1.5 h | 0 h | Completed | [PR #82](https://github.com/voidbrain/Clay/pull/82) recorded; [PR #99](https://github.com/voidbrain/Clay/pull/99) opened by NERV from coding/f-022-t03-a06fa888; [PR #102](https://github.com/voidbrain/Clay/pull/102) closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-022.md) · [Notes](work/notes/F-022/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-022-T01: [PR #72](https://github.com/voidbrain/Clay/pull/72) recorded; [PR #81](https://github.com/voidbrain/Clay/pull/81) recorded · F-022-T02: [PR #72](https://github.com/voidbrain/Clay/pull/72) recorded; [PR #82](https://github.com/voidbrain/Clay/pull/82) recorded · F-022-T03: [PR #82](https://github.com/voidbrain/Clay/pull/82) recorded; [PR #99](https://github.com/voidbrain/Clay/pull/99) opened by NERV from coding/f-022-t03-a06fa888; [PR #102](https://github.com/voidbrain/Clay/pull/102) closed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="f-025"></a>[✨ F-025](#top)

**Move Clay to Bricks 0.41.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 2 h | — | [B-002-T04](#b-002-t04), [F-002-T07](#f-002-t07), [F-008-T03](#f-008-t03), [F-012-T02](#f-012-t02) | 🤖 | — | — |

💻 **→** Next: F-025-T01 — Move to Bricks 0.41.0: read its breaking changes, list its new parts, compare the examples (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Clay is on @voidbrain/bricks 0.38.0; npm has 0.41.0, of 2026-12-23. Four planned steps wait for what it brings: the board's image item (F-002-T07, B-002-T04), the Blueprint theme's report and drawing styles (F-008-T03) and ui-roles.json (F-012-T02). No step moves Clay there. |
| **Reproduce** | npm view @voidbrain/bricks version gives 0.41.0; package.json asks for ^0.38.0, which stays below 0.39 |
| **Check** | package.json and the lock are on 0.41.0; render/registry.ts lists or leaves out each new part (registry.spec.ts); the Breaking entries of 0.39 to 0.41 are read and what touches Clay is done; the examples draw as before at 1440 and 390 px; CI passes |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-025-t01"></a>F-025-T01 — Move to Bricks 0.41.0: read its breaking changes, list its new parts, compare the examples | — | 0 h | 2 h | Implemented; verification pending | — | [B-002-T04](#b-002-t04), [F-002-T07](#f-002-t07), [F-008-T03](#f-008-t03), [F-012-T02](#f-012-t02) | bricks-adoption | [PR #88](https://github.com/voidbrain/Clay/pull/88) recorded; [PR #89](https://github.com/voidbrain/Clay/pull/89) recorded; [PR #107](https://github.com/voidbrain/Clay/pull/107) opened by NERV from coding/f-025-t01-d4882cbc |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-025.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-025-T01: [PR #88](https://github.com/voidbrain/Clay/pull/88) recorded; [PR #89](https://github.com/voidbrain/Clay/pull/89) recorded; [PR #107](https://github.com/voidbrain/Clay/pull/107) opened by NERV from coding/f-025-t01-d4882cbc. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="b-005"></a>[🐞 B-005](#top)

**Two edits of an open board at once: the last save drops the other one**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0.25 h | — | [F-002-T09](#f-002-t09) | 🤖 | — | — |

💻 **→** Next: B-005-T01 — Failing test first: the open board saves its edit as an operation, so two edits at once are both kept (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-22 in chat: "clay board is only for human, in nerv will be too + agent chat to work together?". A person draws in `clay:open` while an agent edits the same file through the MCP server, and the last save silently drops the other's edit. The same happens between two size frames of one page (audit 2026-12-20, A3 and AUD-P1). |
| **Reproduce** | Read from the code, not run: open a board with `npm run clay:open`, change it with `edit_board`, then move a box in the page. The page saves its whole copy, loaded before the agent's edit, and the agent's edit is gone from the file. |
| **Check** | B-005-T01: two edits at once, from two frames or from the page and the MCP server, are both in the file; an edit that no longer applies is refused with its reason. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-005-t01"></a>B-005-T01 — Failing test first: the open board saves its edit as an operation, so two edits at once are both kept | — | 0 h | 0.25 h | Implemented; verification pending | — | [F-002-T09](#f-002-t09) | app | [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded; [PR #87](https://github.com/voidbrain/Clay/pull/87) recorded; [PR #108](https://github.com/voidbrain/Clay/pull/108) opened by NERV from coding/b-005-t01-deada45f |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-005.md) · [Notes](work/notes/B-005/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-005-T01: [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded; [PR #87](https://github.com/voidbrain/Clay/pull/87) recorded; [PR #108](https://github.com/voidbrain/Clay/pull/108) opened by NERV from coding/b-005-t01-deada45f. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-26 |

</details>

---

### <a id="b-002"></a>[🐞 B-002](#top)

**boardToSpec turns text labels and project cards into proposed Bricks parts**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0.5 h | [F-025-T01](#f-025-t01) | — | 🤖 | — | — |

💻 **→** Next: B-002-T04 — Test the image item kind in boardToSpec once Bricks has it (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found by the 2026-12-20 full audit (docs/audits/2026-12-20-full.md, finding A1). Clay's boards are on Bricks' board surface version 2 since F-002-T05, which adds free text labels (kind text) and project cards (kind project); boardToSpec (projects/clay/src/spec/from-board.ts) leaves out only sticky notes, so every text label and project card is scored as a drawn box: one with no part word in its label becomes a proposed part (bx-<label>) and a Bricks record proposal for the owner, although F-003-T01's acceptance covers boxes and groups only. Bricks 0.35.0 adds ellipse and line items, which would go the same way once Clay moves to it (F-002-T08) |
| **Reproduce** | A valid board with { kind: 'text', label: 'Settings' } and { kind: 'project', label: 'Relay' }: boardToSpec returns parts bx-settings and bx-relay, both proposed, and two Bricks proposals (probe run on 23232090) |
| **Check** | boardToSpec writes no proposed part and no Bricks proposal for a text label or a project card (each kind gets a stated treatment: left out, or mapped to a named Bricks part); a test with invented version 2 boards covers each item kind |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="b-002-t04"></a>B-002-T04 — Test the image item kind in boardToSpec once Bricks has it | — | 0 h | 0.5 h | Implemented; verification pending | [F-025-T01](#f-025-t01) | — | mocks-and-mcp | 🤖 | [PR #56](https://github.com/voidbrain/Clay/pull/56) recorded (review follow-up); [PR #120](https://github.com/voidbrain/Clay/pull/120) built |
| 🟢 Small | **Total** | 0.5 h (1 of 5 steps) | 0 h (0 of 5 steps recorded) | 0.5 h | 4 of 5 completed | | | | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-002-t01"></a>B-002-T01 — Treat version 2 board item kinds in boardToSpec, starting with a failing test | — | 0 h | Completed | [PR #47](https://github.com/voidbrain/Clay/pull/47) recorded (full audit 2026-12-20); [PR #49](https://github.com/voidbrain/Clay/pull/49) ready (repo lane triage 2026-12-21); [PR #53](https://github.com/voidbrain/Clay/pull/53) implemented; [PR #68](https://github.com/voidbrain/Clay/pull/68) closing sweep 2026-12-22 |
| — | <a id="b-002-t02"></a>B-002-T02 — 🧑 Owner: are a drawn ellipse and a line parts, or left out of the spec? | — | 0 h | Completed | [PR #56](https://github.com/voidbrain/Clay/pull/56) recorded (review follow-up); [PR #59](https://github.com/voidbrain/Clay/pull/59) closed: owner answer recorded |
| — | <a id="b-002-t03"></a>B-002-T03 — Test ellipse and line items in boardToSpec as the owner decided, test first | — | 0 h | Completed | [PR #56](https://github.com/voidbrain/Clay/pull/56) recorded (review follow-up); [PR #59](https://github.com/voidbrain/Clay/pull/59) ready; [PR #61](https://github.com/voidbrain/Clay/pull/61) implemented; [PR #68](https://github.com/voidbrain/Clay/pull/68) closing sweep 2026-12-22 |
| — | <a id="b-002-t05"></a>B-002-T05 — Test an ellipse inside a group in boardToSpec, test first | 0.5 h | 0 h | Completed | [PR #62](https://github.com/voidbrain/Clay/pull/62) recorded and ready; [PR #63](https://github.com/voidbrain/Clay/pull/63) implemented; [PR #66](https://github.com/voidbrain/Clay/pull/66) closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-002.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-002-T01: [PR #47](https://github.com/voidbrain/Clay/pull/47) recorded (full audit 2026-12-20); [PR #49](https://github.com/voidbrain/Clay/pull/49) ready (repo lane triage 2026-12-21); [PR #53](https://github.com/voidbrain/Clay/pull/53) implemented; [PR #68](https://github.com/voidbrain/Clay/pull/68) closing sweep 2026-12-22 · B-002-T02: [PR #56](https://github.com/voidbrain/Clay/pull/56) recorded (review follow-up); [PR #59](https://github.com/voidbrain/Clay/pull/59) closed: owner answer recorded · B-002-T03: [PR #56](https://github.com/voidbrain/Clay/pull/56) recorded (review follow-up); [PR #59](https://github.com/voidbrain/Clay/pull/59) ready; [PR #61](https://github.com/voidbrain/Clay/pull/61) implemented; [PR #68](https://github.com/voidbrain/Clay/pull/68) closing sweep 2026-12-22 · B-002-T04: [PR #56](https://github.com/voidbrain/Clay/pull/56) recorded (review follow-up); [PR #120](https://github.com/voidbrain/Clay/pull/120) built · B-002-T05: [PR #62](https://github.com/voidbrain/Clay/pull/62) recorded and ready; [PR #63](https://github.com/voidbrain/Clay/pull/63) implemented; [PR #66](https://github.com/voidbrain/Clay/pull/66) closed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-20 |
| Verification | Pending |
| Reviewed | 2026-12-20 |

</details>

---

### <a id="f-012"></a>[✨ F-012](#top)

**Reconcile Harness v14.1.0 (hand-built UI baseline)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | [F-025-T01](#f-025-t01) | — | ⏳ | — | — |

💻 **→** Next: F-012-T02 — Point conventions.uiRoles at Bricks' role map and write the first docs/ui-baseline.json (Planned).

| | |
|---|---|
| **Issue** | Harness v14.1.0 (2026-12-14) is a minor: check:conventions can report hand-built UI the shared library's role map lists (conventions.uiRoles) and hold it to docs/ui-baseline.json, which every reconcile lowers; copied tools and procedure pages changed (procedure pages split by trigger, work:close outcome fix). This repository is on 14.0.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness --strict matches v14.1.0; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-012-t02"></a>F-012-T02 — Point conventions.uiRoles at Bricks' role map and write the first docs/ui-baseline.json | — | 0 h | 0.5 h | Planned | [F-025-T01](#f-025-t01) | — | bricks-adoption | [PR #21](https://github.com/voidbrain/Clay/pull/21) Harness v14.1.0 reconcile; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded |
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

### <a id="b-011"></a>[🐞 B-011](#top)

**A drawn box without a label, or named after a part Bricks has, becomes a wrong spec**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-011-T01 — Failing tests first, then treat a box without a label and never propose a part Bricks has (Implemented; verification pending).

| | |
|---|---|
| **Issue** | boardToSpec (projects/clay/src/spec/from-board.ts) looks at five Bricks parts only. A box labelled Calendar, Button, Tabs, Toggle or Avatar becomes a proposed part named bx-calendar, bx-button and so on, with a Bricks record proposal, although Bricks 0.38.0 has these parts and render/registry.ts draws them since F-024-T06. A box without a label becomes a proposal for a part named after its id; a small one (up to 120 x 40) matches a badge with an empty text, the spec is refused, and the whole board gives no spec. clay:sketch writes boxes without a label when the drawing has none. |
| **Reproduce** | Probe on 2928c49 (audit of 2026-12-28, findings C1 and C2): boardToSpec on a board with one 200 x 100 box labelled Calendar gives the part bx-calendar, proposed, and a proposal; on a board with a 60 x 30 box labelled "" beside a table it gives ok: false, parts[0].text: must be 1 to 2000 characters. |
| **Check** | No proposal names a part the Bricks in use has; a box without a label never stops the other boxes from becoming parts, and gets a stated treatment without a proposal; failing tests first |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-011-t01"></a>B-011-T01 — Failing tests first, then treat a box without a label and never propose a part Bricks has | — | 0 h | 1.5 h | Implemented; verification pending | bricks-adoption | [PR #88](https://github.com/voidbrain/Clay/pull/88) recorded; [PR #91](https://github.com/voidbrain/Clay/pull/91) implemented |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-011.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-011-T01: [PR #88](https://github.com/voidbrain/Clay/pull/88) recorded; [PR #91](https://github.com/voidbrain/Clay/pull/91) implemented. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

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

### <a id="f-024"></a>[✨ F-024](#top)

**A mock the owner can judge in Clay: remarks, an approval, versions side by side and the built panel**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-024-T02 — The owner writes a remark on a part of an open mock, kept beside the mock's file (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-23 in chat, about mocks: "time to start saving them in clay?". The first is 𖣂 NERV's host usage panel (nerv:F-215-T03; docs/design/F-215/host-usage.page.json on its branch feat/f-215-t03-host-panel, not on main yet). Making it showed what the owner cannot do yet on an open mock. |
| **Reproduce** | Open a page spec with npm run clay:open on main 2d79945: a spec draws only the 6 parts in render/registry.ts, always at the full width of the frame; the page has no place for a remark or an approval and shows one version of one file; clay:compare opens only an address that needs no sign-in and takes the whole page. |
| **Check** | The owner opens a mock, writes a remark on a part, sees two versions side by side and approves one, and later compares the built panel with it, without leaving Clay. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-024-t02"></a>F-024-T02 — The owner writes a remark on a part of an open mock, kept beside the mock's file | — | 0 h | 3 h | Planned | app | — |
| 🟢 Small | <a id="f-024-t04"></a>F-024-T04 — Two or three versions of a mock side by side | — | 0 h | 0 h | Implemented; verification pending | app | [PR #96](https://github.com/voidbrain/Clay/pull/96) opened by NERV from coding/f-024-t04-69fbc823 |
| 🟡 Medium | **Total** | 0.25 h (1 of 11 steps) | 0 h (0 of 11 steps recorded) | 3 h | 9 of 11 completed | | |

<details><summary>Done steps (9)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-024-t01"></a>F-024-T01 — The spec renderer draws a Bricks meter and sparkline | 0.25 h | 0 h | Completed | [PR #80](https://github.com/voidbrain/Clay/pull/80) recorded |
| — | <a id="f-024-t03"></a>F-024-T03 — Approve an open mock: who, when and exactly which version | — | 0 h | Completed | [PR #95](https://github.com/voidbrain/Clay/pull/95) opened by NERV from coding/f-024-t03-b5b04154; [PR #102](https://github.com/voidbrain/Clay/pull/102) closed |
| — | <a id="f-024-t05"></a>F-024-T05 — Compare a mock with a built panel: a ready screenshot, or one element of the page | — | 0 h | Completed | [PR #97](https://github.com/voidbrain/Clay/pull/97) opened by NERV from coding/f-024-t05-47fd6456; [PR #102](https://github.com/voidbrain/Clay/pull/102) closed |
| — | <a id="f-024-t06"></a>F-024-T06 — A page spec draws every Bricks part whose inputs are data | — | 0 h | Completed | [PR #86](https://github.com/voidbrain/Clay/pull/86) recorded; [PR #93](https://github.com/voidbrain/Clay/pull/93) closed |
| — | <a id="f-024-t07"></a>F-024-T07 — A page spec names the width its content has on the real page | — | 0 h | Completed | [PR #86](https://github.com/voidbrain/Clay/pull/86) recorded; [PR #93](https://github.com/voidbrain/Clay/pull/93) closed |
| — | <a id="f-024-t08"></a>F-024-T08 — A page spec puts parts in a Bricks part's named slot | — | 0 h | Completed | [PR #86](https://github.com/voidbrain/Clay/pull/86) recorded; [PR #93](https://github.com/voidbrain/Clay/pull/93) closed |
| — | <a id="f-024-t09"></a>F-024-T09 — A page spec refuses a meter value that isn't a number and an empty label | — | 0 h | Completed | [PR #86](https://github.com/voidbrain/Clay/pull/86) recorded; [PR #93](https://github.com/voidbrain/Clay/pull/93) closed |
| — | <a id="f-024-t10"></a>F-024-T10 — Space between the top parts of a page spec | — | 0 h | Completed | [PR #86](https://github.com/voidbrain/Clay/pull/86) recorded; [PR #93](https://github.com/voidbrain/Clay/pull/93) closed |
| — | <a id="f-024-t11"></a>F-024-T11 — A page spec places parts side by side, also per width | — | 0 h | Completed | [PR #98](https://github.com/voidbrain/Clay/pull/98) opened by NERV from coding/f-024-t11-7da24040; [PR #102](https://github.com/voidbrain/Clay/pull/102) closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-024.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-024-T01: [PR #80](https://github.com/voidbrain/Clay/pull/80) recorded · F-024-T03: [PR #95](https://github.com/voidbrain/Clay/pull/95) opened by NERV from coding/f-024-t03-b5b04154; [PR #102](https://github.com/voidbrain/Clay/pull/102) closed · F-024-T04: [PR #96](https://github.com/voidbrain/Clay/pull/96) opened by NERV from coding/f-024-t04-69fbc823 · F-024-T05: [PR #97](https://github.com/voidbrain/Clay/pull/97) opened by NERV from coding/f-024-t05-47fd6456; [PR #102](https://github.com/voidbrain/Clay/pull/102) closed · F-024-T06: [PR #86](https://github.com/voidbrain/Clay/pull/86) recorded; [PR #93](https://github.com/voidbrain/Clay/pull/93) closed · F-024-T07: [PR #86](https://github.com/voidbrain/Clay/pull/86) recorded; [PR #93](https://github.com/voidbrain/Clay/pull/93) closed · F-024-T08: [PR #86](https://github.com/voidbrain/Clay/pull/86) recorded; [PR #93](https://github.com/voidbrain/Clay/pull/93) closed · F-024-T09: [PR #86](https://github.com/voidbrain/Clay/pull/86) recorded; [PR #93](https://github.com/voidbrain/Clay/pull/93) closed · F-024-T10: [PR #86](https://github.com/voidbrain/Clay/pull/86) recorded; [PR #93](https://github.com/voidbrain/Clay/pull/93) closed · F-024-T11: [PR #98](https://github.com/voidbrain/Clay/pull/98) opened by NERV from coding/f-024-t11-7da24040; [PR #102](https://github.com/voidbrain/Clay/pull/102) closed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### <a id="b-012"></a>[🐞 B-012](#top)

**add_part answers a missing or wrong part with an internal error**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-012-T01 — Failing tests first, then refuse a missing or wrong part with its reason (Implemented; verification pending).

| | |
|---|---|
| **Issue** | A part that is missing or null, or whose children are a number, ends in an internal error (-32603) of the MCP server (projects/clay-mcp/src/operations.ts) instead of a refusal with its reason. The file stays as it was. The same audit found that the server leaves out an argument it does not know and answers the call as done, so a misspelt dryRun writes the file. PR #87 repairs that part for every tool, before the dry run reaches main. |
| **Reproduce** | Probe of the audit of 2026-12-28 (finding C4) on 2928c49: add_part without part, with part: null and with children: 5 each throw a TypeError that the server answers as -32603. |
| **Check** | add_part refuses a part that is missing, null or of the wrong shape with the reason, and the file stays as it was; failing tests first, on page specs. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-012-t01"></a>B-012-T01 — Failing tests first, then refuse a missing or wrong part with its reason | — | 0 h | 0.5 h | Implemented; verification pending | mocks-and-mcp | [PR #88](https://github.com/voidbrain/Clay/pull/88) recorded; [PR #90](https://github.com/voidbrain/Clay/pull/90) built |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-012.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-012-T01: [PR #88](https://github.com/voidbrain/Clay/pull/88) recorded; [PR #90](https://github.com/voidbrain/Clay/pull/90) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="b-013"></a>[🐞 B-013](#top)

**clay:sketch leaves out a photo's orientation: a phone photo taken upright gives a board lying on its side**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-013-T01 — Failing test first, then use the photo's orientation, after one run that shows what the model gets (Planned).

| | |
|---|---|
| **Issue** | imageSize (projects/clay-app/cli/sketch.ts) reads the stored width and height of a JPEG and not its EXIF orientation, and the photo goes to the model as it is stored. Phones often store an upright photo lying down with orientation 6. The board then has the proportions of the stored picture. Not known: whether the local model's server turns the picture itself; if it does, only the proportions are wrong, if it does not, the model also reads the sketch on its side. |
| **Reproduce** | Probe on 2928c49 (audit of 2026-12-28, finding C5): the header of an invented JPEG stored as 4032 x 3024 with orientation 6 gives width 4032, height 3024. No model was asked. |
| **Check** | An invented upright photo stored with orientation 6 gives an upright board, with a failing test first; one run with the local model on an invented picture says whether the server turns it |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-013-t01"></a>B-013-T01 — Failing test first, then use the photo's orientation, after one run that shows what the model gets | — | 0 h | 1 h | Planned | bricks-adoption | [PR #88](https://github.com/voidbrain/Clay/pull/88) recorded; [PR #118](https://github.com/voidbrain/Clay/pull/118) built |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-013.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-013-T01: [PR #88](https://github.com/voidbrain/Clay/pull/88) recorded; [PR #118](https://github.com/voidbrain/Clay/pull/118) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="b-014"></a>[🐞 B-014](#top)

**An advisory for domutils in the build chain**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-014-T01 — Update domutils in the lock (Implemented; verification pending).

| | |
|---|---|
| **Issue** | npm audit names one package, domutils 4.0.2, through @angular/build and beasties. Clay uses it only when it builds, on its own pages; the production dependencies have no finding. |
| **Reproduce** | npm audit on 2928c49 (audit of 2026-12-28, finding C9) |
| **Check** | npm audit names nothing; the lock changes only for domutils and what needs it; CI passes |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-014-t01"></a>B-014-T01 — Update domutils in the lock | — | 0 h | 0.25 h | Implemented; verification pending | maintenance | [PR #88](https://github.com/voidbrain/Clay/pull/88) recorded; [PR #119](https://github.com/voidbrain/Clay/pull/119) built |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-014.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-014-T01: [PR #88](https://github.com/voidbrain/Clay/pull/88) recorded; [PR #119](https://github.com/voidbrain/Clay/pull/119) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="b-015"></a>[🐞 B-015](#top)

**A drawn box without a label shows as an empty card**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-015-T01 — Show the words of a box without a label in its card (Implemented; verification pending).

| | |
|---|---|
| **Issue** | boardToSpec gives a box or ellipse without a label a bx-card whose label is "Box without a label (60 × 30)" (B-011-T01). A card's label is only its accessible name: a screen reader says it, and a sighted reader sees an empty card. |
| **Reproduce** | Turn a board with one box without a label into a page spec and render it: the card has no visible text. |
| **Check** | The words "Box without a label (w × h)" are visible in the card, and a screen reader hears them once; failing tests first; seen at 1280 and 390 px. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-015-t01"></a>B-015-T01 — Show the words of a box without a label in its card | — | 0 h | 0.25 h | Implemented; verification pending | bricks-adoption | [PR #92](https://github.com/voidbrain/Clay/pull/92) implemented |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-015.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-015-T01: [PR #92](https://github.com/voidbrain/Clay/pull/92) implemented. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### <a id="b-016"></a>[🐞 B-016](#top)

**Three small gaps of the audit of 2026-12-28**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-016-T01 — Three small gaps of the audit of 2026-12-28 (Planned).

| | |
|---|---|
| **Issue** | Three small gaps of the audit of 2026-12-28: finding C10 of docs/audits/2026-12-28-full.md. |
| **Reproduce** | Read the finding and look at the place it names. |
| **Check** | Mismatched ids are not listed as readable; an invalid spec is not compared; maintenance runs on Node 24; failing tests first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-016-t01"></a>B-016-T01 — Three small gaps of the audit of 2026-12-28 | — | 0 h | 0.5 h | Planned | maintenance | [PR #117](https://github.com/voidbrain/Clay/pull/117) the lists and the comparison |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-016.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-016-T01: [PR #117](https://github.com/voidbrain/Clay/pull/117) the lists and the comparison. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-29 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---

### <a id="f-003"></a>[✨ F-003](#top)

**From drawing to Bricks: drawn boxes become the nearest Bricks parts, and a photo of a paper sketch becomes a board or a spec**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-003-T02 — A photo of a paper sketch becomes a board or a spec through a vision model, evaluated first (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: a mock drawn on the board, or sketched on paper and photographed, should become Bricks parts; when no part fits, Clay proposes a new Bricks part. |
| **Reproduce** | A drawn box stays a box; a paper sketch cannot be brought into Clay. |
| **Check** | A drawn box or group becomes the nearest Bricks part, or Clay writes a 🧱 Bricks record proposal when none fits; a photo of a paper sketch becomes a board or a spec through a vision model, evaluated first. The owner's photo stays private and never enters Git; tests use invented sketches. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-003-t02"></a>F-003-T02 — A photo of a paper sketch becomes a board or a spec through a vision model, evaluated first | 4 h | 0 h | 0 h | Implemented; verification pending | — | [F-003-T03](#f-003-t03) | bricks-adoption | [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded; [PR #50](https://github.com/voidbrain/Clay/pull/50) owner approval recorded 2026-12-21; [PR #62](https://github.com/voidbrain/Clay/pull/62) set ready after triage; [PR #64](https://github.com/voidbrain/Clay/pull/64) implemented; [PR #68](https://github.com/voidbrain/Clay/pull/68) closing sweep 2026-12-22; [PR #71](https://github.com/voidbrain/Clay/pull/71) no paper sketch: the photo condition removed |
| 🟢 Small | <a id="f-003-t03"></a>F-003-T03 — Read a hand-drawn row as one row in boardToSpec, test first | — | 0 h | 0 h | Implemented; verification pending | [F-003-T02](#f-003-t02) | — | mocks-and-mcp | [PR #64](https://github.com/voidbrain/Clay/pull/64) recorded (follow-up); [PR #100](https://github.com/voidbrain/Clay/pull/100) built |
| 🟢 Small | **Total** | 8 h (2 of 3 steps) | 0 h (0 of 3 steps recorded) | 0 h | 1 of 3 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-003-t01"></a>F-003-T01 — A drawn box or group becomes the nearest Bricks part, or a Bricks record proposal when none fits | 4 h | 0 h | Completed | [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-003.md) · [Notes](work/notes/F-003/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-003-T01: [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded · F-003-T02: [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded; [PR #50](https://github.com/voidbrain/Clay/pull/50) owner approval recorded 2026-12-21; [PR #62](https://github.com/voidbrain/Clay/pull/62) set ready after triage; [PR #64](https://github.com/voidbrain/Clay/pull/64) implemented; [PR #68](https://github.com/voidbrain/Clay/pull/68) closing sweep 2026-12-22; [PR #71](https://github.com/voidbrain/Clay/pull/71) no paper sketch: the photo condition removed · F-003-T03: [PR #64](https://github.com/voidbrain/Clay/pull/64) recorded (follow-up); [PR #100](https://github.com/voidbrain/Clay/pull/100) built. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-026"></a>[✨ F-026](#top)

**Reconcile Harness 14.16.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-026-T01 — Reconcile Harness 14.14.0 to 14.16.0 (Implemented; verification pending).

| | |
|---|---|
| **Issue** | check:freshness on 2026-12-28: the project is on Harness 14.14.0, the template on 14.16.0 (21 copied files and AGENTS.md's source changed). |
| **Reproduce** | npm run check:freshness |
| **Check** | check:freshness names no harness release; the reconcile follows docs/agents/maintenance.md; CI passes |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-026-t01"></a>F-026-T01 — Reconcile Harness 14.14.0 to 14.16.0 | — | 0 h | 0.25 h | Implemented; verification pending | maintenance | [PR #88](https://github.com/voidbrain/Clay/pull/88) recorded; [PR #111](https://github.com/voidbrain/Clay/pull/111) built; [PR #112](https://github.com/voidbrain/Clay/pull/112) opened by NERV from coding/f-026-t01-0534f4ea; [PR #114](https://github.com/voidbrain/Clay/pull/114) the queue's records joined |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-026.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-026-T01: [PR #88](https://github.com/voidbrain/Clay/pull/88) recorded; [PR #111](https://github.com/voidbrain/Clay/pull/111) built; [PR #112](https://github.com/voidbrain/Clay/pull/112) opened by NERV from coding/f-026-t01-0534f4ea; [PR #114](https://github.com/voidbrain/Clay/pull/114) the queue's records joined. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---

### <a id="f-004"></a>[✨ F-004](#top)

**Prompts in Clay: one for Misato (NERV's assistant) and one for Claude (a coding agent), each changing the mock with the owner's approval**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-004-T03 — The Claude prompt runs a coding agent on the mock spec and shows the diff to approve (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: like NERV's code page, Clay has two prompts: one for Misato, NERV's assistant, through NERV, and one for Claude, a coding agent run. |
| **Reproduce** | There is no prompt in Clay yet. |
| **Check** | Two prompts designed and written down (who each reaches, what each may change, how the owner approves); the Misato prompt edits the mock through the MCP operations; the Claude prompt runs a coding agent on the mock spec and shows the diff to approve. Tests committed with each step. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-004-t03"></a>F-004-T03 — The Claude prompt runs a coding agent on the mock spec and shows the diff to approve | 4 h | 0 h | 0 h | Implemented; verification pending | — | — | app | [PR #69](https://github.com/voidbrain/Clay/pull/69) implemented |
| 🟢 Small | <a id="f-004-t04"></a>F-004-T04 — MCP server: a dry run of operations on a mock or a board returns the result without writing it | 1 h | 0 h | 0 h | Implemented; verification pending | — | [F-004-T02](#f-004-t02) | app | [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded; [PR #87](https://github.com/voidbrain/Clay/pull/87) recorded; [PR #109](https://github.com/voidbrain/Clay/pull/109) opened by NERV from coding/f-004-t04-9df49a80 |
| 🟡 Medium | <a id="f-004-t02"></a>F-004-T02 — The Misato prompt edits the open mock or board through the MCP operations | 4 h | 0 h | 3 h | Planned | [F-004-T04](#f-004-t04) | — | app | [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded; [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded |
| 🟡 Medium | **Total** | 11 h | 0 h (0 of 4 steps recorded) | 3 h | 1 of 4 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-004-t01"></a>F-004-T01 — Design two prompts like NERV's code page: Misato through NERV and Claude as a coding agent run | 2 h | 0 h | Completed | [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #48](https://github.com/voidbrain/Clay/pull/48) closing sweep 2026-12-21 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-004.md) · [Notes](work/notes/F-004/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-004-T01: [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #48](https://github.com/voidbrain/Clay/pull/48) closing sweep 2026-12-21 · F-004-T02: [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded; [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded · F-004-T03: [PR #69](https://github.com/voidbrain/Clay/pull/69) implemented · F-004-T04: [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded; [PR #87](https://github.com/voidbrain/Clay/pull/87) recorded; [PR #109](https://github.com/voidbrain/Clay/pull/109) opened by NERV from coding/f-004-t04-9df49a80. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-008"></a>[✨ F-008](#top)

**Draft 🏗️ Blueprints' blueprint page in Clay, in Bricks' Blueprint theme**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2.5 h | [F-025-T01](#f-025-t01), `bricks:F-053-T02` | — | 🤖 | — | — |

💻 **→** Next: F-008-T01 — Brief, page spec and mock of the blueprint page, saved in 🏗️ Blueprints' docs/design/F-004/ (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~21:45 in chat: 'use clay to draft blueprints?' and 'blueprint style like paper, report, typewriter, technical drawings'. 🏗️ Blueprints:F-004-T01 builds the blueprint page with no mock to agree on first; Clay has no draft of it. |
| **Reproduce** | Look for a brief, page spec or mock of the blueprint page in Clay's examples or in 🏗️ Blueprints' docs/design/: none |
| **Check** | A brief (F-007-T01) and a page spec for the blueprint page (BOM rows, Markdown notes, drop zone and preview slot, the board slot of F-002-T04), with invented data, rendered by F-001-T05 in 🧱 Bricks' Blueprint theme (bricks:F-053) light and dark at 1440 and 390 px; saved in 🏗️ Blueprints' repository under docs/design/F-004/ (never in Clay's); the owner approves it before 🏗️ Blueprints:F-004-T01 is built and compares the built page with it (F-001-T04) |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-008-t01"></a>F-008-T01 — Brief, page spec and mock of the blueprint page, saved in 🏗️ Blueprints' docs/design/F-004/ | 2 h | 0 h | 2 h | Implemented; verification pending | `bricks:F-053-T02` | [F-008-T03](#f-008-t03) | — | [PR #10](https://github.com/voidbrain/Clay/pull/10) recorded; [PR #39](https://github.com/voidbrain/Clay/pull/39) implemented; [PR #48](https://github.com/voidbrain/Clay/pull/48) closing sweep 2026-12-21; [PR #68](https://github.com/voidbrain/Clay/pull/68) closing sweep 2026-12-22 |
| 🟢 Small | <a id="f-008-t03"></a>F-008-T03 — The blueprint page mock in 🧱 Bricks' Blueprint theme, light and dark, at 1440 and 390 px | — | 0 h | 0.5 h | Planned | [F-008-T01](#f-008-t01), `bricks:F-053-T02`, [F-025-T01](#f-025-t01) | — | mocks-and-mcp | — |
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
| PR / evidence | Steps: F-008-T01: [PR #10](https://github.com/voidbrain/Clay/pull/10) recorded; [PR #39](https://github.com/voidbrain/Clay/pull/39) implemented; [PR #48](https://github.com/voidbrain/Clay/pull/48) closing sweep 2026-12-21; [PR #68](https://github.com/voidbrain/Clay/pull/68) closing sweep 2026-12-22 · F-008-T02: [PR #10](https://github.com/voidbrain/Clay/pull/10) recorded; [PR #39](https://github.com/voidbrain/Clay/pull/39) closed: owner approval recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### <a id="f-002"></a>[✨ F-002](#top)

**Drawing board: boxes, notes, arrows, groups, images and Bricks parts on Bricks' board surface, saved as files**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 15.5 h | [F-025-T01](#f-025-t01), [B-005-T01](#b-005-t01), `bricks:F-082-T01` | — | 🤖 | — | — |

💻 **→** Next: F-002-T02 — A palette of Bricks parts: drag onto the board, move and resize (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: mocks start as drawings. Clay needs a board where the owner and agents draw boxes, notes, arrows, groups and images, place Bricks parts, and draw freehand. This moves 𖣂 NERV:F-175-T01 here, one version. |
| **Reproduce** | There is no board in this repository yet; NERV:F-175-T01 planned it inside NERV. |
| **Check** | A board on Bricks' board surface with boxes, notes, arrows, groups and images saved as files in Git; a palette of Bricks parts dragged on, moved and resized; freehand drawing where a rough rectangle snaps to a box. Tests committed with each step; axe clean. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🔴 Large | <a id="f-002-t02"></a>F-002-T02 — A palette of Bricks parts: drag onto the board, move and resize | 5 h | 0 h | 5 h | Planned | — | — | app | [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056; [PR #49](https://github.com/voidbrain/Clay/pull/49) externalMet (repo lane triage 2026-12-21); [PR #69](https://github.com/voidbrain/Clay/pull/69) what Bricks lacks, named |
| 🟡 Medium | <a id="f-002-t06"></a>F-002-T06 — Tool palette wired to the board: select, line, arrow, rectangle, ellipse, text, lasso, pan and zoom | 2.5 h | 0 h | 2.5 h | Planned | — | — | app | [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056; [PR #49](https://github.com/voidbrain/Clay/pull/49) externalMet (repo lane triage 2026-12-21) |
| 🟡 Medium | <a id="f-002-t03"></a>F-002-T03 — Freehand drawing: a rough rectangle snaps to a box | 3 h | 0 h | 3 h | Planned | `bricks:F-082-T01` | — | app | [PR #35](https://github.com/voidbrain/Clay/pull/35) skipped |
| 🟡 Medium | <a id="f-002-t07"></a>F-002-T07 — Images on the board, once Bricks' board surface has an image item | — | 0 h | 1.5 h | Planned | [F-025-T01](#f-025-t01) | [F-002-T04](#f-002-t04) | app | [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #34](https://github.com/voidbrain/Clay/pull/34) Queue CL2 skip recorded |
| 🟡 Medium | <a id="f-002-t04"></a>F-002-T04 — A board attached to a blueprint, saved in the blueprint's private folder | 1.5 h | 0 h | 1.5 h | Planned | [F-002-T07](#f-002-t07) | — | app | [PR #3](https://github.com/voidbrain/Clay/pull/3) planned; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded |
| 🟡 Medium | <a id="f-002-t09"></a>F-002-T09 — An open board or mock shows a change made in its file by someone else, without a reload | — | 0 h | 2 h | Planned | [B-005-T01](#b-005-t01) | — | app | [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded |
| 🟣 Very large | **Total** | 18 h (6 of 9 steps) | 0 h (0 of 9 steps recorded) | 15.5 h | 3 of 9 completed | | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-002-t01"></a>F-002-T01 — Board on Bricks' board surface: boxes, notes, arrows, groups and images, saved as files | 4 h | 0 h | Completed | [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded |
| — | <a id="f-002-t05"></a>F-002-T05 — Ecosystem schema board: project cards from the solution list | 2 h | 0 h | Completed | [PR #11](https://github.com/voidbrain/Clay/pull/11) recorded; [PR #37](https://github.com/voidbrain/Clay/pull/37) recorded; [PR #38](https://github.com/voidbrain/Clay/pull/38) recorded |
| — | <a id="f-002-t08"></a>F-002-T08 — Move Clay to @voidbrain/bricks 0.38.0 | — | 0 h | Completed | [PR #47](https://github.com/voidbrain/Clay/pull/47) recorded (full audit 2026-12-20); [PR #49](https://github.com/voidbrain/Clay/pull/49) ready (repo lane triage 2026-12-21); [PR #51](https://github.com/voidbrain/Clay/pull/51) implemented; [PR #68](https://github.com/voidbrain/Clay/pull/68) closing sweep 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-002.md) · [Notes](work/notes/F-002/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-002-T01: [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded · F-002-T02: [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056; [PR #49](https://github.com/voidbrain/Clay/pull/49) externalMet (repo lane triage 2026-12-21); [PR #69](https://github.com/voidbrain/Clay/pull/69) what Bricks lacks, named · F-002-T03: [PR #35](https://github.com/voidbrain/Clay/pull/35) skipped · F-002-T04: [PR #3](https://github.com/voidbrain/Clay/pull/3) planned; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded · F-002-T05: [PR #11](https://github.com/voidbrain/Clay/pull/11) recorded; [PR #37](https://github.com/voidbrain/Clay/pull/37) recorded; [PR #38](https://github.com/voidbrain/Clay/pull/38) recorded · F-002-T06: [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056; [PR #49](https://github.com/voidbrain/Clay/pull/49) externalMet (repo lane triage 2026-12-21) · F-002-T07: [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #34](https://github.com/voidbrain/Clay/pull/34) Queue CL2 skip recorded · F-002-T08: [PR #47](https://github.com/voidbrain/Clay/pull/47) recorded (full audit 2026-12-20); [PR #49](https://github.com/voidbrain/Clay/pull/49) ready (repo lane triage 2026-12-21); [PR #51](https://github.com/voidbrain/Clay/pull/51) implemented; [PR #68](https://github.com/voidbrain/Clay/pull/68) closing sweep 2026-12-22 · F-002-T09: [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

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
