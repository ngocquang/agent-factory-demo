# Add a task

A person writes a title in the add field of the active list and saves it with Enter or the `Thêm` button. The new task goes to the top of the open tasks. An empty title is rejected with a hint. The task is still there after a reload, and a second tab shows it without a reload.

## Sub-features

- `add-enter` adds a task with Enter in the add field.
- `add-button` adds a task with the `Thêm` button.
- `add-shortcut` moves the focus to the add field with `N`.
- `add-top` puts the new task at the top of the open tasks.
- `add-empty` rejects an empty title, shows a hint, and shakes the field.
- `add-max` stops a title at 200 characters.
- `add-persist` keeps the task after a reload.
- `add-other-tab` shows the new task in a second tab without a reload.

## How to get to it (user POV)

- Type in the field `Viết một việc cần làm…` under the list tabs, then press Enter.
- Type in the same field, then choose `Thêm`.
- Press `N` while no text field has focus. Then type and press Enter.

## Driving it with agent-browser

Preconditions:

- Baseline state: one list «Việc của tôi», no tasks.
- Doctor passes.

- **Add with Enter.** Type `Mua mực tàu` and press Enter. Run `AB find role textbox fill 'Mua mực tàu' --name 'Việc mới cho «Việc của tôi»'`, `AB press Enter`, and `AB wait --text 'Mua mực tàu'`. The region `Việc trong «Việc của tôi»` contains a `checkbox` `Mua mực tàu` with `checked=false`. The tab name becomes `Việc của tôi , 1 việc đang làm`. Status: `proven` (run 20261120-1015).
- **Check storage.** Run `AB storage local so-muc.workspace`. The task has `"title":"Mua mực tàu"`, `"completedAt":null`, `"priority":"none"`, and `"due":null`. Status: `proven` (run 20261120-1015).
- **Add with the button.** Type `Tưới cây` and choose `Thêm`. Run `AB find role textbox fill 'Tưới cây' --name 'Việc mới cho «Việc của tôi»'`, `AB find role button click --name 'Thêm'`, and `AB wait --text 'Tưới cây'`. `Tưới cây` is the first task, above `Mua mực tàu`. The add field is empty. The tab name has `2 việc đang làm`, and no `Tên danh sách mới` field opened. Status: `proven` (run 20261120-1015).
- **Reject an empty title.** With the field empty, choose `Thêm`. Run `AB batch --bail "find role button click --name 'Thêm'" "get text '.add-task-hint'" "get attr '.add-task-input' aria-invalid"`. The output has `Bạn chưa viết gì. Hãy gõ vài chữ rồi nhấn Enter.` and `true`. The task count in storage does not change. Status: `proven` (run 20261120-1015).
- **Shortcut entry.** Move the focus to the page, then press `N`. Run `AB find role heading click --name 'MyWorks'`, `AB press n`, and `AB eval 'document.activeElement.getAttribute("aria-label")'`. The output is `"Việc mới cho «Việc của tôi»"`. Status: `proven` (run 20261120-1015).
- **Persist after reload.** Run `AB reload` and `AB wait --text 'Mua mực tàu'`, then `AB snapshot -i`. The same tasks show in the same order. Status: `proven` (run 20261120-1015).
- **Second tab.** Open a second tab, add a task in the first tab, and look at the second tab. Run `AB tab new http://127.0.0.1:5199/` and `AB wait --text 'Tưới cây'`. Run `AB tab`. It lists `[t1]` and `[t2]`, and the arrow marks the active tab. Run `AB tab t1`, then `AB batch --bail "find role textbox fill 'Gọi bà' --name 'Việc mới cho «Việc của tôi»'" "press Enter" "wait --text 'Gọi bà'"`. Run `AB tab t2` and `AB wait --text 'Gọi bà'`. The second tab shows `Gọi bà` above `Tưới cây` without a reload. `AB eval 'performance.getEntriesByType("navigation").length'` returns `1`. Status: `proven` (run 20261120-1015).
- **Stop at 200 characters.** Fill the add field with 201 ASCII characters and press Enter. Run `AB find role textbox fill '<201 × a>' --name 'Việc mới cho «Việc của tôi»'`, `AB press Enter`, and `AB eval 'JSON.parse(localStorage.getItem("so-muc.workspace")).lists[0].tasks[0].title.length'`. The output is `200`. Status: `proven` (run 20261120-1015).
- **Proof.** Capture the result. Run `AB snapshot -c > <dir>/<n>-tasks.aria.txt`, `AB screenshot <dir>/<n>-tasks.png`, and `AB storage local so-muc.workspace > <dir>/<n>-tasks.storage.txt`. The artifacts show the `MyWorks` heading and the added titles.

## Gotchas

- `--name 'Thêm'` also matches `Thêm danh sách`. In observed runs the exact match won. Take a snapshot after the click to confirm that no `Tên danh sách mới` field opened.
- The empty-title hint disappears after 3.2 seconds. Read it in the same `batch` as the click.
- `snapshot -c -s '.add-task'` does not always show the hint text. In the 20261120-1015 run, the hint was present, but the snapshot had no paragraph text. Read the hint with `get text '.add-task-hint'`.
- After `fill`, the focus stays in the field, and shortcuts do nothing. Move the focus to the page before you press `n`.
- A new task clears the search text. If a search was open, the list page returns.
- The field has `maxlength` 200. `fill` with a longer text keeps only the first 200 characters.
- The tab name gains `, N việc đang làm`. Do not use `--exact` on the tab.
