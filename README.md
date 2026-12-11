# MyWorks

**MyWorks** (package `so-muc`) là ứng dụng todo list một trang chạy ngay trên trình duyệt. Dữ liệu lưu trong `localStorage`, không cần backend. Giao diện đẹp với nhiều animation, như nét mực gạch tên việc đã xong và confetti khi hoàn thành hết việc của một danh sách.

## Tính năng chính

- Thêm và sửa việc, đặt độ ưu tiên và hạn chót.
- Nhóm việc đã xong riêng, tách khỏi phần "Việc của tôi".
- Nhiều danh sách việc.
- Sắp xếp bằng kéo thả hoặc `Alt+↑` / `Alt+↓`.
- `Hoàn tác` sau khi xoá việc.
- Tìm kiếm không phân biệt dấu.
- Phím tắt: `N` thêm việc, `/` tìm kiếm, `?` xem trợ giúp, `E` sửa, `Space` hoàn thành, `P` đổi độ ưu tiên, `1`–`9` chuyển danh sách, `Esc` đóng.
- Đồng bộ giữa các tab trình duyệt, không cần tải lại trang.

Chi tiết xem [docs/intents/todo-app.md](docs/intents/todo-app.md).

## Công nghệ

- [React 19](https://react.dev/)
- [Vite](https://vite.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [motion](https://motion.dev/) cho animation
- [vitest](https://vitest.dev/) cho kiểm thử
- [oxlint](https://oxc.rs/docs/guide/usage/linter) cho lint

## Cách chạy

```sh
pnpm install   # cài các gói
pnpm dev       # chạy server phát triển (hoặc ./run-dev.sh)
pnpm build     # kiểm tra kiểu và build bản production
pnpm test      # chạy kiểm thử
pnpm lint      # chạy oxlint
```

## Tài liệu

- [docs/intents/todo-app.md](docs/intents/todo-app.md): mục đích và hành vi mong muốn của ứng dụng.
- [docs/GLOSSARY.md](docs/GLOSSARY.md): bảng thuật ngữ.
