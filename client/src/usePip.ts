import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react'
import {
  pipGreeting,
  pipUnavailable,
  pipGoodbye,
  type PipInvite,
  type PipUpdate,
  type PipGaze,
  type Room,
} from '@camwalk/shared'
import type { Connection } from './App'
import type { useVoice } from './voice'

type Visit = { id: string; ai: boolean; host?: PipInvite; revision: number }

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
  const current = useRef<Visit>()
  const opening = useRef(false)
  const [visit, setVisit] = useState<Visit>()
  // Seeing a teammate's visit neither joins it nor grants microphone access.
  const [preview, setPreview] = useState<{ owner: string; text?: string }>()
  const [offers, setOffers] = useState<PipInvite[]>([])
  // Consent follows the visit and mute list, independently of the voice channel.
  const [consent, setConsent] = useState<Map<string, string>>()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [answered, setAnswered] = useState(false)
  const [leaving, setLeaving] = useState(false)

  function reset() {
    setBusy(false)
    setListening(false)
    setMessage('')
    setAnswered(false)
  }
  function enter(next?: Visit) {
    current.current = next
    // Keep the team view underneath a voice session so opting out only stops speech.
    if (next && !next.host) setPreview(undefined)
    setLeaving(false)
    setVisit(next)
    setConsent(undefined)
    reset()
  }
  function farewell(text: string) {
    // End the session immediately. Only its dialog stays for the goodbye.
    current.current = undefined
    setPreview(undefined)
    setConsent(undefined)
    setBusy(false)
    setListening(false)
    setMessage(text)
    setLeaving(true)
  }
  useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(() => {
      setVisit(undefined)
      setLeaving(false)
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [leaving])
  function close() {
    if (!current.current) {
      setPreview(undefined)
      return
    }
    socket.emit('pipClose', current.current.id)
    farewell('See ya!')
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
    if (result) enter({ ...result, revision: 0 })
    else notify('Couldn’t reach Pip. Try again in a moment.')
  }
  function choose(choice: 1 | 2) {
    if (!current.current || current.current.host || busy) return
    socket.emit(
      'pipTurn',
      current.current.id,
      choice === 1
        ? { kind: 'story' }
        : { kind: 'view', view: current.current.ai ? gaze.current?.() : undefined },
      current.current.revision
    )
  }
  function followUp(text: string) {
    if (!current.current || current.current.host || busy) return
    socket.emit(
      'pipTurn',
      current.current.id,
      { kind: 'question', text, view: gaze.current?.() },
      current.current.revision
    )
  }
  function unshare(id: string) {
    setConsent(undefined)
    setListening(false)
    socket.emit('pipShare', id, false, [], () => {})
  }
  async function share(offer?: PipInvite) {
    const id = offer?.id ?? current.current?.id
    if (!id || !live || opening.current) return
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
    setPreview((shown) => (shown?.owner === owner ? { owner, text } : shown))
  }, [])

  useEffect(() => {
    function observe(owner: string, active: boolean) {
      if (owner === socket.id || current.current) return
      if (active) setPreview({ owner })
      else setPreview((shown) => (shown?.owner === owner ? undefined : shown))
    }
    function invite(offer: PipInvite, active: boolean) {
      setOffers((list) => (active ? [...list, offer] : list.filter((o) => o.id !== offer.id)))
    }
    function update(id: string, event: PipUpdate) {
      if (current.current?.id !== id) return
      switch (event.kind) {
        case 'ended':
          farewell(pipGoodbye)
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
          setMessage(event.text)
          setAnswered(true)
          break
      }
    }
    function look(id: string, reply: (view?: PipGaze) => void) {
      reply(current.current?.id === id ? gaze.current?.() : undefined)
    }
    function clear() {
      opening.current = false
      enter()
      setPreview(undefined)
      setOffers([])
    }
    socket
      .on('pipVisit', observe)
      .on('pipInvite', invite)
      .on('pipUpdate', update)
      .on('pipLook', look)
      .on('disconnect', clear)
    return () => {
      socket
        .off('pipVisit', observe)
        .off('pipInvite', invite)
        .off('pipUpdate', update)
        .off('pipLook', look)
        .off('disconnect', clear)
      if (current.current && socket.connected) socket.emit('pipClose', current.current.id)
      clear()
    }
  }, [socket, code, gaze])

  useEffect(() => {
    if (!visit || !consent) return
    const { id, host, revision } = visit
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
        void blob
          .arrayBuffer()
          .then((buffer) => {
            if (stopped || current.current?.id !== id || document.hidden || !socket.connected) return
            socket.emit(
              'pipTurn',
              id,
              { kind: 'speech', audio: new Uint8Array(buffer), view: host ? undefined : gaze.current?.() },
              revision
            )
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
  const localSpeech = !!visit && !leaving && !visit.ai && !hidden && live && voice.localSpeaking
  useEffect(() => {
    if (!localSpeech || !visit || message === pipUnavailable) return
    setMessage(pipUnavailable)
    if (team) socket.emit('pipSpeaking', visit.id, true, visit.revision)
  }, [localSpeech])

  const spectator = !visit && team && preview && !muted.has(preview.owner) ? preview : undefined
  const owner = visit ? (visit.host?.owner ?? socket.id) : spectator?.owner
  const caller = owner && members.find((p) => p.id === owner)
  const offer = spectator && live && offers.find((o) => o.owner === spectator.owner)
  const reply = visit ? message : spectator?.text
  const controls = !!visit && !visit.host
  return {
    summon,
    close,
    showReply,
    toggle: caller ? close : summon,
    active: !!caller,
    panel:
      caller && !hidden
        ? {
            id: visit?.id ?? caller.id,
            revision: visit?.revision ?? 0,
            ai: !!visit?.ai,
            message: reply || pipGreeting(caller.name),
            replyTo: !controls && reply && !leaving ? caller.name : undefined,
            leaving,
            busy,
            listening: listening || localSpeech,
            sharing: !!consent,
            team,
            mic: voice.unavailable ? ('disabled' as const) : enabled ? mic : ('off' as const),
            close,
            choose: controls ? choose : undefined,
            share: () => share(),
            join: offer ? () => share(offer) : undefined,
            followUp: controls && answered && visit?.ai ? followUp : undefined,
          }
        : undefined,
  }
}
