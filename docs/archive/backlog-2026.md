# Closed backlog — 2026

Closed records, moved from the [active backlog](../BACKLOG.md) with their full history. Dated evidence, not current status.

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-28 – 2027-01-03](#archive-week-2026-12-28) | 0 | 2 |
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
