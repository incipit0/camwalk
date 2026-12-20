import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import {
  pipGreeting,
  pipUnavailable,
  pipGoodbye,
  type PipInvite,
  type PipUpdate,
  type PipGaze,
  type VoiceScope,
} from '@camwalk/shared'
import type { Connection } from './App'
import type { useVoice } from './voice'

type Visit = { id: string; ai: boolean; host?: string; revision: number }
type Consent = { scope: VoiceScope; muted: Map<string, string> }

export function usePip(
  socket: Connection,
  code: string,
  voice: ReturnType<typeof useVoice>,
  gaze: MutableRefObject<(() => PipGaze) | undefined>,
  notify: (message: string) => void,
  hidden: boolean
) {
  const { enabled, mic, listenToPip, muted, scope } = voice
  const live = enabled && mic === 'live'
  const current = useRef<Visit>()
  const opening = useRef(false)
  const [visit, setVisit] = useState<Visit>()
  const [offers, setOffers] = useState<PipInvite[]>([])
  const [consent, setConsent] = useState<Consent>()
  const [message, setMessage] = useState(pipGreeting)
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [answered, setAnswered] = useState(false)
  const [leaving, setLeaving] = useState(false)

  function reset() {
    setBusy(false)
    setListening(false)
    setMessage(pipGreeting)
    setAnswered(false)
  }
  function enter(next?: Visit) {
    current.current = next
    setLeaving(false)
    setVisit(next)
    setConsent(undefined)
    reset()
  }
  function farewell(text: string) {
    // End the session immediately. Only its dialog stays for the goodbye.
    current.current = undefined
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
    if (!current.current) return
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
      if (valid) notify('Couldn’t join Pip. Check your mic and voice channel.')
      return
    }
    if (offer) enter({ id, ai: true, host: offer.name, revision: ok.revision })
    setConsent({ scope, muted })
  }

  useEffect(() => {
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
      setOffers([])
    }
    socket.on('pipInvite', invite).on('pipUpdate', update).on('pipLook', look).on('disconnect', clear)
    return () => {
      socket.off('pipInvite', invite).off('pipUpdate', update).off('pipLook', look).off('disconnect', clear)
      if (current.current && socket.connected) socket.emit('pipClose', current.current.id)
      clear()
    }
  }, [socket, code, gaze])

  useEffect(() => {
    if (!visit || !consent) return
    const { id, host, revision } = visit
    if (!live || muted !== consent.muted || scope !== consent.scope || document.hidden) {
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
  }, [socket, visit, consent, scope, live, listenToPip, muted, gaze, hidden])

  // The temporary reply uses the existing local voice meter. No clip is created for Pip.
  const localSpeech = !!visit && !leaving && !visit.ai && !hidden && live && voice.localSpeaking
  useEffect(() => {
    if (localSpeech) setMessage(pipUnavailable)
  }, [localSpeech])

  const offer = !hidden && !visit && live && offers.find((o) => o.scope === scope && !muted.has(o.owner))
  return {
    summon,
    close,
    choose,
    toggle: visit ? close : summon,
    active: !!visit,
    offer: offer ? { name: offer.name, join: () => share(offer) } : undefined,
    panel:
      visit && !hidden
        ? {
            ...visit,
            message,
            leaving,
            busy,
            listening: listening || localSpeech,
            sharing: !!consent,
            scope,
            mic: voice.unavailable ? ('disabled' as const) : enabled ? mic : ('off' as const),
            close,
            choose,
            share: () => share(),
            followUp: answered && visit.ai ? followUp : undefined,
          }
        : undefined,
  }
}
