# Lists

A person keeps tasks in several lists. A person creates a list from the tab row, switches between lists, renames a list, and deletes a list with its tasks and a 5-second undo. The app always keeps one list at least.

## Sub-features

- `list-create` adds a list and opens it.
- `list-switch` opens another list with a page turn.
- `list-rename` renames the active list.
- `list-delete-undo` deletes a list with its tasks and offers `Undo`.
- `list-keep-one` hides the delete item when only one list is left.
- `list-max` stops a list name at 40 characters.

## How to get to it (user POV)

- Choose the `Add list` button at the end of the tab row. Its visible text is `List`.
- Choose a tab, or press `1` to `9` while no text field has focus.
- Open `Options for list «<list>»` next to the active tab, then choose `Rename` or `Delete list`.
- Double-click a tab to rename it.

## Driving it with agent-browser

Preconditions:

- Baseline state: one list «My tasks».

- **Create a list.** Run `AB find role button click --name 'Add list'`. A `textbox` `New list name` appears in the tab row. Run `AB find role textbox fill 'Home' --name 'New list name'`, `AB press Enter`, and `AB wait --text 'Home'`. The active page is `Tasks in «Home»`, and the focus is on the add field `New task for «Home»`. Status: `unproven`.
- **Reject an empty name.** In the `New list name` field with no text, run `AB press Enter`. The field stays open. Status: `unproven`.
- **Switch list.** Run `AB find role button click --name 'My tasks'`. The add field becomes `New task for «My tasks»`. Status: `unproven`.
- **Switch with keys.** Run `AB find role heading click --name 'MyWorks'`, then `AB press 2`. The add field becomes `New task for «Home»`. `AB press 1` returns to «My tasks». Status: `unproven`.
- **Rename.** Choose the tab `Home` first. Run `AB batch --bail "find role button click --name 'Options for list «Home»'" "find role menuitem click --name 'Rename'"`. A `textbox` `Rename list «Home»` appears with the value `Home`. Run `AB find role textbox fill 'Office' --name 'Rename list «Home»'` and `AB press Enter`. The tab reads `Office`. Storage has `"name":"Office"`. Status: `unproven`.
- **Keep one list.** With one list, open `Options for list «My tasks»`. The menu has only `Rename`. Status: `observed 2026-12-11`.
- **Delete and undo.** With two lists, add a task to «Office». Run `AB batch --bail "find role button click --name 'Options for list «Office»'" "find role menuitem click --name 'Delete list'" "wait --text 'Undo'" "get text '.toast-region'" "find role button click --name 'Undo'" "wait --text 'Office'"`. The toast says `Deleted list “Office”`. After the undo, the list and its task are back, also after `AB reload`. Status: `unproven`.
- **Stop at 40 characters.** Create a list with a 45-character name. Run `AB eval 'JSON.parse(localStorage.getItem("so-muc.workspace")).lists.map(l=>l.name.length)'`. The new list has the length `40`. Status: `unproven`.
- **Proof.** Run `AB snapshot -c > <dir>/<n>-lists.aria.txt`, `AB screenshot <dir>/<n>-lists.png`, and `AB storage local so-muc.workspace > <dir>/<n>-lists.storage.txt`. Status: `unproven`.

## Gotchas

- The list menu exists only on the active tab. Choose the tab first.
- A tab with open tasks has the name `<list> , N open`. Use a substring name. `--exact` with `find role` can fail.
- `--name 'My tasks'` also matches `Options for list «My tasks»`. Take a snapshot after the click to confirm the active list.
- The rename field saves on blur. A click elsewhere saves the name. Escape cancels.
- An empty Enter in the new-list field keeps the field open. Press Escape to close it.
- The active list belongs to each tab (`sessionStorage`, key `so-muc.active-list`). A new tab opens the first list.
- `Delete list` shows only when two lists or more exist.
