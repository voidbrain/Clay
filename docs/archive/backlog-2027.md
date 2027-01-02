# Closed backlog — 2027

Closed records, moved from the [active backlog](../BACKLOG.md) with their full history. Dated evidence, not current status.

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-28 – 2027-01-03](#archive-week-2026-12-28) | 0 | 1 |
<!-- archive-recap:end -->

<a id="archive-week-2026-12-28"></a>
## Closed 2027-01-02

### B-016

**Three small gaps of the audit of 2026-12-28**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2027-01-02: PR #117 repaired the lists and the comparison; maintenance.yml reads Node >=24 from engines in package.json. Test: projects/clay-mcp/test/server.test.ts, projects/clay-app/test/capture.test.ts. Proof seen: 2027-01-02, both tests on main; maintenance.yml takes its Node version from engines (>=24). Looked for elsewhere: 1 found, the same id-mismatch test in projects/clay-mcp/test/boards.test.ts. Kept away by: check:conventions and the tests run in CI (check job).

| | |
|---|---|
| **Issue** | Three small gaps of the audit of 2026-12-28: finding C10 of docs/audits/2026-12-28-full.md. |
| **Reproduce** | Read the finding and look at the place it names. |
| **Check** | Mismatched ids are not listed as readable; an invalid spec is not compared; maintenance runs on Node 24; failing tests first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2027-01-02: PR #117 repaired the lists and the comparison; maintenance.yml reads Node >=24 from engines in package.json. 2027-01-02: 2027-01-02: verified on main: PR #117 repaired the lists and the comparison (tests in projects/clay-mcp/test/server.test.ts and projects/clay-app/test/capture.test.ts); maintenance.yml takes its Node version from engines in package.json (>=24), so it runs on Node 24. Every acceptance item is met. Nothing is left to check. 2026-12-29: opened from the outcomes of the audit; first step B-016-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-29 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---
