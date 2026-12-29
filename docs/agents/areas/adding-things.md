# Clay: adding things

Moved out of AGENTS.md, word for word. Read it before you add one of these: its rules are as binding as AGENTS.md.

## Adding things

- **A Clay component or page**: its file and spec first, exported from `projects/clay/src/public-api.ts`, built only from Bricks parts and tokens; a line in the style guide when it is shared.
- **A Bricks part Clay lacks**: a record in 🧱 Bricks first (Bricks first); the Clay step names it in `dependsOn` as `bricks:<STEP-ID>`.
- **A UI component or view**: first search the solution's shared UI library, 🧱 Bricks, and this project's own parts (the style guide's Components and UI families). Reuse or extend what exists, in the library first; a project-local copy needs its reason recorded: in the work's record, and in the UI families table.
