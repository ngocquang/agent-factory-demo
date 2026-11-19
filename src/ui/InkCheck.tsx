import './InkCheck.css'

type InkCheckProps = {
  readonly checked: boolean
  readonly fresh: boolean
  readonly labelledBy: string
  readonly onToggle: () => void
}

export function InkCheck({ checked, fresh, labelledBy, onToggle }: InkCheckProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      className="ink-check"
      data-fresh={fresh || undefined}
      onClick={onToggle}
    >
      <svg viewBox="0 0 28 28" className="ink-check-art" aria-hidden="true">
        <circle className="ink-check-bleed" cx="14" cy="14.5" r="10" />
        <path
          className="ink-check-ring"
          d="M14.2 3.4c6-.2 10.6 4.3 10.5 10.4-.1 6.1-4.7 10.8-10.8 10.8C7.8 24.7 3.3 20 3.4 14 3.5 8.6 7.3 4.3 12.4 3.6"
        />
        <path className="ink-check-mark" pathLength={1} d="M8.3 14.4c1.9 1.5 3.4 3.3 4.5 5.4 2.2-4.6 5.2-8.6 9-11.7" />
      </svg>
    </button>
  )
}
