# Sketch evaluation: which local vision model reads a paper sketch

Run on 2026-12-21, before `npm run clay:sketch` was wired, on invented sketches only. The owner's photos were not used and never enter Git.

## Method

- **Cases.** Six invented sketches (`projects/clay-app/cli/sketch-cases.ts`). Each one is the board a person meant to draw, drawn in pencil on paper: wobbly strokes, handwriting, a slight tilt, a yellow sticky note. Chromium renders each sketch at 800 × 720 px. The cases cover a heading, a table and a status row; a group holding an ellipse, a badge, a box and a rule; an empty state with a sticky remark; the same page in Italian; two boxes in a group with an arrow between them; and a denser page with a round button.
- **Ask.** One request per sketch to the local Ollama (`/api/chat`, temperature 0, thinking off, at most 3000 output tokens). The answer's shape is fixed by a JSON schema: `items` with `id`, `kind` (box, ellipse, group, note or text), `label`, `x`, `y`, `w` and `h` on a 0 to 1000 scale of the photo, plus an optional `group`. The prompt is `SKETCH_PROMPT` in `projects/clay-app/cli/sketch.ts`.
- **Score.** `scoreSketch` takes the board that `sketchBoard` builds from the answer:
  - valid: the board passes Bricks' rules;
  - found: expected items whose label the board has, ignoring case and accents and allowing about one wrong letter in six;
  - extra: board items that match no expected item;
  - kind, group and placed: of the found items, those with the right kind, the right group, and a box that overlaps the drawn one by at least a third (intersection over union).
- **Run again** with `npm run clay:sketch-eval -- --model <name> [--keep <folder>]`. `--keep` saves each picture and answer.

## Results

Prompt as committed (second version: a large rectangle holding only its label is a box, not a group).

| Model | Valid | Found | Extra | Kind | Group | Placed | Seconds (6 cases) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| gemma4:26b | 6/6 | 24/24 | 2 | 23 | 24 | 24 | 45 |
| gemma4:12b | 6/6 | 24/24 | 1 | 23 | 22 | 24 | 64 |

With the first prompt, gemma4:26b scored kind 22, group 23 and placed 23 (46 s), and gemma4:12b scored kind 23, group 20 and placed 23 (60 s). With thinking on, gemma4:12b had produced more than 7000 tokens for one sketch after four minutes, so thinking is off.

The two models make the same kinds of mistakes:
- a large table box returned twice, once as an empty group and once as the box;
- a group's title returned again as a text item;
- the 12b model leaving the boxes of a group without their `group`.

Every label was read, the Italian ones included.

## Decision

`gemma4:26b` is the default. On these cases it puts every item in the right group and runs faster on this machine. Its weakness is memory: 16 GB against 8 GB for gemma4:12b. On a busy machine, `--model gemma4:12b` is the fallback. No hosted model was needed, because both local models passed the invented cases.

## Limits

- The sketches are rendered drawings, not photos: they have no shadows, perspective, crumpled paper or uneven light. No photo of paper has been tried: the owner has no paper sketch (corrected 2026-12-22).
- Six cases with temperature 0 are a small sample. The numbers compare the two models; they do not measure a rate.
- The prompt was changed once after the first run and scored on the same cases.
- Reading order: boardToSpec orders parts top to bottom, then left to right. In a hand-drawn row whose right box starts a little higher, the right box comes first (the fleet example, `examples/boards/fleet-sketch.board.json`).
