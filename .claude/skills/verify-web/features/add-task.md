# Add a task

A person writes a title in the add field of the active list and saves it with Enter or the `Add` button. The new task goes to the top of the open tasks. An empty title is rejected with a hint. The task is still there after a reload, and a second tab shows it without a reload.

## Sub-features

- `add-enter` adds a task with Enter in the add field.
- `add-button` adds a task with the `Add` button.
- `add-shortcut` moves the focus to the add field with `N`.
- `add-top` puts the new task at the top of the open tasks.
- `add-empty` rejects an empty title, shows a hint, and shakes the field.
- `add-max` stops a title at 200 characters.
- `add-persist` keeps the task after a reload.
- `add-other-tab` shows the new task in a second tab without a reload.

## How to get to it (user POV)

- Type in the field `Write a task…` under the list tabs, then press Enter.
- Type in the same field, then choose `Add`.
- Press `N` while no text field has focus. Then type and press Enter.

## Driving it with agent-browser

Preconditions:

- Baseline state: one list «My tasks», no tasks.
- Doctor passes.

- **Add with Enter.** Type `Buy milk` and press Enter. Run `AB find role textbox fill 'Buy milk' --name 'New task for «My tasks»'`, `AB press Enter`, and `AB wait --text 'Buy milk'`. The region `Tasks in «My tasks»` contains a `checkbox` `Buy milk` with `checked=false`. The tab name becomes `My tasks , 1 open`. Status: `proven 2026-12-11` for the add (`verify-artifacts/add-task/20261211-1330/`); the tab name `My tasks , 2 open` was `observed 2026-12-11`.
- **Check storage.** Run `AB storage local so-muc.workspace`. The task has `"title":"Buy milk"`, `"completedAt":null`, `"priority":"none"`, and `"due":null`. Status: `proven 2026-12-11`.
- **Add with the button.** Type `Water the plants` and choose `Add`. Run `AB find role textbox fill 'Water the plants' --name 'New task for «My tasks»'`, `AB find role button click --name 'Add'`, and `AB wait --text 'Water the plants'`. `Water the plants` is the first task, above `Buy milk`. The add field is empty. The tab name has `, 2 open`, and no `New list name` field opened. Status: `proven 2026-12-11` for the add and the order. The empty field is `unproven`.
- **Reject an empty title.** With the field empty, choose `Add`. Run `AB batch --bail "find role button click --name 'Add'" "get text '.add-task-hint'" "get attr '.add-task-input' aria-invalid"`. The output has a hint text and `true`. The hint text is `You haven't written anything yet. Type a few words, then press Enter.` The task count in storage does not change. Status: `unproven`.
- **Shortcut entry.** Move the focus to the page, then press `N`. Run `AB find role heading click --name 'MyWorks'`, `AB press n`, and `AB eval 'document.activeElement.getAttribute("aria-label")'`. The output is `"New task for «My tasks»"`. Status: `unproven`.
- **Persist after reload.** Run `AB reload` and `AB wait --text 'Buy milk'`, then `AB snapshot -i`. The same tasks show in the same order. Status: `proven 2026-12-11`.
- **Second tab.** Open a second tab, add a task in the first tab, and look at the second tab. Run `AB tab new http://127.0.0.1:5199/` and `AB wait --text 'Water the plants'`. Run `AB tab`. It lists `[t1]` and `[t2]`, and the arrow marks the active tab. Run `AB tab t1`, then `AB batch --bail "find role textbox fill 'Write the report' --name 'New task for «My tasks»'" "press Enter" "wait --text 'Write the report'"`. Run `AB tab t2` and `AB wait --text 'Write the report'`. The second tab shows `Write the report` above `Water the plants` without a reload. `AB eval 'performance.getEntriesByType("navigation").length'` returns `1`. Status: `unproven`.
- **Stop at 200 characters.** Fill the add field with 201 ASCII characters and press Enter. Run `AB find role textbox fill '<201 × a>' --name 'New task for «My tasks»'`, `AB press Enter`, and `AB eval 'JSON.parse(localStorage.getItem("so-muc.workspace")).lists[0].tasks[0].title.length'`. The output is `200`. Status: `unproven`.
- **Proof.** Capture the result. Run `AB snapshot -c > <dir>/<n>-tasks.aria.txt`, `AB screenshot <dir>/<n>-tasks.png`, and `AB storage local so-muc.workspace > <dir>/<n>-tasks.storage.txt`. The artifacts show the `MyWorks` heading and the added titles. Status: `proven 2026-12-11`.

## Gotchas

- `--name 'Add'` can also match `Add list`. Take a snapshot after the click to confirm that no `New list name` field opened.
- The empty-title hint disappears after 3.2 seconds. Read it in the same `batch` as the click.
- `snapshot -c -s '.add-task'` may not show the hint text. Read the hint with `get text '.add-task-hint'`.
- After `fill`, the focus stays in the field, and shortcuts do nothing. Move the focus to the page before you press `n`.
- A new task clears the search text. If a search was open, the list page returns.
- The field has `maxlength` 200. `fill` with a longer text keeps only the first 200 characters.
- The tab name gains `, N open`. Do not use `--exact` on the tab.
