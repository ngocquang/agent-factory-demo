---
name: tab-sync
description: Check the sync of the MyWorks workspace between two open tabs (the save effect and the storage listener in src/app/useWorkspace.ts) with a TLA+ model and TLC. Use it when a change touches useWorkspace.ts, the workspace/replaced case of workspaceReducer, decodeWorkspace, the strike timer in src/ui/OpenTaskItem.tsx, or how a click saves, or when you must know if a second tab can undo or lose a change.
disable-model-invocation: true
---

# tab-sync

MyWorks saves the whole workspace to `localStorage` after each render, and every other tab replaces its workspace from the `storage` event. The check is a TLA+ model of that protocol: `verification/tab-sync/TabSync.tla`. TLC tries every order of clicks, timer changes, event deliveries, event handling, and renders, up to the bounds below.

The model is a hand model, not the real code. Each action in it points to one place in the code (see "What the model copies from the code"). If that code changes, the model does not change by itself. Update it in the same change.

## The properties

A workspace value in the model is the set of the changes that it contains. A change is any user action that the reducer applies, such as an add, a completion, or a delete.

- **NoStaleEcho.** A save never writes a value that only removes changes from the stored value. Harm: a tab writes an old workspace over a newer one, and the person sees a change that they made disappear from the tab that they use.
- **NoLostChange.** Every change that a person made is still in the stored value, in a tab, or in an undelivered storage event. Harm: the change is gone for good, without a delete, and no reload brings it back.
- **Converge.** After the last change, every tab and `localStorage` hold the same value, and no event is left. Harm: the tabs show different data, or they keep writing over each other.

## Run

Use the absolute path of the checkout as `<root>`. The main checkout is `/Users/asp/server_quang/tutorial-verification`.

```bash
pnpm -C <root> verify:tab-sync
```

- The run takes about 5 s. It runs 9 TLC checks in parallel and runs inside the Claude Code sandbox.
- It needs Java 11 or later and `tla2tools.jar`. The runner looks for the jar at `$TLA2TOOLS_JAR`, or else at `~/.local/lib/tla/tla2tools.jar`. Download the jar from https://github.com/tlaplus/tlaplus/releases. The baseline was made with `TLC2 Version 2.19 of 08 August 2024 (rev: 5a47802)`, jar SHA-256 `936a262061c914694dfd669a543be24573c45d5aa0ff20a8b96b23d01e050e88`. The runner prints a warning if TLC reports a different version.
- Typecheck the runner after an edit. `tsc -b` does not include it:

  ```bash
  <root>/node_modules/.bin/tsc --ignoreConfig --noEmit --strict --target esnext --module nodenext --moduleResolution nodenext --allowImportingTsExtensions --types node --lib esnext --skipLibCheck <root>/verification/tab-sync/check.ts
  ```
- `pnpm test` does not run this check. The check has open findings, so keep it out of the vitest glob.

The runner checks each property under three browser models. Each line of the output is one property under one browser model:

- `PASS`: the property holds in every reachable state.
- `KNOWN`: the property breaks, and the run is in `verification/tab-sync/known-findings.json`. It is an open finding. A KNOWN line can hide a second, new break of the same property under the same browser model, because TLC stops at the first break. Only the `fifo-cache` lines guard against new breaks.
- `NEW`: the property breaks, and the run is not a known finding. The exit code is 1.
- `GONE`: a known finding no longer breaks. Confirm that a fix caused it, then remove the run from `known-findings.json`.

Under each break, the runner prints TLC's shortest path, one state for each line, with only the variables that changed.

## Read every result with /statechart

Read each result with the qstack `/statechart` skill. The runner deletes its configs, so write a config for `/statechart` in a scratch folder, next to a copy of `TabSync.tla`. Set the two browser constants to the values of the run (see the table below):

```
SPECIFICATION Spec
CONSTANTS
  Tabs = {"A", "B"}
  Writers = {"A"}
  MaxChanges = 3
  SharedRead = FALSE
  RenderBetweenEvents = FALSE
INVARIANT TypeOK
INVARIANT NoStaleEcho
INVARIANT NoLostChange
```

`/statechart` gives the shortest path of each break in plain words. When the rules hold, it draws a chart of how the tabs move between states. `Converge` is a PROPERTY with a loop in its counterexample, so read it from the runner output.

## The browser models

Two facts about the browser decide the result. The code does not control them, and they cannot be checked without a two-tab run in a real browser. The model makes each one a constant:

- `RenderBetweenEvents`. TRUE: React can render a tab, and run its save effect, between two queued `storage` events. React schedules the render of a `storage` dispatch as a separate task, and the HTML spec lets the browser pick either task first. FALSE: the tab handles every queued event before it renders.
- `SharedRead`. TRUE: `readText(localStore, WORKSPACE_KEY)` in the save effect sees the newest stored text, also a write whose event the tab has not received. FALSE: a tab sees only its own writes and the writes whose events it has received.

| Browser model | `RenderBetweenEvents` | `SharedRead` |
| --- | --- | --- |
| `fifo-cache` | FALSE | FALSE |
| `render-between-events` | TRUE | FALSE |
| `shared-read` | FALSE | TRUE |

## The baseline

At the sync commit, the output is 3 PASS lines (all of `fifo-cache`), 6 KNOWN lines (all of `render-between-events` and `shared-read`), and `PASS: no new violation`.

So with one tab in use, the sync is correct only in a browser that is like `fifo-cache`. The code has no defense of its own. With changes from two tabs, a change can be lost also under `fifo-cache` (see "Not covered"). All three findings come from one cause: a tab that handles an old `storage` event writes the old text back, because the save effect compares the workspace only with the stored text, and the event carries the text of an older write.

**Stale echo (NoStaleEcho).** Shortest path under `shared-read`:

1. Tab A: the person makes change 1. The click saves `{1}`. A `storage` event for `{1}` goes to tab B.
2. Tab A: the person makes change 2. The click saves `{1, 2}`. A second event goes to tab B.
3. Tab B receives the first event and dispatches `workspace/replaced` with `{1}`.
4. Tab B renders before it receives the second event. Its save effect reads `{1, 2}` from `localStorage`, which is not equal to `{1}`, so it writes `{1}`.
5. Tab A receives that event and shows `{1}`. Change 2 is gone from the tab that the person uses. Tab B usually writes `{1, 2}` again when it handles the second event. The model has no tab close, but the code shows that if tab B closes before that, change 2 is lost.

Under `render-between-events`, the path is the same, but tab B receives both events and renders between them.

**Lost completion (NoLostChange).** The path starts as above. Then tab A's strike timer in `OpenTaskItem.tsx` dispatches `task/completed` (change 3). Before tab A renders, it handles the stale `{1}` event from tab B. `workspace/replaced` replaces the workspace, so the completion is not in any tab, in storage, or in any event. The person sees the task open again.

**No convergence (Converge).** The two tabs can keep writing older and newer values over each other. Each round needs the same order of renders and events, so a real browser leaves the loop by chance. Nothing in the code ends it.

The six runs are in `known-findings.json` as open findings. Do not remove a run from that file unless a fix makes it GONE. A two-tab run in a real browser has not confirmed the findings. The `todo-crud-check` skill found the same stale echo through its effect on undo.

## Is a NEW result a real bug or a modeling error?

1. Read the path in the runner output, or with `/statechart`.
2. For each step, find the code in the table below. Check that the code can take that step in that state. A click needs a tab with no received event and no pending render. A storage event reaches a tab only after the write, in write order.
3. If a step cannot happen in the app, the model is wrong. Fix `TabSync.tla`. Do not weaken a property, and do not remove a browser model.
4. If every step can happen, it is a finding. Report it with the steps in the code's words. Do not change product code unless the user asks. Add the run to `known-findings.json` only after the user accepts the finding as open.

## What the model copies from the code

| Model action or value | Code |
| --- | --- |
| `Click(t)`: apply a change and save at once, only in a tab with no received event and no pending render | a dispatch from a click, a key, or a blur: `remove`, `undo`, `addTask`, `addList`, `actions.move`, `onSound`, `onRename` in `src/App.tsx`; `src/app/runShortcut.ts`; `src/ui/TaskBody.tsx`; `src/ui/DoneTaskItem.tsx`; `src/ui/ListTabs.tsx`. React renders a discrete event and flushes its passive effects before the next event. |
| `StrikeTimer(t)`: apply a change, render later | a dispatch outside a discrete event: `complete` from the `setTimeout` and `completeOnLeave` on unmount in `src/ui/OpenTaskItem.tsx`, and `onReorder` during a drag in `src/ui/OpenTasks.tsx`. React renders it in a later task. |
| `SaveEffect`: skip if the read text equals the workspace, else write; no event if the stored text does not change | the first `useEffect` in `src/app/useWorkspace.ts`, and `setItem`, which fires no `storage` event for an unchanged value |
| `Deliver(t)`: the event reaches the tab, in write order | the browser's `storage` event for `so-muc.workspace` |
| `StorageEvent(t)`: replace the workspace, render later | the second `useEffect` in `useWorkspace.ts` and the `workspace/replaced` case in `workspaceReducer` (`src/domain/workspace.ts`), which always returns a new object, so the tab always renders |
| `Render(t)`: run the save effect once for the latest workspace | the React render after a non-discrete dispatch |
| a value is the set of its changes | `JSON.stringify(workspace)`; `decodeWorkspace` (`src/domain/storage.ts`) parses every text that a tab writes |

## Bounds and assumptions

- Two tabs, A and B. Only tab A takes changes. Tab B is open and only receives events. Three changes.
- TLC explores every reachable state within these bounds, so a PASS covers every order of steps, not only short ones.
- A click is atomic with its save. A tab takes a click only when it has no received event and no pending render.
- Every stored text parses. Every `setItem` succeeds.
- Fairness: every event is delivered and handled, and every pending render runs.

## Not covered

- Changes from both tabs. The runner does not check them. Set `Writers = {"A", "B"}` in a scratch config to explore them. Under `fifo-cache`, TLC finds an open break of NoLostChange in four steps:
  1. Tab A: a click saves change 1. An event goes to tab B.
  2. Tab B: the strike timer dispatches `task/completed` (change 2). Tab B has not rendered yet.
  3. Tab B receives the event for change 1.
  4. Tab B dispatches `workspace/replaced`. The completion is not in any tab, in storage, or in any event, so it is lost.
  
  The user has not decided whether this is an open finding. TLC also finds that the tabs can stay different under `fifo-cache`. That result depends on how the browser applies a remote write to a key that the tab has just written, and the model does not copy that.
- What a change contains. The model does not check the reducer. The `todo-crud-check` skill checks the reducer, undo, and the toast.
- Text that does not parse, a failed `setItem` (the save banner), the corrupt-data backup, a tab that opens or closes, the active list in `sessionStorage`, and the focus code.
- The UI. Use the `verify-so-muc` skill for that, only when the user asks.

## Proof that the check can fail

Each mutant below was applied to `TabSync.tla`, as it would be after the same change in the code. The run gave exit code 1 with the NEW lines shown. Then the file was restored.

| Code change | Model mutant | NEW |
| --- | --- | --- |
| Remove the early `return` in the first `useEffect` of `useWorkspace.ts` | `IF ReadStored(t) = ws` becomes `IF FALSE` in `SaveEffect` | `fifo-cache: NoStaleEcho`, `fifo-cache: NoLostChange`, `fifo-cache: Converge` |
| Remove the `workspace/replaced` dispatch in the storage listener | `StorageEvent` removes the event from `inbox` and keeps `state` and `dirty` unchanged (no dispatch, so no render) | `fifo-cache: Converge` |

## Coverage record

Sync commit: `00ca19562cfc7e20497072f465efe1dea898951f`. At this commit, the model describes the code, and the baseline above is the output.

Covered files and functions:

- `src/app/useWorkspace.ts`: the save effect and the storage listener. The `todo-crud-check` skill also covers this file.
- `src/domain/workspace.ts`: the `workspace/replaced` case of `workspaceReducer`.
- `src/domain/storage.ts`: `decodeWorkspace`, `saveWorkspace`, `WORKSPACE_KEY`.
- `src/app/browserStorage.ts`: `readText`.
- `src/ui/OpenTaskItem.tsx`: the strike timer, `complete`, `completeOnLeave`.
- `src/ui/OpenTasks.tsx`: `onReorder`.
- The dispatch sites in `src/App.tsx`, `src/app/runShortcut.ts`, `src/ui/TaskBody.tsx`, `src/ui/DoneTaskItem.tsx`, `src/ui/ListTabs.tsx`.

See what changed since the sync commit:

```bash
git -C <root> diff --stat 00ca19562cfc7e20497072f465efe1dea898951f -- src/app/useWorkspace.ts src/domain/workspace.ts src/domain/storage.ts src/app/browserStorage.ts src/ui/OpenTaskItem.tsx src/ui/OpenTasks.tsx src/App.tsx src/app/runShortcut.ts src/ui/TaskBody.tsx src/ui/DoneTaskItem.tsx src/ui/ListTabs.tsx
```

## Update the verification after a change

1. Run the diff command above. Read every change in the covered code.
2. For each change, find its row in "What the model copies from the code". Make the same change in `TabSync.tla`. A new place that dispatches outside a click is a `StrikeTimer`-like action. A new write to `so-muc.workspace` is a new save.
3. Run `pnpm -C <root> verify:tab-sync`. Triage each NEW and GONE line as described above.
4. Apply at least one mutant from the table and confirm that the run fails. Restore the file.

A change to the code alone does not make the run fail. The model is a hand model. The run fails only after step 2 carries the change into `TabSync.tla`.
5. Move the sync commit forward only after you confirm that the model describes the code at the new commit. Write the full commit hash.
