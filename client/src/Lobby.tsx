import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Footprints,
  Globe2,
  LockKeyhole,
  MessageCircle,
  Search,
  Send,
  UserRoundPlus,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { teamSize, type Lobby, type Player, type Room } from '@camwalk/shared'
import type { Connection } from './App'
import { Friends } from './Friends'
import { chime } from './sound'
import './lobby.css'

// These lightweight portraits show the chosen coat without loading WebGL in the lobby.
function Portrait({ coat }: { coat: string }) {
  return (
    <svg className="lobby-portrait" viewBox="0 0 100 100" aria-hidden="true">
      <g stroke="#492e23" strokeWidth="2.5" strokeLinejoin="round">
        <path fill="#633523" d="M21 47q-6-32 29-32t29 32l6 22q-4 10-17 6H32q-13 4-17-6z" />
        <path fill={coat} d="M19 100q1-33 31-33t31 33" />
        <path fill="#442d24" stroke="none" opacity=".18" d="M20 100q3-19 16-24l-4 24zm60 0q-3-19-16-24l4 24z" />
        <path stroke="#85501c" fill="#f3ac38" d="M36 76l-1 19h12l2-18z" />
        <path stroke="#85501c" strokeWidth="2" fill="#ffd577" d="M35 88h12v5H35z" />
        <path fill="#f3ac38" d="M29 64q17-8 42 0 7 6 1 13-20 8-44 0-6-7 1-13z" />
        <path fill="#ffdb9e" d="M23 46q1-24 27-24t27 24v7q-3 18-27 18T23 53z" />
        <path
          fill="#713a26"
          d="M22 54q-6-36 28-36t28 36q-9-6-13-18-1 4-9 7l-2-9q-3 7-14 10l-1-7q-4 10-17 17z"
        />
        <path fill="#fff0c4" d="M16 30Q20 10 54 9q29 0 34 17-24 8-72 4z" />
        <path fill="#eac77f" d="M17 28q29 1 67-5l-3 8q-29 7-61 3z" />
        <path fill="#769455" d="M65 25q1-11 11-10-2 8-11 10z" />
        <circle cx="65" cy="26" r="4" fill="#c45945" />
        <path fill="none" strokeLinecap="round" d="M46 59q4 4 8 0" />
      </g>
      <g fill="#432419">
        <rect x="34" y="48" width="5" height="8" rx="2.5" />
        <rect x="61" y="48" width="5" height="8" rx="2.5" />
      </g>
      <g fill="#eb876b">
        <ellipse cx="31" cy="58" rx="5" ry="2.8" />
        <ellipse cx="69" cy="58" rx="5" ry="2.8" />
      </g>
      <circle cx="54" cy="90" r="2.6" fill="#754120" />
    </svg>
  )
}

type Props = {
  room: Room
  lobby: Lobby
  me: Player
  socket: Connection
  leave: () => void
  sound: boolean
  onSound: () => void
}

export function TeamLobby({ room, lobby, me, socket, leave, sound, onSound }: Props) {
  const [friends, setFriends] = useState(false)
  const [text, setText] = useState('')
  const [invite, setInvite] = useState<'idle' | 'copied' | 'manual'>('idle')
  const [error, setError] = useState('')
  const [starting, setStarting] = useState(false)
  const messages = useRef<HTMLDivElement>(null)
  const link = location.origin + '/?room=' + room.code
  const leader = room.members[0]
  const host = leader.id === me.id
  const ready = lobby.ready.includes(me.id)
  const total = room.members.length
  const full = total === teamSize
  const matched = room.team === 'match'
  const canStart = lobby.ready.length === total
  const lastMessage = lobby.chat.at(-1)?.id
  useEffect(() => {
    socket.on('notice', setError)
    return () => {
      socket.off('notice', setError)
    }
  }, [socket])
  useEffect(() => {
    if (messages.current) messages.current.scrollTop = messages.current.scrollHeight
  }, [lastMessage])
  useEffect(() => {
    if (invite !== 'copied') return
    const timer = window.setTimeout(() => setInvite('idle'), 2300)
    return () => window.clearTimeout(timer)
  }, [invite])
  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(link)
      setInvite('copied')
    } catch {
      setInvite('manual')
    }
  }
  function start() {
    if (!host || !canStart || starting) return
    setStarting(true)
    socket.timeout(5000).emit('startWalk', (err, started) => {
      if (!err && started) return
      setStarting(false)
      setError(err ? 'Couldn’t reach the server. Try again.' : 'The team changed. Check who’s ready.')
    })
  }
  return (
    <main className="lobby-page" aria-label="Team lobby">
      <div className="lobby-shell">
        <nav aria-label="Lobby controls" className="lobby-bar">
          <button className="tool" onClick={leave}>
            <ArrowLeft size={19} />
            Leave lobby
          </button>
          {me.playerId && (
            <Friends
              lobby
              playerId={me.playerId}
              people={room.members.filter((p) => p.id !== me.id)}
              socket={socket}
              open={friends}
              onOpen={() => setFriends(true)}
              onClose={() => setFriends(false)}
            />
          )}
          <button className="tool" aria-label={sound ? 'Turn sound off' : 'Turn sound on'} onClick={onSound}>
            {sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </nav>
        <section className="paper lobby-card">
          <div className="corner-bolts" aria-hidden />
          <header>
            <div>
              <div className="lobby-mode">
                {matched ? <Globe2 size={15} /> : <LockKeyhole size={14} />}
                {matched ? 'Matchmaking' : 'Invite only'}
              </div>
              <h1>
                Team lobby{' '}
                <span>
                  {total} / {teamSize}
                </span>
              </h1>
              <p aria-live="polite">
                {full
                  ? 'Your team is full.'
                  : matched
                    ? 'Looking for more walkers…'
                    : 'Share your link to invite friends. It expires when everyone leaves.'}
              </p>
            </div>
            <button className="action" onClick={copyInvite}>
              {invite === 'copied' ? <Check size={17} /> : <Copy size={17} />}
              {invite === 'copied' ? 'Link copied' : 'Copy invite link'}
            </button>
          </header>
          {invite === 'manual' && (
            <input
              autoFocus
              readOnly
              className="entry lobby-link"
              aria-label="Invite link"
              value={link}
              onFocus={(e) => e.target.select()}
              onClick={(e) => e.currentTarget.select()}
            />
          )}
          <ol className="lobby-seats" aria-label="Team slots">
            {Array.from({ length: teamSize }, (_, i) => {
              const player = room.members.find((p) => p.slot === i)
              if (!player)
                return (
                  <li key={i} className="lobby-empty">
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    {matched ? <Search size={27} /> : <UserRoundPlus size={28} />}
                    <small>{matched ? 'Searching' : 'Open seat'}</small>
                  </li>
                )
              const isReady = lobby.ready.includes(player.id)
              return (
                <li key={i} className={'lobby-seat' + (isReady ? ' is-ready' : '')}>
                  <div className="lobby-picture" style={{ backgroundColor: player.coat + '4a' }}>
                    {leader.id === player.id && <Crown aria-label="Team leader" size={20} />}
                    {me.id === player.id && <span>You</span>}
                    <Portrait coat={player.coat} />
                  </div>
                  <strong title={player.name}>{player.name}</strong>
                  <small>
                    {isReady && <Check size={14} strokeWidth={3} />}
                    {isReady ? 'Ready' : 'Not ready'}
                  </small>
                </li>
              )
            })}
          </ol>
          <div className="lobby-bottom">
            <section className="lobby-chat">
              <h2>
                <MessageCircle size={18} />
                Team chat
              </h2>
              <div ref={messages} role="log" aria-label="Team messages">
                {!lastMessage && <p>Say hello or plan your first stop together.</p>}
                {lobby.chat.map((m) => (
                  <p key={m.id}>
                    <strong>{m.by === me.id ? 'You' : m.name}</strong> {m.text}
                  </p>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!text.trim()) return
                  socket.emit('lobbyChat', text.trim())
                  setText('')
                }}
              >
                <input
                  aria-label="Team message"
                  placeholder="Message your team…"
                  maxLength={280}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <button aria-label="Send team message" disabled={!text.trim()}>
                  <Send size={18} />
                </button>
              </form>
            </section>
            <section className="lobby-start">
              <h2 aria-live="polite">
                <Check size={18} />
                {lobby.ready.length} of {total} ready
              </h2>
              <p>
                {host
                  ? 'Start with any group size once everyone here is ready.'
                  : leader.name + ' will start the walk when everyone is ready.'}
              </p>
              {error && <p role="alert">{error}</p>}
              <div>
                <button
                  className={'action' + (ready ? '' : ' primary')}
                  aria-pressed={ready}
                  disabled={starting}
                  onClick={() => {
                    setError('')
                    socket.emit('ready', !ready)
                    if (!ready) chime([523, 659], 0.22)
                  }}
                >
                  {ready ? 'Undo ready' : 'Ready up'}
                </button>
                {host && (
                  <button className="action primary" disabled={!canStart || starting} onClick={start}>
                    <Footprints size={18} />
                    Start walk
                  </button>
                )}
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  )
}
