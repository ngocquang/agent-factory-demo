# Search

A person searches tasks in every list from the field at the top of the sheet. The search ignores Vietnamese diacritics, so `tuoi` finds `Tưới cây`. The results are grouped by list. A click on a result opens its list and highlights the task.

## Sub-features

- `search-match` finds tasks in every list and ignores diacritics.
- `search-groups` groups the results by list and shows a count.
- `search-open-result` opens the list of a result and highlights the task.
- `search-empty` shows a no-match message for a query with no result.
- `search-clear` removes the query and shows the list page again, with the button or with Escape.
- `search-shortcut` moves the focus to the search field with `/`.

## How to get to it (user POV)

- Type in the field `Tìm trong mọi danh sách…` at the top of the sheet.
- Press `/` while no text field has focus.

## Driving it with agent-browser

Preconditions:

- Baseline state, then create the list `Nhà cửa` as in [lists.md](./lists.md) and add `Tưới cây` to it.

- **Match without diacritics.** Run `AB find role searchbox fill 'tuoi' --name 'Tìm việc trong mọi danh sách'`, `AB wait 400`, and `AB snapshot -c -s 'article'`. The region `Kết quả tìm kiếm` has the status `1 việc khớp trong 1 danh sách`, a group region `Nhà cửa 1`, and a `button` `Tưới cây`. The query `TƯỚI` gives the same result. Status: `proven` (run 20261120-1015).
- **Group by list.** Add `Tưới hoa` to «Việc của tôi» and search `tuoi`. The status is `2 việc khớp trong 2 danh sách`, with the groups `Việc của tôi 1` and `Nhà cửa 1`. Status: `proven` (run 20261120-1015).
- **No match.** Run `AB find role searchbox fill 'volcano' --name 'Tìm việc trong mọi danh sách'` and `AB wait --text 'Không có việc nào khớp'`. The status reads `Không có việc nào khớp “volcano”.` The hint `Hãy thử từ khóa ngắn hơn. Từ viết dở cũng sẽ khớp.` shows too. Status: `proven` (run 20261120-1015).
- **Clear.** Run `AB find role button click --name 'Xóa tìm kiếm'`. `AB get value '[type=search]'` is empty, the region `Việc trong «<active list>»` returns, and the searchbox keeps the focus. Status: `proven` (run 20261120-1015).
- **Clear with Escape.** With a query in the field, run `AB press Escape`. The field is empty, and the list page returns. A second `AB press Escape` moves the focus out of the field. Status: `proven` (run 20261120-1015).
- **Open a result.** Search `tuoi` from the list «Việc của tôi». Run `AB find role button click --name 'Tưới cây'`. The page `Việc trong «Nhà cửa»` opens, and the search text is empty. The row has the focus. `AB eval 'document.activeElement.className'` shows `task-item is-found` right after the click. Status: `proven` (run 20261120-1015).
- **Open a done result.** Complete `Tưới cây` and choose the filter `Đang mở`. Search `tuoi`. The result button is `Tưới cây , đã xong`. Click it with `--name 'Tưới cây'`. The filter `Tất cả` is checked again, and the done group `Đã xong 1` is open. Status: `proven` (run 20261120-1015).
- **Shortcut entry.** Run `AB find role heading click --name 'MyWorks'`, `AB press /`, and `AB eval 'document.activeElement.getAttribute("aria-label")'`. The output is `"Tìm việc trong mọi danh sách"`, and the field holds no slash. Status: `proven` (run 20261120-1015).
- **Proof.** Run `AB snapshot -c > <dir>/<n>-search.aria.txt` and `AB screenshot <dir>/<n>-search.png` while the results show.

## Gotchas

- The results update as you type. Wait 400 ms before the snapshot. The count status is visually hidden. Read it with `get text '[role=status]'`. The no-match text is visible, so `wait --text 'Không có việc nào khớp'` works.
- `--name 'Tưới cây'` also matches the task checkbox when the list page shows. Keep the role `button` and run it only while the results show.
- The highlight `is-found` goes away when its animation ends. Read it at once after the click, or check the focus instead.
- A list switch clears the search text. A new task also clears it.
- Search finds done tasks too. A done result opens with the done group unfolded.
