import { randomUUID } from 'node:crypto'
import type { Server, Socket } from 'socket.io'
import {
  pipIdleMs,
  pipUnavailable,
  pipMaxMs,
  teamSize,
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
import { PipMemory, type PipScene } from './pipMemory'
import { clientAddress } from './clientAddress'

type Walker = { player: Player; room: Room; microphone?: boolean }
type Connection = Socket<ClientEvents, ServerEvents>
type Turn = {
  visit: Visit
  player: Player
  scene: PipScene
  story: string
  turn: PipTurn
  revision: number
}
type Session = {
  memory: PipMemory
  spoken: Set<Visit>
  pending: Turn[]
  active?: Visit
}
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
  session: Session
  request?: AbortController
  lastVoiceFallback?: number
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
  show: (guest: G, active: boolean, ai?: boolean) => void
) {
  const budget = pipBudget()
  // Room is broadcast to clients. Keep the conversation strictly server-side.
  const sessions = new WeakMap<Room, Session>()
  const visits = new Map<string, Visit>()
  const joined = new Map<string, Visit>()
  function send(v: Visit, update: PipUpdate) {
    io.to([...v.members.keys()]).emit('pipUpdate', v.invite.id, update)
  }
  function answer(v: Visit, text: string, player = v.host.player) {
    v.idle = Date.now() + pipIdleMs
    send(v, player === v.host.player ? { kind: 'answer', text } : { kind: 'answer', text, name: player.name })
    // A guest has a room of one. Pip replies always stay within the current walk.
    io.to(v.host.room.code).emit('chat', {
      id: randomUUID(),
      by: 'pip',
      scope: 'team',
      pipOwner: player.id,
      name: player.name,
      text,
    })
  }
  function cancel(v: Visit) {
    v.request?.abort()
    v.session.pending = v.session.pending.filter((item) => item.visit !== v)
  }
  // Changes to a listening group revoke outstanding uploads. Once speech has
  // informed replies, the summary and follow-ups can contain it too.
  function reset(v: Visit) {
    cancel(v)
    const s = v.session
    if (s.spoken.has(v)) {
      s.memory = new PipMemory()
      s.spoken.clear()
      if (s.active && s.active !== v) {
        s.active.request?.abort()
        send(s.active, { kind: 'error', text: 'The listening group changed. Please ask again.' })
      }
    }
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
    if (!v.sharing) return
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
    cancel(v)
    v.session.spoken.delete(v)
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
  function compatible(v: Visit, id: string, muted?: Set<string>) {
    const a = guests.get(id)
    if (!a || !live(a) || !a.room.team || a.room !== v.host.room) return false
    for (const [peer, blocked] of v.members) {
      if (peer !== id && (blocked.has(id) || muted?.has(peer))) return false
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
      if (!live(v.host)) stopSharing(v)
      else {
        for (const [id, muted] of v.members) {
          if (id !== v.socket.id && !compatible(v, id, muted)) leave(id)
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
    if (
      v.ai &&
      !v.request &&
      !v.session.pending.some((item) => item.visit === v) &&
      (!budget.available() || !pipAIReady())
    )
      offline(v)
    if (!v.sharing) return
    for (const peer of v.offers) {
      if (joined.has(peer) || !compatible(v, peer) || v.members.size >= teamSize) withdraw(v, peer)
    }
    if (v.members.size >= teamSize) return
    for (const { id } of v.host.room.members) {
      if (joined.has(id) || v.offers.has(id) || !compatible(v, id)) continue
      v.offers.add(id)
      io.to(id).emit('pipInvite', v.invite, true)
    }
  }

  // Serialize independent panels on the same walk, including local stories.
  async function next(s: Session) {
    if (s.active) return
    const item = s.pending.shift()
    if (!item) return
    const { visit: v, player, scene, story, turn, revision } = item
    s.active = v
    const controller = (v.request = new AbortController())
    const { signal } = controller
    try {
      if (!check(v) || signal.aborted || revision !== v.revision) return
      if (turn.kind === 'story') {
        s.memory.remember(scene, 'Tell a short story.', { answer: story })
        answer(v, story, player)
        return
      }
      if (!v.ai) return answer(v, pipUnavailable, player)
      send(v, { kind: 'thinking' })
      const question =
        turn.kind === 'speech'
          ? await transcribePip(turn.audio, 'audio/wav', signal)
          : turn.kind === 'question'
            ? turn.text
            : 'What am I looking at?'
      if (!check(v) || signal.aborted) return
      const reply = await askPip({ ...scene, story, ...s.memory.context() }, question, signal)
      if (!check(v) || signal.aborted) return
      s.memory.remember(scene, question, reply)
      if (turn.kind === 'speech') s.spoken.add(v)
      answer(v, reply.answer, player)
    } catch (error) {
      if (!check(v) || signal.aborted) return
      if (error instanceof PipAccessError) {
        offline(v)
        answer(v, pipUnavailable, player)
      } else send(v, { kind: 'error', text: 'I missed that. Try again, or pick a short story.' })
    } finally {
      v.request = undefined
      s.active = undefined
      void next(s)
    }
  }
  function connect(socket: Connection, guest: G) {
    const sid = socket.id
    const ip = clientAddress(socket.request, socket.handshake.address)
    const { player } = guest
    socket.on('pipOpen', (reply) => {
      if (typeof reply !== 'function') return
      if (guest.room.lobby || joined.has(sid)) return reply(false)
      const id = randomUUID()
      let session = sessions.get(guest.room)
      if (!session) {
        session = { memory: new PipMemory(), spoken: new Set(), pending: [] }
        sessions.set(guest.room, session)
      }
      const v: Visit = {
        socket,
        host: guest,
        invite: { id, owner: sid, name: player.name },
        members: new Map([[sid, new Set()]]),
        offers: new Set(),
        speaking: new Set(),
        sharing: false,
        session,
        revision: 0,
        ai: pipAIReady() && budget.available(),
        idle: Date.now() + pipIdleMs,
        end: Date.now() + pipMaxMs,
        timer: setInterval(() => refresh(v), 500).unref(),
      }
      visits.set(id, v)
      joined.set(sid, v)
      player.pip = true
      show(guest, true, v.ai)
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
      if (!v || !check(v) || v.revision !== revision || !v.members.has(sid) || typeof active !== 'boolean')
        return
      // With AI off the local speech meter signals a reply without sending audio.
      if (!v.ai && active && socket === v.socket && live(guest)) {
        const now = Date.now()
        if (v.lastVoiceFallback === undefined || now - v.lastVoiceFallback >= 4000) {
          v.lastVoiceFallback = now
          answer(v, pipUnavailable)
        }
        return
      }
      if (!v.sharing) return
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
      } else if (turn.kind === 'question') {
        if (typeof turn.text !== 'string' || !turn.text.trim() || turn.text.length > 300) return
      } else if (turn.kind !== 'story' && turn.kind !== 'view') return
      if (turn.kind !== 'story' && !v.ai) return answer(v, pipUnavailable, player)
      const s = v.session
      if (s.pending.length >= teamSize || s.pending.filter((item) => item.visit === v).length >= 2) {
        if (turn.kind !== 'speech')
          socket.emit('pipUpdate', id, { kind: 'error', text: 'Pip is busy. Please try again shortly.' })
        return
      }
      if (turn.kind !== 'story' && !budget.allow(ip)) {
        socket.emit('pipUpdate', id, {
          kind: 'error',
          text: 'I need a break. Short stories are still available.',
        })
        return
      }
      v.idle = Date.now() + pipIdleMs
      // Snapshot the asker before queueing. Only labels and zoom come from the
      // client. The accepted pose, identity, activity and story come from the server.
      const scene: PipScene = {
        asker: { name: player.name, slot: player.slot },
        location: zones[player.zone],
        state: player.punt ? 'in a punt' : player.seated ? 'seated' : 'on foot',
        view: gaze(player, turn.kind === 'story' ? undefined : turn.view),
        heading: Math.round(360 - (player.yaw * 180) / Math.PI) % 360,
      }
      if (s.active && turn.kind !== 'speech') send(v, { kind: 'thinking' })
      s.pending.push({ visit: v, player, scene, story: localStory(player), turn, revision })
      void next(s)
    })
  }
  return {
    connect,
    endSession(room: Room) {
      sessions.delete(room)
      for (const member of room.members) if (member.pip) leave(member.id)
    },
    voiceChanged(id: string) {
      const v = joined.get(id)
      if (v) refresh(v)
    },
  }
}
