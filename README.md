# MyWorks

**MyWorks** (gói `so-muc`) là ứng dụng danh sách việc cần làm một trang, chạy trong trình duyệt. Dữ liệu được lưu trong `localStorage` nên không cần backend. Giao diện được chăm chút và có hiệu ứng: một nét mực gạch ngang các việc đã xong, và pháo giấy rơi xuống khi mọi việc trong một danh sách đều hoàn thành.

## Tính năng

- Thêm và sửa việc, đặt mức ưu tiên và hạn chót.
- Các việc đã xong nằm trong nhóm riêng, tách khỏi các việc đang mở.
- Nhiều danh sách việc.
- Sắp xếp lại bằng kéo thả hoặc bằng `Alt+↑` / `Alt+↓`.
- `Undo` (hoàn tác) sau khi xóa một việc.
- Tìm kiếm không phân biệt dấu.
- Phím tắt: `N` thêm việc, `/` tìm kiếm, `?` trợ giúp, `E` sửa, `Space` hoàn thành, `P` đổi mức ưu tiên, `1`–`9` chuyển danh sách, `Esc` đóng.
- Đồng bộ giữa các tab trình duyệt mà không cần tải lại trang.

Xem [docs/intents/todo-app.md](docs/intents/todo-app.md) để biết thêm chi tiết.

## Công nghệ sử dụng

- [React 19](https://react.dev/)
- [Vite](https://vite.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [motion](https://motion.dev/) cho hiệu ứng chuyển động
- [vitest](https://vitest.dev/) để chạy kiểm thử
- [oxlint](https://oxc.rs/docs/guide/usage/linter) để kiểm tra mã (lint)

## Chạy ứng dụng

```sh
pnpm install   # install packages
pnpm dev       # start the dev server (or ./run-dev.sh)
pnpm build     # type-check and build for production
pnpm test      # run tests
pnpm lint      # run oxlint
```

## Tài liệu

- [docs/intents/todo-app.md](docs/intents/todo-app.md): mục đích và hành vi dự kiến của ứng dụng.
- [docs/GLOSSARY.md](docs/GLOSSARY.md): bảng thuật ngữ.
