import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { BookHeart, Camera, ChevronLeft, ChevronRight, Download, Pencil, X } from 'lucide-react'
import type { Photo } from '@camwalk/shared'
import type { Connection } from './App'
import './album.css'

type Capture = Pick<Photo, 'data' | 'caption'>
type Props = { socket: Connection; capture?: Capture; close: () => void; notify: (message: string) => void }
const date = (time: number) =>
  new Date(time).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

// Keep small game frames pixel-perfect and bound WebGL shots for the socket.
export function snapshot(canvas: HTMLCanvasElement, caption: string): Capture {
  let image = canvas
  const ratio = 960 / Math.max(canvas.width, canvas.height)
  if (ratio < 1) {
    image = document.createElement('canvas')
    image.width = Math.max(1, Math.round(canvas.width * ratio))
    image.height = Math.max(1, Math.round(canvas.height * ratio))
    image.getContext('2d')!.drawImage(canvas, 0, 0, image.width, image.height)
  }
  const png = image.toDataURL()
  return {
    data: png.length <= 1_800_000 ? png : image.toDataURL('image/jpeg', 0.85),
    caption: caption.slice(0, 80),
  }
}

function download(photo: Photo, image: HTMLImageElement) {
  const paper = document.createElement('canvas')
  const width = 1080,
    margin = 42
  const scale = Math.min(width / image.naturalWidth, 2700 / image.naturalHeight)
  const height = Math.round(image.naturalHeight * scale)
  const photoWidth = Math.round(image.naturalWidth * scale)
  const c = paper.getContext('2d')!
  const font = '800 42px Nunito, sans-serif'
  c.font = font
  const lines: string[] = []
  let line = ''
  for (const ch of photo.caption) {
    if (c.measureText(line + ch).width > width) {
      const cut = line.lastIndexOf(' ') + 1 || line.length
      lines.push(line.slice(0, cut).trim())
      line = line.slice(cut)
    }
    line += ch
  }
  lines.push(line.trim())
  paper.width = width + margin * 2
  paper.height = margin + height + lines.length * 55 + 116
  c.fillStyle = '#fffdf3'
  c.fillRect(0, 0, paper.width, paper.height)
  c.imageSmoothingEnabled = false
  c.drawImage(image, Math.round((paper.width - photoWidth) / 2), margin, photoWidth, height)
  c.font = font
  c.fillStyle = '#34443a'
  c.textAlign = 'center'
  lines.forEach((text, i) => c.fillText(text, paper.width / 2, margin + height + 65 + i * 55))
  c.fillStyle = '#94643d'
  c.font = '700 32px "Pixelify Sans", monospace'
  c.fillText('CamWalk  ·  ' + date(photo.takenAt), paper.width / 2, paper.height - 38)
  const link = document.createElement('a')
  link.download = 'CamWalk-' + photo.id + '.png'
  link.href = paper.toDataURL()
  link.click()
}

export function Album({ socket, capture, close, notify }: Props) {
  const [draft, setDraft] = useState(capture)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<Photo>()
  const [page, setPage] = useState(0)
  const [pages, setPages] = useState<Photo[][]>([])
  const [loaded, setLoaded] = useState(false)
  const image = useRef<HTMLImageElement>(null)
  const panel = useRef<HTMLElement>(null)
  const rows = pages[page]
  const editing = !!draft

  useEffect(() => {
    const origin = document.activeElement
    function refresh() {
      setPages([])
      setPage(0)
    }
    socket.on('saved', refresh)
    return () => {
      socket.off('saved', refresh)
      if (origin instanceof HTMLElement) origin.focus()
    }
  }, [socket])

  useEffect(() => {
    panel.current?.focus()
  }, [editing, selected])

  // Fetch one page ahead so a full final page doesn't lead to a blank page.
  useEffect(() => {
    if (editing || (rows && (rows.length < 6 || pages[page + 1]))) return
    let active = true
    socket
      .timeout(10000)
      .emitWithAck('album', pages.length)
      .then((batch) => {
        if (active) {
          setError('')
          setPages([...pages, batch])
        }
      })
      .catch(() => {
        if (active) setError('Couldn’t load the scrapbook. Please try again.')
      })
    return () => {
      active = false
    }
  }, [socket, editing, page, pages, rows])

  async function save() {
    if (!draft || saving) return
    setSaving(true)
    setError('')
    try {
      const ok = await socket.timeout(10000).emitWithAck('photo', draft)
      if (!ok) throw new Error()
      setDraft(undefined)
      notify('Saved to your shared scrapbook.')
    } catch {
      setError('Couldn’t save this photo. Your preview is still here.')
    } finally {
      setSaving(false)
    }
  }

  function keys(e: KeyboardEvent<HTMLElement>) {
    e.stopPropagation()
    if (e.key === 'Escape') return selected ? setSelected(undefined) : close()
    if (e.key !== 'Tab') return
    const targets = e.currentTarget.querySelectorAll<HTMLElement>('button:enabled,input:enabled')
    const first = targets[0],
      last = targets[targets.length - 1]
    if (e.shiftKey && (e.target === first || e.target === panel.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && e.target === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <div
      className="veil"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section
        className="paper panel scrapbook"
        role="dialog"
        aria-modal="true"
        aria-labelledby="album-heading"
        ref={panel}
        tabIndex={-1}
        onKeyDown={keys}
      >
        <button className="close" aria-label="Close scrapbook" onClick={close}>
          <X />
        </button>
        <h2 id="album-heading">{draft ? 'New Polaroid' : 'Our scrapbook'}</h2>
        {draft ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void save()
            }}
          >
            <figure className="print">
              <img src={draft.data} alt="Preview of your new photo" />
              <figcaption>
                <label>
                  <Pencil size={17} />
                  Caption
                  <input
                    className="entry"
                    maxLength={80}
                    value={draft.caption}
                    placeholder="A moment in Cambridge"
                    disabled={saving}
                    onChange={(e) => setDraft({ ...draft, caption: e.target.value })}
                  />
                </label>
              </figcaption>
            </figure>
            <button className="action primary" disabled={saving}>
              <BookHeart size={21} />
              {saving ? 'Saving…' : 'Save to shared scrapbook'}
            </button>
          </form>
        ) : selected ? (
          <>
            <figure className="print">
              <img ref={image} alt={selected.caption} src={selected.data} onLoad={() => setLoaded(true)} />
              <figcaption>
                {selected.caption}
                <small>CamWalk · {date(selected.takenAt)}</small>
              </figcaption>
            </figure>
            <div className="album-controls">
              <button className="action" onClick={() => setSelected(undefined)}>
                <ChevronLeft size={18} />
                Back
              </button>
              <button
                className="action primary"
                disabled={!loaded}
                onClick={() => download(selected, image.current!)}
              >
                <Download size={18} />
                Download
              </button>
            </div>
          </>
        ) : rows?.length ? (
          <>
            <div className="album-grid">
              {rows.map((photo) => (
                <button
                  className="print"
                  key={photo.id}
                  onClick={() => {
                    setLoaded(false)
                    setSelected(photo)
                  }}
                >
                  <img src={photo.data} alt="" />
                  <span>{photo.caption}</span>
                </button>
              ))}
            </div>
            {(page > 0 || !!pages[page + 1]?.length) && (
              <nav className="album-controls" aria-label="Scrapbook pages">
                <button
                  className="tool"
                  disabled={!page}
                  aria-label="Previous page"
                  onClick={() => setPage(page - 1)}
                >
                  <ChevronLeft />
                </button>
                <span aria-live="polite">Page {page + 1}</span>
                <button
                  className="tool"
                  disabled={!pages[page + 1]?.length}
                  aria-label="Next page"
                  onClick={() => setPage(page + 1)}
                >
                  <ChevronRight />
                </button>
              </nav>
            )}
          </>
        ) : rows ? (
          <div className="album-empty">
            <Camera size={38} />
            <p>Use the camera on your walk to save your first photo together.</p>
          </div>
        ) : (
          !error && <p role="status">Opening your scrapbook…</p>
        )}
        {error && (
          <p role="alert">
            {error}{' '}
            {!draft && (
              <button
                className="underline"
                onClick={() => {
                  setError('')
                  setPage(0)
                  setPages([])
                }}
              >
                Try again
              </button>
            )}
          </p>
        )}
      </section>
    </div>
  )
}
