# Hướng dẫn review

File này nói cho người review, người hay agent, biết cần kiểm tra gì trong một thay đổi của MyWorks. Đọc [docs/intents/todo-app.md](docs/intents/todo-app.md) để biết hành vi mong muốn và [docs/GLOSSARY.md](docs/GLOSSARY.md) để biết các thuật ngữ.

## Phạm vi

- Chỉ review những dòng mà thay đổi thêm hoặc sửa.
- Báo lỗi mà thay đổi không gây ra là lỗi có sẵn (pre-existing). Đừng chặn thay đổi vì nó.
- Đừng báo lỗi phong cách mà `pnpm lint` không cảnh báo.

## Tính đúng đắn

- **Domain luôn thuần.** Mã trong `src/domain/` không được đụng đến DOM, React, `window` hay `localStorage`. Việc lưu trữ đi qua kiểu `KeyValueStore`.
- **Lưu trữ an toàn.** Đọc hoặc ghi `localStorage` có thể ném lỗi. Ứng dụng phải bắt lỗi, giữ dữ liệu trong bộ nhớ và hiện biểu ngữ.
- **Phân tích chặt chẽ.** `parseWorkspace` phải từ chối dữ liệu sai. Thay đổi `types.ts` cần thay đổi tương ứng trong `parse.ts` và test của nó.
- **Dữ liệu hỏng được giữ lại.** Nếu văn bản đã lưu không phân tích được, ứng dụng sao chép nó sang `so-muc.workspace.corrupt` trước khi bắt đầu với dữ liệu trống.
- **Đồng bộ tab hoạt động.** Thay đổi ở một tab hiện ở tab thứ hai mà không cần tải lại. Danh sách đang chọn, bộ lọc và nội dung tìm kiếm thuộc riêng từng tab.
- **Hoàn tác chính xác.** Hoàn tác chỉ đặt lại các việc đã xóa, tại vị trí của chúng trong dữ liệu hiện tại. Nó không khôi phục các thay đổi khác.
- **Thứ tự thủ công được giữ.** Việc đang mở và việc đã xong dùng chung một thứ tự thủ công. Việc được mở lại trở về vị trí cũ.
- **Ngày dùng múi giờ của thiết bị.** Hạn chót là một ngày dương lịch, không phải dấu thời gian.
- **Giới hạn được giữ.** Tiêu đề việc dài tối đa 200 ký tự. Tên danh sách dài tối đa 40 ký tự. Ứng dụng luôn giữ ít nhất một danh sách.

## React

- Chỉ dùng `useEffect` để đồng bộ với hệ thống bên ngoài: storage event, timer, media query, con trỏ, hoặc Web Audio.
- Tính dữ liệu suy ra ngay trong lúc render. Đặt logic của thao tác người dùng trong event handler của nó.
- Hook tuân theo `react/rules-of-hooks`.

## Bàn phím và khả năng truy cập

- Phím tắt không làm gì khi một ô văn bản đang có tiêu điểm hoặc khi đang gõ bằng IME.
- Sau khi xóa, chuyển, hoàn tác hoặc chuyển danh sách, tiêu điểm chuyển đến điều khiển liên quan gần nhất.
- Mọi điều khiển đều có tên truy cập được (accessible name).

## Chuyển động

- Với `prefers-reduced-motion`, hiệu ứng mờ dần thay cho chuyển động, còn nền và độ nghiêng dừng lại.
- Ánh sáng theo con trỏ chỉ chạy trên thiết bị có hover.
- Confetti chỉ bắn ở tab nơi việc đang mở cuối cùng của một danh sách được hoàn thành.

## Test

- Thay đổi logic trong `src/domain/` hoặc `src/app/` cần một unit test sẽ thất bại nếu không có thay đổi đó.
- Test khẳng định hành vi mà người dùng thấy được, không phải các lời gọi nội bộ.
- `pnpm test`, `pnpm lint` và `pnpm build` đều đạt.
- Thay đổi về đồng bộ tab hoặc CRUD của việc phải chạy `pnpm verify:tab-sync` hoặc `pnpm verify:crud`.

## Văn bản và tài liệu

- Chữ trên giao diện và tài liệu viết bằng tiếng Việt.
- Dùng các thuật ngữ trong bảng thuật ngữ: Việc (Task), Danh sách (List), Không gian làm việc (Workspace), Nhóm đã xong (Done group), Mức ưu tiên (Priority), Hạn chót (Due date). Không dùng các từ nó liệt kê ở mục "Tránh dùng".
- Mã không có chú thích, ngoại trừ license header, chỉ thị công cụ và liên kết issue.
