# Change a task

A person changes an open task in place: the title, the priority, and the due date. A person also moves a task to another list, or deletes it and undoes the delete within 5 seconds.

## Sub-features

- `task-edit` changes the title in place.
- `task-priority` sets the priority to none, low, medium, or high.
- `task-due` sets or clears a due date. The chip shows `Hôm nay` on the day and `Quá hạn` after it.
- `task-move` moves the task to the top of another list.
- `task-delete-undo` deletes the task and offers `Hoàn tác` for 5 seconds.

## How to get to it (user POV)

- The task menu `Tuỳ chọn cho việc «<title>»` has `Sửa`, one item per other list, and `Xoá`.
- Double-click the title to edit it.
- The chip `Ưu tiên: …` opens the priority menu. The calendar chip opens the date picker.
- Shortcuts on a focused task row: `E` edit, `P` cycle priority, `Delete` or `Backspace` delete.

## Driving it with agent-browser

Preconditions:

- Baseline state, then add `Gọi bà` to «Việc của tôi» as in [add-task.md](./add-task.md).
- For `task-move`, also create the list `Nhà cửa` as in [lists.md](./lists.md). Then choose the tab `Việc của tôi` again.

- **Edit from the menu.** Open the task menu and choose `Sửa`. Run `AB batch --bail "find role button click --name 'Tuỳ chọn cho việc «Gọi bà»'" "find role menuitem click --name 'Sửa'"`. A `textbox` `Sửa tên việc` with the value `Gọi bà` appears. Status: `observed`.
- **Save the title.** Run `AB batch --bail "find role textbox fill 'Gọi bà ngoại' --name 'Sửa tên việc'" "press Enter" "wait --text 'Gọi bà ngoại'"`. The checkbox name is `Gọi bà ngoại`. Storage has `"title":"Gọi bà ngoại"`. Status: `observed`.
- **Set the priority.** Run `AB find role button click --name 'Ưu tiên: Không'` and `AB find role menuitemradio click --name 'Cao'`. The chip name becomes `Ưu tiên: Cao`. Storage has `"priority":"high"`. Status: `observed`.
- **Set a due date.** Run `AB find role button click --name 'Đặt hạn chót'`. The button opens the native date picker of Chrome. agent-browser cannot drive that picker. As scaffolding only, run `AB fill '.due-input' '<today as YYYY-MM-DD>'` and press Escape. Expect a chip `Hạn chót: Hôm nay. Đổi hạn chót` and a `Bỏ hạn chót` button. Report this step as scaffolding, not as the user path. Status: `unproven`.
- **Move to another list.** Open the task menu and choose `Nhà cửa`. Run `AB batch --bail "find role button click --name 'Tuỳ chọn cho việc «Gọi bà ngoại»'" "find role menuitem click --name 'Nhà cửa'"`. The task leaves «Việc của tôi». Run `AB find role button click --name 'Nhà cửa'`. `Gọi bà ngoại` is the first task there. Status: `unproven` (the menu item was `observed`).
- **Delete and undo.** Delete the task and choose `Hoàn tác` in one batch. Run `AB batch --bail "find role button click --name 'Tuỳ chọn cho việc «Gọi bà ngoại»'" "find role menuitem click --name 'Xoá'" "wait --text 'Hoàn tác'" "snapshot -c -s '.toast-region'" "find role button click --name 'Hoàn tác'" "wait --text 'Gọi bà ngoại'"`. The toast says `Đã xoá 1 việc`. After the undo, the task is back at its position. Status: `observed`.
- **Proof.** Run `AB snapshot -c > <dir>/<n>-task.aria.txt`, `AB screenshot <dir>/<n>-task.png`, and `AB storage local so-muc.workspace > <dir>/<n>-task.storage.txt`.

## Gotchas

- While the title editor is open, the task checkbox has no accessible name. Find the editor by `Sửa tên việc`.
- The undo toast lasts 5 seconds. Send the delete and the undo in one `batch`.
- A new delete replaces the toast. The earlier delete becomes final.
- The move items exist only when another list exists. With one list, the menu has only `Sửa` and `Xoá`.
- `--name 'Xoá'` also matches `Xoá mục đã xong` and `Xoá chữ đang tìm`, but those are buttons, not menu items. Keep the role `menuitem`.
- Shortcuts need the focus on a task row and not in a text field.
