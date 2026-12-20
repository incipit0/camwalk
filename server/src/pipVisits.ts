import { randomUUID } from 'node:crypto'
import type { Server, Socket } from 'socket.io'
import {
  pipIdleMs,
  pipUnavailable,
  pipMaxMs,
  teamSize,
  voiceRadius,
  zones,
  type ClientEvents,
  type ServerEvents,
  type PipGaze,
  type PipInvite,
  type PipTurn,
  type PipUpdate,
  type Player,
  type Room,
} from '@camwalk/shared'
import { localStory } from './concierge'
import { askPip, pipAIReady, PipAccessError, transcribePip, validPipAudio } from './pipAI'
import { pipBudget } from './pipBudget'
import { clientAddress } from './clientAddress'

type Walker = { player: Player; room: Room; microphone?: boolean }
type Connection = Socket<ClientEvents, ServerEvents>
type Turn = { socket: Connection; turn: Exclude<PipTurn, { kind: 'story' }> }
type Visit = {
  host: Walker
  socket: Connection
  invite: PipInvite
  offers: Set<string>
  // The host can read stories and ask questions even with voice disabled.
  members: Map<string, Set<string>>
  sharing: boolean
  revision: number
  ai: boolean
  speaking: Set<string>
  history: { role: 'user' | 'assistant'; text: string }[]
  pending: Turn[]
  request?: AbortController
  idle: number
  end: number
  timer: NodeJS.Timeout
}

function gaze(player: Player, view?: PipGaze): PipGaze {
  const { x, y, z, yaw, pitch } = player
  const label = (value: unknown) => (typeof value === 'string' ? value.trim().slice(0, 100) : '')
  return {
    x,
    y,
    z,
    yaw,
    pitch,
    zoom: view && Number.isFinite(view.zoom) ? Math.max(0, Math.min(100, view.zoom)) : 1,
    target: label(view?.target) || undefined,
    nearby: Array.isArray(view?.nearby) ? view.nearby.slice(0, 6).map(label).filter(Boolean) : [],
  }
}

export function pipVisits<G extends Walker>(
  io: Server<ClientEvents, ServerEvents>,
  guests: ReadonlyMap<string, G>,
  show: (guest: G, active: boolean) => void
) {
  const budget = pipBudget()
  const visits = new Map<string, Visit>()
  const joined = new Map<string, Visit>()
  function send(v: Visit, update: PipUpdate) {
    io.to([...v.members.keys()]).emit('pipUpdate', v.invite.id, update)
  }
  function remember(v: Visit, question: string, text: string) {
    v.history.push({ role: 'user', text: question }, { role: 'assistant', text })
    v.history = v.history.slice(-8)
    v.idle = Date.now() + pipIdleMs
    send(v, { kind: 'answer', text })
  }
  function unavailable(v: Visit) {
    v.idle = Date.now() + pipIdleMs
    send(v, { kind: 'answer', text: pipUnavailable })
  }
  // A new audience starts a fresh conversation. Never carry earlier remarks,
  // queued audio or a response in flight over a change of participants.
  function reset(v: Visit) {
    v.request?.abort()
    v.request = undefined
    v.pending.length = 0
    v.history.length = 0
    v.speaking.clear()
    send(v, { kind: 'reset', revision: ++v.revision })
  }
  function withdraw(v: Visit, id: string) {
    if (v.offers.delete(id)) io.to(id).emit('pipInvite', v.invite, false)
  }
  function remove(v: Visit, id: string) {
    joined.delete(id)
    v.members.delete(id)
    io.to(id).emit('pipUpdate', v.invite.id, { kind: 'left' })
  }
  function stopSharing(v: Visit) {
    v.sharing = false
    for (const id of v.offers) withdraw(v, id)
    for (const id of v.members.keys()) if (id !== v.socket.id) remove(v, id)
    reset(v)
    send(v, { kind: 'private' })
  }
  function leave(id: string, expired = false) {
    const v = joined.get(id)
    if (!v) return
    if (v.socket.id !== id) {
      remove(v, id)
      reset(v)
      return
    }
    clearInterval(v.timer)
    visits.delete(v.invite.id)
    joined.delete(id)
    v.request?.abort()
    v.pending.length = 0
    for (const peer of v.offers) withdraw(v, peer)
    send(v, { kind: expired ? 'ended' : 'left' })
    for (const peer of v.members.keys()) joined.delete(peer)
    delete v.host.player.pip
    const guest = guests.get(id)
    if (guest) show(guest, false)
  }
  function live(guest?: Walker) {
    return guest && !guest.room.lobby && guest.microphone && guest.player.voice
  }
  function compatible(v: Visit, id: string, muted?: Set<string>, hostOnly = false) {
    const a = guests.get(id)
    if (!a || !live(a) || a.player.voiceScope !== v.invite.scope) return false
    for (const [peer, blocked] of v.members) {
      if (peer === id || (hostOnly && peer !== v.socket.id)) continue
      const b = guests.get(peer)
      if (!b || blocked.has(id) || muted?.has(peer)) return false
      if (v.invite.scope === 'team') {
        if (!a.room.team || a.room !== b.room) return false
      } else if (
        Math.hypot(a.player.x - b.player.x, a.player.y - b.player.y, a.player.z - b.player.z) >= voiceRadius
      )
        return false
    }
    return true
  }
  // Check on every turn and before delivery, even between heartbeat ticks.
  function check(v: Visit) {
    if (!visits.has(v.invite.id)) return false
    if (Date.now() >= Math.min(v.idle, v.end)) {
      leave(v.socket.id, true)
      return false
    }
    if (v.sharing) {
      if (!live(v.host) || v.host.player.voiceScope !== v.invite.scope) stopSharing(v)
      else {
        // Remove walkers who left the host’s range before testing the group.
        for (const hostOnly of [true, false])
          for (const [id, muted] of v.members) {
            if (id !== v.socket.id && !compatible(v, id, muted, hostOnly)) leave(id)
          }
      }
    }
    return true
  }
  function offline(v: Visit) {
    v.ai = false
    if (v.sharing) stopSharing(v)
    send(v, { kind: 'offline' })
  }
  function refresh(v: Visit) {
    if (!check(v)) return
    if (v.ai && !v.request && !v.pending.length && (!budget.available() || !pipAIReady())) offline(v)
    if (!v.sharing) return
    for (const peer of v.offers) {
      if (joined.has(peer) || !compatible(v, peer) || v.members.size >= teamSize) withdraw(v, peer)
    }
    if (v.members.size >= teamSize) return
    for (const id of guests.keys()) {
      if (joined.has(id) || v.offers.has(id) || !compatible(v, id)) continue
      v.offers.add(id)
      io.to(id).emit('pipInvite', v.invite, true)
    }
  }

  async function next(v: Visit) {
    if (v.request || !check(v)) return
    const item = v.pending.shift()
    if (!item) return
    const { socket, turn } = item
    const controller = (v.request = new AbortController())
    const { signal } = controller
    send(v, { kind: 'thinking' })
    try {
      const player = v.host.player
      const location = zones[player.zone]
      const state = player.punt ? 'in a punt' : player.seated ? 'seated' : 'on foot'
      const story = localStory(player)
      const pose = { ...player }
      // Only the summoner supplies the view, even when a friend is speaking.
      const view = gaze(
        pose,
        socket === v.socket
          ? turn.view
          : await v.socket
              .timeout(1200)
              .emitWithAck('pipLook', v.invite.id)
              .catch(() => undefined)
      )
      if (!check(v) || signal.aborted) return
      const question =
        turn.kind === 'speech'
          ? (socket === v.socket ? 'Summoner' : 'Other walker') +
            ' says ' +
            (await transcribePip(turn.audio, 'audio/wav', signal))
          : turn.kind === 'question'
            ? turn.text
            : 'What am I looking at?'
      if (!check(v) || signal.aborted) return
      const text = await askPip({ location, state, story, view, conversation: v.history }, question, signal)
      if (check(v) && !signal.aborted) remember(v, question, text)
    } catch (error) {
      if (!check(v) || signal.aborted) return
      if (error instanceof PipAccessError) {
        offline(v)
        unavailable(v)
      } else send(v, { kind: 'error', text: 'I missed that. Try again, or pick a short story.' })
    } finally {
      if (v.request === controller) {
        v.request = undefined
        void next(v)
      }
    }
  }
  function connect(socket: Connection, guest: G) {
    const sid = socket.id
    const ip = clientAddress(socket.request, socket.handshake.address)
    const { player } = guest
    socket.on('pipOpen', (reply) => {
      if (typeof reply !== 'function') return
      if (joined.has(sid)) return reply(false)
      const id = randomUUID()
      const v: Visit = {
        socket,
        host: guest,
        invite: { id, owner: sid, name: player.name, scope: player.voiceScope ?? 'nearby' },
        members: new Map([[sid, new Set()]]),
        offers: new Set(),
        speaking: new Set(),
        sharing: false,
        history: [],
        pending: [],
        revision: 0,
        ai: pipAIReady() && budget.available(),
        idle: Date.now() + pipIdleMs,
        end: Date.now() + pipMaxMs,
        timer: setInterval(() => refresh(v), 500).unref(),
      }
      visits.set(id, v)
      joined.set(sid, v)
      player.pip = true
      show(guest, true)
      reply({ id, ai: v.ai })
    })
    socket.on('pipClose', (id) => {
      if (joined.get(sid)?.invite.id === id) leave(sid)
    })
    socket.on('pipShare', (id, enabled, muted, reply) => {
      if (typeof reply !== 'function') return
      const v = visits.get(id)
      if (!v || !check(v)) return reply(false)
      if (enabled === false && joined.get(sid) === v) {
        if (socket === v.socket) stopSharing(v)
        else leave(sid)
        return reply(true)
      }
      if (
        enabled !== true ||
        !v.ai ||
        !budget.available() ||
        !live(guest) ||
        !Array.isArray(muted) ||
        muted.length > 256 ||
        muted.some((p) => typeof p !== 'string' || p.length > 100)
      )
        return reply(false)
      const blocked = new Set(muted)
      if (socket === v.socket) {
        if (v.sharing) return reply(false)
        v.invite.scope = player.voiceScope ?? 'nearby'
        v.sharing = true
      } else {
        if (joined.has(sid) || !v.sharing || v.members.size >= teamSize || !compatible(v, sid, blocked))
          return reply(false)
        withdraw(v, sid)
        reset(v)
      }
      joined.set(sid, v)
      v.members.set(sid, blocked)
      reply({ revision: v.revision })
      refresh(v)
    })
    socket.on('pipSpeaking', (id, active, revision = 0) => {
      const v = visits.get(id)
      if (
        !v ||
        !check(v) ||
        v.revision !== revision ||
        !v.sharing ||
        !v.members.has(sid) ||
        typeof active !== 'boolean'
      )
        return
      const wasSpeaking = !!v.speaking.size
      if (active) {
        v.idle = Date.now() + pipIdleMs
        v.speaking.add(sid)
      } else v.speaking.delete(sid)
      if (wasSpeaking !== !!v.speaking.size) send(v, { kind: 'listening', active: !!v.speaking.size })
    })
    socket.on('pipTurn', (id, turn, revision = 0) => {
      const v = visits.get(id)
      if (!v || !check(v) || v.revision !== revision || !v.members.has(sid) || !turn) return
      if (turn.kind === 'speech') {
        if (!v.sharing || !validPipAudio(turn.audio)) return
      } else {
        if (socket !== v.socket || v.request) return
        if (turn.kind === 'story') {
          const text = localStory(player)
          remember(v, 'Tell a short story.', text)
          io.to(guest.room.code).emit('chat', { id: randomUUID(), by: 'pip', name: 'Pip', text })
          return
        }
        if (turn.kind === 'question') {
          if (typeof turn.text !== 'string' || !turn.text.trim() || turn.text.length > 300) return
        } else if (turn.kind !== 'view') return
      }
      if (!v.ai) return unavailable(v)
      if (v.pending.length >= 2) return
      if (!budget.allow(ip)) {
        socket.emit('pipUpdate', id, {
          kind: 'error',
          text: 'I need a break. Short stories are still available.',
        })
        return
      }
      v.idle = Date.now() + pipIdleMs
      v.pending.push({ socket, turn })
      void next(v)
    })
  }
  return {
    connect,
    leave,
    voiceChanged(id: string) {
      const v = joined.get(id)
      if (v) refresh(v)
    },
  }
}
