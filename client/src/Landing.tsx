import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Globe2, MoonStar, Pencil, Users, Volume2, VolumeX } from 'lucide-react'
import type { Join, Profile } from '@camwalk/shared'
import { coats } from '@camwalk/shared/lobby'
import { SignIn, sessionHeaders, sessionKey, type SignedInPlayer } from './SignIn'
import { Friends } from './Friends'
import { GitHubLink, HelpButton, HelpDialog } from './ProjectLinks'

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

// Older cc-name and cc-coat values could belong to any account on this device.
const guestName = 'camwalk-guest-name'
const guestCoat = 'camwalk-guest-coat'
function guestProfile(): Profile {
  const coat = localStorage.getItem(guestCoat)
  return {
    name: localStorage.getItem(guestName) ?? '',
    coat: coat && Object.values(coats).includes(coat) ? coat : coats.Rose,
  }
}

export function rememberGuest({ name, coat }: Profile) {
  try {
    localStorage.setItem(guestName, name)
    localStorage.setItem(guestCoat, coat)
  } catch {
    // A full storage quota must not prevent entering a walk.
  }
}

export const sessionEndedMessage = 'Your session has ended. Please sign in again.'

export function Landing({
  join,
  error,
  setError,
  loading,
  sound,
  onSound,
}: {
  join: (options: Join) => void
  error: string
  setError: (message: string) => void
  loading: boolean
  sound: boolean
  onSound: () => void
}) {
  const landing = useRef<HTMLElement>(null)
  const nameField = useRef<HTMLInputElement>(null)
  const [help, setHelp] = useState(false)
  const [oldLink] = useState(() => new URLSearchParams(location.search).has('room'))
  useEffect(() => {
    if (!oldLink) return
    const url = new URL(location.href)
    url.searchParams.delete('room')
    history.replaceState(null, '', url)
  }, [oldLink])
  const [signIn, setSignIn] = useState<'create' | 'login'>()
  const [friends, setFriends] = useState(false)
  const [account, setAccount] = useState<SignedInPlayer>()
  const { handle, playerId } = account ?? {}
  const [checkingSession, setCheckingSession] = useState(() => !!sessionStorage.getItem(sessionKey))
  const disabled = loading || checkingSession
  const [guest, setGuest] = useState(guestProfile)
  // Explicit edits survive registration. Untouched guest values never become account defaults.
  const [edits, setEdits] = useState<Partial<Profile>>({})
  const defaults = checkingSession ? undefined : account ? account.profile : guest
  const name = edits.name ?? defaults?.name ?? ''
  const coat = edits.coat ?? defaults?.coat ?? coats.Rose
  const [clientId, setClientId] = useState<string>()
  const [emailSignup, setEmailSignup] = useState<boolean>()
  useEffect(() => {
    const controller = new AbortController()
    const session = sessionStorage.getItem(sessionKey)
    fetch('/api/session', { headers: sessionHeaders(), signal: controller.signal })
      .then((res) => res.json())
      .then((info) => {
        setClientId(info.clientId)
        setEmailSignup(info.emailSignup === true)
        if (info.handle && info.playerId) setAccount(info)
        else if (
          session &&
          sessionStorage.getItem(sessionKey) === session &&
          typeof info.emailSignup === 'boolean'
        )
          sessionStorage.removeItem(sessionKey)
      })
      .catch(() => {})
      .finally(() => setCheckingSession(false))
    return () => controller.abort()
  }, [])
  const clearAccount = useCallback(() => {
    sessionStorage.removeItem(sessionKey)
    setAccount(undefined)
    setFriends(false)
    setEdits({})
    setGuest(guestProfile())
  }, [])
  const sessionEnded = useCallback(() => {
    clearAccount()
    setError(sessionEndedMessage)
  }, [clearAccount, setError])
  function signOut() {
    void fetch('/api/session', { method: 'DELETE', headers: sessionHeaders() }).catch(() => {})
    clearAccount()
  }
  function enter(team?: Join['team'], options?: Pick<Join, 'invitation' | 'invitePlayerId'>) {
    if (disabled) return
    if (team && !handle) return setSignIn('login')
    if (!name.trim()) {
      requestAnimationFrame(() => nameField.current?.reportValidity())
      return
    }
    join({ name: name.trim(), coat, team, ...options })
  }
  return (
    <main className="landing" ref={landing}>
      <div className="backdrop" aria-hidden="true" />
      <div className="flex gap-3 utilities">
        {playerId && (
          <Friends
            key={playerId}
            playerId={playerId}
            onSessionEnded={sessionEnded}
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
        <GitHubLink />
        <HelpButton onClick={() => setHelp(true)} />
      </div>
      <form
        className="paper welcome"
        onSubmit={(e) => {
          e.preventDefault()
          const mode = (e.nativeEvent as SubmitEvent).submitter?.id
          enter(mode === 'invite' || mode === 'introvert' ? mode : handle ? 'solo' : undefined)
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
            disabled={disabled}
            value={name}
            onChange={(e) => setEdits({ ...edits, name: e.target.value })}
          />
          <Pencil size={17} />
        </div>
        <fieldset disabled={disabled}>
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
                onClick={() => setEdits({ ...edits, coat: value })}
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
        <button
          id="invite"
          disabled={disabled}
          className="action primary"
          type="submit"
          formNoValidate={!handle}
        >
          <Users size={20} />
          {loading ? 'Opening the gate…' : handle ? 'Explore with friends' : 'Sign in for team play'}
        </button>
        <button id="public" disabled={disabled} className="action" type="submit">
          <Globe2 size={20} />
          {handle ? 'Explore solo' : 'Explore as guest'}
        </button>
        {handle && (
          <button
            id="introvert"
            className="action"
            type="submit"
            disabled={disabled}
            aria-label="Introvert mode"
            aria-describedby="introvert-info"
          >
            <span>
              <MoonStar size={19} aria-hidden="true" />
              Introvert mode
            </span>
            <small id="introvert-info">Walk alone. Appear offline to friends.</small>
          </button>
        )}
        {handle ? (
          <button type="button" className="account-link" disabled={disabled} onClick={signOut}>
            {handle} · Sign out
          </button>
        ) : (
          <button
            type="button"
            className="account-link"
            disabled={disabled}
            onClick={() => setSignIn('create')}
          >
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
          success={(player) => {
            setError('')
            setAccount(player)
            setSignIn(undefined)
          }}
        />
      )}
      {help && <HelpDialog close={() => setHelp(false)} />}
    </main>
  )
}
