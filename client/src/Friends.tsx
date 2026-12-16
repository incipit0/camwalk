import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Copy, Search, Users, X } from 'lucide-react'
import type { ConnectionEntry, FriendAction, Player, Walker } from '@camwalk/shared'
import type { Connection } from './App'
import { sessionHeaders } from './SignIn'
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
async function api<T>(id = '', action?: FriendAction): Promise<T> {
  const response = await fetch('/api/friends' + (id ? '/' + encodeURIComponent(id) : ''), {
    method: action ? 'POST' : 'GET',
    headers: { ...sessionHeaders(), 'Content-Type': 'application/json' },
    body: action && JSON.stringify({ action }),
  })
  const result = await response.json().catch(() => null)
  if (!result || !response.ok) throw Error(result?.error ?? 'Friends are unavailable. Try again shortly.')
  return result
}

export function Friends({ playerId, socket, people, lobby, open, onOpen, onClose }: Props) {
  const [entries, setEntries] = useState<ConnectionEntry[]>([])
  const [unavailable, setUnavailable] = useState('')
  const version = useRef(0)
  const refresh = useCallback(async () => {
    const id = ++version.current
    try {
      const data = await api<ConnectionEntry[]>()
      if (id === version.current) {
        setEntries(data)
        setUnavailable('')
      }
    } catch (error) {
      if (id === version.current) setUnavailable((error as Error).message)
    }
  }, [])
  useEffect(() => {
    void refresh()
    socket?.on('friendsChanged', refresh)
    // There is no live socket until the player enters a walk.
    const timer = !socket && open ? window.setInterval(refresh, 10000) : undefined
    window.addEventListener('focus', refresh)
    return () => {
      version.current++
      window.clearInterval(timer)
      socket?.off('friendsChanged', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [socket, open, refresh])
  const pending = entries.filter((e) => e.state === 'incoming').length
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
      setFound(await api<Walker>(query.trim()))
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
      const data = await api<ConnectionEntry[]>(person.playerId, action)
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
    const state = entries.find((e) => e.playerId === id)?.state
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
          {state === 'friends' &&
            (tab !== 'Friends' || found ? (
              <span>Friends</span>
            ) : removing === id ? (
              <>
                {action('Remove', 'remove')}
                <button className="minor" onClick={() => setRemoving('')}>
                  Keep
                </button>
              </>
            ) : (
              <button className="minor" onClick={() => setRemoving(id)}>
                Remove friend
              </button>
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
          select(pending ? 'Requests' : people ? 'Here' : 'Friends')
          setCopied(false)
          onOpen()
        }}
      >
        <Users size={20} />
        <span>Friends</span>
        {pending > 0 && <b aria-label="Incoming requests">{pending}</b>}
      </button>
      {open &&
        createPortal(
          <dialog className="paper panel friends-panel" aria-label="Friends" ref={dialog} onCancel={onClose}>
            <button className="close" aria-label="Close friends" onClick={onClose}>
              <X />
            </button>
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
          </dialog>,
          document.body
        )}
    </>
  )
}
