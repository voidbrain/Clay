# 🗿 Clay

Mocks and boards before pages are built. A mock is a drawing, also made from a photo of a paper sketch, that becomes 🧱 [Bricks](https://github.com/voidbrain/bricks) parts, or proposes a new Bricks part when none fits; a page is written as a spec of Bricks parts with invented data and rendered for real. Clay is a standalone project; showing its boards and mocks inside 𖣂 NERV and 🏗️ Blueprints is planned. It is an Angular package, `@voidbrain/clay` (the editor and pages, built from Bricks parts; not on npm yet), and an MCP server in Node 24 TypeScript so agents read and edit page specs and boards through validated operations. Boards and mocks are saved as files in Git.

Status: the library holds the page spec format (`validatePageSpec`, version 1), its renderer (`clay-spec-renderer`: a spec as live Bricks parts), the board file format and `clay-board` (a board file on Bricks' board surface), and `boardToSpec` (a board's boxes and groups written as a page spec of the nearest Bricks parts, with a Bricks record proposal for a box no part fits), with invented examples in `examples/`. The MCP server edits page specs and boards, and `npm run clay:open` shows a spec or board in a browser; `npm run clay:sketch` turns a photo of a paper sketch into a board. The plan is in the [backlog](https://github.com/voidbrain/Clay/blob/backlog-views/docs/BACKLOG.md): page spec and mocks (F-001), drawing board (F-002), from drawing to Bricks (F-003), prompts for Misato and Claude (F-004).

## Run it

Node 24 or newer.

```bash
npm ci
npm test            # unit tests (Vitest through ng test clay), then the MCP server's and the mock app's (node --test)
npm run build       # library package in dist/clay
npm run check:fast  # format, lint, type check and the backlog and harness checks
npm run build:app && npm run test:browser   # the browser suite: each example in clay-app, one axe pass per route
```

## MCP server

`projects/clay-mcp/` serves one folder of page specs (`<id>.page.json`) and, when given a second folder, the boards in it (`<id>.board.json`) to an agent over stdio (JSON-RPC, MCP's stdio transport). Page spec tools: `list_specs`, `read_spec`, `create_spec`, `set_page`, `add_part`, `update_part`, `move_part`, `remove_part`; each edit is checked with `validatePageSpec` before the file is written. Board tools: `list_boards`, `read_board`, `create_board`, `edit_board`; `create_board` makes every item and link the agent's and refuses a read-only board; `edit_board` applies 🧱 Bricks' board operations (`add`, `connect`, `move`, `group`, `label`, and on version 2 boards `resize`, `describe`, `arrow`) in order, all or nothing, each attributed to the agent (`by: "agent"`), and refuses a read-only board. Remark tools: `list_remarks` gives the owner's remarks on a page or board ("Open a mock" below) with the mock's version now, and `answer_remark` marks one answered, with a note if you give one; `kind` (`page` or `board`) says which when both have the same id. A refused call returns its reason and leaves the file unchanged. Every tool that writes takes `dryRun: true`: the call is checked as a real one and returns the resulting spec, board or remark, or the same refusal, and nothing is written. An argument a tool does not know, such as `dry_run`, is refused. A stdin line over 1 MiB is answered with a JSON-RPC error and dropped. Node runs the TypeScript directly; there is no build step.

```bash
node projects/clay-mcp/src/server.ts examples/pages examples/boards   # start it on a folder of specs and one of boards
claude mcp add clay -- node "$PWD/projects/clay-mcp/src/server.ts" "$PWD/examples/pages" "$PWD/examples/boards"   # connect Claude Code
```

Other MCP clients take the same command and arguments as a stdio server. Without the boards folder the board tools refuse.

### Gauntlet cases

`evals/gauntlet/clay-v1.json` measures how a model uses the server before agents edit mocks through it: one case per page spec tool and board tool (the remark tools have none), each request in Italian and English with the same expected tool call, and requests that are unclear or impossible on the mock or board, which expect no edit and one question. The mock, the board and the requests are invented. The pack is public, so its holdout cases are contamination-exposed examples of the split, not unseen holdouts. CI validates it (`npm run check:gauntlet`) against `@voidbrain/gauntlet-protocol` 0.11.1, pinned as the release artifact in `vendor/` (not on npm; `vendor/gauntlet-protocol.json` records its source and sha256), and `projects/clay-mcp/test/pack.test.ts` checks each expected call against the server's tools and operations (edit_board's through Bricks' board operations). A runner such as 𖣂 NERV runs it against its own models; results stay outside this repository.

## Open a mock

`npm run clay:open` builds the mock viewer (`projects/clay-app/`) and serves one page spec (`.page.json`) or board (`.board.json`) from any path, another project's repository included, in the theme, mode and sizes the mock's [brief](docs/brief.md) names. The page shows the file once per size, each in a frame of that width; reload it to see the file's latest edit. An edit you make on a board is applied to the file as it is then, so it keeps what an agent or another frame changed since. Its Theme, Mode and Accent switch (🧱 Bricks' `bx-theme-switch`) shows the page and every frame in another Bricks theme live; the brief's theme stays the default and the file is never written. Ctrl-C stops it.

**Approve this version** saves your approval beside the mock, in `<id>.page.approval.json` or `<id>.board.approval.json`: the day and the version on the page. If the mock changed since you opened it, the approval is refused until you reload and see the new version; a later change shows the mock as not approved again. An approval saved earlier as `<id>.approval.json` still counts for the mock it names, until you approve a new version; Clay never changes that file.

Under **Remarks** you pick a part and write what you think of it, at most 1000 characters. Remarks are kept beside the mock, in `<id>.page.remarks.json` or `<id>.board.remarks.json`, never in the mock itself; each names the part, the version you were shown, its author and its day. An agent reads and answers them through the MCP server. A remark whose part is gone from the mock stays in the list and says so. Versions shown side by side take no remarks.

```bash
npm run clay:open -- examples/boards/relay-mesh.board.json
npm run clay:open -- examples/pages/relay-status.page.json --theme simple --mode dark --sizes 1440,390
```

A page spec can say more than its parts ([a panel that does](examples/pages/relay-panel.page.json)):

- `"content": { "width": 395, "page": 1440 }` on the spec: the content is 395 px wide once the page is 1440 px wide, as a panel in a column; a narrower frame gives it its whole width.
- `"slot": "bx-card-meta"` on a part inside another: it goes into that slot of the Bricks part around it. A slot the part does not have, or does not show with its inputs, is an error.
- `"part"`: any 🧱 Bricks component or pattern whose inputs are data (`projects/clay/src/render/registry.ts`). An empty name and a meter value that is not a number are errors.

Options: `--theme` (any Bricks theme; default `base`), `--mode` (`light` or `dark`; default `light`), `--sizes` (widths in px, default `1440,390`), `--port` (default 4310). A page spec is only shown; a board edited there is saved to its file after each edit, only when it passes the board rules (Bricks' board surface version 2: boxes, notes, groups, text labels, project cards, resizing, and arrows solid, dashed or dotted with ends on a side). Examples use invented data only.

## The first page

`npm run clay:open` without a path serves the first page on http://127.0.0.1:4310: every mock and board of your projects, by project, with what changed last on top. A name opens the file as above, in Simple dark at 1440 and 390 px. It lists the `*.page.json` and `*.board.json` files under `docs/design/` of each project a solution file names (🚦 Coordinator's `.solution.json`), and those in the folders you add. Both are named in `~/.config/clay/settings.json`, on your Mac only; both are optional, and `~` is your home folder:

```json
{ "solution": "~/Projects/coordinator/.solution.json", "folders": ["~/Documents/boards"] }
```

Folders are read four levels deep, links are not followed, and hidden folders and `node_modules` are left out. The list shows the files as they are on the disk and is read again on each load. A file that cannot be shown says why in its row. The page sends a file's key, never a path: only a listed file opens, and only a listed board is saved.

### Clay as an installed app

`npm run app -- install` (macOS) builds Clay and puts a copy in `~/.clay`, which launchd starts under the label `com.voidbrain.clay` on http://127.0.0.1:4310. The copy shows the first page and needs no terminal, npm or checkout. It does not start at login, nor again after a crash.

- `npm run app -- start`, `stop` and `uninstall`; without npm, `launchctl bootstrap gui/$(id -u) ~/.clay/agent.plist` and `launchctl bootout gui/$(id -u)/com.voidbrain.clay`. An uninstall removes `~/.clay` and leaves your settings, mocks and boards. The log is `~/.clay/logs/app.log`.
- Installing again updates it to this checkout's commit, in a folder beside the version before. If the new version does not answer, it is removed and the version before is put back, running if it ran; an install killed halfway leaves the version before in place. An install is refused with changes not committed, with port 4310 in use, or when `~/.clay` holds something that is not Clay's or a mock or board of yours; an uninstall refuses the last two as well. A start is refused too with port 4310 in use.
- `GET /app/health` answers `{app, version, lastUse, busy}` and nothing of your files, as 𖣂 NERV's app contract asks (nerv:F-265-T02). Only the visible page's own ping is a use, at once and each minute; `busy` is true while a save comes in, and a stop waits for that save. A page left open says when Clay has stopped and goes on once it runs again.
- Only the size frames of a mock may be framed, and only by Clay's own page (`frame-ancestors 'self'`); every other answer has `'none'`.

While the app runs, give `npm run clay:open -- <file>` another `--port`.

## Ask a coding agent

`clay-agent-prompt` (in the library) takes a task for a coding agent and shows its change to the open mock: the diff, and the mock before and after. The owner approves it, rejects it, or asks for another version; a change that does not load, or whose file changed in the meantime, cannot be approved. Until the host sets `connected`, the prompt says that no agent is connected and takes no task. The host starts the run and saves the approved text: 𖣂 NERV's page will, Clay itself starts no agent. To look at it with an invented change, open the example and go to `/?agent`:

```bash
npm run clay:open -- examples/pages/relay-status.page.json --port 4320   # then http://127.0.0.1:4320/?agent
```

## Ecosystem schema

`npm run clay:seed` writes a new board with one 🧱 Bricks project card per repository in a solution's `.solution.json` (🚦 Coordinator's, read from its `origin/main`, never copied into Clay): the solution first, then its repositories, each with its emoji and label and an empty description, four to a row. It never overwrites a board; open the board with `clay:open` to draw on it.

```bash
npm run clay:seed -- ../Coordinator ../Coordinator/docs/design/ecosystem/ecosystem.board.json
npm run clay:open -- ../Coordinator/docs/design/ecosystem/ecosystem.board.json
```

## From a paper sketch

`npm run clay:sketch` reads a photo of a paper sketch (PNG or JPEG) with a local vision model through Ollama (`gemma4:26b`, chosen by the [sketch evaluation](docs/design/sketch-evaluation.md); `--model` picks another) and writes a new board: boxes, ellipses, groups, notes and text labels, 1440 px wide in the photo's proportions. Keep the photo outside the repository: it is only read, never copied. It never overwrites a board; open the board with `clay:open` to check and fix it; the library's `boardToSpec` turns a board into Bricks parts. `npm run clay:sketch-eval` runs the evaluation again on its invented sketches.

```bash
npm run clay:sketch -- ~/Pictures/river-sketch.jpg ../NERV/docs/design/river/river.board.json
npm run clay:open -- ../NERV/docs/design/river/river.board.json
```

## Compare with the built page

`npm run clay:compare` takes a screenshot of a page spec's mock and of the built page at the same address, at each of the brief's sizes, and serves a compare view at `http://127.0.0.1:4310/?compare`: per size, the mock with the built page after the build and before it, beside or over the mock with a fade slider (🧱 Bricks' `bx-mock-compare`). Run it once before a build and again after: each run keeps the last screenshot of the built page as "before". Screenshots go to `.clay/compare/<spec name>/` (ignored by Git); a new address starts again with no "before". Ctrl-C stops it.

```bash
npm run clay:compare -- examples/pages/relay-status.page.json --url http://127.0.0.1:4200/relay --sizes 1440,390
```

It takes the `clay:open` options; `--url` (an http or https address) is required, and only a `.page.json` compares: a board has no built page.

## Where things are

```
projects/clay/      the @voidbrain/clay library (public API: src/public-api.ts)
projects/clay-mcp/  the MCP server (Node 24 TypeScript, no build step)
projects/clay-app/  the first page and mock viewer (clay:open, clay:compare, the installed app), and clay:sketch and clay:seed
e2e/                the browser suite (Playwright, axe per route)
examples/pages/     invented example page specs (<id>.page.json)
examples/boards/    invented example boards (<id>.board.json)
evals/gauntlet/     the Gauntlet pack for the MCP server (clay-v1.json)
vendor/             the pinned gauntlet-protocol release artifact and its provenance
docs/               backlog, rules, style guide, agent procedures, audits, archive
docs/work/          backlog record and step sources (docs/BACKLOG.md is built from them)
tools/              harness checks and tools (copied from the project harness)
.github/            CI and maintenance workflows, Dependabot
```

## Working on it

- [AGENTS.md](AGENTS.md): how to work in this repository (for people and coding agents), with per-area rules in [docs/agents/areas.md](docs/agents/areas.md).
- [docs/BACKLOG.md](https://github.com/voidbrain/Clay/blob/backlog-views/docs/BACKLOG.md): current bugs and features, with their status and next action ([rules](docs/BACKLOG-RULES.md)); built from `docs/work/` and published on the `backlog-views` branch, `npm run work:build` writes it locally.
- [docs/STYLE-GUIDE.md](docs/STYLE-GUIDE.md): how the product looks and talks.

## Licence

[MIT](LICENSE).
