---
name: todo-crud-check
description: Check the task and list CRUD of MyWorks (add, complete, reopen, reorder, move, delete, clear done, undo, and the sync between two tabs) against two properties with a bounded exhaustive search over the real reducer. Use it when a change touches src/domain/workspace.ts, src/domain/parse.ts, src/domain/storage.ts, src/app/useWorkspace.ts, or the delete, undo, and toast code in src/App.tsx, or when you must know if a change can lose or duplicate a task.
disable-model-invocation: true
---

# todo-crud-check

The check runs the real `workspaceReducer`, `planDelete`, and `decodeWorkspace` from `src/domain/`. It tries every order of user actions, undo clicks, toast timeouts, saves, and storage events between two tabs, up to a bound. It is not a hand model of the reducer. Only the driver, which copies the save effect, the storage listener, and the toast logic, is a model.

## The properties

- **P1, reload-loses-data.** Every workspace that a tab holds loads back the same after a reload: `decodeWorkspace(JSON.stringify(ws))` is equal to `ws`. Harm: if it fails, the next reload takes the corrupt path in `loadWorkspace`. The person sees an empty book, and the data stays only in the backup key `so-muc.workspace.corrupt`.
- **P2, task-lost-or-created.** A user action or an undo changes the set of task ids only as that action says. An add adds one id. A delete removes the ids of its plan. An undo puts back only the ids that are missing. All other actions keep the set. Harm: a task vanishes without a delete, or a copy of a task appears.

A violation class has the form `<property>: <detail> after <action type>`. The script prints the shortest step sequence for each class.

## Run

Use the absolute path of the checkout as `<root>`. The main checkout is `/Users/asp/server_quang/tutorial-verification`.

```bash
pnpm -C <root> verify:crud
```

- The run takes about 10 s and needs only Node (tested with v26.0.0). It runs inside the Claude Code sandbox.
- The default bound is 12 steps. `MAX_DEPTH=13 pnpm -C <root> verify:crud` searches one more step in about 25 s. Each step adds about 2 times the states and the time.
- Typecheck the script after an edit. `tsc -b` does not include it:

  ```bash
  <root>/node_modules/.bin/tsc --ignoreConfig --noEmit --strict --target esnext --module nodenext --moduleResolution nodenext --allowImportingTsExtensions --types node --lib esnext --skipLibCheck <root>/verification/todo-crud/check.ts
  ```
- `pnpm test` does not run this check. The check fails on purpose while a known finding is open, so keep it out of the vitest glob.

Read the output:

- `KNOWN <class>`: the class is in `verification/todo-crud/known-findings.json`. It is an open finding, not a new break.
- `NEW <class>`: the change made a new violation reachable. The exit code is 1.
- `GONE <class>`: a known finding is no longer reachable. Confirm that a fix caused it, then remove the class from `known-findings.json`.
- `PASS` or `FAIL` on the last line. Exit code 0 means no NEW class.

## The baseline

At the sync commit, the output is exactly two KNOWN classes and PASS:

- `reload-loses-data: duplicate task id after list/restored`
- `task-lost-or-created: after list/restored`

Both come from one bug. Shortest sequence, in the code's words:

1. Tab B is in the background and does not process storage events. For example, the browser froze it.
2. Tab A adds task t1 to L0, adds list L1, moves t1 to L1, and deletes L1. The toast holds `list/restored` with a copy of L1 that contains t1. Tab B now has four undelivered events.
3. Tab B wakes and processes the oldest event (`workspace/replaced` with `L0[t1]`). Its save effect in `useWorkspace.ts` sees that `localStorage` holds a different text, so it writes the old `L0[t1]` back.
4. Tab A processes that echo. Now tab A has `L0[t1]` and no L1. The deleted task is back in L0.
5. Before tab B writes its next echo, tab A clicks "Hoàn tác" (the toast is open for 5 s). `restoreList` checks only the list id, not the task ids, so it inserts L1 with t1. Now t1 is in L0 and in L1.
6. The save writes this text. `parseWorkspace` rejects duplicate task ids, so the next reload shows an empty book.

Two causes meet. The stale echo in step 3: a tab that processes an old storage event writes the old value over a newer one. The gap in step 5: `restoreList` does not make the task-id check that `restoreTask` makes. The finding depends on the render assumption under "Bounds and assumptions". A two-tab run in a real browser has not confirmed it.

The two classes are in `known-findings.json` as open findings. Do not remove a class from that file unless a fix makes it GONE.

## Is a NEW class a real bug or a modeling error?

1. Read the printed steps. Each step names a tab and a UI action, an undo, a toast timeout, or a storage event.
2. Check that the app can do each step. A UI action must exist in the UI for that state. A storage event is delivered in write order, and only after the write.
3. Replay the reducer actions of the trace on the real `workspaceReducer` in a scratch vitest case. If the result is the same, the reducer part is real.
4. If a step cannot happen in the app, the driver in `verification/todo-crud/check.ts` is wrong. Fix the driver. Do not weaken P1 or P2.
5. If every step can happen, it is a finding. Report it with the steps. Do not change product code unless the user asks. Add the class to `known-findings.json` only after the user accepts the finding as open.

## What the driver copies from the code

Each driver step is one step in the code. If one of these code parts changes, update the driver in the same change.

| Driver step | Code |
| --- | --- |
| `saveEffect`: skip if the stored text is equal, else write and queue one storage event for the other tab | `src/app/useWorkspace.ts`, first `useEffect` |
| storage event: decode, dispatch `workspace/replaced` if it parses, then run the save effect | `src/app/useWorkspace.ts`, second `useEffect` |
| delete: `planDelete`, dispatch `plan.apply`, the toast holds `plan.undo` and replaces an older toast | `remove` in `src/App.tsx` |
| undo: dispatch the held action, close the toast | `undo` in `src/App.tsx` |
| toast timeout: close the toast without a dispatch | the `TOAST_MS` `useEffect` in `src/App.tsx` |
| add task, add list with a fresh id | `addTask`, `addList` in `src/App.tsx` |
| complete, move | `actions.complete`, `actions.move` in `src/App.tsx` |
| reopen, reorder | `src/ui/DoneTaskItem.tsx`, `src/ui/OpenTasks.tsx` (`shiftedOpenIds` as for `Alt+↓`) |

A dispatch and its save effect are one step. If the reducer returns the same object, React does not render, so the step does not save. If the event text does not parse, the listener does not dispatch, so the step does not save.

## Bounds and assumptions

- Two tabs. Only tab A holds an undo toast. Tab B does every other action, and its deletes have no undo.
- Task ids t1 and t2. Lists L0 (the first list) and L1. Ids are fresh, as `newTaskId` and `newListId` make them.
- At most 4 undelivered storage events per tab. A step that would queue a fifth event is not taken.
- A tab takes a click (a UI action or "Hoàn tác") only when it has no undelivered storage event. A live tab handles a waiting event in milliseconds, so this removes paths that a person cannot make. A tab with undelivered events models a frozen background tab.
- Render assumption: when a tab handles a storage event, React renders and runs the save effect before the tab handles the next storage event. For a click this is true, because React flushes passive effects before a discrete event. For `storage`, a non-discrete event, it depends on how the browser orders the scheduler task and the next event task. If both events run first, React renders only the newest workspace and no stale echo occurs. The known finding depends on this assumption.
- At most 12 steps from the first run. The search does not reach a fixpoint. A PASS covers every sequence of 10 steps or fewer, not every sequence.
- All timestamps are 1. Titles and list names are constants.

## Not covered

- Title rename, priority, due date, list rename, and the sound toggle. They do not change the ids.
- The 460 ms ink strike before a completion, the focus code, search, and filters.
- A failed `setItem` (the save banner) and corrupt text from outside the app.
- Whether two tabs agree again after concurrent writes. This check finds the stale echo only through its effect on undo. The `tab-sync` skill checks the sync between tabs.
- P2 does not check storage-event steps. A stale echo that brings back a deleted task (step 4 of the baseline) is not a violation by itself.
- The UI itself. Use the `verify-so-muc` skill for that, only when the user asks.

## Proof that the check can fail

Each mutant below was applied to `src/domain/workspace.ts`. The run gave exit code 1 with the NEW class shown. Then `git -C <root> checkout -- src/domain/workspace.ts` restored the file.

| Mutant | NEW class |
| --- | --- |
| Remove the `findTask` guard in `restoreTask` | `reload-loses-data: duplicate task id after tasks/restored`, `task-lost-or-created: after tasks/restored` |
| Remove the list id guard in `restoreList` | `reload-loses-data: duplicate list id after list/restored` |
| `moveTask` keeps the task in the source list | `reload-loses-data: duplicate task id after task/moved`, `task-lost-or-created: after task/moved` |
| `clearDone` filters with `isDone` | `task-lost-or-created: after tasks/doneCleared` |

The `workspace.lists.length === 1` guard in `planDelete` is not a useful mutant. `withLists` also refuses an empty list array, so the reducer result does not change.

## Coverage record

Sync commit: `81140cf551dfff67f03c45fd0702c99e8bd51ffb`. At this commit, the driver describes the code and the baseline above is the output.

Covered files and functions:

- `src/domain/workspace.ts`: `workspaceReducer` and every helper it calls, `planDelete`, `openTasks`, `doneTasks`, `shiftedOpenIds`, `emptyWorkspace`.
- `src/domain/parse.ts`: `parseWorkspace` and the parsers it calls.
- `src/domain/storage.ts`: `decodeWorkspace`.
- `src/domain/types.ts`: `Action`, `DeleteTarget`, `Workspace`.
- `src/app/useWorkspace.ts`: the save effect and the storage listener.
- `src/App.tsx`: `remove`, `undo`, the toast timer, `addTask`, `addList`, `actions.complete`, `actions.move`.

See what changed since the sync commit:

```bash
git -C <root> diff --stat 81140cf551dfff67f03c45fd0702c99e8bd51ffb -- src/domain src/app/useWorkspace.ts src/App.tsx src/ui/DoneTaskItem.tsx src/ui/OpenTasks.tsx
```

## Update the verification after an intended change

1. Run the diff command above. Read every change in the covered code.
2. If the change adds an `Action` type that the UI dispatches and that changes task ids, add a generator step in `steps` in `check.ts`, with its expected id set for P2.
3. If the change edits the save effect, the storage listener, `remove`, or `undo`, update the matching driver step from the table.
4. Run `pnpm -C <root> verify:crud`. Triage each NEW and GONE class as described above.
5. Apply at least one mutant from the table and confirm that the run fails. Restore the file with `git checkout`.
6. Move the sync commit forward only after you confirm that the driver describes the code at the new commit. Write the full commit hash.
