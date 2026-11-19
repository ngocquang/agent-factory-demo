# Complete tasks and the done group

A person ticks the checkbox of an open task. An ink line strikes the title, and after 460 ms the task slides to the done group below the open tasks. When the last open task of a list is done, a seal lands and confetti fires. A person reopens a done task, filters the page, and clears all done tasks with a 5-second undo.

## Sub-features

- `done-complete` strikes the title and moves the task to the done group after 460 ms.
- `done-cancel` cancels the completion with a second click during the strike.
- `done-seal` shows the seal and the text `Xong hết rồi. Nghỉ tay một chút nhé.` when no open task is left.
- `done-reopen` returns a done task to its earlier position among the open tasks.
- `done-toggle` folds and unfolds the done group.
- `done-filter` shows all tasks, only open tasks, or only done tasks.
- `done-clear-undo` deletes all done tasks of the list and offers `Hoàn tác`.

## How to get to it (user POV)

- Tick the checkbox at the left of a task.
- Press `Space` on a focused task row.
- Choose `Đã xong <n>` above the done tasks to fold the group.
- Choose `Tất cả`, `Đang làm`, or `Đã xong` in the page footer.
- Choose `Xoá mục đã xong` in the page footer.

## Driving it with agent-browser

Preconditions:

- Baseline state, then add `Mua mực tàu` as in [add-task.md](./add-task.md).

- **Complete the last task.** Run `AB find role checkbox click --name 'Mua mực tàu'`, `AB wait 900`, and `AB snapshot -c`. The region `Đã xong 1` contains a `checkbox` `Mua mực tàu` with `checked=true`. The `img` `Dấu son: mọi việc đã xong` shows. Storage has a number in `completedAt`. Status: `observed`.
- **Cancel during the strike.** Add a task `Tưới cây`. Run `AB batch "find role checkbox click --name 'Tưới cây'" "find role checkbox click --name 'Tưới cây'"`, then `AB wait 700`. `Tưới cây` stays an open task with `checked=false`, and storage has `"completedAt":null`. Status: `unproven`.
- **Reopen.** Run `AB find role checkbox click --name 'Mua mực tàu'` on the done task. The task returns to the open tasks. Storage has `"completedAt":null`. Status: `unproven`.
- **Filter.** Choose `Đang làm`. Run `AB find text 'Đang làm' click --exact` and `AB snapshot -i -s 'footer'`. The `radio` `Đang làm` has `checked=true`, and the done group is gone. Choose `Đã xong` the same way. Only the done group shows. With no done task, the page says `Chưa có việc nào xong trong danh sách này.` Status: `observed` for `Đang làm`, `unproven` for the rest.
- **Clear done and undo.** Run `AB batch --bail "find role button click --name 'Xoá mục đã xong'" "wait --text 'Hoàn tác'" "snapshot -c -s '.toast-region'" "find role button click --name 'Hoàn tác'"`. The toast says `Đã xoá <n> việc`. After the undo, the done tasks are back. Status: `unproven`.
- **Proof.** Run `AB snapshot -c > <dir>/<n>-done.aria.txt`, `AB screenshot <dir>/<n>-done.png`, and `AB storage local so-muc.workspace > <dir>/<n>-done.storage.txt`.

## Gotchas

- The completion saves 460 ms after the click. Storage read at once still shows `"completedAt":null`. The observed run waited 900 ms. `wait --text 'Xong hết rồi'` is untested.
- A second click within 460 ms cancels the completion. Do not click a checkbox twice by mistake.
- The filter radios are visually hidden. Click the label text with `find text '<label>' click --exact`. Without `--exact`, `Đang làm` also matches `việc đang làm` in the counter.
- `wait --text 'Đã xong'` matches the filter label at once. Wait for other text.
- With `set media light reduced-motion`, the strike takes 0 ms and confetti does not fire.
- Confetti fires only in the tab where the person completed the last open task.
