# <a id="top"></a>🗿 Clay backlog

Current work ledger, reviewed 28 December 2026 against main `f34c21f`. #94, records only: B-009 and B-010 archived; their steps were closed already, and each check was read again on main by a reader who built none of it.
Generated from [record sources](work/records) and [steps](work/tasks) by `npm run work:build`: edit those, not this file. [Rules](BACKLOG-RULES.md) · [Archive](archive/README.md) · [Reconciliation log](archive/reconciliation-2026.md) · [Reading the records](#how-to-use-this-file).

<!-- totals:start -->
**Remaining effort:** 23.5 h across 15 open steps of 6 features and 2 other records. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, in work-queue order. Steps: `effort` = remaining agent time (🟢 up to 1 h · 🟡 4 h · 🔴 8 h · 🟣 more); `h` = agent hours, owner time apart; a step status is not the record's acceptance.

### <a id="f-022"></a>[✨ F-022](#top)

**Clay runs as an installed app on the Mac, and its first page lists the boards**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-022-T01 — First page: the boards and mocks of the owner's folders, each opens (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-22 in chat: "on nerv or standalone a dashboard to open apps? even run if npm not running?", then "launcher ok". NERV plans one Apps page (nerv:F-265) that starts, stops and opens each app without a terminal. Today `npm run clay:open -- <file>` builds in the checkout and serves that one file until Ctrl-C. |
| **Reproduce** | Without a terminal, open http://127.0.0.1:4310: nothing answers. With one, only the file named at the start opens. |
| **Check** | One command installs a built copy outside the checkout; it starts and stops without npm, answers with its name, version and last use, and its first page lists the boards and mocks of the folders the owner named; an edit is saved to its own file as today. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-022-t01"></a>F-022-T01 — First page: the boards and mocks of the owner's folders, each opens | 1.5 h | 0 h | 0.25 h | Planned | app | [PR #72](https://github.com/voidbrain/Clay/pull/72) recorded; [PR #81](https://github.com/voidbrain/Clay/pull/81) recorded; [PR #121](https://github.com/voidbrain/Clay/pull/121) read on main |
| 🟢 Small | **Total** | 4.25 h | 0 h (0 of 3 steps recorded) | 0.25 h | 2 of 3 completed | | |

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
| PR / evidence | Steps: F-022-T01: [PR #72](https://github.com/voidbrain/Clay/pull/72) recorded; [PR #81](https://github.com/voidbrain/Clay/pull/81) recorded; [PR #121](https://github.com/voidbrain/Clay/pull/121) read on main · F-022-T02: [PR #72](https://github.com/voidbrain/Clay/pull/72) recorded; [PR #82](https://github.com/voidbrain/Clay/pull/82) recorded · F-022-T03: [PR #82](https://github.com/voidbrain/Clay/pull/82) recorded; [PR #99](https://github.com/voidbrain/Clay/pull/99) opened by NERV from coding/f-022-t03-a06fa888; [PR #102](https://github.com/voidbrain/Clay/pull/102) closed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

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
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-003-T02 — A photo of a paper sketch becomes a board or a spec through a vision model, evaluated first (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: a mock drawn on the board, or sketched on paper and photographed, should become Bricks parts; when no part fits, Clay proposes a new Bricks part. |
| **Reproduce** | A drawn box stays a box; a paper sketch cannot be brought into Clay. |
| **Check** | A drawn box or group becomes the nearest Bricks part, or Clay writes a 🧱 Bricks record proposal when none fits; a photo of a paper sketch becomes a board or a spec through a vision model, evaluated first. The owner's photo stays private and never enters Git; tests use invented sketches. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-003-t02"></a>F-003-T02 — A photo of a paper sketch becomes a board or a spec through a vision model, evaluated first | 4 h | 0 h | 0.25 h | Planned | bricks-adoption | [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded; [PR #50](https://github.com/voidbrain/Clay/pull/50) owner approval recorded 2026-12-21; [PR #62](https://github.com/voidbrain/Clay/pull/62) set ready after triage; [PR #64](https://github.com/voidbrain/Clay/pull/64) implemented; [PR #68](https://github.com/voidbrain/Clay/pull/68) closing sweep 2026-12-22; [PR #71](https://github.com/voidbrain/Clay/pull/71) no paper sketch: the photo condition removed; [PR #121](https://github.com/voidbrain/Clay/pull/121) read on main |
| 🟢 Small | **Total** | 8 h (2 of 3 steps) | 0 h (0 of 3 steps recorded) | 0.25 h | 2 of 3 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-003-t01"></a>F-003-T01 — A drawn box or group becomes the nearest Bricks part, or a Bricks record proposal when none fits | 4 h | 0 h | Completed | [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded |
| — | <a id="f-003-t03"></a>F-003-T03 — Read a hand-drawn row as one row in boardToSpec, test first | — | 0 h | Completed | [PR #64](https://github.com/voidbrain/Clay/pull/64) recorded (follow-up); [PR #100](https://github.com/voidbrain/Clay/pull/100) built; [PR #121](https://github.com/voidbrain/Clay/pull/121) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-003.md) · [Notes](work/notes/F-003/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-003-T01: [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded · F-003-T02: [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded; [PR #50](https://github.com/voidbrain/Clay/pull/50) owner approval recorded 2026-12-21; [PR #62](https://github.com/voidbrain/Clay/pull/62) set ready after triage; [PR #64](https://github.com/voidbrain/Clay/pull/64) implemented; [PR #68](https://github.com/voidbrain/Clay/pull/68) closing sweep 2026-12-22; [PR #71](https://github.com/voidbrain/Clay/pull/71) no paper sketch: the photo condition removed; [PR #121](https://github.com/voidbrain/Clay/pull/121) read on main · F-003-T03: [PR #64](https://github.com/voidbrain/Clay/pull/64) recorded (follow-up); [PR #100](https://github.com/voidbrain/Clay/pull/100) built; [PR #121](https://github.com/voidbrain/Clay/pull/121) read on main. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-028"></a>[✨ F-028](#top)

**Clay runs on the newest Bricks**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-028-T01 — Bricks goes from 0.41 to 0.42.0 (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Clay is on Bricks 0.41 and its range keeps it there; 0.42.0 is out since 2026-12-31. |
| **Reproduce** | Read @voidbrain/bricks in package.json and projects/clay/package.json. |
| **Check** | Both name 0.42.0, the examples draw as before, and CI passes. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-028-t01"></a>F-028-T01 — Bricks goes from 0.41 to 0.42.0 | — | 0 h | 0 h | Implemented; verification pending | bricks-adoption | [PR #134](https://github.com/voidbrain/Clay/pull/134) recorded; [PR #135](https://github.com/voidbrain/Clay/pull/135) opened by NERV from coding/f-028-t01-416c918f |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-028.md) · [Notes](work/notes/F-028/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-028-T01: [PR #134](https://github.com/voidbrain/Clay/pull/134) recorded; [PR #135](https://github.com/voidbrain/Clay/pull/135) opened by NERV from coding/f-028-t01-416c918f. — |
| Components | — |
| Decisions | — |
| Opened | 2027-01-01 |
| Verification | Pending |
| Reviewed | 2027-01-01 |

</details>

---

### <a id="f-004"></a>[✨ F-004](#top)

**Prompts in Clay: one for Misato (NERV's assistant) and one for Claude (a coding agent), each changing the mock with the owner's approval**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-004-T02 — The Misato prompt edits the open mock or board through the MCP operations (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: like NERV's code page, Clay has two prompts: one for Misato, NERV's assistant, through NERV, and one for Claude, a coding agent run. |
| **Reproduce** | There is no prompt in Clay yet. |
| **Check** | Two prompts designed and written down (who each reaches, what each may change, how the owner approves); the Misato prompt edits the mock through the MCP operations; the Claude prompt runs a coding agent on the mock spec and shows the diff to approve. Tests committed with each step. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-004-t02"></a>F-004-T02 — The Misato prompt edits the open mock or board through the MCP operations | 4 h | 0 h | 3 h | Planned | app | [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded; [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded |
| 🟡 Medium | **Total** | 11 h | 0 h (0 of 4 steps recorded) | 3 h | 3 of 4 completed | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-004-t01"></a>F-004-T01 — Design two prompts like NERV's code page: Misato through NERV and Claude as a coding agent run | 2 h | 0 h | Completed | [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #48](https://github.com/voidbrain/Clay/pull/48) closing sweep 2026-12-21 |
| — | <a id="f-004-t03"></a>F-004-T03 — The Claude prompt runs a coding agent on the mock spec and shows the diff to approve | 4 h | 0 h | Completed | [PR #69](https://github.com/voidbrain/Clay/pull/69) implemented; [PR #121](https://github.com/voidbrain/Clay/pull/121) read on main |
| — | <a id="f-004-t04"></a>F-004-T04 — MCP server: a dry run of operations on a mock or a board returns the result without writing it | 1 h | 0 h | Completed | [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded; [PR #87](https://github.com/voidbrain/Clay/pull/87) recorded; [PR #109](https://github.com/voidbrain/Clay/pull/109) opened by NERV from coding/f-004-t04-9df49a80; [PR #121](https://github.com/voidbrain/Clay/pull/121) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-004.md) · [Notes](work/notes/F-004/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-004-T01: [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #48](https://github.com/voidbrain/Clay/pull/48) closing sweep 2026-12-21 · F-004-T02: [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded; [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded · F-004-T03: [PR #69](https://github.com/voidbrain/Clay/pull/69) implemented; [PR #121](https://github.com/voidbrain/Clay/pull/121) read on main · F-004-T04: [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded; [PR #87](https://github.com/voidbrain/Clay/pull/87) recorded; [PR #109](https://github.com/voidbrain/Clay/pull/109) opened by NERV from coding/f-004-t04-9df49a80; [PR #121](https://github.com/voidbrain/Clay/pull/121) read on main. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-027"></a>[✨ F-027](#top)

**This project follows the harness: releases 18.4.0 to 18.12.1**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-027-T02 — The page check runs: pageCheck and its browser test (Planned).

| | |
|---|---|
| **Issue** | The project is on harness 18.3.0; 18.5.0 is out. The record of the releases before, F-023, is closed. |
| **Reproduce** | Read the version in .harness.json. |
| **Check** | .harness.json names 18.5.0, every copied file is the one of that release, and the checks pass here and in CI. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-027-t02"></a>F-027-T02 — The page check runs: pageCheck and its browser test | — | 0 h | 3 h | Planned | maintenance | — |
| 🟢 Small | <a id="f-027-t04"></a>F-027-T04 — Harness 18.12.0: the tests are looked after in CI, a fact stands in one page, and a record closes with its proof | — | 0 h | 0 h | Implemented; verification pending | maintenance | [PR #138](https://github.com/voidbrain/Clay/pull/138) recorded |
| 🟢 Small | <a id="f-027-t05"></a>F-027-T05 — Harness 18.12.1: the guard also reads a line with its own variables as it stands | — | 0 h | 0 h | Implemented; verification pending | maintenance | [PR #139](https://github.com/voidbrain/Clay/pull/139) recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 5 steps recorded) | 3 h | 2 of 5 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-027-t01"></a>F-027-T01 — Harness 18.4.0 and 18.5.0: dropped errors, fixed waits and names that do not exist are counted, a repair answers eight lines | — | 0 h | Completed | [PR #127](https://github.com/voidbrain/Clay/pull/127) built; [PR #129](https://github.com/voidbrain/Clay/pull/129) read on main |
| — | <a id="f-027-t03"></a>F-027-T03 — Harness 18.6.0: every pull request says what it repairs, check:fast is complete, and the tests run once a week on another day | — | 0 h | Completed | [PR #128](https://github.com/voidbrain/Clay/pull/128) recorded; [PR #129](https://github.com/voidbrain/Clay/pull/129) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-027.md) · [Notes](work/notes/F-027/)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-027-T01: [PR #127](https://github.com/voidbrain/Clay/pull/127) built; [PR #129](https://github.com/voidbrain/Clay/pull/129) read on main · F-027-T03: [PR #128](https://github.com/voidbrain/Clay/pull/128) recorded; [PR #129](https://github.com/voidbrain/Clay/pull/129) read on main · F-027-T04: [PR #138](https://github.com/voidbrain/Clay/pull/138) recorded · F-027-T05: [PR #139](https://github.com/voidbrain/Clay/pull/139) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-31 |
| Verification | Pending |
| Reviewed | 2027-01-02 |

</details>

---

### <a id="f-002"></a>[✨ F-002](#top)

**Drawing board: boxes, notes, arrows, groups, images and Bricks parts on Bricks' board surface, saved as files**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 15.5 h | `bricks:F-054-T09` | — | 🤖 | — | — |

💻 **→** Next: F-002-T03 — Freehand drawing: a rough rectangle snaps to a box (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-10 in chat: mocks start as drawings. Clay needs a board where the owner and agents draw boxes, notes, arrows, groups and images, place Bricks parts, and draw freehand. This moves 𖣂 NERV:F-175-T01 here, one version. |
| **Reproduce** | There is no board in this repository yet; NERV:F-175-T01 planned it inside NERV. |
| **Check** | A board on Bricks' board surface with boxes, notes, arrows, groups and images saved as files in Git; a palette of Bricks parts dragged on, moved and resized; freehand drawing where a rough rectangle snaps to a box. Tests committed with each step; axe clean. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-002-t03"></a>F-002-T03 — Freehand drawing: a rough rectangle snaps to a box | 3 h | 0 h | 3 h | Planned | — | — | app | [PR #35](https://github.com/voidbrain/Clay/pull/35) skipped; [PR #126](https://github.com/voidbrain/Clay/pull/126) its prerequisite in another repository is met |
| 🟡 Medium | <a id="f-002-t06"></a>F-002-T06 — Tool palette wired to the board: select, line, arrow, rectangle, ellipse, text, lasso, pan and zoom | 2.5 h | 0 h | 2.5 h | Planned | — | — | app | [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056; [PR #49](https://github.com/voidbrain/Clay/pull/49) externalMet (repo lane triage 2026-12-21) |
| 🟡 Medium | <a id="f-002-t07"></a>F-002-T07 — Images on the board, once Bricks' board surface has an image item | — | 0 h | 1.5 h | Planned | — | [F-002-T04](#f-002-t04) | app | [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #34](https://github.com/voidbrain/Clay/pull/34) Queue CL2 skip recorded |
| 🟡 Medium | <a id="f-002-t09"></a>F-002-T09 — An open board or mock shows a change made in its file by someone else, without a reload | — | 0 h | 2 h | Planned | — | — | app | [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded |
| 🔴 Large | <a id="f-002-t02"></a>F-002-T02 — A palette of Bricks parts: drag onto the board, move and resize | 5 h | 0 h | 5 h | Planned | `bricks:F-054-T09` | — | app | [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056; [PR #49](https://github.com/voidbrain/Clay/pull/49) externalMet (repo lane triage 2026-12-21); [PR #69](https://github.com/voidbrain/Clay/pull/69) what Bricks lacks, named; [PR #124](https://github.com/voidbrain/Clay/pull/124) read against newer work |
| 🟡 Medium | <a id="f-002-t04"></a>F-002-T04 — A board attached to a blueprint, saved in the blueprint's private folder | 1.5 h | 0 h | 1.5 h | Planned | [F-002-T07](#f-002-t07) | — | app | [PR #3](https://github.com/voidbrain/Clay/pull/3) planned; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded |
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
| PR / evidence | Steps: F-002-T01: [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded · F-002-T02: [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056; [PR #49](https://github.com/voidbrain/Clay/pull/49) externalMet (repo lane triage 2026-12-21); [PR #69](https://github.com/voidbrain/Clay/pull/69) what Bricks lacks, named; [PR #124](https://github.com/voidbrain/Clay/pull/124) read against newer work · F-002-T03: [PR #35](https://github.com/voidbrain/Clay/pull/35) skipped; [PR #126](https://github.com/voidbrain/Clay/pull/126) its prerequisite in another repository is met · F-002-T04: [PR #3](https://github.com/voidbrain/Clay/pull/3) planned; [PR #26](https://github.com/voidbrain/Clay/pull/26) recorded · F-002-T05: [PR #11](https://github.com/voidbrain/Clay/pull/11) recorded; [PR #37](https://github.com/voidbrain/Clay/pull/37) recorded; [PR #38](https://github.com/voidbrain/Clay/pull/38) recorded · F-002-T06: [PR #13](https://github.com/voidbrain/Clay/pull/13) recorded; [PR #15](https://github.com/voidbrain/Clay/pull/15) Bricks ref F-055 to F-056; [PR #49](https://github.com/voidbrain/Clay/pull/49) externalMet (repo lane triage 2026-12-21) · F-002-T07: [PR #25](https://github.com/voidbrain/Clay/pull/25) recorded; [PR #34](https://github.com/voidbrain/Clay/pull/34) Queue CL2 skip recorded · F-002-T08: [PR #47](https://github.com/voidbrain/Clay/pull/47) recorded (full audit 2026-12-20); [PR #49](https://github.com/voidbrain/Clay/pull/49) ready (repo lane triage 2026-12-21); [PR #51](https://github.com/voidbrain/Clay/pull/51) implemented; [PR #68](https://github.com/voidbrain/Clay/pull/68) closing sweep 2026-12-22 · F-002-T09: [PR #74](https://github.com/voidbrain/Clay/pull/74) recorded. — |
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
