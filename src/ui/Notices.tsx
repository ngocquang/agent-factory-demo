import './Notices.css'

export function SaveBanner() {
  return (
    <div className="save-banner" role="alert">
      <p>
        Your browser won&apos;t let MyWorks save data. Your changes stay while this page is open, but will be lost when you close or reload
        the page. Turn off private browsing or free up browser storage.
      </p>
    </div>
  )
}

export function CorruptNote({ onClose }: { readonly onClose: () => void }) {
  return (
    <aside className="corrupt-note" aria-label="Data notice">
      <p>
        MyWorks could not read the saved data, so it opened an empty notebook. The old data is still kept separately in your browser.
      </p>
      <button type="button" className="corrupt-note-close" onClick={onClose}>
        Got it
      </button>
    </aside>
  )
}
