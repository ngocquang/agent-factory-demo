# MyWorks verification map

This directory is the maintained source for verifying the user-facing behavior of MyWorks. Read this index before you drive the app. Then use the matching feature file as the recipe.

## Baseline preconditions

- MyWorks runs at `http://127.0.0.1:5199/`. Start it as in the Launch section of the `verify-web` skill ([../SKILL.md](../SKILL.md)).
- Your agent-browser session `<S>` is new, so storage is empty: one list «My tasks» and no tasks. The page shows the text `Just write your first task.`
- Doctor passes: the title is `MyWorks`, `get url` is the expected URL, and the session is yours.
- Never drive an instance that this verification run did not start.

## Driving conventions

- `AB` in the recipes stands for `agent-browser --session <S>`. Write it out in full in each command.
- Run each `AB` command outside the sandbox (Bash with `dangerouslyDisableSandbox: true`).
- Start every recipe from the baseline state unless its preconditions say otherwise.
- Prefer ARIA roles and accessible names over CSS selectors or page position.
- Treat every command as literal. Keep the quoted names, the «» marks, and the flags unchanged.
- Build state through the UI. Read storage as evidence. Do not write storage.
- To restore the baseline, run `AB close` and then `AB open http://127.0.0.1:5199/`.
- Use these test titles: `Buy milk`, `Water the plants`, `Write the report`. Use these list names: `Home`, `Office`. For search, use the title `Café visit`.

## Status tags

Each recipe step has one tag. Report a step as verified only when it is `proven` in this run.

- `proven`: driven end to end with saved evidence. The date names the run.
- `observed`: the handle and the result were seen live on 2026-12-11. No evidence was saved.
- `unproven`: written from the source code or from a best guess. Nobody has run it yet. Fix the step if it fails.

## Proof and skip reporting

- Capture the user action and the resulting state, not only the final screen.
- UI proof is an ARIA snapshot (`snapshot -c`) and a screenshot in which the `MyWorks` heading is visible.
- Mutation proof includes a second view of the stored value: `AB storage local so-muc.workspace`, a reload, or a second tab.
- Record the feature ID and the entry point with every artifact.
- If a path is unreachable, report the command that you tried and the precondition that failed.
- Do not report a skipped entry point as verified through a different path.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph about the user-visible behavior. It then has exactly four H2 sections in this order.

1. `Sub-features` lists short IDs, with one line for each behavior.
2. `How to get to it (user POV)` lists every user entry point.
3. `Driving it with agent-browser` starts with `Preconditions:`. Its labeled bullets pair each user action with an exact command, the observable result, and a status tag.
4. `Gotchas` lists traps that can waste or invalidate a verification run.

Keep implementation details out of the map. Name only user paths, stable handles, required state, commands, and observable proof.

## Features

- [Add a task](./add-task.md) covers Enter, the `Add` button, the `N` shortcut, empty-title rejection, reload persistence, and a second tab.
- [Change a task](./task-actions.md) covers title edit, priority, due date, move to another list, and delete with undo.
- [Complete tasks and the done group](./done-group.md) covers the ink strike, the seal, reopen, the filter, and clear done with undo.
- [Lists](./lists.md) covers create, switch, rename, and delete with undo.
- [Search](./search.md) covers diacritic-insensitive match, grouped results, open a result, no match, and clear.

## Not mapped yet

The help sheet (`Shortcuts`, dialog `Keyboard shortcuts`), the sound toggle (`Sound`), the corrupt-data notice (`Data notice`), the save-failure banner, drag reorder and `Alt+↑`/`Alt+↓`, the pointer light and tilt, confetti, reduced motion, the 360 px layout, and the refresh at local midnight.

The corrupt-data notice and the save-failure banner have no user path to their trigger. A recipe for them must write bad text to `so-muc.workspace` or block storage. Mark that step as verification scaffolding.
