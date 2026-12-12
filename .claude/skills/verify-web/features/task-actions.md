# Change a task

A person changes an open task in place: the title, the priority, and the due date. A person also moves a task to another list, or deletes it and undoes the delete within 5 seconds.

## Sub-features

- `task-edit` changes the title in place.
- `task-priority` sets the priority to none, low, medium, or high.
- `task-due` sets or clears a due date. The chip shows `Today` on the day, `Tomorrow` for tomorrow, and `Overdue N days` after the day. Other dates show a short date such as `Dec 25`.
- `task-move` moves the task to the top of another list.
- `task-delete-undo` deletes the task and offers `Undo` for 5 seconds.

## How to get to it (user POV)

- The task menu `Options for task «<title>»` has `Edit`, one item per other list, and `Delete`.
- Double-click the title to edit it.
- The chip `Priority: …` opens the priority menu. The calendar chip opens the date picker.
- Shortcuts on a focused task row: `E` edit, `P` cycle priority, `Delete` or `Backspace` delete.

## Driving it with agent-browser

Preconditions:

- Baseline state, then add `Write the report` to «My tasks» as in [add-task.md](./add-task.md).
- For `task-move`, also create the list `Home` as in [lists.md](./lists.md). Then choose the tab `My tasks` again.

- **Edit from the menu.** Open the task menu and choose `Edit`. Run `AB batch --bail "find role button click --name 'Options for task «Write the report»'" "find role menuitem click --name 'Edit'"`. A `textbox` `Edit task title` with the value `Write the report` appears. Status: `unproven`.
- **Save the title.** Run `AB batch --bail "find role textbox fill 'Write the final report' --name 'Edit task title'" "press Enter" "wait --text 'Write the final report'"`. The checkbox name is `Write the final report`. Storage has `"title":"Write the final report"`. Status: `unproven`.
- **Cancel an edit.** Open the editor again, fill another title, and run `AB press Escape`. The stored title does not change. Status: `unproven`.
- **Set the priority.** Run `AB find role button click --name 'Priority: None'` and `AB find role menuitemradio click --name 'High'`. The chip name becomes `Priority: High`. Storage has `"priority":"high"`. Status: `unproven`.
- **Cycle the priority with `P`.** Run `AB find role heading click --name 'MyWorks'` and `AB press ArrowDown`. The first task row has the focus. Each `AB press p` moves the chip one step: `High` to `None`, then `Low`, `Medium`, and `High`. Status: `unproven`.
- **Set a due date.** Run `AB find role button click --name 'Set due date'`. The date picker opens. It has the buttons `Show previous month`, `Show next month`, `Clear`, and `Today`. Run `AB find role gridcell click --name 'Friday, December 11, 2026'`. The chip label and storage follow the date. Status: `unproven`. If agent-browser cannot drive the picker, use this scaffolding only, and report it as scaffolding, not as the user path: `AB eval '(() => { const i = document.querySelector(".due-input"); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, "<YYYY-MM-DD>"); i.dispatchEvent(new Event("input", { bubbles: true })); return i.value })()'`.
  - Today: `Due: Today. Change due date`, and a `Remove due date` button. Storage has `"due":"<date>"`.
  - Yesterday: `Due: Overdue 1 day. Change due date`. Three days ago: `Overdue 3 days`.
  - Tomorrow: `Due: Tomorrow. Change due date`.
  - A later date this year: `Dec 25`. A date in another year: `Jan 5, 2027`.
- **Clear the due date.** Run `AB find role button click --name 'Remove due date'`. The chip is `Set due date` again. Storage has `"due":null`. Status: `unproven`.
- **Move to another list.** Open the task menu and choose `Home`. Run `AB batch --bail "find role button click --name 'Options for task «Write the final report»'" "find role menuitem click --name 'Home'"`. The task leaves «My tasks». Run `AB find role button click --name 'Home'`. `Write the final report` is the first task there. Storage has the task under «Home». Status: `unproven`.
- **Delete and undo.** Delete the task and choose `Undo` in one batch. Run `AB batch --bail "find role button click --name 'Options for task «Write the final report»'" "find role menuitem click --name 'Delete'" "wait --text 'Undo'" "get text '.toast-region'" "storage local so-muc.workspace" "find role button click --name 'Undo'" "wait --text 'Write the final report'"`. The toast says `Deleted 1 task`. The storage read inside the batch has no task `Write the final report`. After the undo, the task is back at its position. Status: `observed 2026-12-11`. Only the toast `Deleted 1 task` and the button `Undo` were seen. The restore and the storage read are not confirmed.
- **Delete with the key.** Run `AB find role heading click --name 'MyWorks'`, `AB press ArrowDown`, and `AB press Delete`. The toast `Deleted 1 task` shows, and storage no longer has the first task. Without an undo, the delete stays final. Status: `unproven`.
- **Proof.** Run `AB snapshot -c > <dir>/<n>-task.aria.txt`, `AB screenshot <dir>/<n>-task.png`, and `AB storage local so-muc.workspace > <dir>/<n>-task.storage.txt`. Status: `unproven`.

## Gotchas

- While the title editor is open, the task checkbox has no accessible name. Find the editor by `Edit task title`.
- The undo toast lasts about 5 seconds. Send the delete and the undo in one `batch`. To check that the toast is gone, poll `get text '.toast-region'` until it is empty. One read after a fixed wait can still show the toast.
- A new delete replaces the toast. The earlier delete becomes final.
- The move items exist only when another list exists. With one list, the menu has only `Edit` and `Delete`.
- `--name 'Delete'` also matches `Delete list`, but that item is in the list menu, not the task menu. Keep the role `menuitem`, and open the task menu first.
- Shortcuts need the focus on a task row and not in a text field. From the page body, `ArrowDown` moves the focus to the first task row.
- `eval` runs in the page scope. A top-level `const` stays declared, and the next `eval` with the same name fails with `Identifier ... has already been declared`. Wrap the code in `(() => { ... })()`.
