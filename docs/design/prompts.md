# Two prompts: Misato and Claude

A design note for Clay's two prompts, modelled on 𖣂 NERV's code page: one box asks NERV's assistant, the other starts a coding agent. It says who each prompt reaches, what each may change and how the owner approves each change. It is a proposal for the owner to agree; nothing here is built yet.

## Side by side

| | Misato prompt | Claude prompt |
|---|---|---|
| Reaches | Misato, NERV's assistant, through NERV (Clay shown on NERV's page) | Claude as a coding agent run, started by NERV's agent runner and shown in its job view |
| Good for | Small, direct edits to the open mock: "add a card titled Orders below the header", "aggiungi una card con il titolo Ordini sotto l'intestazione" | Work across files: a new mock from its brief, a mock rebuilt after the brief changed, a spec and its board together |
| Reads | The open mock (spec or board) and its brief | The target repository's checkout on its own branch: briefs, mocks, the style guide, the existing pages |
| May change | Only the open mock, only through Clay's MCP operations (page specs: `set_page`, `add_part`, `update_part`, `move_part`, `remove_part`; boards: Bricks' board operations once the server carries them) | Mock files and briefs under the target's `docs/design/<feature>/`, only through Clay's MCP operations (page specs today; boards once the server carries board operations); the brief as text |
| May not change | Any other file, any other mock, the brief, Clay's own code | Source code, records, settings, anything outside `docs/design/<feature>/`; it never merges |
| Each change | One validated operation, attributed to Misato (`by`), refused with its reason when invalid | Commits on its branch, each named for the operations it made |
| Owner approves | Before it is written: the operation and the mock as it would look after it, then Apply or Discard | After the run: the diff of the mock files and the rendered mock beside the previous one, as a pull request the owner merges or closes |
| Undo | Discard before applying; after it, the file's Git history | Close the pull request |

## Misato prompt

1. The owner types a request in the prompt under the open mock.
2. NERV sends it to Misato with the mock, its brief and the list of Clay's MCP tools, restricted to that mock's file.
3. Misato answers with one or more operations, or with one question when the request is unclear or impossible (it never guesses an edit).
4. Clay shows the proposed operations and the mock rendered as it would be after them (a dry run: validated, not written).
5. Apply writes them through the MCP server, attributed to Misato; Discard drops them. A refused operation shows its reason and writes nothing.

## Claude prompt

1. The owner types a task: "draft the orders page mock from its brief".
2. NERV starts a coding agent run on a new branch of the target repository, with the task, the brief and a standing brief: change only `docs/design/<feature>/`, and mocks only through Clay's MCP server.
3. The run's progress shows in NERV's job view.
4. At the end the run opens a pull request. Clay shows its diff and the mock rendered before and after; the owner merges or closes it. The agent never merges.

## What NERV must offer

For NERV's own backlog, not tracked in Clay (Clay's page in NERV is NERV's record):

- Connect Misato to Clay's MCP server as a tool source, limited to one mock file per request, with every call attributed to Misato.
- A dry run of proposed operations and an Apply or Discard step before anything is written.
- Start a coding agent run on a branch of a named repository from a Clay prompt, with the standing brief above, and show it in the job view.
- Show the run's pull request diff beside the rendered mock.

## What Clay must offer

The prompt steps in Clay's backlog carry these once the owner agrees this note:

- A dry run in the MCP server: validate operations and return the resulting spec without writing it.
- The Misato prompt box under the open mock, with the proposed operations and the Apply and Discard step.
- The Claude prompt box, and the before-and-after view of a mock for a pull request.
