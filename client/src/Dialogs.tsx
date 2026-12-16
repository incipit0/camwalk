import { useEffect, useState, type ReactNode } from 'react'
import { Check, Copy, Send, Sparkles, X } from 'lucide-react'
import { teamSize, type Room } from '@camwalk/shared'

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

export function Invite({ room, close }: { room: Room; close: () => void }) {
  const [copied, setCopied] = useState(false)
  const link = location.origin + '/?room=' + room.code
  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      document.querySelector<HTMLInputElement>('#room-link')?.select()
    }
  }
  return (
    <Panel title={room.team ? 'Invite to your team' : 'An invitation for two'} close={close}>
      <p>
        {room.team
          ? room.members.length === teamSize
            ? 'Your team is full.'
            : 'Share this link with friends. They’ll need to sign in to join.'
          : room.members.length === 2
            ? 'You’re both here.'
            : 'Share this link with one friend to walk together.'}
      </p>
      {room.team ? (
        <p>
          {room.members.length} / {teamSize} · {room.team === 'match' ? 'Open to matchmaking' : 'Invite only'}.{' '}
          Everyone who joins can see you on the team map.
        </p>
      ) : (
        <p className="code">{room.code}</p>
      )}
      <p className="fine">This link expires when everyone leaves or the server restarts.</p>
      <input readOnly id="room-link" className="entry" value={link} onClick={(e) => e.currentTarget.select()} />
      <button className="action primary" onClick={copy}>
        {copied ? <Check /> : <Copy size={19} />}
        {copied ? 'Link copied' : 'Copy invite link'}
      </button>
    </Panel>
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

export function Pip({
  close,
  ask,
  busy,
  reply,
}: {
  close: () => void
  ask: (q: string) => void
  busy: boolean
  reply: string
}) {
  const [q, setQ] = useState('')
  useEffect(() => {
    if (!busy) setQ('')
  }, [busy])
  return (
    <Panel title="Hey Pip!" close={close} small>
      <p aria-live="polite" className="pip-says">
        {busy
          ? 'One moment, please…'
          : reply || 'Where would you like to walk? I can also share a local story or bring a treat.'}
      </p>
      <div className="stack">
        {[
          'Two hot chocolates and scones',
          'Walk me to Market Square',
          'Tell me a local story',
          'Walk me to the River Cam',
          'Walk me to the Old Cavendish Laboratory',
        ].map((request) => (
          <button key={request} className="choice" disabled={busy} onClick={() => ask(request)}>
            <Sparkles size={16} />
            {request}
          </button>
        ))}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (q.trim()) ask(q)
        }}
      >
        <input
          autoFocus
          className="entry min-w-0"
          placeholder="Ask for anything…"
          maxLength={400}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button disabled={busy} className="tool shrink-0" aria-label="Ask Pip">
          <Send size={19} />
        </button>
      </form>
    </Panel>
  )
}
