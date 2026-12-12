---
name: verify-web
description: Drive MyWorks, the Vite + React todo web app (package so-muc) in this repo, in a real Chrome through agent-browser, and capture proof (ARIA snapshots, screenshots, localStorage). Use it when you must show that a UI change works in the running app, not only in unit tests. It covers tasks, the done group, lists, search, undo, and persistence. MyWorks has no other surface, so this is the only verify skill.
disable-model-invocation: true
---

# verify-web

MyWorks is one static web page. The user surface is the browser UI only. There is no server, no API, and no CLI. All data lives in the `localStorage` and `sessionStorage` of the page origin.

Other surfaces, not driven by this skill:

- Unit tests for the domain and app logic: `pnpm -C <root> test`.
- The production build: `pnpm -C <root> build` writes a static site to `<root>/dist/`.

## Rules for this repo

- The user forbids unrequested e2e runs. Drive the browser only when the user asks for a verification or a proof.
- `<root>` is the absolute path of the checkout. Read it with `git rev-parse --show-toplevel`. A worktree is `<main checkout>/.worktrees/<branch>`.
- Write absolute paths in every command. Do not write `cd X && cmd`; a hook blocks it. Use `pnpm -C <root>` and `git -C <root>`.
- Run every `agent-browser` command outside the Claude Code sandbox. In Claude Code, send each `agent-browser` command through Bash with `dangerouslyDisableSandbox: true`. The dev server, `curl`, `mkdir`, and `ls` run inside the sandbox.
- Use your own named browser session. Do not use the default session. Do not use `--restore`.
- Do not use Playwright. agent-browser is the harness.

## Launch

1. Check that `<root>/node_modules` exists. A worktree made with `git coworktree add` gets it through `.worktreeinclude`. If it is missing, run `git coworktree include <root>` first. Do not run `pnpm install` in a worktree unless the branch changes the lockfile. If you must, run it outside the sandbox: inside it, pnpm fails with `ERR_PNPM_STORE_DIR_OPEN_OPERATION_LOCK`.
2. Pick a port. The default is `5199`. Each port is a separate origin, so each port has its own `localStorage`. If a second run needs its own instance, use `5198`, `5197`, and so on.
3. Start the dev server as a harness background task. Do not use `nohup`, `&`, or a pidfile.

   ```bash
   pnpm -C <root> dev --port 5199 --strictPort --host 127.0.0.1
   ```

   In the Claude Code REPL, start it with `const server = await $\`pnpm -C ${root} dev --port 5199 --strictPort --host 127.0.0.1\`.timeout(5000)` and keep `server.running.taskId` and `server.running.outputPath`. The output starts with a pnpm warning `ERR_PNPM_STORE_DIR_OPEN_OPERATION_LOCK` from the sandbox. The warning does not stop Vite.
4. Wait for the ready line `➜  Local:   http://127.0.0.1:5199/` in the task output file. If the output says that the port is already in use, another instance owns that port. Do not drive it. Pick another port.
5. Name the browser session `verify-web-<branch>`. Get `<branch>` from `git -C <root> branch --show-current` and replace each character that is not a letter, a digit, or `-` with `-`. On the branch `verify-web` the name is `verify-web-verify-web`. This document writes it as `<S>`. Only one run per branch can drive the app at a time.

   Run `agent-browser session list` before you open the app. If `<S>` is in the list, another run on this branch owns the session. Do not drive it, and do not close it. Wait for that run to end, or work in another worktree.
6. Open the app and wait for the first list.

   ```bash
   agent-browser --session <S> open http://127.0.0.1:5199/
   agent-browser --session <S> wait --text 'My tasks'
   ```

   A new session starts with empty storage. The page shows one list `My tasks`, no tasks, and the text `Just write your first task.` Chrome can print a warning that it is behind the stable release. The warning does not block the run.

To get the first-run state again, close the session and open it again (Cleanup step 1, then Launch step 6). Do not clear or write storage to reset state.

## Doctor

Run these read-only checks first, and again when something looks wrong.

1. The server answers and serves MyWorks:

   ```bash
   curl -s http://127.0.0.1:5199/ | grep -o '<title>MyWorks</title>'
   ```

   No output means that nothing serves the page on that port.
2. You own the server. The task output file that you started shows the `Local:` line for this port and has no `[killed]` line. If you did not start the server, do not drive it.
3. The browser session is yours and is on the app:

   ```bash
   agent-browser session list
   agent-browser --session <S> get url
   agent-browser --session <S> get title
   ```

   Expect `<S>` in the list, `http://127.0.0.1:5199/`, and `MyWorks`.
4. The workspace parses:

   ```bash
   agent-browser --session <S> storage local so-muc.workspace
   ```

   Expect `so-muc.workspace: {"version":1,"lists":[...],"soundOn":false}`.

## Drive

Read [features/README.md](features/README.md) first. Each feature file is a recipe with exact commands.

Conventions:

- Find controls by ARIA role and accessible name: `agent-browser --session <S> find role <role> <action> --name '<name>'`. Copy names verbatim, with the «» marks.
- `--name` matches a substring. `--name 'My tasks'` clicks the tab `My tasks , 2 open`. If one name is an exact match, agent-browser takes it: `--name 'Add'` clicks the add button, not `Add list`. Take a snapshot after each action to confirm the target.
- Do not use `--exact` with `find role`; it failed in an earlier run. Use a substring name. `--exact` works with `find text`.
- Use `@eN` refs from `snapshot -i` only until the page changes. Take a new snapshot after each change.
- `snapshot -c` can leave out the text of a live region, such as the empty-title hint. Read such text with `get text '<selector>'`.
- `eval` runs in the page scope, and a top-level `const` stays declared. Wrap multi-statement code in `(() => { ... })()`, or the next `eval` fails with `Identifier ... has already been declared`.
- Send a timed sequence as one `batch --bail` call, for example a delete and its undo inside the 5-second toast.
- Shortcuts do nothing while a text field has focus. After `fill`, the focus stays in the field. To move the focus to the page body, run `agent-browser --session <S> find role heading click --name 'MyWorks'`.
- Build state through the UI. Read storage as evidence. Do not write storage to seed data.

Storage keys:

| Store | Key | Content |
| --- | --- | --- |
| `localStorage` | `so-muc.workspace` | The workspace JSON: lists, tasks, `soundOn` |
| `localStorage` | `so-muc.workspace.corrupt` | A copy of stored text that did not parse |
| `sessionStorage` | `so-muc.active-list` | The active list ID of this tab |

Stable handles, seen live on 2026-12-11:

| Control | Role | Accessible name |
| --- | --- | --- |
| Sheet | `article` | `MyWorks` |
| Search field | `searchbox` | `Search tasks in all lists` |
| Clear search | `button` | `Clear search` |
| Sound toggle | `button` | `Sound` (read `aria-pressed` with `get attr`) |
| Help | `button` | `Shortcuts`, opens `dialog` `Keyboard shortcuts` with `button` `Close keyboard shortcuts` |
| List tabs | `navigation` | `Task lists` |
| List tab | `button` | `<list>`, or `<list> , N open` |
| List menu (active tab only) | `button` | `Options for list «<list>»` |
| List menu items | `menuitem` | `Rename`, `Delete list` (only with 2 lists or more) |
| New list | `button` | `Add list`, opens `textbox` `New list name` |
| Rename field | `textbox` | `Rename list «<list>»` |
| Add field | `textbox` | `New task for «<list>»` |
| Add button | `button` | `Add` |
| List page | `region` | `Tasks in «<list>»` |
| Open tasks | `list` | `Open tasks` |
| Task checkbox | `checkbox` | `<title>` |
| Priority | `button` | `Priority: None`, `Low`, `Medium`, or `High`; items are `menuitemradio` |
| Due date | `button` | `Set due date`, or `Due: <label>. Change due date`; `<label>` is `Today`, `Tomorrow`, `Overdue N days`, or a short date such as `Nov 26`; the picker has `gridcell` `Friday, December 11, 2026` and buttons `Today`, `Clear` |
| Task menu | `button` | `Options for task «<title>»` |
| Task menu items | `menuitem` | `Edit`, one item per other list, `Delete` |
| Title editor | `textbox` | `Edit task title` |
| Done group | `region` | `Done <n>`, toggle `button` `Done <n>` |
| Filter | `radio` | `All`, `Open`, `Done` |
| Clear done | `button` | `Clear done` |
| Undo toast | `button` | `Undo`, next to the text `Deleted 1 task` |
| Search results | `region` | `Search results` |
| Seal | `img` | `Red seal: all tasks done` |

## Evidence

Put all proof in `<root>/verify-artifacts/<feature-id>/<stamp>/`. Write `<stamp>` as a literal such as `20261211-1330`. Do not write `$(date)` in a path. `verify-artifacts/` is in `.gitignore`, so the proof stays local and is not committed.

```bash
mkdir -p <root>/verify-artifacts/<feature-id>/<stamp>
agent-browser --session <S> snapshot -c > <root>/verify-artifacts/<feature-id>/<stamp>/<n>-<step>.aria.txt
agent-browser --session <S> screenshot <root>/verify-artifacts/<feature-id>/<stamp>/<n>-<step>.png
agent-browser --session <S> storage local so-muc.workspace > <root>/verify-artifacts/<feature-id>/<stamp>/<n>-<step>.storage.txt
```

Proof standards:

- Drive the real user path: clicks, keys, and text in fields. Do not call app functions, and do not set storage, to make a state.
- Capture the state before the action and the state after it. A final screen alone is not proof.
- Prove each mutation with a second view: `storage local so-muc.workspace`, then `reload` and a new snapshot, or a second tab.
- Record each command, its output, and the expected and observed result in `<root>/verify-artifacts/<feature-id>/<stamp>/log.md`.
- Name the feature ID and the entry point for each artifact. Do not report a path that you did not drive as verified through another path.
- `agent-browser --session <S> set media light reduced-motion` changes the code path: the strike takes 0 ms and confetti does not fire. Use it only for a reduced-motion check, and say so in the log.

## Cleanup

1. Close only your browser session. Do not run `close --all`.

   ```bash
   agent-browser --session <S> close
   ```
2. Stop only the dev server task that you started. In Claude Code, call `TaskStop` with its task ID (REPL: `await tools.TaskStop({task_id: server.running.taskId})`). In a plain terminal, press Ctrl-C in the terminal that runs it. Do not kill by process name or by port. The sandbox hides other processes, so `lsof` and `pkill` can hit a server that you do not own, or nothing.
3. Confirm the teardown:

   ```bash
   curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:5199/
   agent-browser session list
   ```

   Expect `000` (curl exit code 7), and no `<S>` in the list.
4. Confirm that the evidence survived: `ls <root>/verify-artifacts/<feature-id>/<stamp>/`. Cleanup never removes `verify-artifacts/`.

## Helpers

This skill ships no scripts. agent-browser is the harness, and every command above is complete.

## Maintenance

Run `/maintain-verification-skill` to keep this skill and the feature map true to the app.
