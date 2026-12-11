# Complete tasks and the done group

A person ticks the checkbox of an open task. An ink line strikes the title, and after 460 ms the task slides to the done group below the open tasks. When the last open task of a list is done, a seal lands and confetti fires. A person reopens a done task, filters the page, and clears all done tasks with a 5-second undo.

## Sub-features

- `done-complete` strikes the title and moves the task to the done group after 460 ms.
- `done-cancel` cancels the completion with a second click during the strike.
- `done-seal` shows the seal and the text `All done. Take a little break.` when no open task is left.
- `done-reopen` returns a done task to its earlier position among the open tasks.
- `done-toggle` folds and unfolds the done group. The filter `Done` has no toggle.
- `done-filter` shows all tasks, only open tasks, or only done tasks.
- `done-clear-undo` deletes all done tasks of the list and offers `Undo`.

## How to get to it (user POV)

- Tick the checkbox at the left of a task.
- Press `Space` on a focused task row.
- Choose `Done <n>` above the done tasks to fold the group.
- Choose `All`, `Open`, or `Done` in the page footer.
- Choose `Clear done` in the page footer.

## Driving it with agent-browser

Preconditions:

- Baseline state, then add `Mua mực tàu` as in [add-task.md](./add-task.md).

- **Cancel during the strike.** Add a task `Tưới cây` too. Run `AB batch "find role checkbox click --name 'Tưới cây'" "find role checkbox click --name 'Tưới cây'"`, then `AB wait 700`. `Tưới cây` stays an open task with `checked=false`. `AB eval 'JSON.parse(localStorage.getItem("so-muc.workspace")).lists[0].tasks.map(t=>t.title+":"+t.completedAt)'` shows `null` for both tasks. Status: `proven` (run 20261120-1015).
- **Complete a task.** Run `AB find role checkbox click --name 'Mua mực tàu'`, `AB wait 900`, and `AB snapshot -c -s 'article'`. The region `Done 1` contains a `checkbox` `Mua mực tàu` with `checked=true`. `Tưới cây` is still open. Storage has a number in `completedAt`. Status: `proven` (run 20261120-1015).
- **Fold the group.** Run `AB find role button click --name 'Done 1'`. The button has `expanded=false`, and the done task is hidden. A second click unfolds it. Status: `proven` (run 20261120-1015).
- **Complete the last task.** Run `AB find role checkbox click --name 'Tưới cây'` and `AB wait --text 'All done'`. The `img` `Red seal: all tasks done` and the text `All done. Take a little break.` show. The region is `Done 2`, with the newest done task first. Status: `proven` (run 20261120-1015).
- **Filter.** Run `AB find text 'Open' click --exact` and `AB snapshot -c -s 'article'`. The `radio` `Open` has `checked=true`, and the done group is gone. The seal still shows. Run `AB find text 'Done' click --exact`. The done group shows with a plain heading `Done 2` and no toggle button. The seal still shows. Run `AB find text 'All' click --exact` to return. Status: `proven` (run 20261120-1015).
- **Clear done and undo.** Run `AB batch --bail "find role button click --name 'Clear done'" "wait --text 'Undo'" "get text '.toast-region'" "storage local so-muc.workspace" "find role button click --name 'Undo'" "wait --text 'Tưới cây'"`. The toast says `Deleted 2 tasks`. The storage read inside the batch has no tasks. After the undo, both tasks are done again with the same `completedAt` values. Status: `proven` (run 20261120-1015).
- **Reopen.** Run `AB find role checkbox click --name 'Mua mực tàu'` on the done task. The task returns to the open tasks, and the seal goes away. Storage has `"completedAt":null`. Status: `proven` (run 20261120-1015).
- **Complete with Space.** Run `AB find role heading click --name 'MyWorks'`, `AB press ArrowDown`, `AB press Space`, and `AB wait 900`. The focused task is done in storage. Status: `proven` (run 20261120-1015).
- **Nothing done.** Reopen every task, then run `AB find text 'Done' click --exact`. The page says `No tasks are done in this list yet.` The button `Clear done` is disabled. Status: `proven` (run 20261120-1015).
- **Proof.** Run `AB snapshot -c > <dir>/<n>-done.aria.txt`, `AB screenshot <dir>/<n>-done.png`, and `AB storage local so-muc.workspace > <dir>/<n>-done.storage.txt`.

## Gotchas

- The completion saves 460 ms after the click. Storage read at once still shows `"completedAt":null`. Wait 900 ms, or `wait --text 'All done'` for the last task.
- A second click within 460 ms cancels the completion. Do not click a checkbox twice by mistake.
- The filter radios are visually hidden. Click the label text with `find text '<label>' click --exact`. Without `--exact`, `Open` also matches `open tasks` in the counter.
- `wait --text 'Done'` matches the filter label at once. Wait for other text.
- With `set media light reduced-motion`, the strike takes 0 ms and confetti does not fire.
- Confetti fires only in the tab where the person completed the last open task.
