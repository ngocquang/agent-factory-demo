---
name: verify-so-muc
description: Drive MyWorks, the Vite + React todo web app in this repo, in a real Chrome through agent-browser, and capture proof (ARIA snapshots, screenshots, localStorage). Use it when you must show that a UI change works in the running app, not only in unit tests. It covers tasks, the done group, lists, search, undo, and persistence.
---

# verify-so-muc

MyWorks is one static web page. The user surface is the browser UI only. There is no server, no API, and no CLI. All data lives in the `localStorage` and `sessionStorage` of the page origin.

Other surfaces, not driven by this skill:

- Unit tests for the domain and app logic: `pnpm -C <root> test`.
- The production build: `pnpm -C <root> build` writes a static site to `<root>/dist/`.

## Rules for this repo

- The user forbids unrequested e2e runs. Drive the browser only when the user asks for a verification or a proof.
- `<root>` is the absolute path of the checkout. Read it with `git rev-parse --show-toplevel`. A worktree is `<main checkout>/.worktrees/<branch>`.
- Write absolute paths in every command. Do not write `cd X && cmd`. Use `pnpm -C <root>`.
- Run every `agent-browser` command outside the Claude Code sandbox. Inside it, the daemon stops at startup with `Daemon process exited during startup with no error output`. In Claude Code, send each `agent-browser` command through Bash with `dangerouslyDisableSandbox: true`. The dev server, `curl`, `mkdir`, and `ls` run inside the sandbox.
- Use your own named browser session. Do not use the default session. Do not use `--restore`.
- Do not use Playwright. agent-browser is the harness.

## Launch

1. If `<root>/node_modules` does not exist (a new worktree), run `pnpm -C <root> install --frozen-lockfile` first. Run it outside the sandbox. Inside it, pnpm fails with `ERR_PNPM_STORE_DIR_OPEN_OPERATION_LOCK`.
2. Pick a port. The default is `5199`. Each port is a separate origin, so each port has its own `localStorage`. If a second run needs its own instance, use `5198`, `5197`, and so on.
3. Start the dev server as a harness background task. Do not use `nohup`, `&`, or a pidfile.

   ```bash
   pnpm -C <root> dev --port 5199 --strictPort --host 127.0.0.1
   ```

   In the Claude Code REPL, start it with `const server = await $\`pnpm -C ${root} dev --port 5199 --strictPort --host 127.0.0.1\`.timeout(4000)` and keep `server.running.taskId` and `server.running.outputPath`.
4. Wait for the ready line `➜  Local:   http://127.0.0.1:5199/` in the task output file. If the output says that the port is already in use, another instance owns that port. Do not drive it. Pick another port.
5. Get the session name. The name is stable for the worktree, so only one run per worktree can drive the app at a time.

   ```bash
   agent-browser session id --scope worktree --prefix verify-so-muc
   ```

   The name depends on the checkout path. Run the command in `<root>` and do not copy a name from an earlier run. This document writes it as `<S>`. This command runs inside the sandbox.

   Run `agent-browser session list` before you open the app. If `<S>` is in the list, another run in this worktree owns the session. Do not drive it, and do not close it. Wait for that run to end, or work in another worktree.
6. Open the app and wait for the first list.

   ```bash
   agent-browser --session <S> open http://127.0.0.1:5199/
   agent-browser --session <S> wait --text 'Việc của tôi'
   ```

   A new session starts with empty storage. The page shows one list «Việc của tôi», no tasks, and the text `Viết việc đầu tiên của bạn lên dòng kẻ phía trên nhé.` Chrome can print a warning that it is behind the stable release. The warning does not block the run.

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

- Find controls by ARIA role and accessible name: `agent-browser --session <S> find role <role> <action> --name '<name>'`. Copy names verbatim, with the Vietnamese diacritics and the «» marks.
- `--name` matches a substring: `--name 'Nhà cửa'` clicked the tab `Nhà cửa , 1 việc đang làm`. When one name was an exact match, agent-browser took it: `--name 'Thêm'` clicked the add button, not `Thêm danh sách`. Nobody has tested two substring matches without an exact match. Take a snapshot after each action to confirm the target.
- Do not use `--exact` with `find role`. `find role button click --name 'Nhà cửa' --exact` failed in the observed run. Use a substring name. `--exact` works with `find text`.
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

Stable handles, seen live on 2026-11-20:

| Control | Role | Accessible name |
| --- | --- | --- |
| Sheet | `article` | `MyWorks` |
| Search field | `searchbox` | `Tìm việc trong mọi danh sách` |
| Clear search | `button` | `Xoá chữ đang tìm` |
| Sound toggle | `button` | `Âm thanh` (read `aria-pressed` with `get attr`) |
| Help | `button` | `Phím tắt`, opens `dialog` `Phím tắt` with `button` `Đóng bảng phím tắt` |
| List tabs | `navigation` | `Danh sách việc` |
| List tab | `button` | `<list>`, or `<list> , N việc đang làm` |
| List menu (active tab only) | `button` | `Tuỳ chọn cho danh sách «<list>»` |
| List menu items | `menuitem` | `Đổi tên`, `Xoá danh sách` (only with 2 lists or more) |
| New list | `button` | `Thêm danh sách`, opens `textbox` `Tên danh sách mới` |
| Rename field | `textbox` | `Đổi tên danh sách «<list>»` |
| Add field | `textbox` | `Việc mới cho «<list>»` |
| Add button | `button` | `Thêm` |
| List page | `region` | `Việc trong «<list>»` |
| Open tasks | `list` | `Việc đang làm` |
| Task checkbox | `checkbox` | `<title>` |
| Priority | `button` | `Ưu tiên: Không`, `Thấp`, `Vừa`, or `Cao`; items are `menuitemradio` |
| Due date | `button` | `Đặt hạn chót`, or `Hạn chót: <label>. Đổi hạn chót`; `<label>` is `Hôm nay`, `Ngày mai`, `Quá hạn N ngày`, or a short date; clear is `Bỏ hạn chót` |
| Task menu | `button` | `Tuỳ chọn cho việc «<title>»` |
| Task menu items | `menuitem` | `Sửa`, one item per other list, `Xoá` |
| Title editor | `textbox` | `Sửa tên việc` |
| Done group | `region` | `Đã xong <n>`, toggle `button` `Đã xong <n>` (no toggle in the filter `Đã xong`) |
| Filter | `radio` | `Tất cả`, `Đang làm`, `Đã xong` |
| Clear done | `button` | `Xoá mục đã xong` |
| Undo toast | `button` | `Hoàn tác` |
| Search results | `region` | `Kết quả tìm kiếm` |
| Seal | `img` | `Dấu son: mọi việc đã xong` |

## Evidence

Put all proof in `<root>/verify-artifacts/<feature-id>/<stamp>/`. Write `<stamp>` as a literal such as `20261120-0615`. Do not write `$(date)` in a path.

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

Reference proofs are committed in `<root>/verify-artifacts/`: `add-task/20261120-0616/`, and one folder per feature under `<feature-id>/20261120-1015/`. Each `log.md` shows the format: each command, the expected result, and the output.

## Maintenance

Run `/maintain-verification-skill` to keep this skill and the feature map true to the app.
