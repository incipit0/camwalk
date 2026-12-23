import { memo, useLayoutEffect, useRef, useState } from 'react'
import { Globe2, Send, Users, Volume2, VolumeX, X } from 'lucide-react'
import type { Chat, ChatScope } from '@camwalk/shared'
import { captionFadeMs, captionHoldMs, recentCaptions, type ChatEntry, type ChatHistory } from './chatHistory'
import './chat.css'

const pageSize = 60

type Props = {
  chatLog: ChatHistory
  team: boolean
  exclusive: boolean
  scope: ChatScope
  setScope: (scope: ChatScope) => void
  open: boolean
  captions: boolean
  muted: ReadonlyMap<string, string>
  togglePerson: (id: string, name: string) => void
  showReply: (owner: string, text: string) => void
  send: (text: string, scope: ChatScope) => void
  close: () => void
}

function Message({ line, team }: { line: Chat; team: boolean }) {
  return (
    <>
      {line.scope === 'team' && <strong className="chat-tag">{team ? '[Team] ' : '[Private] '}</strong>}
      <strong>{line.pipOwner ? 'Pip (' + line.name + ')' : line.name}</strong>{' '}
      {line.kind === 'rizz' ? <em>{line.text}</em> : <span>{line.text}</span>}
    </>
  )
}

function Caption({ line, team }: { line: ChatEntry; team: boolean }) {
  // A negative delay resumes an in-progress fade. Keep it stable across
  // renders while this line stays mounted and new messages arrive.
  const [delay] = useState(() => line.receivedAt + captionHoldMs - performance.now())
  return (
    <p style={{ animationDelay: delay + 'ms', animationDuration: captionFadeMs + 'ms' }}>
      <span>
        <Message line={line} team={team} />
      </span>
    </p>
  )
}

// Typing and world updates shouldn't re-render every message the reader has scrolled through.
const ChatRow = memo(function ChatRow({
  line,
  team,
  togglePerson,
}: Pick<Props, 'team' | 'togglePerson'> & { line: ChatEntry }) {
  return (
    <p>
      {!line.mine && !line.pipOwner && (
        <button
          className="chat-mute"
          aria-label={'Mute ' + line.name + ' for me'}
          title="Mute voice and chat messages"
          onClick={() => togglePerson(line.by, line.name)}
        >
          <VolumeX size={16} />
        </button>
      )}
      <Message line={line} team={team} />
    </p>
  )
})

export function WalkChat({
  chatLog,
  team,
  exclusive,
  scope,
  setScope,
  open,
  captions,
  muted,
  togglePerson,
  showReply,
  send,
  close,
}: Props) {
  const [drafts, setDrafts] = useState({ global: '', team: '' })
  const [history, setHistory] = useState(chatLog.lines)
  const [first, setFirst] = useState<number>()
  const anchor = useRef<{ row: Element; y: number }>()
  const [, refreshCaptions] = useState(0)
  const overlay = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const atBottom = useRef(true)

  useLayoutEffect(() => {
    chatLog.muted = muted
    chatLog.onMessage = (line) => {
      setHistory(chatLog.lines)
      if (line.pipOwner) showReply(line.pipOwner, line.text)
    }
    setHistory(chatLog.lines)
    return () => {
      chatLog.onMessage = undefined
      chatLog.muted = undefined
    }
  }, [chatLog, muted, showReply])

  useLayoutEffect(() => {
    atBottom.current = true
    anchor.current = undefined
    setFirst(undefined)
    if (open) input.current?.focus({ preventScroll: true })
  }, [open, scope])
  useLayoutEffect(() => {
    const el = list.current
    if (!el) return
    const prior = anchor.current
    if (atBottom.current) el.scrollTop = el.scrollHeight
    else if (prior?.row.isConnected) el.scrollTop += prior.row.getBoundingClientRect().top - prior.y
    anchor.current = undefined
  }, [open, scope, history, muted, first])

  // Mobile keyboards can cover the lower part of a fixed overlay without resizing the world.
  useLayoutEffect(() => {
    const viewport = window.visualViewport
    const veil = overlay.current
    if (!open || !viewport || !veil) return
    const fit = () => {
      const keyboard = viewport.scale === 1 && window.innerHeight - viewport.height > 80
      veil.toggleAttribute('data-keyboard', keyboard)
      veil.style.height = keyboard ? viewport.height + 'px' : ''
      veil.style.top = keyboard ? viewport.offsetTop + 'px' : ''
      if (list.current && atBottom.current) list.current.scrollTop = list.current.scrollHeight
    }
    fit()
    viewport.addEventListener('resize', fit)
    viewport.addEventListener('scroll', fit)
    return () => {
      viewport.removeEventListener('resize', fit)
      viewport.removeEventListener('scroll', fit)
    }
  }, [open])

  if (!open) {
    if (!captions) return null
    const recent = recentCaptions(history, scope, muted, performance.now())
    return recent.length > 0 ? (
      <div
        className="chat-caption"
        role="log"
        aria-label="Recent messages"
        onAnimationEnd={() => refreshCaptions((n) => n + 1)}
      >
        {recent.map((line) => (
          <Caption key={line.id} line={line} team={team} />
        ))}
      </div>
    ) : null
  }

  const draft = drafts[scope]
  const lines = history.filter(
    (line) => !muted.has(line.pipOwner ?? line.by) && (scope === 'global' || line.scope === 'team')
  )
  // If the first loaded line is muted or expires, continue from the next one in arrival order.
  const pinned = first === undefined ? -1 : lines.findIndex((line) => line.sequence >= first)
  const latest = Math.max(0, lines.length - pageSize)
  const start = pinned < 0 ? latest : Math.min(pinned, latest)

  return (
    <div ref={overlay} className="veil chat-veil" onClick={close}>
      <section role="dialog" aria-label="Chat" className="walk-chat" onClick={(e) => e.stopPropagation()}>
        <div
          className="messages"
          role="log"
          tabIndex={0}
          aria-label={scope === 'team' ? 'Team messages' : 'All messages'}
          ref={list}
          onScroll={({ currentTarget: el }) => {
            atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 16
            if (atBottom.current) return setFirst(undefined)
            if (el.scrollTop < 48 && start > 0 && el.firstElementChild) {
              const row = el.firstElementChild
              anchor.current = { row, y: row.getBoundingClientRect().top }
              setFirst(lines[Math.max(0, start - pageSize)].sequence)
            } else if (first === undefined) setFirst(lines[start]?.sequence)
          }}
        >
          {lines.slice(start).map((line) => (
            <ChatRow key={line.id} {...{ line, team, togglePerson }} />
          ))}
        </div>
        {muted.size > 0 && (
          <div className="chat-muted">
            {Array.from(muted, ([id, name]) => (
              <button
                key={id}
                aria-label={'Unmute ' + name + ' for me'}
                title="Unmute voice and chat messages"
                onClick={() => togglePerson(id, name)}
              >
                <Volume2 size={15} /> Unmute {name}
              </button>
            ))}
          </div>
        )}
        <div className="chat-bar">
          <div className="chat-channels" role="group" aria-label="Chat channel">
            {exclusive ? (
              <span>
                <Users size={16} /> Team
              </span>
            ) : team ? (
              <>
                <button
                  aria-pressed={scope === 'global'}
                  title="Send to everyone walking in Cambridge"
                  onClick={() => setScope('global')}
                >
                  <Globe2 size={16} /> Global
                </button>
                <button
                  aria-pressed={scope === 'team'}
                  title="Send to your team only"
                  onClick={() => setScope('team')}
                >
                  <Users size={16} /> Team
                </button>
              </>
            ) : (
              <span>
                <Globe2 size={16} /> Global
              </span>
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const text = draft.trim()
              if (!text) return
              send(text, scope)
              setDrafts({ ...drafts, [scope]: '' })
              input.current?.focus({ preventScroll: true })
            }}
          >
            <input
              ref={input}
              aria-label={scope === 'team' ? 'Message team' : 'Message everyone'}
              placeholder={scope === 'team' ? 'Message team…' : 'Say hello…'}
              value={draft}
              maxLength={280}
              onChange={(e) => setDrafts({ ...drafts, [scope]: e.target.value })}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
                if (e.repeat) e.preventDefault()
                else if (e.shiftKey) {
                  e.preventDefault()
                  if (team) setScope('team')
                } else if (!draft.trim() && !e.ctrlKey && !e.metaKey && !e.altKey) {
                  e.preventDefault()
                  setDrafts({ ...drafts, [scope]: '' })
                  close()
                }
              }}
            />
            <button title="Send" disabled={!draft.trim()}>
              <Send size={18} />
            </button>
          </form>
          <button aria-label="Close" onClick={close}>
            <X size={19} />
          </button>
        </div>
      </section>
    </div>
  )
}
