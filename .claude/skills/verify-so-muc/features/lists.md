# Lists

A person keeps tasks in several lists. A person creates a list from the tab row, switches between lists, renames a list, and deletes a list with its tasks and a 5-second undo. The app always keeps one list at least.

## Sub-features

- `list-create` adds a list and opens it.
- `list-switch` opens another list with a page turn.
- `list-rename` renames the active list.
- `list-delete-undo` deletes a list with its tasks and offers `Hoàn tác`.
- `list-keep-one` hides the delete item when only one list is left.
- `list-max` stops a list name at 40 characters.

## How to get to it (user POV)

- Choose `Danh sách` (the `Thêm danh sách` button) at the end of the tab row.
- Choose a tab, or press `1` to `9` while no text field has focus.
- Open `Tuỳ chọn cho danh sách «<list>»` next to the active tab, then choose `Đổi tên` or `Xoá danh sách`.
- Double-click a tab to rename it.

## Driving it with agent-browser

Preconditions:

- Baseline state: one list «Việc của tôi».

- **Create a list.** Run `AB find role button click --name 'Thêm danh sách'`. A `textbox` `Tên danh sách mới` appears in the tab row. Run `AB find role textbox fill 'Nhà cửa' --name 'Tên danh sách mới'`, `AB press Enter`, and `AB wait --text 'Nhà cửa'`. The active page is `Việc trong «Nhà cửa»`, and the focus is on the add field `Việc mới cho «Nhà cửa»`. Status: `proven` (run 20261120-1015).
- **Reject an empty name.** In the `Tên danh sách mới` field with no text, run `AB press Enter`. The field stays open. Status: `proven` (run 20261120-1015).
- **Switch list.** Run `AB find role button click --name 'Việc của tôi'`. The add field becomes `Việc mới cho «Việc của tôi»`. Status: `proven` (run 20261120-1015).
- **Switch with keys.** Run `AB find role heading click --name 'MyWorks'`, then `AB press 2`. The add field becomes `Việc mới cho «Nhà cửa»`. `AB press 1` returns to «Việc của tôi». Status: `proven` (run 20261120-1015).
- **Rename.** Choose the tab `Nhà cửa` first. Run `AB batch --bail "find role button click --name 'Tuỳ chọn cho danh sách «Nhà cửa»'" "find role menuitem click --name 'Đổi tên'"`. A `textbox` `Đổi tên danh sách «Nhà cửa»` appears with the value `Nhà cửa`. Run `AB find role textbox fill 'Việc nhà' --name 'Đổi tên danh sách «Nhà cửa»'` and `AB press Enter`. The tab reads `Việc nhà`. Storage has `"name":"Việc nhà"`. Status: `proven` (run 20261120-1015).
- **Keep one list.** With one list, open `Tuỳ chọn cho danh sách «Việc của tôi»`. The menu has only `Đổi tên`. Status: `proven` (run 20261120-1015).
- **Delete and undo.** With two lists, add a task to «Việc nhà». Run `AB batch --bail "find role button click --name 'Tuỳ chọn cho danh sách «Việc nhà»'" "find role menuitem click --name 'Xoá danh sách'" "wait --text 'Hoàn tác'" "get text '.toast-region'" "find role button click --name 'Hoàn tác'" "wait --text 'Việc nhà'"`. The toast says `Đã xoá danh sách «Việc nhà»`. After the undo, the list and its task are back, also after `AB reload`. Status: `proven` (run 20261120-1015).
- **Stop at 40 characters.** Create a list with a 45-character name. Run `AB eval 'JSON.parse(localStorage.getItem("so-muc.workspace")).lists.map(l=>l.name.length)'`. The new list has the length `40`. Status: `proven` (run 20261120-1015).
- **Proof.** Run `AB snapshot -c > <dir>/<n>-lists.aria.txt`, `AB screenshot <dir>/<n>-lists.png`, and `AB storage local so-muc.workspace > <dir>/<n>-lists.storage.txt`.

## Gotchas

- The list menu exists only on the active tab. Choose the tab first.
- A tab with open tasks has the name `<list> , N việc đang làm`. Use a substring name. `--exact` with `find role` failed in the observed run.
- `--name 'Việc của tôi'` also matches `Tuỳ chọn cho danh sách «Việc của tôi»`. In the observed run the tab was an exact match and got the click. Take a snapshot after the click to confirm the active list.
- The rename field saves on blur. A click elsewhere saves the name. Escape cancels.
- An empty Enter in the new-list field keeps the field open. Press Escape to close it.
- The active list belongs to each tab (`sessionStorage`). A new tab opens the first list.
