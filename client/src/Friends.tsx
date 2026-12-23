import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  Check,
  ChevronDown,
  Copy,
  MessageCircle,
  Search,
  UserMinus,
  UserRoundPlus,
  Users,
  X,
} from 'lucide-react'
import { io } from 'socket.io-client'
import type { ConnectionEntry, FriendAction, Player, Walker, Room } from '@camwalk/shared'
import { teamSize } from '@camwalk/shared/lobby'
import type { Connection } from './App'
import { sessionKey } from './SignIn'
import { friendApi, SessionEndedError } from './friendApi'
import { DirectMessages } from './DirectMessages'
import { FriendStatus } from './FriendStatus'
import './friends.css'

// The walkers panel shares the live friend list and pending requests with Friends.
export type WalkFriends = {
  entries: ConnectionEntry[]
  busy: boolean
  message: string
  update: (person: Walker, action: 'request' | 'accept') => void
}

type Visibility = { invisible: boolean }

function FriendsHeader({ displayName, contacts }: { displayName: string; contacts?: ConnectionEntry[] }) {
  const [visibility, setVisibility] = useState<Visibility | null>()
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  // The contacts list refreshes on private notifications, including changes on other devices.
  useEffect(() => {
    if (saving) return
    let active = true
    friendApi<Visibility>('/visibility')
      .then((status) => {
        if (active) setVisibility(status)
      })
      .catch(() => {
        if (active) setVisibility(null)
      })
    return () => {
      active = false
    }
  }, [contacts, saving])

  async function changeStatus(invisible: boolean) {
    setSaving(true)
    setFailed(false)
    try {
      setVisibility(await friendApi<Visibility>('/visibility', { invisible }))
    } catch {
      setFailed(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <header className="friends-identity">
      <h2>{displayName.trim() || 'CamWalk player'}</h2>
      <span className="my-status" data-online={visibility && !visibility.invisible}>
        <select
          aria-label="Online status"
          title="Invisible makes you appear offline to friends. People in your walk can still see you."
          value={visibility ? (visibility.invisible ? 'invisible' : 'online') : ''}
          disabled={!visibility || saving}
          onChange={(event) => void changeStatus(event.target.value === 'invisible')}
        >
          {!visibility && <option value="">Status</option>}
          <option value="online">Online</option>
          <option value="invisible">Invisible</option>
        </select>
        <ChevronDown size={15} aria-hidden />
      </span>
      {visibility === null ? (
        <p role="alert">Couldn’t load your online status. Reopen Friends to try again.</p>
      ) : failed ? (
        <p role="alert">Couldn’t change your online status. Try again.</p>
      ) : null}
    </header>
  )
}

type Props = {
  playerId: string
  displayName: string
  socket?: Connection
  people?: Player[]
  room?: Room
  notificationTarget?: HTMLElement | null
  onCreateTeam?: (playerId: string) => void
  onSessionEnded?: () => void
  onJoin: (invitation: string) => void | Promise<void>
  open: boolean
  onOpen: () => void
  onClose: () => void
  renderWalkers?: (friends: WalkFriends) => ReactNode
}
type Tab = 'Friends' | 'Requests' | 'Here'

export function Friends({
  playerId,
  displayName,
  socket,
  people,
  room,
  notificationTarget,
  onCreateTeam,
  onSessionEnded,
  open,
  onOpen,
  onClose,
  onJoin,
  renderWalkers,
}: Props) {
  const lobby = !!room?.lobby
  const full = !!room && room.members.length >= teamSize
  const [contacts, setContacts] = useState<ConnectionEntry[]>()
  const entries = contacts ?? []
  const [talkingTo, setTalkingTo] = useState('')
  const selected = entries.find((e) => e.playerId === talkingTo && e.state === 'friends')
  const [unavailable, setUnavailable] = useState('')
  const version = useRef(0)
  const refresh = useCallback(async () => {
    const id = ++version.current
    const session = sessionStorage.getItem(sessionKey)
    try {
      const data = await friendApi<ConnectionEntry[]>()
      if (id === version.current) {
        setContacts(data)
        setTalkingTo((current) =>
          data.some((entry) => entry.playerId === current && entry.state === 'friends') ? current : ''
        )
        setUnavailable('')
      }
    } catch (error) {
      if (id !== version.current) return
      // A tab that was offline during a reset missed the server disconnect.
      if (
        error instanceof SessionEndedError &&
        onSessionEnded &&
        session === sessionStorage.getItem(sessionKey)
      )
        return onSessionEnded()
      setUnavailable((error as Error).message)
    }
  }, [onSessionEnded])
  useEffect(() => {
    // At home subscribe to this account's notifications without joining a walk.
    const session = sessionStorage.getItem(sessionKey)
    const feed: Connection = socket ?? io({ forceNew: true, auth: { session } })
    function disconnected(reason: string) {
      if (reason === 'io server disconnect' && session && session === sessionStorage.getItem(sessionKey))
        onSessionEnded?.()
    }
    if (!socket) feed.on('disconnect', disconnected)
    feed.on('connect', refresh)
    feed.on('friendsChanged', refresh)
    void refresh()
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh()
    }, 60_000)
    window.addEventListener('focus', refresh)
    return () => {
      version.current++
      window.clearInterval(timer)
      feed.off('connect', refresh)
      feed.off('friendsChanged', refresh)
      feed.off('disconnect', disconnected)
      if (!socket) feed.disconnect()
      window.removeEventListener('focus', refresh)
    }
  }, [socket, refresh, onSessionEnded])
  const invitations = entries.filter((e) => e.invitation)
  const [snoozed, setSnoozed] = useState<string[]>([])
  const quiet = room?.exclusive && room.members.length === 1
  const notification = !quiet && invitations.find((entry) => !snoozed.includes(entry.invitation!.id))
  const pending = entries.filter((e) => e.state === 'incoming').length
  const unread = entries.reduce((total, e) => total + e.unread, 0)
  const [tab, setTab] = useState<Tab>('Friends')
  const [query, setQuery] = useState('')
  const [found, setFound] = useState<Walker>()
  const [message, setMessage] = useState('')
  const showingWalkers = !!renderWalkers
  useEffect(() => {
    if (showingWalkers) setMessage('')
    if (open || showingWalkers) void refresh()
  }, [open, showingWalkers, refresh])
  const [busy, setBusy] = useState(false)
  const [removing, setRemoving] = useState('')
  const [copied, setCopied] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!open) return
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [open])
  function close() {
    select('Friends')
    setCopied(false)
    onClose()
  }
  function select(next: Tab) {
    setTalkingTo('')
    setQuery('')
    setFound(undefined)
    setMessage('')
    setRemoving('')
    setTab(next)
  }
  async function search() {
    if (busy || !query.trim()) return
    setFound(undefined)
    if (!/^[a-z0-9]{8}$/i.test(query.replace(/[ -]/g, '')))
      return setMessage('Enter an eight-character player ID.')
    setBusy(true)
    setMessage('')
    try {
      setFound(await friendApi<Walker>('/' + encodeURIComponent(query.trim())))
    } catch (error) {
      setMessage((error as Error).message)
    } finally {
      setBusy(false)
    }
  }
  async function update(person: Walker, action: FriendAction | 'invite' | 'dismissInvite', id?: string) {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      const data = await friendApi<ConnectionEntry[]>('/' + encodeURIComponent(person.playerId), {
        action,
        id,
        room: action === 'invite' ? room?.code : undefined,
      })
      version.current++
      setContacts(data)
      setRemoving('')
      // In the walker list, the new relationship appears directly below the name.
      if (showingWalkers) return
      if (action === 'invite') setMessage('Invitation sent to ' + person.name + '.')
      else if (action === 'dismissInvite') setMessage('')
      else if (action === 'accept') {
        select('Friends')
        setMessage('You and ' + person.name + ' are now friends.')
      } else if (action === 'request') setMessage('Request sent to ' + person.name + '.')
      else
        setMessage(
          action === 'remove'
            ? 'Friend removed.'
            : action === 'cancel'
              ? 'Request cancelled.'
              : 'Request declined.'
        )
    } catch (error) {
      setMessage((error as Error).message)
      void refresh()
    } finally {
      setBusy(false)
    }
  }
  async function accept(id: string) {
    setBusy(true)
    try {
      await onJoin(id)
      if (room) close()
    } catch (error) {
      setMessage((error as Error).message)
      void refresh()
    } finally {
      setBusy(false)
    }
  }
  function invitationCard(friend: ConnectionEntry, compact = false) {
    const invitation = friend.invitation!
    return (
      <section
        className="team-invitation"
        key={invitation.id}
        aria-label={'Team invitation from ' + friend.name}
      >
        <span className="invite-icon" aria-hidden>
          <UserRoundPlus size={18} />
        </span>
        <div>
          <strong>{friend.name} invited you</strong>
          <small>
            {invitation.exclusive ? 'Exclusive walk' : invitation.walking ? 'Walk in progress' : 'Team lobby'} ·{' '}
            {invitation.members}/{teamSize} walkers
          </small>
        </div>
        <div className="invite-actions">
          <button
            disabled={busy}
            onClick={() => {
              if (compact && room) {
                select('Friends')
                onOpen()
              } else void accept(invitation.id)
            }}
          >
            {compact && room ? 'View invite' : room?.team ? 'Leave & join' : 'Join team'}
          </button>
          <button
            className="minor"
            disabled={busy}
            onClick={() => void update(friend, 'dismissInvite', invitation.id)}
          >
            Decline
          </button>
        </div>
      </section>
    )
  }
  const here: Walker[] = (people ?? []).flatMap((p) =>
    p.playerId ? [{ playerId: p.playerId, name: p.name }] : []
  )
  const rows =
    tab === 'Here'
      ? here
      : entries.filter((e) => (tab === 'Requests' ? e.state !== 'friends' : e.state === 'friends'))
  function row(person: Walker) {
    const { playerId: id, name } = person
    const entry = entries.find((e) => e.playerId === id)
    const state = entry?.state
    const teammate = room?.members.some((p) => p.playerId === id)
    const action = (label: string, kind: FriendAction, secondary = false) => (
      <button className={secondary ? 'minor' : ''} disabled={busy} onClick={() => void update(person, kind)}>
        {label}
      </button>
    )
    return (
      <li key={id}>
        <span className="friend-initial" aria-hidden>
          {name.charAt(0).toUpperCase()}
        </span>
        <div>
          <strong>{name}</strong>
          <small>{id}</small>
          {state === 'friends' && <FriendStatus online={entry?.online} />}
        </div>
        <div className="friend-actions">
          {!state && action('Add friend', 'request')}
          {state === 'incoming' && (
            <>
              {action('Accept', 'accept')}
              {action('Decline', 'decline', true)}
            </>
          )}
          {state === 'outgoing' && action('Cancel request', 'cancel', true)}
          {entry?.state === 'friends' &&
            (removing === id ? (
              <>
                {action('Remove', 'remove')}
                <button className="minor" onClick={() => setRemoving('')}>
                  Keep
                </button>
              </>
            ) : (
              <>
                {teammate ? (
                  <small>In team</small>
                ) : entry.sentInvite ? (
                  <button
                    className="minor"
                    disabled={busy}
                    aria-label={'Cancel invite to ' + name}
                    title="Cancel invitation"
                    onClick={() => void update(person, 'dismissInvite', entry.sentInvite)}
                  >
                    <Check size={15} /> Invited
                  </button>
                ) : (
                  <button
                    disabled={busy || full || (!room && !onCreateTeam)}
                    aria-label={'Invite ' + name}
                    title={room ? 'Invite to your walk' : 'Create a team and invite ' + name}
                    onClick={() => (room ? void update(person, 'invite') : onCreateTeam?.(id))}
                  >
                    <UserRoundPlus size={15} /> {full ? 'Full' : 'Invite'}
                  </button>
                )}
                <button
                  className="minor"
                  aria-label={'Message ' + name}
                  title={'Message ' + name}
                  onClick={() => {
                    setRemoving('')
                    setMessage('')
                    setTalkingTo(id)
                  }}
                >
                  <MessageCircle size={15} /> Message
                  {entry.unread > 0 && <b className="friend-unread">{entry.unread}</b>}
                </button>
                {tab === 'Friends' && !found && (
                  <button
                    className="minor"
                    aria-label={'Remove friend ' + name}
                    title="Remove friend"
                    onClick={() => setRemoving(id)}
                  >
                    <UserMinus size={16} />
                  </button>
                )}
              </>
            ))}
        </div>
      </li>
    )
  }
  return (
    <>
      <button
        className={'friends-open ' + (lobby ? 'action primary' : room ? 'key' : 'tool')}
        title="Friends"
        aria-label="Friends"
        type="button"
        onClick={() => {
          select(pending && !unread && !invitations.length ? 'Requests' : 'Friends')
          setCopied(false)
          onOpen()
        }}
      >
        <Users size={lobby ? 17 : 20} />
        <span>Friends</span>
        {room?.team && !lobby && (
          <span className="team-count">
            {room.members.length}/{teamSize}
          </span>
        )}
        {pending + invitations.length > 0 && (
          <b aria-label="Incoming requests">{pending + invitations.length}</b>
        )}
        {unread > 0 && (
          <b className="dm-count" aria-label="Unread messages">
            {unread}
          </b>
        )}
      </button>
      {renderWalkers?.({
        entries,
        busy: busy || !contacts || !!unavailable,
        message: unavailable || message,
        update,
      })}
      {!open &&
        !showingWalkers &&
        notification &&
        createPortal(
          <div className="paper invite-toast" aria-live="polite">
            <button
              className="hide-invites"
              aria-label="Hide invitations for now"
              title="Keep invitations in Friends"
              onClick={() => setSnoozed(invitations.map((entry) => entry.invitation!.id))}
            >
              <X size={17} />
            </button>
            {invitationCard(notification, true)}
          </div>,
          notificationTarget ?? document.body
        )}
      {open &&
        createPortal(
          <dialog className="paper panel friends-panel" aria-label="Friends" ref={dialog} onCancel={close}>
            <button className="close" aria-label="Close friends" onClick={close}>
              <X />
            </button>
            {selected && !unavailable ? (
              <DirectMessages
                key={selected.playerId}
                friend={selected}
                refresh={refresh}
                back={() => setTalkingTo('')}
              />
            ) : (
              <>
                <FriendsHeader displayName={displayName} contacts={contacts} />
                {invitations.map((e) => invitationCard(e))}
                <div className="my-id">
                  <div>
                    <small>Your player ID</small>
                    <strong>{playerId}</strong>
                  </div>
                  <button
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(playerId)
                        setCopied(true)
                      } catch {
                        setMessage('Select your player ID above to copy it.')
                      }
                    }}
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                    {copied ? 'Copied' : 'Copy ID'}
                  </button>
                </div>
                <form
                  className="friend-find"
                  onSubmit={(e) => {
                    e.preventDefault()
                    void search()
                  }}
                >
                  <input
                    type="search"
                    className="entry"
                    aria-label="Player ID"
                    placeholder="Search by player ID"
                    autoComplete="off"
                    value={query}
                    maxLength={16}
                    disabled={busy}
                    onChange={(e) => {
                      setQuery(e.target.value)
                      setFound(undefined)
                      setMessage('')
                    }}
                  />
                  <button aria-label="Search player ID" disabled={busy || !query.trim()}>
                    <Search size={19} />
                  </button>
                </form>
                <div className="friend-tabs" role="group" aria-label="Friend lists">
                  {(['Friends', 'Requests', ...(people ? ['Here'] : [])] as Tab[]).map((key) => (
                    <button key={key} aria-pressed={!found && key === tab} onClick={() => select(key)}>
                      {key === 'Here' ? (lobby ? 'In this lobby' : 'In this walk') : key}
                      {key === 'Requests' && pending > 0 ? ' · ' + pending : ''}
                      {key === 'Friends' && unread > 0 ? ' · ' + unread : ''}
                    </button>
                  ))}
                </div>
                {(unavailable || message) && <p role="status">{unavailable || message}</p>}
                <ul>{found ? row(found) : rows.map(row)}</ul>
                {!found && !rows.length && !unavailable && (
                  <p className="friend-empty">
                    {tab === 'Here'
                      ? lobby
                        ? 'Other walkers will appear here when they join your lobby.'
                        : room?.exclusive
                          ? 'Invite a friend to join your exclusive walk.'
                          : 'Signed-in teammates and other walkers in view appear here.'
                      : tab === 'Requests'
                        ? 'No pending requests.'
                        : 'Search for a player ID or add someone you meet on a walk.'}
                  </p>
                )}
              </>
            )}
          </dialog>,
          document.body
        )}
    </>
  )
}
