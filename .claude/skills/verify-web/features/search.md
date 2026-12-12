# Search

A person searches tasks in every list from the field at the top of the sheet. The search ignores diacritics, so `cafe` finds `Café visit`. The results are grouped by list. A click on a result opens its list and highlights the task.

## Sub-features

- `search-match` finds tasks in every list and ignores diacritics and letter case.
- `search-groups` groups the results by list and shows a count.
- `search-open-result` opens the list of a result and highlights the task.
- `search-empty` shows a no-match message for a query with no result.
- `search-clear` removes the query and shows the list page again, with the button or with Escape.
- `search-shortcut` moves the focus to the search field with `/`.

## How to get to it (user POV)

- Type in the field `Search all lists…` at the top of the sheet.
- Press `/` while no text field has focus.

## Driving it with agent-browser

Preconditions:

- Baseline state, then create the list `Home` as in [lists.md](./lists.md) and add `Café visit` to it.

- **Match without diacritics.** Run `AB find role searchbox fill 'cafe' --name 'Search tasks in all lists'`, `AB wait 400`, and `AB snapshot -c -s 'article'`. The region `Search results` has the status `1 task matches in 1 list`, a group region `Home 1`, and a `button` `Café visit`. The query `CAFÉ` gives the same result. Status: `unproven`.
- **Group by list.** Add `Café menu` to «My tasks» and search `cafe`. The status is `2 tasks match in 2 lists`, with the groups `My tasks 1` and `Home 1`. Status: `unproven`.
- **No match.** Run `AB find role searchbox fill 'volcano' --name 'Search tasks in all lists'` and `AB wait --text 'No tasks match'`. The status reads `No tasks match “volcano”.` The hint `Try a shorter search. Partial words will match too.` shows too. Status: `unproven`.
- **Clear.** Run `AB find role button click --name 'Clear search'`. `AB get value '[type=search]'` is empty, the region `Tasks in «<active list>»` returns, and the searchbox keeps the focus. Status: `unproven`.
- **Clear with Escape.** With a query in the field, run `AB press Escape`. The field is empty, and the list page returns. A second `AB press Escape` moves the focus out of the field. Status: `unproven`.
- **Open a result.** Search `cafe` from the list «My tasks». Run `AB find role button click --name 'Café visit'`. The page `Tasks in «Home»` opens, and the search text is empty. The row has the focus. `AB eval 'document.activeElement.className'` shows `task-item is-found` right after the click. Status: `unproven`.
- **Open a done result.** Complete `Café visit` and choose the filter `Open`. Search `cafe`. The result button is `Café visit , done`. Click it with `--name 'Café visit'`. The filter `All` is checked again, and the done group `Done 1` is open. Status: `unproven`.
- **Shortcut entry.** Run `AB find role heading click --name 'MyWorks'`, `AB press /`, and `AB eval 'document.activeElement.getAttribute("aria-label")'`. The output is `"Search tasks in all lists"`, and the field holds no slash. Status: `unproven`.
- **Proof.** Run `AB snapshot -c > <dir>/<n>-search.aria.txt` and `AB screenshot <dir>/<n>-search.png` while the results show. Status: `unproven`.

## Gotchas

- The results update as you type. Wait 400 ms before the snapshot. The count status is visually hidden. Read it with `get text '[role=status]'`. The no-match text is visible, so `wait --text 'No tasks match'` works.
- `--name 'Café visit'` also matches the task checkbox when the list page shows. Keep the role `button` and run it only while the results show.
- The highlight `is-found` goes away when its animation ends. Read it at once after the click, or check the focus instead.
- A list switch clears the search text. A new task also clears it.
- Search finds done tasks too. A done result opens with the done group unfolded.
- Test both a plain query (`cafe`) and a query with diacritics and upper case (`CAFÉ`). Each query must find `Café visit`.
