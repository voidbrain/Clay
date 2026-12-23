# Brief: Clay's first page

## Target

🗿 Clay, a new page: what `http://127.0.0.1:4310/` shows when no file was named (F-022-T01).

## Design system

🧱 Bricks parts and tokens, theme Simple, dark, orange accent (the owner's look, request of 2026-12-23). No part of Clay's own.

## Approved mocks nearby

None: the viewer (`clay-open`) was built without one.

## Inspiration

None.

## Description

The owner opens Clay once and finds every mock and board of the projects, instead of naming a file in a terminal. The main task is to find one by its project and open it; what changed last matters most, so it comes first.

## Must include

Per file: its title, the project's icon and name, mock or board, the day of its last change, and the feature's folder under `docs/design/`. A folder the owner added stands beside the projects. A file that cannot be shown says so. Sample shape: `{ project, title, kind, changed, feature, problem? }`, invented.

## Must avoid

Paths typed or sent by the page; private folder names in the mock.

## Sizes, themes, languages, states

1440 px (one table, `first-page-1440.page.json`) and 390 px (a card per project, `first-page-390.page.json`: a table would hide its last columns); Simple dark; English (Clay has no Italian yet). States: a list with one file that cannot be shown (drawn); no folders yet, a folder that cannot be read (built with `bx-empty-state` and `bx-alert`, not drawn).

## Accessibility

None beyond the style guide.

## How it is judged

At 1440 px the card and its heading, the project rows, the columns and their order; at 390 px the cards, the rows and their badges; at both the file that cannot be shown.
