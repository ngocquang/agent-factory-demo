type GlyphProps = {
  readonly size?: number
}

export function GripGlyph() {
  return (
    <svg viewBox="0 0 12 22" width="12" height="22" aria-hidden="true" className="glyph">
      <path d="M3.3 5.2l.5.3M8.3 4.9l.4.4M3.4 11l.4.3M8.2 10.8l.5.4M3.2 16.9l.5.2M8.4 16.7l.3.4" strokeWidth="2.6" />
    </svg>
  )
}

export function DotsGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="glyph">
      <path d="M5.2 12.3h.1M12 11.9h.1M18.8 12.2h.1" strokeWidth="2.8" />
    </svg>
  )
}

export function CalendarGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" className="glyph">
      <path
        d="M5.1 7.7c-.1-1.3.8-2.2 2-2.2l10-.1c1.2 0 2 .9 2 2.1l.1 10.3c0 1.1-.9 2-2 2l-10 .1c-1.2 0-2.1-.9-2.1-2zM8.7 3.4v3.5M15.4 3.3l.1 3.6M5.3 10.2c4.5-.2 9-.1 13.7 0"
        strokeWidth="1.5"
      />
    </svg>
  )
}

export function PriorityGlyph({ level }: { readonly level: number }) {
  const dim = level === 0 ? 1 : 0.32
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" className="glyph priority-glyph">
      <path d="M4.6 16.6c.1-1.7.1-3.4.2-5.2" strokeWidth="2" opacity={level >= 1 ? 1 : dim} />
      <path d="M10 16.8c-.1-2.9 0-5.8.1-8.6" strokeWidth="2" opacity={level >= 2 ? 1 : dim} />
      <path d="M15.3 16.5c.1-4 .1-8 .3-11.8" strokeWidth="2" opacity={level >= 3 ? 1 : dim} />
    </svg>
  )
}

export function PlusGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className="glyph">
      <path d="M12.2 5.2c-.1 4.6-.2 9.1-.3 13.6M5.3 12.1c4.5.2 9 .1 13.5-.1" strokeWidth="1.8" />
    </svg>
  )
}

export function ChevronGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className="glyph">
      <path d="M7 9.6c1.8 1.6 3.4 3.3 5 5.1 1.7-1.8 3.3-3.5 5.1-5.1" strokeWidth="1.7" />
    </svg>
  )
}

export function PenGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" className="glyph">
      <path d="M4.8 19.3l3.4-1.1 9.7-9.6a1.9 1.9 0 0 0-2.7-2.7L5.6 15.6zM13.7 7.6l2.7 2.7M4.9 19.2l1.7-1.7" strokeWidth="1.5" />
    </svg>
  )
}

export function CloseGlyph({ size = 14 }: GlyphProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="glyph">
      <path d="M6.8 7.1c3.4 3.2 6.8 6.5 10.1 9.8M17.1 6.9c-3.3 3.4-6.6 6.8-10 10.1" strokeWidth="1.8" />
    </svg>
  )
}

export function CheckGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className="glyph">
      <path d="M5.6 12.6c1.6 1.3 3 2.8 4.2 4.6 2.4-4.1 5.2-7.7 8.6-10.6" strokeWidth="2" />
    </svg>
  )
}

export function SearchGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" className="glyph">
      <path
        d="M10.6 4.6c3.6-.2 6.2 2.6 6 6.1-.2 3.4-2.8 5.6-6.2 5.5-3.3-.1-5.8-2.7-5.6-6 .2-3 2.2-5.4 5.8-5.6zM15.4 15.6c1.4 1.5 2.9 3 4.3 4.6"
        strokeWidth="1.6"
      />
    </svg>
  )
}

export function HelpGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="glyph">
      <path
        d="M12.1 3.6c4.7-.1 8.4 3.6 8.3 8.4-.1 4.6-3.8 8.3-8.4 8.2-4.7-.1-8.3-3.7-8.2-8.4.1-4.4 3.5-8 8.3-8.2zM9.5 9.6c.1-1.6 1.2-2.5 2.6-2.5 1.5 0 2.5.9 2.4 2.2-.1 1.6-1.8 1.9-2.4 3.1-.2.3-.2.7-.2 1.1M12 16.3l.1.1"
        strokeWidth="1.6"
      />
    </svg>
  )
}

export function SoundGlyph({ on }: { readonly on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" className="glyph sound-glyph" data-on={on || undefined}>
      <path
        d="M4.6 9.6c1.2-.1 2.4-.1 3.6-.1l4.4-3.7c.4-.3.9 0 .9.5l.1 11.4c0 .5-.6.8-1 .4l-4.4-3.7c-1.2 0-2.4 0-3.6-.1-.4 0-.7-.4-.7-.8l.1-3.2c0-.4.3-.7.6-.7z"
        strokeWidth="1.5"
      />
      <path className="sound-wave" pathLength={1} d="M16.3 9.2c1 1.6 1 3.9 0 5.6" strokeWidth="1.6" />
      <path className="sound-wave sound-wave-far" pathLength={1} d="M18.9 6.8c2 3 2 7.4-.1 10.4" strokeWidth="1.6" />
      <path className="sound-mute" pathLength={1} d="M16.6 9.8c1.3 1.4 2.7 2.9 4 4.4M20.6 9.7c-1.3 1.5-2.7 3-4 4.5" strokeWidth="1.6" />
    </svg>
  )
}
