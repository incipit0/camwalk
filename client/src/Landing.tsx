import { useEffect, useRef, useState } from 'react'
import {
  Check,
  CircleHelp,
  Footprints,
  Github,
  Globe2,
  Headphones,
  MapPin,
  MessageCircle,
  Pencil,
  Sparkles,
  Users,
  UserPlus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { coats, teamSize, type Join } from '@camwalk/shared'
import { SignIn, sessionHeaders, sessionKey } from './SignIn'
import { Friends } from './Friends'

const repository = 'https://github.com/jizhang495/camwalk'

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
  const about = useRef<HTMLDialogElement>(null)
  const helpText = useRef<HTMLDivElement>(null)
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
        <a
          className="tool"
          href={repository}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="CamWalk on GitHub"
          title="CamWalk on GitHub"
        >
          <Github aria-hidden="true" />
        </a>
        <button
          className="tool"
          aria-label="How to play"
          title="How to play"
          onClick={() => {
            about.current?.showModal()
            helpText.current?.scrollTo(0, 0)
          }}
        >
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
      <dialog
        ref={about}
        className="help-dialog"
        aria-labelledby="help-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className="paper help-card">
          <header>
            <h2 id="help-title">Welcome to Cambridge</h2>
            <button className="close" onClick={() => about.current?.close()} aria-label="Close">
              <X />
            </button>
          </header>
          <div ref={helpText} className="help-text" tabIndex={0} role="region" aria-label="How to play">
            <section>
              <h3>
                <Footprints />
                Getting around
              </h3>
              <p>
                Click to look around. Use <strong>WASD</strong> to walk, <strong>Shift</strong> to speed up and{' '}
                <strong>Space</strong> to jump. On touchscreens, swipe to look and use the stick to walk. The
                gear adjusts speed, sensitivity and Comfort Mode.
              </p>
            </section>
            <section>
              <h3>
                <MapPin />
                Map and directions
              </h3>
              <p>
                Press <strong>M</strong> to find a landmark or drop a pin. Walk there automatically or teleport.
                Select a teammate to follow on foot or copy their teleports. Press a movement key to take over.
                Use <strong>E</strong> at a café chair or marked landmark.
              </p>
            </section>
            <section>
              <h3>
                <Users />
                Team walks
              </h3>
              <p>
                Explore as a guest or sign in to find a team. Choose <strong>Create team</strong> to walk with
                friends. Select an open seat to invite someone. Once everyone is ready, the leader starts the
                walk.
              </p>
            </section>
            <section>
              <h3>
                <MessageCircle />
                Friends and messages
              </h3>
              <p>
                Sign in and open <strong>Friends</strong> to copy your ID or add someone by ID. You can also add
                walkers you meet. Choose <strong>Invite</strong> to start a team together or{' '}
                <strong>Message</strong> to chat privately, even if they’re offline.
              </p>
            </section>
            <section>
              <h3>
                <Headphones />
                Voice chat
              </h3>
              <p>
                Your mic starts off. Select the headphones to join. <strong>Team</strong> reaches teammates
                anywhere. <strong>Nearby</strong> fades out at 25 metres and is the only voice channel for
                guests.
              </p>
            </section>
            <section>
              <h3>
                <Sparkles />
                Pip and shortcuts
              </h3>
              <p>
                Ask Pip for a story, a treat or directions. Try “Walk me to Pembroke”. Press <strong>G</strong>{' '}
                to put down an item, <strong>V</strong> to switch views and <strong>H</strong> to hide or show
                names and controls. <strong>Tab</strong> or <strong>Esc</strong> releases the cursor.
              </p>
            </section>
          </div>
          <footer>
            <span>CamWalk is open source.</span>
            <a href={repository} target="_blank" rel="noopener noreferrer">
              <Github size={17} aria-hidden="true" />
              github.com/jizhang495/camwalk
            </a>
          </footer>
        </div>
      </dialog>
    </main>
  )
}
