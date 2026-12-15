# The mock brief

Every Clay mock starts from a brief: what the mock is for, what it must hold and how the owner will judge it. The brief is saved beside the mock and kept with it; a mock without one is not started.

## Where it is saved

- **A 𖣂 NERV-ecosystem project:** in the target project's repository, `docs/design/<feature>/brief.md`, beside the mock's picture and source. `<feature>` is the folder the feature record's `mock` field names (the project's `docs/backlog/feature-plans.md`, "Approved mocks"). A feature without a record yet gets one first.
- **An external project:** in a private folder the owner names, never in a public repository.
- **Never in Clay's repository**: Clay is public and holds only its own invented examples.

## The fields

The brief is Markdown with one `##` heading per field, in this order, so an agent finds each by its heading. A field that does not apply says `None` and why in one line; an empty field is a missing one.

| Field | What it holds | Required |
|---|---|---|
| Target | The project (a NERV-ecosystem repository or an external one) and the page: an existing page, with its URL or a screenshot taken when the brief starts (saved beside the brief), or a new page | Yes |
| Design system | 🧱 Bricks parts with the project's style guide, tokens and theme; for an external project its brand or style guide; or none | Yes |
| Approved mocks nearby | Mocks already approved for screens next to this one, by path, so the new one matches them | Yes (`None` is an answer) |
| Inspiration | Folders and links, kept as links or as files named by their hash in the brief's private folder; never copied into Clay's repository | No |
| Description | The goal of the page, who uses it and their main task, in a few sentences; the owner's notes | Yes |
| Must include | Elements and data the page must show, with a sample data shape (invented data only) | Yes |
| Must avoid | What must not appear or happen | No |
| Sizes, themes, languages, states | Widths (for example 1440 px and 390 px), themes, languages, and the states to draw: empty, loading, error, many items | Yes |
| Accessibility | Needs beyond the project's style guide (for example a screen reader flow or a keyboard path to show) | No |
| How it is judged | The zones the owner compares between the mock and the built page | Yes |

## Asking only for what is missing

Before asking the owner anything, the agent fills every field it can from what already exists:

1. The feature record and its steps (target, description, must include, the `mock` field's folder).
2. The target project's `docs/STYLE-GUIDE.md` and its theme (design system, accessibility).
3. `docs/design/` in the target project (approved mocks nearby).
4. The existing page itself, when there is one: its URL, or a screenshot the agent takes when the brief starts.
5. The owner's words in the request.

It writes each field it filled with where the value came from, then asks the owner, in one message, only for the required fields still empty, each as a short question with the agent's best guess when it has one. An optional field left empty is not asked about. The answers go into the brief before the mock starts; a later change of the brief is a dated line under its field.

## Template

```markdown
# Brief: <page name>

## Target
## Design system
## Approved mocks nearby
## Inspiration
## Description
## Must include
## Must avoid
## Sizes, themes, languages, states
## Accessibility
## How it is judged
```
