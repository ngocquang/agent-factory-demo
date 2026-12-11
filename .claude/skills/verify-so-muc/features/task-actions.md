# Change a task

A person changes an open task in place: the title, the priority, and the due date. A person also moves a task to another list, or deletes it and undoes the delete within 5 seconds.

## Sub-features

- `task-edit` changes the title in place.
- `task-priority` sets the priority to none, low, medium, or high.
- `task-due` sets or clears a due date. The chip shows `Today` on the day, `Tomorrow` for tomorrow, and `Overdue N days` after the day. Other dates show a short date such as `25 thg 12`.
- `task-move` moves the task to the top of another list.
- `task-delete-undo` deletes the task and offers `Undo` for 5 seconds.

## How to get to it (user POV)

- The task menu `Options for task «<title>»` has `Edit`, one item per other list, and `Delete`.
- Double-click the title to edit it.
- The chip `Priority: …` opens the priority menu. The calendar chip opens the date picker.
- Shortcuts on a focused task row: `E` edit, `P` cycle priority, `Delete` or `Backspace` delete.

## Driving it with agent-browser

Preconditions:

- Baseline state, then add `Gọi bà` to «My tasks» as in [add-task.md](./add-task.md).
- For `task-move`, also create the list `Nhà cửa` as in [lists.md](./lists.md). Then choose the tab `My tasks` again.

- **Edit from the menu.** Open the task menu and choose `Edit`. Run `AB batch --bail "find role button click --name 'Options for task «Gọi bà»'" "find role menuitem click --name 'Edit'"`. A `textbox` `Edit task title` with the value `Gọi bà` appears. Status: `proven` (run 20261120-1015).
- **Save the title.** Run `AB batch --bail "find role textbox fill 'Gọi bà ngoại' --name 'Edit task title'" "press Enter" "wait --text 'Gọi bà ngoại'"`. The checkbox name is `Gọi bà ngoại`. Storage has `"title":"Gọi bà ngoại"`. Status: `proven` (run 20261120-1015).
- **Cancel an edit.** Open the editor again, fill another title, and run `AB press Escape`. The stored title does not change. Status: `proven` (run 20261120-1015).
- **Set the priority.** Run `AB find role button click --name 'Priority: None'` and `AB find role menuitemradio click --name 'High'`. The chip name becomes `Priority: High`. Storage has `"priority":"high"`. Status: `proven` (run 20261120-1015).
- **Cycle the priority with `P`.** Run `AB find role heading click --name 'MyWorks'` and `AB press ArrowDown`. The first task row has the focus. Each `AB press p` moves the chip one step: `High` to `None`, then `Low`, `Medium`, and `High`. Status: `proven` (run 20261120-1015).
- **Set a due date.** The button `Set due date` opens the native date picker of Chrome. agent-browser cannot drive that picker. `fill '.due-input'` and `keyboard type` do not change the date. As scaffolding only, run `AB eval '(() => { const i = document.querySelector(".due-input"); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, "<YYYY-MM-DD>"); i.dispatchEvent(new Event("input", { bubbles: true })); return i.value })()'`. Report this step as scaffolding, not as the user path. The chip label and storage follow the date. Status: `proven` for the labels through the scaffold (run 20261120-1015). The picker path is unreachable. The run tried a click on `Set due date`, `fill '.due-input'`, and `focus` plus `keyboard type`.
  - Today: `Due: Today. Change due date`, and a `Remove due date` button. Storage has `"due":"<date>"`.
  - Yesterday: `Due: Overdue 1 day. Change due date`. Three days ago: `Overdue 3 days`.
  - Tomorrow: `Due: Tomorrow. Change due date`.
  - A later date this year: `25 thg 12`. A date in another year: `5 thg 1, 2027`.
- **Clear the due date.** Run `AB find role button click --name 'Remove due date'`. The chip is `Set due date` again. Storage has `"due":null`. Status: `proven` (run 20261120-1015).
- **Move to another list.** Open the task menu and choose `Nhà cửa`. Run `AB batch --bail "find role button click --name 'Options for task «Gọi bà ngoại»'" "find role menuitem click --name 'Nhà cửa'"`. The task leaves «My tasks». Run `AB find role button click --name 'Nhà cửa'`. `Gọi bà ngoại` is the first task there. Storage has the task under «Nhà cửa». Status: `proven` (run 20261120-1015).
- **Delete and undo.** Delete the task and choose `Undo` in one batch. Run `AB batch --bail "find role button click --name 'Options for task «Gọi bà ngoại»'" "find role menuitem click --name 'Delete'" "wait --text 'Undo'" "get text '.toast-region'" "storage local so-muc.workspace" "find role button click --name 'Undo'" "wait --text 'Gọi bà ngoại'"`. The toast says `Deleted 1 task`. The storage read inside the batch has no task `Gọi bà ngoại`. After the undo, the task is back at its position. Status: `proven` (run 20261120-1015).
- **Delete with the key.** Run `AB find role heading click --name 'MyWorks'`, `AB press ArrowDown`, and `AB press Delete`. The toast `Deleted 1 task` shows, and storage no longer has the first task. Without an undo, the delete stays final. Status: `proven` (run 20261120-1015).
- **Proof.** Run `AB snapshot -c > <dir>/<n>-task.aria.txt`, `AB screenshot <dir>/<n>-task.png`, and `AB storage local so-muc.workspace > <dir>/<n>-task.storage.txt`.

## Gotchas

- While the title editor is open, the task checkbox has no accessible name. Find the editor by `Edit task title`.
- The undo toast lasts 5 seconds. Send the delete and the undo in one `batch`. A page observer measured 5182 ms from the toast mount to its removal. In the same run, one `get text '.toast-region'` after `wait 5600` still showed the toast. To check that it is gone, poll `get text '.toast-region'` until it is empty.
- A new delete replaces the toast. The earlier delete becomes final.
- The move items exist only when another list exists. With one list, the menu has only `Edit` and `Delete`.
- `--name 'Delete'` also matches `Clear done` and `Clear search`, but those are buttons, not menu items. Keep the role `menuitem`.
- Shortcuts need the focus on a task row and not in a text field. From the page body, `ArrowDown` moves the focus to the first task row.
- `eval` runs in the page scope. A top-level `const` stays declared, and the next `eval` with the same name fails with `Identifier ... has already been declared`. Wrap the code in `(() => { ... })()`.
