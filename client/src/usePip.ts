import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react'
import {
  pipGreeting,
  pipUnavailable,
  type PipInvite,
  type PipTurn,
  type PipUpdate,
  type PipGaze,
  type Room,
} from '@camwalk/shared'
import type { Connection } from './App'
import type { useVoice } from './voice'

type Visit = { id: string; ai: boolean; host?: PipInvite; revision: number }
type Reply = { text: string; owner?: string; name?: string }

export function usePip(
  socket: Connection,
  room: Room,
  voice: ReturnType<typeof useVoice>,
  gaze: MutableRefObject<(() => PipGaze) | undefined>,
  notify: (message: string) => void,
  hidden: boolean
) {
  const { code, members } = room
  const { enabled, mic, listenToPip, muted, team } = voice
  const live = enabled && mic === 'live'
  const micHint = voice.unavailable ? ('disabled' as const) : enabled ? mic : ('off' as const)
  const current = useRef<Visit>()
  const opening = useRef(false)
  const [visit, setVisit] = useState<Visit>()
  // Seeing a teammate's visit neither joins it nor grants microphone access.
  const [preview, setPreview] = useState<{ owner: string; ai: boolean; reply?: Reply }>()
  const [offers, setOffers] = useState<PipInvite[]>([])
  // Consent follows the visit and mute list, independently of the voice channel.
  const [consent, setConsent] = useState<Map<string, string>>()
  const [message, setMessage] = useState<Reply>()
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)

  function reset() {
    setBusy(false)
    setListening(false)
    setMessage(undefined)
  }
  function enter(next?: Visit) {
    current.current = next
    // Keep the team view underneath a voice session so opting out only stops speech.
    if (next && !next.host) setPreview(undefined)
    setVisit(next)
    setConsent(undefined)
    reset()
  }
  function dismiss() {
    setPreview(undefined)
    enter()
  }
  function close() {
    opening.current = false
    if (current.current) socket.emit('pipClose', current.current.id)
    dismiss()
  }
  async function summon() {
    if (current.current || opening.current || !socket.connected) return
    if (document.pointerLockElement) document.exitPointerLock()
    opening.current = true
    const result = await socket
      .timeout(4000)
      .emitWithAck('pipOpen')
      .catch(() => false as const)
    if (!opening.current) {
      if (result) socket.emit('pipClose', result.id)
      return
    }
    opening.current = false
    if (!result) {
      notify('Couldn’t reach Pip. Try again in a moment.')
      return
    }
    const next = { ...result, revision: 0 }
    enter(next)
    return next
  }
  // A teammate can ask directly from the preview without opting into voice.
  // Capture their view before waiting for the server to open a visit.
  async function submit(turn: PipTurn) {
    if (busy || opening.current) return
    const target = current.current ?? (await summon())
    if (!target || target !== current.current) return
    socket.emit('pipTurn', target.id, turn, target.revision)
  }
  function choose(choice: 1 | 2) {
    void submit(choice === 1 ? { kind: 'story' } : { kind: 'view', view: ai ? gaze.current?.() : undefined })
  }
  function followUp(text: string) {
    void submit({ kind: 'question', text, view: gaze.current?.() })
  }
  function unshare(id: string) {
    setConsent(undefined)
    setListening(false)
    socket.emit('pipShare', id, false, [], () => {})
  }
  async function share(offer?: PipInvite) {
    if (!live || opening.current) return
    const id = offer?.id ?? current.current?.id ?? (await summon())?.id
    if (!id) return
    if (consent) return unshare(id)
    opening.current = true
    const ok = await socket
      .timeout(4000)
      .emitWithAck('pipShare', id, true, [...muted.keys()])
      .catch(() => false)
    const valid = opening.current && (offer ? !current.current : current.current?.id === id)
    opening.current = false
    if (!valid || !ok || typeof ok !== 'object') {
      if (ok) socket.emit('pipShare', id, false, [], () => {})
      if (valid) notify('Couldn’t join Pip. Check your mic and try again.')
      return
    }
    if (offer) enter({ id, ai: true, host: offer, revision: ok.revision })
    setConsent(muted)
  }

  const showReply = useCallback((owner: string, text: string) => {
    // Team chat already filters muted walkers. A reply can come from any visit.
    const reply = { owner, text }
    if (current.current) setMessage(reply)
    setPreview((shown) => shown && { ...shown, reply })
  }, [])

  useEffect(() => {
    function observe(owner: string, active: boolean, ai = false) {
      if (owner === socket.id || current.current || (active && muted.has(owner))) return
      if (active) setPreview({ owner, ai })
      else setPreview((shown) => (shown?.owner === owner ? undefined : shown))
    }
    socket.on('pipVisit', observe)
    return () => {
      socket.off('pipVisit', observe)
    }
  }, [socket, muted])

  useEffect(() => {
    function invite(offer: PipInvite, active: boolean) {
      setOffers((list) => (active ? [...list, offer] : list.filter((o) => o.id !== offer.id)))
    }
    function update(id: string, event: PipUpdate) {
      if (current.current?.id !== id) return
      switch (event.kind) {
        case 'ended':
          dismiss()
          break
        case 'left':
          enter()
          break
        case 'private':
          setConsent(undefined)
          break
        case 'reset':
          current.current = { ...current.current, revision: event.revision }
          setVisit(current.current)
          reset()
          break
        case 'offline':
          current.current = { ...current.current, ai: false }
          setVisit(current.current)
          break
        case 'listening':
          setListening(event.active)
          break
        case 'thinking':
          setBusy(true)
          break
        case 'answer':
        case 'error':
          setBusy(false)
          setMessage({ text: event.text, name: event.kind === 'answer' ? event.name : undefined })
          break
      }
    }
    function clear() {
      opening.current = false
      dismiss()
      setOffers([])
    }
    socket.on('pipInvite', invite).on('pipUpdate', update).on('disconnect', clear)
    return () => {
      socket.off('pipInvite', invite).off('pipUpdate', update).off('disconnect', clear)
      if (current.current && socket.connected) socket.emit('pipClose', current.current.id)
      clear()
    }
  }, [socket, code])

  useEffect(() => {
    if (!visit || !consent) return
    const { id, revision } = visit
    if (!live || muted !== consent || document.hidden) {
      unshare(id)
      return
    }
    // Other panels cover Pip's listening indicator. Pause audio until it is visible again.
    if (hidden) return
    let stopped = false
    function error() {
      if (stopped || current.current?.id !== id) return
      unshare(id)
      notify('Pip couldn’t hear your mic. You can still type.')
    }
    const stop = listenToPip({
      speaking(active) {
        if (!stopped && socket.connected) socket.emit('pipSpeaking', id, active, revision)
      },
      audio(blob) {
        const view = gaze.current?.()
        void blob
          .arrayBuffer()
          .then((buffer) => {
            if (stopped || current.current?.id !== id || document.hidden || !socket.connected) return
            socket.emit('pipTurn', id, { kind: 'speech', audio: new Uint8Array(buffer), view }, revision)
          })
          .catch(error)
      },
      error,
    })
    if (!stop) return error()
    function visibility() {
      if (document.hidden) unshare(id)
    }
    document.addEventListener('visibilitychange', visibility)
    return () => {
      stop()
      stopped = true
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [socket, visit, consent, live, listenToPip, muted, gaze, hidden])

  // The temporary reply uses the existing local voice meter. No clip is created for Pip.
  const localSpeech = !!visit && !visit.ai && !hidden && live && voice.localSpeaking
  useEffect(() => {
    if (!localSpeech || !visit || message?.text === pipUnavailable) return
    setMessage({ text: pipUnavailable })
    if (team) socket.emit('pipSpeaking', visit.id, true, visit.revision)
  }, [localSpeech])

  const spectator = !visit && team && preview && !muted.has(preview.owner) ? preview : undefined
  const owner = visit ? (visit.host?.owner ?? socket.id) : spectator?.owner
  const caller = owner && members.find((p) => p.id === owner)
  const offer = spectator && live ? offers.find((o) => o.owner === spectator.owner) : undefined
  const response = visit ? message : spectator?.reply
  const reply = response?.owner && muted.has(response.owner) ? undefined : response
  const replyTo = reply?.owner ? members.find((p) => p.id === reply.owner)?.name : reply?.name
  const ai = !!(visit?.ai ?? spectator?.ai)
  return {
    summon,
    close,
    showReply,
    toggle: caller ? close : summon,
    active: !!caller,
    panel:
      caller && !hidden
        ? {
            id: visit?.id ?? code,
            revision: visit?.revision ?? 0,
            ai,
            message: reply?.text || pipGreeting(caller.name),
            replyTo: reply?.owner === socket.id ? undefined : replyTo,
            busy,
            listening: listening || localSpeech,
            sharing: !!consent,
            team: team && !voice.quiet,
            mic: voice.quiet ? undefined : micHint,
            close,
            choose: visit || ai ? choose : undefined,
            share: () => share(offer),
            followUp: ai ? followUp : undefined,
          }
        : undefined,
  }
}
