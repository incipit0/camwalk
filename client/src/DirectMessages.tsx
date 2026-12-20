import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, MessageCircle, Send } from 'lucide-react'
import type { ConnectionEntry, MessageHistory } from '@camwalk/shared'
import { directMessageLimit, messageHistoryDays } from '@camwalk/shared/lobby'
import { friendApi } from './friendApi'
import { FriendStatus } from './FriendStatus'

const clock = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' })
const date = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' })

type Props = { friend: ConnectionEntry; refresh: () => Promise<void>; back: () => void }

// Keep older pages when the latest page refreshes. If the user was away for
// more than a page of messages, restart at the newest page to avoid a gap.
function latest(previous: MessageHistory | undefined, page: MessageHistory): MessageHistory {
  const first = page.messages[0]
  if (!previous || !first || !previous.messages.some((m) => m.id === first.id)) return page
  const older = previous.messages.filter((m) => m.id < first.id && m.sentAt > page.cutoff)
  return { ...page, messages: [...older, ...page.messages], hasOlder: previous.hasOlder && page.hasOlder }
}

export function DirectMessages({ friend, refresh, back }: Props) {
  const path = '/' + encodeURIComponent(friend.playerId) + '/messages'
  const [history, setHistory] = useState<MessageHistory>()
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [loadingOlder, setLoadingOlder] = useState(false)
  const [atBottom, setAtBottom] = useState(true)
  const list = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const olderHeight = useRef<number>()
  const lastRead = useRef(0)
  const rows = history?.messages ?? []
  const last = rows.at(-1)

  // The parent refreshes the friend entry on private socket notices or home polling.
  useEffect(() => {
    let active = true
    friendApi<MessageHistory>(path)
      .then((page) => {
        if (active) setHistory((previous) => latest(previous, page))
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
    return () => {
      active = false
    }
  }, [path, friend])

  useLayoutEffect(() => {
    const el = list.current
    if (!el) return
    if (olderHeight.current !== undefined) {
      el.scrollTop += el.scrollHeight - olderHeight.current
      olderHeight.current = undefined
    } else if (atBottom) el.scrollTop = el.scrollHeight
  }, [history, atBottom])

  useEffect(() => {
    const through = last?.id
    if (!through || !atBottom || !friend.unread) return
    function read() {
      if (document.hidden || !through || through <= lastRead.current) return
      lastRead.current = through
      friendApi(path + '/read', { through })
        .then(refresh)
        .catch((err) => {
          lastRead.current = 0
          setError(err.message)
        })
    }
    read()
    document.addEventListener('visibilitychange', read)
    return () => document.removeEventListener('visibilitychange', read)
  }, [path, last?.id, friend, atBottom, refresh])

  async function older() {
    if (loadingOlder || !rows.length) return
    setLoadingOlder(true)
    setError('')
    try {
      const page = await friendApi<MessageHistory>(path + '?before=' + rows[0].id)
      olderHeight.current = list.current?.scrollHeight
      setHistory((current) => {
        if (!current || current.messages[0]?.id !== rows[0].id) return current
        return { ...page, messages: [...page.messages, ...current.messages] }
      })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoadingOlder(false)
    }
  }

  async function send() {
    if (sending || !draft.trim()) return
    setSending(true)
    setError('')
    try {
      await friendApi(path, { text: draft.trim() })
      setDraft('')
      setAtBottom(true)
      await refresh()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSending(false)
      input.current?.focus()
    }
  }

  return (
    <section className="dm" aria-label={'Conversation with ' + friend.name}>
      <header>
        <button type="button" aria-label="Back to friends" onClick={back}>
          <ArrowLeft size={19} />
        </button>
        <div>
          <h2>{friend.name}</h2>
          <div className="dm-identity">
            <small>{friend.playerId}</small>
            <FriendStatus online={friend.online} />
          </div>
        </div>
      </header>
      <div
        className="dm-history"
        ref={list}
        role="log"
        aria-label="Direct messages"
        onScroll={(e) => {
          const el = e.currentTarget
          setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 32)
        }}
      >
        {history?.hasOlder && (
          <button type="button" className="dm-older" disabled={loadingOlder} onClick={older}>
            {loadingOlder ? 'Loading…' : 'Earlier messages'}
          </button>
        )}
        {!history && !error && <p>Loading messages…</p>}
        {history && !rows.length && (
          <div className="dm-empty">
            <MessageCircle size={30} />
            <strong>Say hello to {friend.name}</strong>
            <p>They can read your message next time they sign in.</p>
          </div>
        )}
        {rows.map((row, i) => {
          const mine = row.sender !== friend.playerId
          const day = date.format(row.sentAt)
          return (
            <Fragment key={row.id}>
              {(!i || day !== date.format(rows[i - 1].sentAt)) && <small className="dm-date">{day}</small>}
              <div className={mine ? 'dm-bubble mine' : 'dm-bubble'}>
                <span className="sr-only">{mine ? 'You' : friend.name} </span>
                <span>{row.text}</span>
                <time dateTime={new Date(row.sentAt).toISOString()}>{clock.format(row.sentAt)}</time>
              </div>
            </Fragment>
          )
        })}
      </div>
      {!atBottom && (
        <button type="button" className="dm-latest" onClick={() => setAtBottom(true)}>
          <ArrowDown size={15} /> Latest messages
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void send()
        }}
      >
        <input
          ref={input}
          autoFocus
          className="entry"
          aria-label="Direct message"
          placeholder="Write a message…"
          autoComplete="off"
          maxLength={directMessageLimit}
          readOnly={sending}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" disabled={sending || !draft.trim()} aria-label="Send direct message">
          <Send size={18} />
        </button>
      </form>
      <small className="dm-note">Direct messages are kept for {messageHistoryDays} days.</small>
    </section>
  )
}
