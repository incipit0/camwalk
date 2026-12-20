import type { ReactNode } from 'react'
import { X } from 'lucide-react'

export function Panel({
  children,
  close,
  title,
  small = false,
}: {
  children: ReactNode
  close: () => void
  title: string
  small?: boolean
}) {
  return (
    <div className={'veil' + (small ? ' aside-veil' : '')} onClick={close}>
      <section className="paper panel" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <button className="close" title="Close" onClick={close}>
          <X />
        </button>
        <h2>{title}</h2>
        {children}
      </section>
    </div>
  )
}

export function Bell() {
  return (
    <svg width="31" height="29" viewBox="0 0 24 22" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#573425" d="M9 1h6v3h-2v2h3v1h2v2h2v3h1v4h2v5H1v-5h2v-4h1V9h2V7h2V6h3V4H9z" />
      <path fill="#ed9837" d="M4 16v-4h2V9h2V8h8v1h2v3h1v4zM10 2h4v1h-4z" />
      <path fill="#ffdb57" d="M5 14v-3h2V9h2V8h5v1h2v2h1v3zM2 17h20v2H2z" />
      <path fill="#fff7be" d="M6 12h1v-2h2V9h3v1h-2v1H8v2H6z" />
    </svg>
  )
}
