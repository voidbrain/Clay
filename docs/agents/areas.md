# Clay area notes

Detailed rules and lessons for each part of the project, kept out of AGENTS.md so that file stays short. Read the section of the area you change before you change it; AGENTS.md applies to every task. Keep this file current like AGENTS.md: a change that alters a rule here updates it in the same PR.

## Library

- Code: `projects/clay/` (`@voidbrain/clay`), public API `projects/clay/src/public-api.ts`; specs beside their files (`*.spec.ts`, Vitest through `ng test clay`).
- Built from Bricks parts and tokens only (AGENTS.md, "Bricks first"); a missing part is a Bricks step first.
- From a drawing to parts (`src/spec/from-board.ts`, F-003-T01): the nearest part is chosen by label words (English and Italian) and drawn size; a shape alone is not enough, except a badge's small size. A part `boardToSpec` may choose must render in `render/registry.ts`, held by the test across both in `spec-renderer.spec.ts`. A box no part fits becomes a proposed part and a Bricks record proposal for the owner, never a Clay part.
- Verify: `npm test`, `npm run typecheck`, `npm run build`; a new example or view also gets its routes in the browser suite, with an axe pass ([Angular rules](angular.md), "Accessibility Requirements").

## Repository and harness

- Code: `tools/` (copied harness tools, byte-identical with the template: never edit one here), `.github/workflows/`, `docs/work/` (record and step sources), `.harness.json`.
- Verify: `npm run check:fast`, `npm run check:freshness`.
