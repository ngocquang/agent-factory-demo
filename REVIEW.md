# Review guide

This file tells reviewers, human or agent, what to check in a change to MyWorks. Read [docs/intents/todo-app.md](docs/intents/todo-app.md) for the intended behavior and [docs/GLOSSARY.md](docs/GLOSSARY.md) for the terms.

## Scope

- Review only the lines that the change adds or edits.
- Report a defect that the change did not cause as pre-existing. Do not block the change for it.
- Do not report style that `pnpm lint` does not flag.

## Correctness

- **Domain stays pure.** Code in `src/domain/` must not touch the DOM, React, `window`, or `localStorage`. Storage goes through the `KeyValueStore` type.
- **Storage is safe.** A read or a write to `localStorage` can throw. The app must catch it, keep the data in memory, and show the banner.
- **Parse is strict.** `parseWorkspace` must reject bad data. A change to `types.ts` needs a matching change in `parse.ts` and its tests.
- **Corrupt data is kept.** If stored text does not parse, the app copies it to `so-muc.workspace.corrupt` before it starts empty.
- **Tab sync works.** A change in one tab shows in a second tab without a reload. The active list, the filter, and the search text stay per tab.
- **Undo is exact.** Undo puts back only the deleted tasks, at their positions in the current data. It does not roll back other changes.
- **Manual order holds.** Open tasks and done tasks share one manual order. A reopened task returns to its earlier position.
- **Dates use the device time zone.** A due date is a calendar day, not a timestamp.
- **Limits hold.** A task title holds 200 characters at most. A list name holds 40 characters at most. The app keeps one list at least.

## React

- Use `useEffect` only to sync with an external system: storage events, timers, media queries, pointer, or Web Audio.
- Compute derived data during render. Put the logic for a user action in its event handler.
- Hooks follow `react/rules-of-hooks`.

## Keyboard and accessibility

- Shortcuts do nothing while a text field has focus or while an IME composition is active.
- After a delete, a move, an undo, or a list switch, the focus goes to the nearest related control.
- Every control has an accessible name.

## Motion

- With `prefers-reduced-motion`, fades replace movement, and the background and the tilt stop.
- The pointer light runs only on devices with hover.
- Confetti fires only in the tab where the last open task of a list is completed.

## Tests

- A change to `src/domain/` or `src/app/` logic needs a unit test that fails without the change.
- A test asserts behavior that a user can see, not internal calls.
- `pnpm test`, `pnpm lint`, and `pnpm build` pass.
- A change to tab sync or to task CRUD runs `pnpm verify:tab-sync` or `pnpm verify:crud`.

## Text and docs

- UI text and docs are in English.
- Use the glossary terms: Task, List, Workspace, Done group, Priority, Due date. Do not use the terms it lists under "Avoid".
- Code has no comments, except license headers, tool directives, and issue links.
