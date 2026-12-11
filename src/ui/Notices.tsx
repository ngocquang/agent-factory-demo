import './Notices.css'

export function SaveBanner() {
  return (
    <div className="save-banner" role="alert">
      <p>
        Trình duyệt không cho MyWorks lưu dữ liệu. Thay đổi của bạn vẫn còn khi trang này đang mở, nhưng sẽ mất khi bạn đóng hoặc tải lại
        trang. Hãy tắt chế độ duyệt riêng tư hoặc giải phóng dung lượng lưu trữ của trình duyệt.
      </p>
    </div>
  )
}

export function CorruptNote({ onClose }: { readonly onClose: () => void }) {
  return (
    <aside className="corrupt-note" aria-label="Thông báo dữ liệu">
      <p>
        MyWorks không đọc được dữ liệu đã lưu nên đã mở một sổ trống. Dữ liệu cũ vẫn được giữ riêng trong trình duyệt của bạn.
      </p>
      <button type="button" className="corrupt-note-close" onClick={onClose}>
        Đã hiểu
      </button>
    </aside>
  )
}
