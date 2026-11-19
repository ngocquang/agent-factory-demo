# Search

A person searches tasks in every list from the field at the top of the sheet. The search ignores Vietnamese diacritics, so `tuoi` finds `Tưới cây`. The results are grouped by list. A click on a result opens its list and highlights the task.

## Sub-features

- `search-match` finds tasks in every list and ignores diacritics.
- `search-groups` groups the results by list and shows a count.
- `search-open-result` opens the list of a result and highlights the task.
- `search-empty` shows a no-match message for a query with no result.
- `search-clear` removes the query and shows the list page again.
- `search-shortcut` moves the focus to the search field with `/`.

## How to get to it (user POV)

- Type in the field `Tìm trong mọi danh sách…` at the top of the sheet.
- Press `/` while no text field has focus.

## Driving it with agent-browser

Preconditions:

- Baseline state, then create the list `Nhà cửa` as in [lists.md](./lists.md) and add `Tưới cây` to it.

- **Match without diacritics.** Run `AB find role searchbox fill 'tuoi' --name 'Tìm việc trong mọi danh sách'`, `AB wait 400`, and `AB snapshot -c -s 'article'`. The region `Kết quả tìm kiếm` has the status `1 việc khớp trong 1 danh sách`, a group region `Nhà cửa 1`, and a `button` `Tưới cây`. Status: `observed`.
- **No match.** Run `AB find role searchbox fill 'volcano' --name 'Tìm việc trong mọi danh sách'`, `AB wait 400`, and `AB snapshot -c -s 'article'`. The status reads `Không tìm thấy việc nào khớp «volcano».` Status: `observed`.
- **Clear.** Run `AB find role button click --name 'Xoá chữ đang tìm'`. The searchbox is empty, and the region `Việc trong «<active list>»` returns. Status: `unproven` (the click was `observed`).
- **Open a result.** Search `tuoi` from the list «Việc của tôi». Run `AB find role button click --name 'Tưới cây'`. The page `Việc trong «Nhà cửa»` opens with `Tưới cây` highlighted, and the search text is empty. Status: `unproven`.
- **Shortcut entry.** Run `AB find role heading click --name 'Sổ Mực'`, `AB press /`, and `AB eval 'document.activeElement.getAttribute("aria-label")'`. The output is `"Tìm việc trong mọi danh sách"`, and the field holds no slash. Status: `unproven`.
- **Proof.** Run `AB snapshot -c > <dir>/<n>-search.aria.txt` and `AB screenshot <dir>/<n>-search.png` while the results show.

## Gotchas

- The results update as you type. The observed runs waited 400 ms. The count status is visually hidden, and `wait --text` on it is untested. The no-match text is visible, so `wait --text 'Không tìm thấy'` can work.
- `--name 'Tưới cây'` also matches the task checkbox when the list page shows. Keep the role `button` and run it only while the results show.
- A list switch clears the search text. A new task also clears it.
- Search finds done tasks too. A done result opens with the done group unfolded.
