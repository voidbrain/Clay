# Clay: architecture

Moved out of AGENTS.md, word for word, so a session starts with less to read. Read it before you change code: its rules are as binding as AGENTS.md.

## About the project

A mock is a drawing (also from a photo of a paper sketch) that becomes 🧱 Bricks parts, or proposes a new Bricks part when none fits; a page is written as a spec of Bricks parts with invented data and rendered for real. It is used by 𖣂 NERV (a page) and later by 🏗️ Blueprints. It is an Angular 22 workspace (standalone components, signals, OnPush, strict TypeScript and templates), set up as Bricks' is, with one library `clay` (`projects/clay/`), packaged as `@voidbrain/clay`; an MCP server in Node 24 TypeScript lives in `projects/clay-mcp/`, a package beside the library run by Node's native TypeScript (no build step, tests with `node --test`), reading and writing page specs and board files through the framework-free spec module.

## Commands

```bash
npm run lint              # ESLint (typescript-eslint, angular-eslint)
npm test                  # Vitest through ng test clay, then node --test for clay-mcp and clay-app
npm run build             # ng build clay
npm run typecheck         # tsc on the library and its specs, clay-mcp and clay-app
npm run check:work        # record and step sources build the ledger
npm run check:fast        # pre-push bundle: format, lint, typecheck, backlog, work, queue, rules, tooling, maintenance <!-- project -->
```

## Architecture

- `projects/clay/` is the library: the editor and pages, built from Bricks parts. Its public API is `projects/clay/src/public-api.ts`.
- **Bricks first**: a generic UI part (board surface, handles, snapping, any control) starts in 🧱 Bricks (`voidbrain/bricks`) as a Bricks record; Clay composes Bricks parts and never keeps its own copy of one. A missing part is a Bricks step first, named in the Clay step that needs it.
- A page spec is JSON (`validatePageSpec`, version 1): Bricks parts by selector with invented inputs, text and children, and a `proposed` reason for a part Bricks lacks. Specs live in the repository of the page they describe, as `docs/design/<feature>/<id>.page.json` beside its brief ([docs/brief.md](../../brief.md)), boards as `docs/design/<feature>/<id>.board.json` (board format: F-002); Clay's own examples are in `examples/pages/`.
- Boards and mocks are files in Git; agents change them only through validated operations (the MCP server: page spec operations, and for boards Bricks' board operations through `edit_board`, attributed to the agent; the owner edits boards in `clay-board`), never by free edits.
- Framework-free folders: `projects/clay/src/spec/` (the page spec and board file formats and their validation, read by the library and the MCP server). One listed in `conventions.pureDirs` (`.harness.json`) and in `PURE_GLOBS` (`eslint.config.mjs`) stays plain TypeScript, enforced by ESLint `no-restricted-imports` and `npm run check:conventions`.

## Known pitfalls

- `docs/BACKLOG.md` is generated: edit the record and step sources in `docs/work/`, then `npm run work:build`.
