# Clay style guide

How the product looks and talks, and how this repository's documents are written. Read it before changing UI (templates, component styles, global styles, user-facing text). The values live in code: Clay defines no tokens of its own; it uses 🧱 Bricks' tokens and themes (`@voidbrain/bricks`, its `docs/STYLE-GUIDE.md`). When this guide and the code disagree, the code is what ships: fix whichever is wrong and record the discrepancy in the backlog if it is not fixed in the same change.

Clay is a working surface for the owner and agents: a board to draw on and a mock that looks like the page it becomes. The look is Bricks' look in the consuming project's theme; Clay adds no art direction of its own. Its own pages, the first page and the mock viewer, run on the owner's Mac; the package is not published yet.

## Documentation ownership

This guide governs the application UI and repository writing; [Backlog rules](BACKLOG-RULES.md) govern tracking. Backlog status/priority emoji are documentation cues, not app icons. README describes capabilities; AGENTS directs implementation. User instructions take precedence.

## Content and voice

- **Voice:** short, direct, addressed to the user. No "we", no exclamation marks, no emoji in the UI.
- **Sentence case** for buttons, labels and hints. Capitals come from a text style, never typed.
- **Say what happened, then what to do.** "Could not load the stage. Check your connection and reload."
- Units and numbers: as Bricks' style guide says.

## Visual foundations

### Colour

Clay defines no colour token: every colour comes from Bricks' semantic and component tokens.

- Use tokens (`var(--…)`), never a new literal colour. A colour Bricks lacks is a Bricks token first (Bricks first), never a Clay token.
- Change fill and foreground as a pair, and check contrast (WCAG AA: 4.5:1 for text, 3:1 for large text and UI parts).

### Type

Bricks' type foundations; Clay loads no font.

### Spacing and layout

Bricks' spacing and layout foundations.

### Borders, radii, shadows

### States and motion

- Hover, active, selected, disabled and focus each have one treatment. Focus is always visible.
- Respect `prefers-reduced-motion`: decorative motion stops, essential motion shortens.

## Components

Each Clay component composed from Bricks parts gets one short entry here when it ships.

- **`clay-spec-renderer`** (`projects/clay/src/render/`): a page spec as live Bricks parts with its invented data. A spec it cannot render shows a `bx-alert` (danger) listing each error by path; a proposed part shows as a `bx-empty-state` titled "Proposed part: <selector>" with its reason. It renders every Bricks component and pattern whose inputs are data, and the two boards; `render/registry.ts` lists them and names the ones left out with the reason. The top parts have `var(--bx-space-4)` between them. A spec's `content` (`{ "width": 395, "page": 1440 }`) gives them the width they have on the real page once the frame is that page's width; a narrower frame gives them its whole width. A part's `slot` (`bx-card-meta`) puts it in that slot of the part around it.

- **`clay-open`** (`projects/clay-app/`, the app behind `npm run clay:open`): an `h1` with the file name, a muted line with the brief's theme and mode, a `bx-theme-switch` (F-001-T06) that sets the page's and every frame's theme, mode and accent live, a Remarks card (F-024-T02: a status line with the count, a `bx-list-row` per remark in a list, a `bx-select` for the part and a `bx-input` for the text, each in a `bx-form-field` that says what is missing when the button is pressed), then one `bx-card` per size, headed "<width> px", holding a frame of the mock at that width (a native `iframe` with a `var(--bx-border)` border). Each frame renders the file with `clay-spec-renderer` or `clay-board`; a file that is not JSON or cannot be read shows a `bx-alert` (danger).
- **`clay-compare`** (`projects/clay-app/src/compare.ts`, `/?compare`, behind `npm run clay:compare`): an `h1` "<file> and the built page", a muted line with the address, theme and mode, then one `bx-card` per size, headed "<width> px", holding two `h2` sections, "After the build" and "Before the build", each a `bx-mock-compare` with the mock as its one picture and the built page's screenshot (captioned and dated); with no earlier screenshot the slot says how to get one. Nothing to show is a `bx-alert` (danger).

<!-- harness: one short entry per shared component: what it is for, its source file, its variants, what not to do. Each entry is a file of its own, docs/style-guide/entries/<slug>.md holding one list item (`npm run new -- style-entry --name N --text T`), so parallel PRs that add or change entries do not edit the same file; they show at the line below in name order, and `npm run new -- style-guide` prints the guide with them. Split a long one into docs/style-guide/<Component>.md. -->

Component entries live one per file in `docs/style-guide/entries/`; `npm run new -- style-guide` prints this guide with them in place of the line below. The entries above predate the entry files and stay here until one changes. <!-- project -->

<!-- style-entries -->

## UI families

<!-- harness: a project with UI. One row per family of drawn things: a step or item, a group of them, a panel, a side panel or dialog, a table, a chart, a status mark. Name the one shared part that draws it (the shared library's part first, else this project's), its sizes or variants, and any project-local exception with its reason (also in the work's record). The audit's code area reads this list; a shared library keeps its own list, which consuming projects point at. A project without UI deletes this section. -->

Clay will draw every family with 🧱 Bricks parts; Bricks keeps the family list in its own style guide. No local exception: each one gets a row here when it ships.

| Family | Drawn by | Notes |
|---|---|---|
| Rendered page part | the Bricks part the spec names | `clay-spec-renderer` creates it; no Clay copy |
| Spec errors | `bx-alert` | tone `danger` |
| Proposed part | `bx-empty-state` | until its Bricks record ships the part |
| Board (boxes, notes, groups, arrows) | `bx-board-card` | `clay-board` loads the file and emits each edit as an operation |
| Board file errors | `bx-alert` | tone `danger` |
| Task for a coding agent | `bx-composer` | in `clay-agent-prompt` |
| An agent's change to approve | `bx-proposal-card` | with its diff; the mock before and after beside each other in `bx-card` |
| List of mocks and boards | `bx-data-table` in a `bx-card` | `clay-list`; a group row per project; narrow: `bx-list-row` in a `bx-card` per project; none: `bx-empty-state` |
| Mock and built page compared | `bx-mock-compare` | one per size, after and before the build, in a `bx-card` |
| Mock at one width | `bx-card` holding a native `iframe` | an iframe is what makes the page's own width the frame's; no Bricks part frames a page, and none is needed beyond the card |

## Accessibility

- Every interactive element is reachable and operable by keyboard, with a visible focus and an accessible name.
- Colour never carries meaning alone. Text meets WCAG AA contrast on its real background.
- Images that carry meaning have alt text; decorative ones have `alt=""`.

## Assets

None yet. Images on boards are files in Git with their location metadata stripped; the owner's sketch photos never enter Git (AGENTS.md, Privacy).

## Writing in this repository

- Plain English, short sentences, active voice. Say what is, not what might be.
- Name things as the code names them: files, functions, commands in backticks, linked when they are paths.
- Dates are absolute (`2026-10-29`), never "yesterday" or "last week".
- One owner per fact: link to it rather than restating it. AGENTS for how to work, the backlog for status, this guide for look and voice, README for what the product does.

## Errors in code

- A program says what it could not do. Never catch an error and drop it: answer it (show it, return it, throw it on) or leave a comment beside it that says why nothing is done. `check:rules` refuses a new one in JavaScript and TypeScript and counts those that stand; the list only gets shorter.
- A list that was cut says so, with the number that is left ("… and 5 more"): a part is never shown as the whole. Cut with `cut` and `cutLine` from `tools/cut-lists.mjs`, and point `cutListProblems` at each of the project's own lists in a test.

## Keeping it in step

A change that adds or alters a token, a text style, a shared component or the voice updates this guide in the same PR (a component: its entry file under `docs/style-guide/entries/`). A design doc that disagrees with the code becomes a backlog record.
