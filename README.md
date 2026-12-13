# 🗿 Clay

Mocks and boards before pages are built. A mock is a drawing, also made from a photo of a paper sketch, that becomes 🧱 [Bricks](https://github.com/voidbrain/bricks) parts, or proposes a new Bricks part when none fits; a page is written as a spec of Bricks parts with invented data and rendered for real. Clay is a standalone project, used by 𖣂 NERV (a page) and later by 🏗️ Blueprints. It ships as an Angular package, `@voidbrain/clay` (the editor and pages, built from Bricks parts), and, planned, an MCP server in Node 24 TypeScript so agents read and edit mocks and boards through validated operations. Boards and mocks are saved as files in Git.

Status: the workspace and checks are in place; the library holds the page spec format (`validatePageSpec`, version 1, with an invented example in `examples/pages/`). The plan is in the [backlog](https://github.com/voidbrain/Clay/blob/backlog-views/docs/BACKLOG.md): page spec and mocks (F-001), drawing board (F-002), from drawing to Bricks (F-003), prompts for Misato and Claude (F-004).

## Run it

Node 24 or newer.

```bash
npm ci
npm test            # unit tests (Vitest through ng test clay)
npm run build       # library package in dist/clay
npm run check:fast  # format, lint, type check and the backlog and harness checks
```

## Where things are

```
projects/clay/   the @voidbrain/clay library (public API: src/public-api.ts)
examples/pages/  invented example page specs (<id>.page.json)
docs/            backlog, rules, style guide, agent procedures, audits, archive
docs/work/       backlog record and step sources (docs/BACKLOG.md is built from them)
tools/           harness checks and tools (copied from the project harness)
.github/         CI and maintenance workflows, Dependabot
```

## Working on it

- [AGENTS.md](AGENTS.md): how to work in this repository (for people and coding agents), with per-area rules in [docs/agents/areas.md](docs/agents/areas.md).
- [docs/BACKLOG.md](https://github.com/voidbrain/Clay/blob/backlog-views/docs/BACKLOG.md): current bugs and features, with their status and next action ([rules](docs/BACKLOG-RULES.md)); built from `docs/work/` and published on the `backlog-views` branch, `npm run work:build` writes it locally.
- [docs/STYLE-GUIDE.md](docs/STYLE-GUIDE.md): how the product looks and talks.

## Licence

[MIT](LICENSE).
