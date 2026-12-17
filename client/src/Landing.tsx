import { useEffect, useRef, useState } from 'react'
import { Check, CircleHelp, Globe2, Pencil, Users, UserPlus, Volume2, VolumeX, X } from 'lucide-react'
import { coats, teamSize, type Join } from '@camwalk/shared'
import { SignIn, sessionHeaders, sessionKey } from './SignIn'
import { Friends } from './Friends'

const letters: Record<string, string[]> = {
  C: [
    '00111110',
    '01111111',
    '11100011',
    '11000000',
    '11000000',
    '11000000',
    '11000000',
    '11100011',
    '01111111',
    '00111110',
  ],
  a: ['0111100', '0111110', '0000110', '0111110', '1100110', '1100110', '0111111'],
  m: ['11001100', '11111111', '11011011', '11011011', '11011011', '11011011', '11011011'],
  W: [
    '1100000011',
    '1100000011',
    '1100000011',
    '1100110011',
    '1100110011',
    '1100110011',
    '1101111011',
    '1111001111',
    '0111001110',
    '0110000110',
  ],
  l: ['110', '110', '110', '110', '110', '110', '110', '110', '110', '011'],
  k: [
    '1100000',
    '1100000',
    '1100000',
    '1100111',
    '1101110',
    '1111100',
    '1111000',
    '1111100',
    '1101110',
    '1100111',
  ],
}
function Wordmark() {
  const path: string[] = []
  let left = 0
  const name = 'CamWalk'
  for (const letter of name) {
    const mask = letters[letter]
    const top = 10 - mask.length
    mask.forEach((row, i) =>
      [...row].forEach((v, j) => {
        if (v === '1') path.push('M' + (j + left) + ' ' + (i + top) + 'h1v1h-1z')
      })
    )
    left += mask[0].length + 1
  }
  const d = path.join('')
  return (
    <svg className="wordmark" role="img" aria-label={name} viewBox="-6 -4 69 18" shapeRendering="crispEdges">
      <path d={d} fill="#d29a4a" transform="translate(0 0.8)" />
      <path d={d} fill="#254a38" />
      <path d="M38 2V0h-2v-1h-1v-2h3v1h1v2h1v-2h1v-1h4v2h-1v1h-3v1h-1v1z" fill="#385939" />
      <path d="M36-2h2v1h-2zM41-2h3v1h-3zM40-1h2v1h-2z" fill="#94b343" />
      <path
        fill="#e69b38"
        d="M-4 1h.7v1.3H-2V3h-1.3v1.3H-4V3h-1.3v-.7H-4zM58-1h1V.5h1.5v1H59V3h-1V1.5h-1.5v-1H58zM61 6h.6v1H63v.6h-1.4v1H61v-1h-1v-.6h1z"
      />
    </svg>
  )
}

export function Heart({ color = '#e67158' }: { color?: string }) {
  return (
    <svg width="20" height="18" viewBox="0 0 11 9" aria-hidden="true" shapeRendering="crispEdges">
      <path d="M1 0h3v1h1v1h1V1h1V0h3v1h1v4h-1v1H9v1H8v1H7v1H4V8H3V7H2V6H1V5H0V1h1z" fill={color} />
      <path fill="#ffffff99" d="M1 2h1V1h1v1H2v1H1z" />
    </svg>
  )
}

export function Landing({
  join,
  error,
  loading,
  sound,
  onSound,
}: {
  join: (options: Join) => void
  error: string
  loading: boolean
  sound: boolean
  onSound: () => void
}) {
  const [name, setName] = useState(localStorage.getItem('cc-name') || '')
  const landing = useRef<HTMLElement>(null)
  const nameField = useRef<HTMLInputElement>(null)
  const [coat, setCoat] = useState(localStorage.getItem('cc-coat') || coats.Rose)
  const [about, setAbout] = useState(false)
  const [oldLink] = useState(() => new URLSearchParams(location.search).has('room'))
  useEffect(() => {
    if (!oldLink) return
    const url = new URL(location.href)
    url.searchParams.delete('room')
    history.replaceState(null, '', url)
  }, [oldLink])
  const [signIn, setSignIn] = useState<'create' | 'login'>()
  const [friends, setFriends] = useState(false)
  const [playerId, setPlayerId] = useState<string>()
  const [handle, setHandle] = useState('')
  const [clientId, setClientId] = useState<string>()
  const [emailSignup, setEmailSignup] = useState<boolean>()
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/session', { headers: sessionHeaders(), signal: controller.signal })
      .then((res) => res.json())
      .then((info) => {
        setClientId(info.clientId)
        setEmailSignup(info.emailSignup === true)
        if (info.handle) {
          setPlayerId(info.playerId)
          setHandle(info.handle)
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  function signOut() {
    void fetch('/api/session', { method: 'DELETE', headers: sessionHeaders() }).catch(() => {})
    sessionStorage.removeItem(sessionKey)
    setHandle('')
    setPlayerId(undefined)
  }
  function enter(team?: Join['team'], options?: Pick<Join, 'invitation' | 'invitePlayerId'>) {
    if (loading) return
    if (team && !handle) return setSignIn('login')
    if (!name.trim()) {
      requestAnimationFrame(() => nameField.current?.reportValidity())
      return
    }
    localStorage.setItem('cc-name', name.trim())
    localStorage.setItem('cc-coat', coat)
    join({ name: name.trim(), coat, public: true, team, ...options })
  }
  return (
    <main className="landing" ref={landing}>
      <div
        className="backdrop"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(90deg,#061a2377,transparent 68%), url(/panoramas/cambridge.jpg) 74% 47% / auto max(170vh, 93vw) no-repeat',
        }}
      />
      <div className="flex gap-3 utilities">
        {playerId && (
          <Friends
            key={playerId}
            playerId={playerId}
            notificationTarget={landing.current}
            onCreateTeam={(invitePlayerId) => {
              setFriends(false)
              enter('invite', { invitePlayerId })
            }}
            onJoin={(invitation) => {
              setFriends(false)
              enter('invite', { invitation })
            }}
            open={friends}
            onOpen={() => setFriends(true)}
            onClose={() => setFriends(false)}
          />
        )}
        <button
          className="tool"
          onClick={onSound}
          aria-label={sound ? 'Turn sound off' : 'Turn sound on'}
          title={sound ? 'Mute sounds' : 'Enable sounds'}
        >
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button className="tool" aria-label="How to play" title="How to play" onClick={() => setAbout(true)}>
          <CircleHelp />
        </button>
      </div>
      <form
        className="paper welcome"
        onSubmit={(e) => {
          e.preventDefault()
          const mode = (e.nativeEvent as SubmitEvent).submitter?.id
          enter(mode === 'match' || mode === 'invite' ? mode : undefined)
        }}
      >
        <div className="corner-bolts" />
        <h1>
          <Wordmark />
        </h1>
        <p className="subtitle">
          {oldLink
            ? 'Room links no longer work. Ask a friend to invite you in CamWalk.'
            : 'Walk Cambridge, from anywhere.'}
        </p>
        <div className="ornament">
          <Heart />
        </div>
        <label htmlFor="name">Display name</label>
        <div className="name-field">
          <input
            ref={nameField}
            id="name"
            name="name"
            placeholder="Enter your name"
            autoComplete="nickname"
            maxLength={20}
            required
            pattern=".*\S.*"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Pencil size={17} />
        </div>
        <fieldset>
          <legend>Coat colour</legend>
          <div className="swatches">
            {Object.entries(coats).map(([label, value]) => (
              <button
                key={label}
                title={label}
                aria-label={label + ' coat'}
                aria-pressed={coat === value}
                style={{ backgroundColor: value }}
                type="button"
                onClick={() => setCoat(value)}
              >
                {coat === value && <Check size={22} strokeWidth={3.5} />}
              </button>
            ))}
          </div>
        </fieldset>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button id="match" disabled={loading} className="action primary" type="submit" formNoValidate={!handle}>
          <Users size={20} />
          {loading ? 'Opening the gate…' : !handle ? 'Sign in for team play' : 'Find a team'}
        </button>
        {handle && (
          <button id="invite" className="action" disabled={loading} type="submit">
            <UserPlus size={20} /> Create team
          </button>
        )}
        <p className="team-note">
          {handle
            ? 'Find other walkers or create a team for friends.'
            : 'Match or invite friends · Up to ' + teamSize + ' walkers'}
        </p>
        <button id="public" disabled={loading} className="action" type="submit">
          <Globe2 size={20} />
          Explore as guest
        </button>
        {handle ? (
          <button type="button" className="account-link" disabled={loading} onClick={signOut}>
            {handle} · Sign out
          </button>
        ) : (
          <button type="button" className="account-link" disabled={loading} onClick={() => setSignIn('create')}>
            Create account
          </button>
        )}
      </form>
      {signIn && (
        <SignIn
          clientId={clientId}
          emailSignup={emailSignup}
          register={signIn === 'create'}
          close={() => setSignIn(undefined)}
          success={(username, id) => {
            setHandle(username)
            setPlayerId(id)
            setSignIn(undefined)
          }}
        />
      )}
      {about && (
        <div className="veil" onClick={() => setAbout(false)}>
          <section role="dialog" className="paper panel" onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setAbout(false)} aria-label="Close">
              <X />
            </button>
            <h2>Welcome to Cambridge</h2>
            <p>
              Find a team or create one for friends. Choose an open seat in the lobby to invite a friend. The
              leader starts the walk once everyone present is ready. Your team shares a map. Guests can explore
              without an account.
            </p>
            <p>
              Open Friends to copy your player ID, find someone by ID or add a walker you meet. Both players
              need accounts. Choose Message next to a friend to send a private message, even if they’re offline.
            </p>
            <p>
              Headphones start voice chat. Team voice reaches teammates anywhere. Nearby voice fades over 25
              metres and is the only channel for guests. The microphone starts off.
            </p>
            <p>
              Click the scene once to look around. Use WASD to walk, Shift to move faster and Space to jump. Aim
              at a café chair or marked landmark and press E. Press V to switch views and Tab or Esc for the
              cursor. The gear adjusts walking speed, mouse sensitivity and Comfort Mode. On touchscreens, swipe
              to look and use the stick to walk.
            </p>
            <p>
              Press M to pick a landmark or drop a pin. Choose to teleport or walk there automatically. You can
              also tell Pip “Walk me to Pembroke”. Select a teammate to follow on foot or mirror their
              teleports. Press a movement key to take over.
            </p>
            <p>
              Ask Pip for a local story or a treat. Press G to put it down. For a clean screenshot, press H to
              hide the controls and player names. Press H again to bring them back.
            </p>
          </section>
        </div>
      )}
    </main>
  )
}
