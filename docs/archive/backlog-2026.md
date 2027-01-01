# Closed backlog — 2026

Closed records, moved from the [active backlog](../BACKLOG.md) with their full history. Dated evidence, not current status.

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-28 – 2027-01-03](#archive-week-2026-12-28) | 6 | 8 |
| [2026-12-21 – 2026-12-27](#archive-week-2026-12-21) | 3 | 4 |
| [2026-12-14 – 2026-12-20](#archive-week-2026-12-14) | 12 | 1 |
| [2026-12-07 – 2026-12-13](#archive-week-2026-12-07) | 1 | 0 |
<!-- archive-recap:end -->

<a id="archive-week-2026-12-07"></a>
## Closed 2026-12-13

### F-005

**Harness and workspace: project harness v12.9.2 and an empty Angular library workspace**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-13: Health sweep 2026-12-13: every step closed with its PR merged on green CI and a green main run (see each step).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 approved creating the repository ("Clay, capital, 🗿, public"). It had only a licence: no agent rules, backlog, checks or CI. |
| **Reproduce** | Before this change: no AGENTS.md, no package.json, no CI on voidbrain/Clay. |
| **Check** | AGENTS.md, the backlog rules and records, the harness tools at v12.9.2 (core + angular), an Angular 22 library workspace with an empty `@voidbrain/clay` library, and a CI workflow running format, lint, type check, unit tests with coverage, build and the harness checks, all green on the first PR. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-13: Health sweep 2026-12-13: every step closed with its PR merged on green CI and a green main run (see each step). 2026-12-10: applied from template tag v12.9.2; checks pass locally (see the baseline audit, docs/audits/2026-12-10-baseline.md). Branch protection and required checks are owner settings, not set yet.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

<a id="archive-week-2026-12-14"></a>
## Closed 2026-12-14

### F-009

**Reconcile to 🦺 Harness 13.2.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Merged in #17 on green CI; check-harness matched v13.2.0. Closed 2026-12-14 by the reconciliation sweep.

| | |
|---|---|
| **Issue** | Harness v13.2.0 (2026-12-14) changes copied tools (backlog-index tar from a file, merged-worktree warning, record-number clashes, work-items refusals) and three adapted backlog pages; this repository is on 13.1.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness matches v13.2.0; CI's work-items check step has GH_TOKEN; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged in #17 on green CI; check-harness matched v13.2.0. Closed 2026-12-14 by the reconciliation sweep. 2026-12-13: opened; first step F-009-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### F-010

**Reconcile Harness v14.0.0 (archive check in CI)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Merged in #18 on green CI; check-harness matches v14.0.0. Closed 2026-12-14 by the reconciliation sweep.

| | |
|---|---|
| **Issue** | Harness v14.0.0 (2026-12-14, with 13.2.1) is a major: check:tooling fails while a project carrying tools/archive-recap.mjs has no check:archive-recap CI step; the archive check refuses interleaved record blocks; copied tools changed and adapted pages gain the UI-library bullet and UI families. This repository is on 13.2.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness matches v14.0.0; CI runs check:archive-recap; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged in #18 on green CI; check-harness matches v14.0.0. Closed 2026-12-14 by the reconciliation sweep. 2026-12-14: opened; first step F-010-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-011

**First periodic reviews: token, architecture and skills**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Merged in #19 on green CI; token, architecture and skills reports of 2026-12-14 in docs/reviews/. Closed 2026-12-14 by the reconciliation sweep.

| | |
|---|---|
| **Issue** | reviews.token, reviews.architecture and reviews.skills are set to 30 days in .harness.json (F-001-T07, #16) and none has run: check:freshness reports all three missing |
| **Reproduce** | npm run check:freshness lists Review token, architecture and skills as missing |
| **Check** | docs/reviews/token, docs/reviews/architecture and docs/reviews/skills each hold a dated report; check:freshness no longer lists them |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Merged in #19 on green CI; token, architecture and skills reports of 2026-12-14 in docs/reviews/. Closed 2026-12-14 by the reconciliation sweep. 2026-12-14: opened; first step F-011-T01, PR #19.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

## Closed 2026-12-15

### F-014

**Reconcile Harness 14.2.0 -> 14.2.2**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: Closed 2026-12-15: #24 merged 2026-12-14 (80d942e) on green CI; main's .harness.json is on 14.2.2 and check-harness matched it until the 14.4.0 reconcile. Superseded by the next reconcile, which check:overlap flagged as alike.

| | |
|---|---|
| **Issue** | Harness v14.2.2 (2026-12-14) is a patch, released at agent speed: the copied tools/merge-when-green.mjs regenerates the archive recap in a merge train (B-177, which broke Bricks train #384) and, in an Angular project, tools/check-conventions.mjs skips files git ignores (B-176). This repository is on 14.2.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.2; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: Closed 2026-12-15: #24 merged 2026-12-14 (80d942e) on green CI; main's .harness.json is on 14.2.2 and check-harness matched it until the 14.4.0 reconcile. Superseded by the next reconcile, which check:overlap flagged as alike. 2026-12-14: opened; first step F-014-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-015

**Reconcile Harness 14.2.2 -> 14.4.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: #28 merged 2026-12-15 with every PR check green (1/1); main's .harness.json is at 14.4.0; main CI green on the merge commit 399dd752.

| | |
|---|---|
| **Issue** | Harness v14.3.0 and v14.4.0 (2026-12-15) are agent-speed releases: the Claude Code guard refuses an unbriefed agent, a PR update and a manual merge (B-178, B-179); ci-status and check-freshness read optional mainWorkflows (F-146); merge-when-green reads a conflict again before the PR goes back (B-180); new.mjs skips IDs on unmerged pushed branches, about 5x faster (B-181); check-conventions treats a declared public API as used (B-182). This repository is on 14.2.2 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.4.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: #28 merged 2026-12-15 with every PR check green (1/1); main's .harness.json is at 14.4.0; main CI green on the merge commit 399dd752. 2026-12-15: opened; first step F-015-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

## Closed 2026-12-16

### B-001

**MCP server reads a stdin line of any length**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: PR #31 and #33 merged, main CI green on ea16ee5; server.test.ts across the stdio process.

| | |
|---|---|
| **Issue** | projects/clay-mcp/src/server.ts reads JSON-RPC lines through readline with no length limit, so one huge line from a client is held in memory whole before JSON.parse (seen in the review of PR #31; pre-existing since F-001-T03) |
| **Reproduce** | Write one line of several hundred MB to the server's stdin: memory grows with the line |
| **Check** | A line over a set limit is answered with a JSON-RPC error and dropped, with a test across the stdio process |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: PR #31 and #33 merged, main CI green on ea16ee5; server.test.ts across the stdio process. 2026-12-15: opened; first step B-001-T01. 2026-12-15: B-001-T01 implemented on branch queue/cl-1215 (queue CL, PR #33): stdin lines over 1 MiB are answered with -32600 and dropped without being held.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-001

**Page spec and mocks: a page written as Bricks parts with invented data, rendered, edited by agents and compared with the built page**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: PRs #6 #10 #13 #15 #16 #25 #26 #27 #31 #33 #35 #37 merged, main CI green on ea16ee5; every step closed with tests and axe in CI.

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: before a page is built there is no mock to agree on. Clay describes a page as Bricks parts with invented data, renders it as a real interactive page, lets agents read and edit it through validated operations, and compares the built page with its mock. |
| **Reproduce** | There is no spec format, renderer, MCP server or compare view in this repository yet (only the empty `@voidbrain/clay` library). |
| **Check** | A documented spec format and file layout saved in Git; a spec renders as an interactive Bricks page with invented data; an MCP server (Node 24 TypeScript) reads and edits specs and boards only through validated operations; a live page screenshot shows beside or over its mock with a fade slider, before and after a build. Tests committed with each step; axe clean on rendered pages. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: PRs #6 #10 #13 #15 #16 #25 #26 #27 #31 #33 #35 #37 merged, main CI green on ea16ee5; every step closed with tests and axe in CI. 2026-12-10: planned from the owner's chat ("Clay, capital, 🗿, public"); nothing started. Bricks first: any generic part (board surface, handles, snapping) starts in 🧱 Bricks; Clay composes them. 2026-12-13, usable path (owner ~21:45: "how long to clay usable since practically not yet started?"). "Usable" = an agent drafts a mock from a brief and the owner sees it rendered with real 🧱 Bricks parts and compares it with the built page. Steps in order, agent hours (estimated at agent speed, not a measurement): 1. F-007-T01 brief format, Clay asks only for what is missing: 3 h 2. F-001-T01 confirm CI and close (implemented): 0.25 h 3. F-001-T02 renderer: spec to live Bricks parts, the @voidbrain/bricks dependency, unit tests: 4 h 4. F-001-T05 open a mock from a path, in its theme and sizes; Playwright with axe in CI: 3 h 5. F-001-T03 MCP server, page specs only (the agent drafts through it): 4 h 6. 🧱 Bricks:F-052-T01 bx-mock-compare beside, F-052-T02 overlay with the fade slider, and their Bricks release: 4 h 7. F-001-T04 compare: capture the live page, feed the mock and the capture to bx-mock-compare: 3 h Total 21.25 agent hours. Calendar, one agent queue on this path alone, about 6 agent hours a day, weekends counted, from 2026-12-14: usable on **2026-12-17**. Every day the queue spends elsewhere moves it by a day; if 🧱 Bricks:F-052-T01 lands first through 𖣂 NERV:F-181-T34, subtract 2 h. Next after it for 🏗️ Blueprints: 🧱 Bricks:F-053 Blueprint theme (7 h) and F-008 (the blueprint page mock, 2.25 h): a mock to approve about 2026-12-19. 2026-12-13 ~22:00, the owner's first real use joins the usable path (owner: "when Clay is working, I want to create a schema of the NERV ecosystem"): after step 7, 8. 🧱 Bricks:F-054-T01 resize and text labels (3 h), F-054-T02 project card (2 h), F-054-T03 arrow styles and side snapping (3 h), F-054-T04 spread arrow ends and the Bricks release (2 h): 10 h 9. F-002-T01 board on Bricks' board surface, saved as files: 4 h 10. F-002-T05 ecosystem schema board, project cards from the solution list: 2 h Total with the schema 37.25 agent hours. Same queue and pace: the ecosystem schema board ready for the owner on **2026-12-20**; then 🧱 Bricks:F-053 Blueprint theme (7 h) and F-008 (2.25 h): the blueprint page mock about 2026-12-21. 2026-12-13 ~22:30, editor parts (owner via the coordinator: tool palette, floating panel, Bricks parts panel, style switcher). Where each goes, same queue and pace (cumulative agent hours from 2026-12-14): - Usable core, steps 1 to 7: 21.25 h, **2026-12-17** (unchanged: an agent drafts through the MCP server, so no editing chrome is needed to reach it). - Ecosystem schema, steps 8 to 10: 37.25 h, **2026-12-20** (the board's own add, connect and label controls draw it; the tool palette is comfort, not a need). - Style switcher next, 🧱 Bricks:F-056-T03 bx-theme-switch (1.5 h; Bricks has only the catalogue's own selects) and F-001-T06 (1.5 h): 40.25 h, **2026-12-20**. Before the Blueprint mock, because reviewing one mock in Simple, dark and Blueprint is what it is for. - Blueprint theme and mock, 🧱 Bricks:F-053 (7 h) and F-008 (2.25 h): 49.5 h, **2026-12-22**. - Drawing by hand, later: 🧱 Bricks:F-056-T01 bx-floating-panel (2.5 h), F-002-T02 parts panel in it (5 h, the existing palette extended, not a second one), 🧱 Bricks:F-056-T02 bx-tool-palette (2.5 h), 🧱 Bricks:F-054-T05 ellipse, line and lasso (3 h), F-002-T06 tools wired to the board (2.5 h): 65 h, **2026-12-24**. 🗺️ OpenBando:F-059-T01 (2 h, its own queue) replaces its app-panel once bx-floating-panel is released.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### F-013

**Reconcile Harness 14.1.0 -> 14.2.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: PR merged earlier, step closed, main CI green.

| | |
|---|---|
| **Issue** | Harness v14.2.0 (2026-12-14) is a minor: the copied docs/agents/skills.md gains "Adopted external skills" (modern-web-guidance pinned to 1.0.4, telemetry off) and tools/behaviour.mjs a grader fix. This repository is on 14.1.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: PR merged earlier, step closed, main CI green. 2026-12-14: opened; first step F-013-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-016

**Reconcile Harness 14.4.0 -> 14.5.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: PR #29 merged, step closed, main CI green.

| | |
|---|---|
| **Issue** | Harness v14.5.0 (2026-12-15) is a minor released at agent speed: agent lanes free their installs (parallel-work.md "Free the lane's disk", the brief rule in tools/new.mjs), a new tools/worktree-sweep.mjs (npm run worktree:sweep; --check-disk is the free-disk guard), tools/install-deps.mjs refuses below disk.minFreeGB of free disk, and tools/check-freshness.mjs lists other worktrees holding installs (F-147). This repository is on 14.4.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: PR #29 merged, step closed, main CI green. 2026-12-15: opened; first step F-016-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-017

**Reconcile Harness 14.5.0 -> 14.5.1**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: PR #30 merged, step closed, main CI green.

| | |
|---|---|
| **Issue** | Harness v14.5.1 (2026-12-15) is a patch released at agent speed: the lander (tools/merge-when-green.mjs) lands ready PRs within ten rounds even while other listed PRs keep getting new heads, and docs/agents/parallel-work-landing.md says so (B-184). This repository is on 14.5.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.1; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: PR #30 merged, step closed, main CI green. 2026-12-15: opened; first step F-017-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-018

**Reconcile Harness 14.5.1 -> 14.5.2**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: PR #32 merged, step closed, main CI green.

| | |
|---|---|
| **Issue** | Harness v14.5.2 (2026-12-15) is a patch released at agent speed: 15 copied tools (archive-recap, backlog-dependencies, backlog-queue, check-audits, code-map, friction, maintenance, new, overlap, reconcile-preview, task-claims, usage-launch, verification, work-items, work-usage) compared import.meta.url with argv[1] without realpath, so started through a symlinked path they printed nothing and exited 0; they now compare real paths (B-186). This repository is on 14.5.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.2; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: PR #32 merged, step closed, main CI green. 2026-12-15: opened; first step F-018-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-019

**Reconcile Harness 14.5.2 -> 14.8.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: PR #41 merged, main CI green on a8b3a79; check-harness --strict matches v14.8.0.

| | |
|---|---|
| **Issue** | Harness v14.8.0 (2026-12-16) is out; this repository is on 14.5.2. Between them: 14.5.3/14.5.4 (git and gh reads over 1 MiB, B-188), 14.6.0 (record notes and style guide entries one file each, B-189), 14.6.1 (lander gate rerun, B-191), 14.7.0 (a newer PR push cancels its older CI run, F-149-T02) and 14.8.0 (records-json.md split, live-index record numbers, F-150-T01) |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted files to reconcile |
| **Check** | check-harness --strict matches v14.8.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: PR #41 merged, main CI green on a8b3a79; check-harness --strict matches v14.8.0. 2026-12-16: opened; first step F-019-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### F-007

**A mock starts from a brief: what exists, what it must hold, where it is saved**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-007-T01), each with its own dated evidence; PRs #9, #25, merged on green CI.

| | |
|---|---|
| **Issue** | Owner 2026-12-13 in chat, after 𖣂 NERV's River was built for three days without matching its approved mock: 'clay needs context of already existing' and 'ok clay context. but for nerv ecosystem and external. page to mock can already exist, can not. inspiration folders and links? notes, element to be included, text description? yes? what else'. Today a Clay mock has no defined inputs, so it can drift from what can be built and from what the owner asked. |
| **Reproduce** | Ask Clay for a mock of a page: nothing tells it whether the page exists, which design system and theme apply, what must be on it, which mocks were already approved, or where the result is saved |
| **Check** | Every mock starts from a brief, saved beside the mock, with: the target (a 𖣂 NERV-ecosystem project or an external one; an existing page, with its URL or a screenshot taken at the start, or a new page); the design system (🧱 Bricks parts and the project's style guide, tokens and theme, or for an external project its brand or style guide, or none); mocks already approved for nearby screens; inspiration folders and links (kept as links or files by hash, never copied into Clay's public repository); notes and a text description (goal, who uses it, the main task); elements and data that must be included (with a sample data shape, invented data only) and what must be avoided; sizes (for example 1440 px and 390 px), themes, languages and states (empty, loading, error, many items); accessibility needs; and how the owner will judge it (the zones to compare). Clay asks only for what is missing. The mock and its brief are saved in the target project's repository (docs/design/<feature>/, named by the feature record's mock field, 🦺 Harness:F-145), or for an external project in a private folder the owner names, never in Clay's repository |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-007-T01), each with its own dated evidence; PRs #9, #25, merged on green CI. 2026-12-13: opened; first step F-007-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

<a id="archive-week-2026-12-21"></a>
## Closed 2026-12-21

### F-020

**Harness 14.9.0 reconcile**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-21: Closed 2026-12-21 (closing sweep): PR #45 merged 2026-12-20 on green CI; check-harness --strict matches v14.9.0 on main 2026-12-21; main CI 8 of 8 green since 2026-12-16.

| | |
|---|---|
| **Issue** | Harness v14.9.0 (2026-12-20) is a minor: check:conventions names a shared import the entity registry misses (nothing runs without docs/entities.json), the lander lands records-only PRs in their own trains, fork PRs never join a train, and the backlog pages state the F-154-T01 closing rule; it also carries 14.8.2 (check:conventions token-source list, rule-load, the worktree-sweep exception to the ask-first deletion rule, later-checks area). This repository is on 14.8.1 |
| **Reproduce** | node tools/reconcile-preview.mjs --template=<template clone> lists 13 copied files to update and 12 adapted pages to reconcile |
| **Check** | check-harness --strict matches v14.9.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-21: Closed 2026-12-21 (closing sweep): PR #45 merged 2026-12-20 on green CI; check-harness --strict matches v14.9.0 on main 2026-12-21; main CI 8 of 8 green since 2026-12-16. 2026-12-20: opened; first step F-020-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-20 |
| Verification | Pending |
| Reviewed | 2026-12-20 |

</details>

---

## Closed 2026-12-22

### B-003

**clay:compare loses the live screenshot and then always fails after one failed run**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #54 and #58 merged, both reviewed APPROVE; main a6dc3cc CI green with the compare failure tests.

| | |
|---|---|
| **Issue** | Found by the 2026-12-20 full audit (docs/audits/2026-12-20-full.md, finding A2). captureCompare (projects/clay-app/cli/capture.ts) renames each after-<width>.png to before-<width>.png before it starts the server and the browser, and writes compare.json only at the end. When a run fails in between (port in use, browser launch, the built page unreachable), the last live screenshot is already renamed and compare.json still names after-<width>.png, so every later run with the same --url throws ENOENT on that rename until the folder is cleared by hand |
| **Reproduce** | Folder with compare.json for url U and after-1440.png; captureCompare with U while port 4399 is taken: EADDRINUSE, after-1440.png gone, compare.json still names it; captureCompare again on a free port: ENOENT rename after-1440.png -> before-1440.png (probe run on 23232090) |
| **Check** | A failed run leaves the compare folder as it was (or a later run recovers); a test for a run that fails after the rotation and a following run that succeeds |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #54 and #58 merged, both reviewed APPROVE; main a6dc3cc CI green with the compare failure tests. 2026-12-20: opened; first step B-003-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-20 |
| Verification | 2026-12-22: CI on main a6dc3cc runs e2e/compare.spec.mts (failed run, mid-capture, renaming, manifest) |
| Reviewed | 2026-12-20 |

</details>

---

### B-004

**css-what moderate advisories in the Angular build chain**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #52 and #57 merged; css-what 8.1.0 on main; npm audit 0 vulnerabilities on 2026-12-22; main a6dc3cc CI green.

| | |
|---|---|
| **Issue** | Found by the 2026-12-20 full audit (docs/audits/2026-12-20-full.md, finding A6). npm audit reports css-what 8.0.0 (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff, moderate), pulled in by @angular/build 22.3.0 through beasties; dev and build only, nothing in production dependencies (npm run deps:audit passes), and a fix is available through npm audit fix. Dependabot here updates GitHub Actions only, so npm advisories are not raised as PRs |
| **Reproduce** | npm audit on 23232090: 1 moderate severity vulnerability (css-what) |
| **Check** | npm audit reports no css-what advisory; npm ci, build, build:app and the tests pass on the updated lockfile |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #52 and #57 merged; css-what 8.1.0 on main; npm audit 0 vulnerabilities on 2026-12-22; main a6dc3cc CI green. 2026-12-20: opened; first step B-004-T01. 2026-12-21 (B-004-T02): No test: a lockfile-only advisory fix has no code to test; manual check: npm audit before #52 reported css-what 8.0.0 and after it 0 vulnerabilities; CI runs npm run deps:audit (.github/workflows/ci.yml:37) for production dependencies.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-20 |
| Verification | 2026-12-22: npm audit --package-lock-only on main a6dc3cc: 0 vulnerabilities; CI build, build:app and tests green |
| Reviewed | 2026-12-20 |

</details>

---

## Closed 2026-12-23

### B-006

**The agent's change can hide characters the owner cannot see**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: its steps are closed, their PRs merged on green CI.

| | |
|---|---|
| **Issue** | Found in the review of #69. In the diff a zero-width character shows as two equal lines, and a direction mark can make moc.live read as evil.com, so the owner approves what the page does not show. |
| **Reproduce** | Give clay-agent-prompt a change that adds U+200B to a label, or puts U+202E before moc.live. |
| **Check** | The diff and the shown mock write such characters as codes, [U+202E]; Italian accents and emoji stay as they are. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: its steps are closed, their PRs merged on green CI. 2026-12-22: opened; first step B-006-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-008

**README says which uses of Clay are planned and that it is not on npm**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: its steps are closed, their PRs merged on green CI.

| | |
|---|---|
| **Issue** | README.md says NERV uses Clay (NERV F-175-T04 is planned) and that Clay ships as @voidbrain/clay (not on npm), and lists four themes for clay:open although it takes every Bricks theme. |
| **Reproduce** | Read README.md beside the code, npm and the step records on origin/main (2026-12-23); npm view @voidbrain/clay answers 404. |
| **Check** | The three sentences match npm, NERV's step and projects/clay-app/cli/server.ts. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: its steps are closed, their PRs merged on green CI. 2026-12-22: opened; first step B-008-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-023

**Reconcile 🦺 Harness 14.9.0 to 14.13.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: its steps are closed, their PRs merged on green CI.

| | |
|---|---|
| **Issue** | 🦺 Harness 14.13.0 is out: a safer lander and sweep, claims recovered before they expire, records-only PRs that skip the heavy CI steps. Clay is on 14.9.0. |
| **Reproduce** | npm run check:freshness lists the template files changed since v14.9.0. |
| **Check** | check-harness --strict matches v14.13.0: every copied file byte-identical with the tag, adapted files carry the template diff with every project line kept; checks and CI green. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: its steps are closed, their PRs merged on green CI. 2026-12-22: opened; first step F-023-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-021

**A PR that changes only records skips the heavy CI steps**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: its step is closed; CI runs of both kinds.

| | |
|---|---|
| **Issue** | CI runs every step on every PR (1.6 min, 1 job, median of eight runs on 2026-12-22), also when only records changed: the verification planner is off here. Owner 2026-12-22 in chat, about running only the tests a change needs: "shouldnt have been already ??", then "on on all". |
| **Reproduce** | Open a PR that changes only docs/work/**: every test step runs. |
| **Check** | A records-only PR skips the heavy steps, says so in the job summary and still reports every check under its own name; any other change, a train, a push to main and a failed plan run everything. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: its step is closed; CI runs of both kinds. 2026-12-22: opened; first step F-021-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

<a id="archive-week-2026-12-28"></a>
## Closed 2026-12-28

### B-009

**Agent rules describe the project as it is on main**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-28: B-009-T01 closed: #79.

| | |
|---|---|
| **Issue** | AGENTS.md says main has no branch protection and the public API is empty until F-001; areas.md waits for a browser suite that exists; two comments leave out the clay-mcp and clay-app tests, and two rules are written twice. |
| **Reproduce** | Read the lines named in the Issue at the commit before this fix, against the files, scripts, records and GitHub settings they describe (prompt audit, 2026-12-23). |
| **Check** | Each of these lines matches main and GitHub's branch protection; each repeated rule stands once. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: B-009-T01 closed: #79. 2026-12-23: opened; first step B-009-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | 2026-12-28, by a reader who did not build it, on main f34c21f: the branch protection line matches GitHub (check is required), the public API line names the file, the test and typecheck comments match package.json. |
| Reviewed | 2026-12-23 |

</details>

---

### B-010

**Clay does not open the Blueprint wiring drawing: it cannot draw a wiring board or a board card**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-28: B-010-T01 closed: #84.

| | |
|---|---|
| **Issue** | Owner, 2026-12-25 in chat: 'This spec cannot render ... parts[2].part: Clay cannot render "bx-wiring-board" yet'. The registry of parts in projects/clay/src/render/registry.ts lacks both, though the Bricks version Clay uses has them |
| **Reproduce** | Open Blueprints docs/design/wiring/wiring-and-top-view-1440.page.json in Clay |
| **Check** | The drawing opens with its wiring and its top view; a spec test covers both parts |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: B-010-T01 closed: #84. 2026-12-25: opened; first step B-010-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-25 |
| Verification | 2026-12-28, by a reader who did not build it, on main f34c21f: with Bricks 0.41.0 the renderer's specs pass and draw both parts; every part of Blueprints' wiring-and-top-view pages at 1440 and 390 px is in the registry. |
| Reviewed | 2026-12-25 |

</details>

---

## Closed 2026-12-30

### B-005

**Two edits of an open board at once: the last save drops the other one**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: e2e/board-together.spec.mts, projects/clay-app/test/board-edit.test.ts. B-005-T01: e2e/board-together.spec.mts:46, :54 and :61 (two size frames, the page and edit_board, an item that is gone) and projects/clay-app/test/board-edit.test.ts:39 and :49, green in main run 52655648865 (d2ff18a1).

| | |
|---|---|
| **Issue** | Owner 2026-12-22 in chat: "clay board is only for human, in nerv will be too + agent chat to work together?". A person draws in `clay:open` while an agent edits the same file through the MCP server, and the last save silently drops the other's edit. The same happens between two size frames of one page (audit 2026-12-20, A3 and AUD-P1). |
| **Reproduce** | Read from the code, not run: open a board with `npm run clay:open`, change it with `edit_board`, then move a box in the page. The page saves its whole copy, loaded before the agent's edit, and the agent's edit is gone from the file. |
| **Check** | B-005-T01: two edits at once, from two frames or from the page and the MCP server, are both in the file; an edit that no longer applies is refused with its reason. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: e2e/board-together.spec.mts, projects/clay-app/test/board-edit.test.ts. B-005-T01: e2e/board-together.spec.mts:46, :54 and :61 (two size frames, the page and edit_board, an item that is gone) and projects/clay-app/test/board-edit.test.ts:39 and :49, green in main run 52655648865 (d2ff18a1). 2026-12-28: The audit found this by running it (finding C6): after an agent's edit_board the page's next save removes the agent's item, and two saves that end out of order leave the older one. 2026-12-22: opened at the coordinator's request. AUD-P1 offered three options; B-005-T01 takes a fourth, sending the operation instead of the whole board, because it keeps both edits where the others keep one or lock a frame. The owner has not chosen among them. The live view is F-002-T09. 2026-12-26: built on branch `coding/b-005-t01-28487f13`. PR #82, which the batch named for this step, is F-022-T02's and did not change how a board is saved. The page sends one operation per edit; its server and `edit_board` both write through `projects/clay-app/cli/board-edit.ts`, which applies the edit again when the file changed after it was read. Between that last look and the rename there is no lock, so a write by the other process in that instant is still lost. An item or link added in the page gets a random end to its id, because two open copies of a board number their new items alike. Test: `projects/clay-app/test/board-together.test.ts`, `projects/clay-mcp/test/boards.test.ts`, `projects/clay/src/board/clay-board.spec.ts` and `e2e/board-together.spec.mts`, committed before the fix; `projects/clay-app/test/board-edit.test.ts` with it. The Node tests failed before the fix and pass with it. The browser tests and `clay-board.spec.ts` have not run yet: the job's sandbox starts no browser and blocks `ng`, so CI runs them first. 2026-12-29: checked on main, PR #74 and #87 merged. Operation sent, applied to the file as it is, retried when the file changed, refused with its reason: `projects/clay-app/cli/board-edit.ts:19-44`, tested in `projects/clay-app/test/board-together.test.ts` (keeps both edits; refuses an item that is gone; refuses a whole board) and `projects/clay-mcp/test/boards.test.ts`. The failing-first browser tests are in `e2e/board-together.spec.mts` (two size frames; page plus `edit_board`; gone item shown as saved). Still to check: that the browser tests and `clay-board.spec.ts` pass in CI, which this job cannot run or read; the step stays implemented until a person confirms that run.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-26 |

</details>

---

### B-011

**A drawn box without a label, or named after a part Bricks has, becomes a wrong spec**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/clay/src/spec/from-board.spec.ts, projects/clay/src/render/registry.spec.ts. B-011-T01: projects/clay/src/spec/from-board.spec.ts:239-290 and projects/clay/src/render/registry.spec.ts:107, green in main run 52655648865 (d2ff18a1).

| | |
|---|---|
| **Issue** | boardToSpec (projects/clay/src/spec/from-board.ts) looks at five Bricks parts only. A box labelled Calendar, Button, Tabs, Toggle or Avatar becomes a proposed part named bx-calendar, bx-button and so on, with a Bricks record proposal, although Bricks 0.38.0 has these parts and render/registry.ts draws them since F-024-T06. A box without a label becomes a proposal for a part named after its id; a small one (up to 120 x 40) matches a badge with an empty text, the spec is refused, and the whole board gives no spec. clay:sketch writes boxes without a label when the drawing has none. |
| **Reproduce** | Probe on 2928c49 (audit of 2026-12-28, findings C1 and C2): boardToSpec on a board with one 200 x 100 box labelled Calendar gives the part bx-calendar, proposed, and a proposal; on a board with a 60 x 30 box labelled "" beside a table it gives ok: false, parts[0].text: must be 1 to 2000 characters. |
| **Check** | No proposal names a part the Bricks in use has; a box without a label never stops the other boxes from becoming parts, and gets a stated treatment without a proposal; failing tests first |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/clay/src/spec/from-board.spec.ts, projects/clay/src/render/registry.spec.ts. B-011-T01: projects/clay/src/spec/from-board.spec.ts:239-290 and projects/clay/src/render/registry.spec.ts:107, green in main run 52655648865 (d2ff18a1). 2026-12-28: opened; first step B-011-T01. 2026-12-28: B-011-T01 implemented ([#91](https://github.com/voidbrain/clay/pull/91)), failing tests first. A box or ellipse without a label becomes a `bx-card` labelled "Box without a label (w × h)", a group "Group without a label"; neither is proposed. A box named after a part Bricks has keeps that part, shown as a proposed box because the drawing does not give its inputs, with no Bricks proposal. Bricks ships no list of its parts for plain Node, so `spec/bricks-parts.ts` names them and `registry.spec.ts` holds it equal to the registry.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### B-012

**add_part answers a missing or wrong part with an internal error**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/clay-mcp/test/server.test.ts. B-012-T01: projects/clay-mcp/test/server.test.ts:166: a missing or malformed part is refused and the file stays, green in main run 52655648865 (d2ff18a1).

| | |
|---|---|
| **Issue** | A part that is missing or null, or whose children are a number, ends in an internal error (-32603) of the MCP server (projects/clay-mcp/src/operations.ts) instead of a refusal with its reason. The file stays as it was. The same audit found that the server leaves out an argument it does not know and answers the call as done, so a misspelt dryRun writes the file. PR #87 repairs that part for every tool, before the dry run reaches main. |
| **Reproduce** | Probe of the audit of 2026-12-28 (finding C4) on 2928c49: add_part without part, with part: null and with children: 5 each throw a TypeError that the server answers as -32603. |
| **Check** | add_part refuses a part that is missing, null or of the wrong shape with the reason, and the file stays as it was; failing tests first, on page specs. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/clay-mcp/test/server.test.ts. B-012-T01: projects/clay-mcp/test/server.test.ts:166: a missing or malformed part is refused and the file stays, green in main run 52655648865 (d2ff18a1). 2026-12-28: opened; first step B-012-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### B-015

**A drawn box without a label shows as an empty card**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: projects/clay/src/render/spec-renderer.spec.ts. B-015-T01: projects/clay/src/render/spec-renderer.spec.ts:358 asks for the words once as the card's own text, green in main run 52655648865 (d2ff18a1); seen at 1280 and 390 px by its builder (#92).

| | |
|---|---|
| **Issue** | boardToSpec gives a box or ellipse without a label a bx-card whose label is "Box without a label (60 × 30)" (B-011-T01). A card's label is only its accessible name: a screen reader says it, and a sighted reader sees an empty card. |
| **Reproduce** | Turn a board with one box without a label into a page spec and render it: the card has no visible text. |
| **Check** | The words "Box without a label (w × h)" are visible in the card, and a screen reader hears them once; failing tests first; seen at 1280 and 390 px. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: projects/clay/src/render/spec-renderer.spec.ts. B-015-T01: projects/clay/src/render/spec-renderer.spec.ts:358 asks for the words once as the card's own text, green in main run 52655648865 (d2ff18a1); seen at 1280 and 390 px by its builder (#92). 2026-12-28: opened; first step B-015-T01. 2026-12-28: B-015-T01 implemented ([#92](https://github.com/voidbrain/clay/pull/92)), failing tests first. The words are now the text of the card and no longer its label, so every reader gets them once; the card is no named region any more. Seen at 1280 and 390 px. Left as it is: a group and a box that becomes a card by its own label ("Detail panel") still have their name only for a screen reader.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### F-025

**Move Clay to Bricks 0.41.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-025-T01: package.json and the lock are on 0.41.0; registry.spec.ts:95 and :136; the examples were compared before and after at 1440 and 390 px in two themes (#89: the pages are the same pixel for pixel); green in main run 52655648865 (d2ff18a1).

| | |
|---|---|
| **Issue** | Clay is on @voidbrain/bricks 0.38.0; npm has 0.41.0, of 2026-12-23. Four planned steps wait for what it brings: the board's image item (F-002-T07, B-002-T04), the Blueprint theme's report and drawing styles (F-008-T03) and ui-roles.json (F-012-T02). No step moves Clay there. |
| **Reproduce** | npm view @voidbrain/bricks version gives 0.41.0; package.json asks for ^0.38.0, which stays below 0.39 |
| **Check** | package.json and the lock are on 0.41.0; render/registry.ts lists or leaves out each new part (registry.spec.ts); the Breaking entries of 0.39 to 0.41 are read and what touches Clay is done; the examples draw as before at 1440 and 390 px; CI passes |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-025-T01: package.json and the lock are on 0.41.0; registry.spec.ts:95 and :136; the examples were compared before and after at 1440 and 390 px in two themes (#89: the pages are the same pixel for pixel); green in main run 52655648865 (d2ff18a1). 2026-12-28: opened; first step F-025-T01. 2026-12-28 (F-025-T01, implemented): - Only `@voidbrain/bricks` changed in package.json and the lock, and the version the library asks for in projects/clay/package.json. The claim was refused because the step was `planned`, so none is held. - Breaking entries of 0.39 to 0.41: all four are in 0.41.0 (`bx-river` `pastBy`, `allLines` and Zoom, `bx-landing-board` `queues`). Clay sets none of them; it only lists the two parts. - New parts: `bx-landing-board` and `bx-timeline-ticks` are drawn; `bx-dock` is left out, because its panels are templates. `bx-code-view` and `bx-model-viewer` have entry points of their own, which the registry does not cover, as with the terminal. - What touched Clay: a board's colour `legend` and `look` are new. Clay passed neither on, so naming one colour dropped the others; `clay-board` now shows and keeps both, and sends the `legend` operation as it is. The description of `edit_board` does not name `legend` or `remove` yet. - Examples at 1440 and 390 px, Base light and Simple dark, before and after: the pages and the boards at 390 px are the same pixel for pixel; the boards at 1440 px differ in at most 89 pixels by 2 of 255 levels, at button corners. - The mock app's first load grows from 858 kB to 1.02 MB (185 to 221 kB compressed). 2026-12-29 (F-025-T01, verified on main, PR #88 merged): package.json:83, projects/clay/package.json:14 and package-lock.json (resolved 0.41.0) are on 0.41.0; render/registry.ts lists `bx-landing-board` (line 138) and `bx-timeline-ticks` (line 170) and leaves out `bx-dock` with its reason (line 191); the Breaking entries and the examples comparison are recorded above; CI passed on the merged PR. Nothing is left to check.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### F-026

**Reconcile Harness 14.16.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. F-026-T01: .harness.json carries 18.0.1, the newest release; check:maintenance and check:freshness name no harness release today; green in main run 52655648865 (d2ff18a1).

| | |
|---|---|
| **Issue** | check:freshness on 2026-12-28: the project is on Harness 14.14.0, the template on 14.16.0 (21 copied files and AGENTS.md's source changed). |
| **Reproduce** | npm run check:freshness |
| **Check** | check:freshness names no harness release; the reconcile follows docs/agents/maintenance.md; CI passes |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. F-026-T01: .harness.json carries 18.0.1, the newest release; check:maintenance and check:freshness name no harness release today; green in main run 52655648865 (d2ff18a1). 2026-12-28: opened; first step F-026-T01. 2026-12-29: main is on Harness 16.0.1 (F-023-T03 in PR #104, F-023-T05 in PR #110), past the 14.16.0 this record asks for. F-026-T01 names the checks that remain; they need the template's release tags and gh.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---

### F-006

**Trace view: page spec and mock for a run's steps as a tree and a waterfall**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: superseded by bricks:F-050, which drew the draft page itself (bricks PR #787); what this record added moved into bricks:F-050-T01.

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, after reading Agno AgentOS (docs.agno.com/agent-os): "Their trace view ... the trace view, a draft before? ... using Clay?". NERV will show each coding job and Misato turn as a trace (nerv:F-211), drawn by a new 🧱 Bricks part (bricks:F-050); the owner wants the view drafted in Clay first |
| **Reproduce** | No page spec or mock exists for the trace view |
| **Check** | A page spec under examples/pages (validatePageSpec passes) and a mock at 1440 and 390 px: nested steps (planner, tools, model calls, child processes) on a time axis, model, tokens in and out, duration, the slowest step marked, a step's detail; which Bricks parts exist and the one to propose (bx-trace); invented data; the owner reviews the mock before Bricks builds |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: superseded by bricks:F-050, which drew the draft page itself (bricks PR #787); what this record added moved into bricks:F-050-T01. 2026-12-11: opened; first step F-006-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### F-008

**Draft 🏗️ Blueprints' blueprint page in Clay, in Bricks' Blueprint theme**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: the brief, the page spec and the approved mock are done (F-008-T01, F-008-T02); the Blueprint theme is shown on the built page by blueprints:F-004-T05, which took F-008-T03 over.

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~21:45 in chat: 'use clay to draft blueprints?' and 'blueprint style like paper, report, typewriter, technical drawings'. 🏗️ Blueprints:F-004-T01 builds the blueprint page with no mock to agree on first; Clay has no draft of it. |
| **Reproduce** | Look for a brief, page spec or mock of the blueprint page in Clay's examples or in 🏗️ Blueprints' docs/design/: none |
| **Check** | A brief (F-007-T01) and a page spec for the blueprint page (BOM rows, Markdown notes, drop zone and preview slot, the board slot of F-002-T04), with invented data, rendered by F-001-T05 in 🧱 Bricks' Blueprint theme (bricks:F-053) light and dark at 1440 and 390 px; saved in 🏗️ Blueprints' repository under docs/design/F-004/ (never in Clay's); the owner approves it before 🏗️ Blueprints:F-004-T01 is built and compares the built page with it (F-001-T04) |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: the brief, the page spec and the approved mock are done (F-008-T01, F-008-T02); the Blueprint theme is shown on the built page by blueprints:F-004-T05, which took F-008-T03 over. 2026-12-13: opened; first step F-008-T01. 2026-12-15: F-008-T01 implemented (Clay PR #39, 🏗️ Blueprints PR voidbrain/Blueprints#63): brief and page spec in Blueprints' docs/design/F-004/, rendered in Bricks' base theme because bricks:F-053-T02 (Blueprint theme) is still planned; F-008-T03 renders it in the Blueprint theme once Bricks publishes it. Next: the owner opens and approves the mock (F-008-T02). 2026-12-16: F-008-T02 closed: owner ~00:15 "blueprint draft ok" (the base-theme mock, from its screenshots). Next: F-008-T03, the Blueprint theme render, after bricks:F-053-T02.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### F-012

**Reconcile Harness v14.1.0 (hand-built UI baseline)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: the UI baseline and its reconcile record are on main and check:conventions holds them in CI; Harness 14.1.0 is long passed (18.0.1).

| | |
|---|---|
| **Issue** | Harness v14.1.0 (2026-12-14) is a minor: check:conventions can report hand-built UI the shared library's role map lists (conventions.uiRoles) and hold it to docs/ui-baseline.json, which every reconcile lowers; copied tools and procedure pages changed (procedure pages split by trigger, work:close outcome fix). This repository is on 14.0.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness --strict matches v14.1.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: the UI baseline and its reconcile record are on main and check:conventions holds them in CI; Harness 14.1.0 is long passed (18.0.1). 2026-12-14: opened; first step F-012-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

## Closed 2026-12-31

### B-002

**boardToSpec turns text labels and project cards into proposed Bricks parts**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-31: every step is closed; each kind of board item has its stated treatment and its test. Test: projects/clay/src/spec/from-board.spec.ts.

| | |
|---|---|
| **Issue** | Found by the 2026-12-20 full audit (docs/audits/2026-12-20-full.md, finding A1). Clay's boards are on Bricks' board surface version 2 since F-002-T05, which adds free text labels (kind text) and project cards (kind project); boardToSpec (projects/clay/src/spec/from-board.ts) leaves out only sticky notes, so every text label and project card is scored as a drawn box: one with no part word in its label becomes a proposed part (bx-<label>) and a Bricks record proposal for the owner, although F-003-T01's acceptance covers boxes and groups only. Bricks 0.35.0 adds ellipse and line items, which would go the same way once Clay moves to it (F-002-T08) |
| **Reproduce** | A valid board with { kind: 'text', label: 'Settings' } and { kind: 'project', label: 'Relay' }: boardToSpec returns parts bx-settings and bx-relay, both proposed, and two Bricks proposals (probe run on 23232090) |
| **Check** | boardToSpec writes no proposed part and no Bricks proposal for a text label or a project card (each kind gets a stated treatment: left out, or mapped to a named Bricks part); a test with invented version 2 boards covers each item kind |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-31: every step is closed; each kind of board item has its stated treatment and its test. Test: projects/clay/src/spec/from-board.spec.ts. 2026-12-20: opened; first step B-002-T01. 2026-12-21: decision for the owner (B-002-T02). Since #53, boardToSpec leaves the Bricks 0.35.0 ellipse and line items out of the spec; a review notes a drawn ellipse often means an avatar or a round button, and leaving it out writes no part and no proposal. Options: a, leave both out as now; b, score an ellipse like a box (nearest part or a proposal) and leave a line out; c, another treatment the owner names. 2026-12-21: owner answered B-002-T02 in chat, "dunno try b": an ellipse is scored like a box and a line stays out, as a trial cheap to undo (B-002-T03). 2026-12-22: B-002-T01 and B-002-T03 closed; B-002 stays open for B-002-T04 (the image kind, after bricks:F-080-T01).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-20 |
| Verification | Pending |
| Reviewed | 2026-12-20 |

</details>

---

### F-024

**A mock the owner can judge in Clay: remarks, an approval, versions side by side and the built panel**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-31: every step is closed: a remark, versions side by side, an approval and the comparison with a built panel each have their page and browser test (e2e/remarks, open, approval and compare), green on the tree of main (run 52923888307).

| | |
|---|---|
| **Issue** | Owner 2026-12-23 in chat, about mocks: "time to start saving them in clay?". The first is 𖣂 NERV's host usage panel (nerv:F-215-T03; docs/design/F-215/host-usage.page.json on its branch feat/f-215-t03-host-panel, not on main yet). Making it showed what the owner cannot do yet on an open mock. |
| **Reproduce** | Open a page spec with npm run clay:open on main 2d79945: a spec draws only the 6 parts in render/registry.ts, always at the full width of the frame; the page has no place for a remark or an approval and shows one version of one file; clay:compare opens only an address that needs no sign-in and takes the whole page. |
| **Check** | The owner opens a mock, writes a remark on a part, sees two versions side by side and approves one, and later compares the built panel with it, without leaving Clay. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-31: every step is closed: a remark, versions side by side, an approval and the comparison with a built panel each have their page and browser test (e2e/remarks, open, approval and compare), green on the tree of main (run 52923888307). 2026-12-30: 2026-12-30, F-024-T02 in #103: the approval of F-024-T03 is one file for a page and a board of one name (<id>.approval.json), where the remarks have one each. The hash in it keeps a wrong approval from showing, but approving one of the two takes the other's approval away. Also seen there, not changed: when the mock changed since it was shown, "Approve this version" is refused and the page then reads the new version. Pressed once more without a reload, the button approves that new version, which the owner has not seen. Both are F-024-T12. 2026-12-23: opened; first step F-024-T01. 2026-12-27: F-024-T06 to T10 implemented in one PR, evidence in each step; examples/pages/relay-panel.page.json uses all of it. The size and the space of a mock change for every spec with more than one top part (16 px per part): a comparison with a screenshot taken before shows it.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-014

**An advisory for domutils in the build chain**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-31: Closed 2026-12-31. No test: only the list of known advisories shows it. Proof seen: 2026-12-31, npm audit of main's lock names nothing and GitHub shows no open alert (Clay, after #123). Looked for elsewhere: open Dependabot alerts of 3 projects (NERV, openbando, Clay), 2 more found, both with an update that is landing. Kept away by: the check of Dependabot's alerts, which opens an update for each advisory.

| | |
|---|---|
| **Issue** | npm audit names one package, domutils 4.0.2, through @angular/build and beasties. Clay uses it only when it builds, on its own pages; the production dependencies have no finding. |
| **Reproduce** | npm audit on 2928c49 (audit of 2026-12-28, finding C9) |
| **Check** | npm audit names nothing; the lock changes only for domutils and what needs it; CI passes |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-31: Closed 2026-12-31. No test: only the list of known advisories shows it. Proof seen: 2026-12-31, npm audit of main's lock names nothing and GitHub shows no open alert (Clay, after #123). Looked for elsewhere: open Dependabot alerts of 3 projects (NERV, openbando, Clay), 2 more found, both with an update that is landing. Kept away by: the check of Dependabot's alerts, which opens an update for each advisory. 2026-12-28: opened; first step B-014-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---
