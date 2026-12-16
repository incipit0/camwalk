import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Copy, MessageCircle, Search, UserMinus, Users, X } from 'lucide-react'
import type { ConnectionEntry, FriendAction, Player, Walker } from '@camwalk/shared'
import type { Connection } from './App'
import { friendApi } from './friendApi'
import { DirectMessages } from './DirectMessages'
import './friends.css'

type Props = {
  playerId: string
  socket?: Connection
  people?: Player[]
  lobby?: boolean
  open: boolean
  onOpen: () => void
  onClose: () => void
}
type Tab = 'Friends' | 'Requests' | 'Here'

export function Friends({ playerId, socket, people, lobby, open, onOpen, onClose }: Props) {
  const [entries, setEntries] = useState<ConnectionEntry[]>([])
  const [talkingTo, setTalkingTo] = useState('')
  const selected = entries.find((e) => e.playerId === talkingTo && e.state === 'friends')
  const [unavailable, setUnavailable] = useState('')
  const version = useRef(0)
  const refresh = useCallback(async () => {
    const id = ++version.current
    try {
      const data = await friendApi<ConnectionEntry[]>()
      if (id === version.current) {
        setEntries(data)
        setTalkingTo((current) =>
          data.some((entry) => entry.playerId === current && entry.state === 'friends') ? current : ''
        )
        setUnavailable('')
      }
    } catch (error) {
      if (id === version.current) setUnavailable((error as Error).message)
    }
  }, [])
  useEffect(() => {
    void refresh()
    socket?.on('friendsChanged', refresh)
    // Home has no walk socket. Keep its badge updated even with the panel closed.
    const timer = window.setInterval(
      () => {
        if (!document.hidden) void refresh()
      },
      socket ? 60_000 : open ? 4000 : 15000
    )
    window.addEventListener('focus', refresh)
    return () => {
      version.current++
      window.clearInterval(timer)
      socket?.off('friendsChanged', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [socket, open, refresh])
  const pending = entries.filter((e) => e.state === 'incoming').length
  const unread = entries.reduce((total, e) => total + e.unread, 0)
  const [tab, setTab] = useState<Tab>('Friends')
  const [query, setQuery] = useState('')
  const [found, setFound] = useState<Walker>()
  const [message, setMessage] = useState('')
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
  async function update(person: Walker, action: FriendAction) {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      const data = await friendApi<ConnectionEntry[]>('/' + encodeURIComponent(person.playerId), { action })
      version.current++
      setEntries(data)
      setRemoving('')
      if (action === 'accept') {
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
                <button
                  aria-label={'Message ' + name}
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
        className="tool friends-open"
        title="Friends"
        aria-label="Friends"
        type="button"
        onClick={() => {
          select(unread ? 'Friends' : pending ? 'Requests' : people ? 'Here' : 'Friends')
          setCopied(false)
          onOpen()
        }}
      >
        <Users size={20} />
        <span>Friends</span>
        {pending > 0 && <b aria-label="Incoming requests">{pending}</b>}
        {unread > 0 && (
          <b className="dm-count" aria-label="Unread messages">
            {unread}
          </b>
        )}
      </button>
      {open &&
        createPortal(
          <dialog className="paper panel friends-panel" aria-label="Friends" ref={dialog} onCancel={onClose}>
            <button className="close" aria-label="Close friends" onClick={onClose}>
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
                <h2>Friends</h2>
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
                        : 'Signed-in teammates and public walkers in your area appear here.'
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
