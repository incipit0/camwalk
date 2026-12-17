import express from 'express'
import { createServer } from 'node:http'
import { randomBytes, randomInt, randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Server } from 'socket.io'
import {
  clamp,
  insetCityPoint,
  coats,
  area,
  spawn,
  teamSize,
  voiceRadius,
  type VoiceLink,
  type ClientEvents,
  type ServerEvents,
  type Player,
  type Room,
  type Team,
} from '@camwalk/shared'
import { openStore } from './store'
import { concierge } from './concierge'
import { accounts, type AuthServices } from './accounts'
import { friendRoutes } from './friends'

const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function newRoomCode(rooms: ReadonlyMap<string, Room>, team?: Team) {
  let code: string
  do {
    code = team
      ? randomBytes(16).toString('hex').toUpperCase()
      : Array.from({ length: 4 }, () => alphabet[randomInt(alphabet.length)]).join('')
  } while (rooms.has(code))
  return code
}

type Guest = {
  player: Player
  room: Room
  token: string
  pending?: boolean
  links?: string
  following?: string
}

function voiceLink(a: Guest, b: Guest): VoiceLink | undefined {
  const p = a.player,
    q = b.player
  if (a === b || !p.voice || !q.voice) return
  const same = a.room === b.room
  if (!same && (!p.public || !q.public || p.voiceScope === 'team' || q.voiceScope === 'team')) return
  const distance = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z)
  const near = distance < voiceRadius
  if (!near && p.voiceScope !== 'team' && q.voiceScope !== 'team') return
  return {
    id: q.id,
    send: p.voiceScope === 'team' || near,
    hear: q.voiceScope === 'team' ? 'team' : near ? Math.floor(distance * 2) / 2 : null,
  }
}

export function createWorld(
  filename: string,
  web?: { current: string; previous?: string },
  auth?: AuthServices
) {
  const db = openStore(filename)
  const app = express()
  const http = createServer(app)
  const io = new Server<ClientEvents, ServerEvents>(http)
  const rooms = new Map<string, Room>()
  const guests = new Map<string, Guest>()
  let restarting = false
  function canSee(a: Guest, b: Guest) {
    if (a.room.lobby || b.room.lobby) return false
    return a.room === b.room || (a.player.zone === b.player.zone && a.player.public && b.player.public)
  }
  function sync(room: Room) {
    io.to(room.code).emit('room', room)
  }
  function updateVoice() {
    const active = [...guests.values()].filter((g) => g.player.voice)
    for (const g of active) {
      const links = active.map((b) => voiceLink(g, b)).filter((l): l is VoiceLink => !!l)
      const scope = g.player.voiceScope ?? 'nearby'
      const key = scope + JSON.stringify(links)
      if (key === g.links) continue
      g.links = key
      io.to(g.player.id).emit('voiceLinks', scope, links)
    }
  }
  function nearby() {
    updateVoice()
    const commons = [...guests.values()].filter((g) => g.player.public && !g.room.lobby)
    for (const g of guests.values()) {
      if (g.room.lobby) continue
      io.to(g.player.id).emit(
        'nearby',
        commons.filter((b) => g.room !== b.room && canSee(g, b)).map((b) => b.player)
      )
    }
  }
  function audience(g: Guest) {
    const ids = [g.room.code]
    if (g.player.public)
      for (const other of guests.values()) {
        if (other.room !== g.room && canSee(g, other)) ids.push(other.player.id)
      }
    return io.to(ids)
  }

  app.use(express.json({ limit: '8kb' }))
  const session = accounts(app, db, auth)
  friendRoutes(app, db.friends, session.lookup, (playerId) => {
    for (const { player } of guests.values()) {
      if (player.playerId === playerId) io.to(player.id).emit('friendsChanged')
    }
  })
  app.post('/api/concierge', async (req, res) => {
    const request = clean(req.body?.request, 400)
    const guest = [...guests.values()].find((g) => g.token === req.body?.token)
    if (!guest) return void res.status(401).json({ error: 'Join a room first.' })
    if (guest.room.lobby) return void res.status(409).json({ error: 'Start the walk first.' })
    if (!request || guest.pending) return void res.status(400).json({ error: 'One wish at a time.' })
    const { room, player } = guest
    guest.pending = true
    try {
      const reply = await concierge(request, player.zone, player)
      if (!guests.has(player.id)) return void res.sendStatus(410)
      const action = reply.action
      if (action.kind === 'spawn_item') {
        const { itemName, emoji, description, targetPlayers } = action
        // One visit per order, with separate item effects for each recipient.
        audience(guest).emit('effect', player.id, 'bell')
        for (const member of room.members) {
          if (
            room.members.length > 1 &&
            targetPlayers !== 'both' &&
            (targetPlayers === 'me') !== (member === player)
          )
            continue
          member.item = { itemName, emoji, description }
          audience(guests.get(member.id)!).emit('effect', member.id, 'sparkle')
        }
        sync(room)
        nearby()
      }
      io.to(room.code).emit('chat', { id: randomUUID(), by: 'pip', name: 'Pip', text: reply.message })
      res.json(reply)
    } catch {
      res.status(503).json({ error: 'Pip is on a tea break. Try again.' })
    } finally {
      guest.pending = false
    }
  })
  // Resolve the deployment symlink on each request, even if Node is still
  // running from an older release. Lazy imports from open tabs may use old hashes.
  app.use(express.static(web?.current ?? fileURLToPath(new URL('../../client/dist', import.meta.url))))
  if (web?.previous) app.use('/assets', express.static(join(web.previous, 'assets'), { index: false }))

  // Allow clients to probe for the optional Blender export without an error on a procedural install.
  app.head('/models/cambridge.glb', (_, res) => res.sendStatus(204))
  io.on('connection', (socket) => {
    socket.on('join', (options, done) => {
      if (typeof done !== 'function') return
      if (restarting) return done({ error: 'CamWalk is restarting. Please try again in a few seconds.' })
      const name = clean(options?.name, 20)
      if (!name || guests.has(socket.id)) return done({ error: 'Please enter your name.' })
      const invite = typeof options.room === 'string' ? options.room.trim().toUpperCase() : ''
      const invited = rooms.get(invite)
      if (options.room != null && !invited)
        return done({
          error: 'This invitation has expired or is invalid. Ask for a new link or start a new walk.',
        })
      const team = invited
        ? invited.team
        : options.team === 'match' || options.team === 'invite'
          ? options.team
          : undefined
      const playerId = team ? session.lookup(socket.handshake.auth?.session)?.playerId : undefined
      if (team && !playerId) return done({ error: 'Sign in to join a team.' })
      if (playerId && [...guests.values()].some((g) => g.player.playerId === playerId))
        return done({ error: 'You already have a team walk open. Leave that walk first.' })
      // Matchmaking only fills waiting teams. An explicit link can rejoin an active walk.
      const match =
        invited ??
        (team === 'match'
          ? [...rooms.values()].find((r) => r.team === 'match' && r.lobby && r.members.length < teamSize)
          : undefined)
      const room: Room = match ?? {
        code: newRoomCode(rooms, team),
        team,
        lobby: team ? { ready: [], chat: [] } : undefined,
        members: [],
        // Legacy fields stay neutral for existing clients.
        game: null,
        fire: false,
      }
      const { code } = room
      if (room.members.length >= (team ? teamSize : 2))
        return done({ error: 'This walk is full. Try a new walk.' })
      let slot = 0
      while (room.members.some((m) => m.slot === slot)) slot++
      const coat = Object.values(coats).includes(options.coat) ? options.coat : coats.Rose
      const wanted = options.zone ?? room.members[0]?.zone ?? 'parade'
      // Reconnections from older versions can still request an obsolete indoor zone.
      const start = spawn(
        ['court', 'market', 'river', 'trumpington'].includes(wanted) ? wanted : 'parade',
        slot
      )
      const player: Player = {
        ...start,
        id: socket.id,
        playerId,
        slot,
        name,
        coat,
        public: !!options.public,
        zone: area(start.x, start.z),
        voice: false,
        voiceScope: team ? 'team' : 'nearby',
      }
      if (playerId) db.friends.displayName(playerId, name)
      const guest: Guest = { room, player, token: randomUUID() }
      guests.set(socket.id, guest)
      room.members.push(player)
      rooms.set(code, room)
      socket.join(code)
      done({ room, token: guest.token })
      sync(room)
      if (!room.lobby) nearby()
      // Joining reserves a seat only. Keep all world actions out of the lobby,
      // including if another client version sends movement before the start.
      socket.use(([event, ...args], next) => {
        if (!room.lobby || event === 'ready' || event === 'startWalk' || event === 'lobbyChat') return next()
        const ack = args.at(-1)
        if (typeof ack === 'function') ack(false)
      })
      socket.on('ready', (value) => {
        const lobby = room.lobby
        if (!lobby || typeof value !== 'boolean' || lobby.ready.includes(player.id) === value) return
        if (value) lobby.ready.push(player.id)
        else lobby.ready = lobby.ready.filter((id) => id !== player.id)
        sync(room)
      })
      socket.on('startWalk', (ack) => {
        if (typeof ack !== 'function') return
        const lobby = room.lobby
        if (!lobby || room.members[0] !== player || !room.members.every((m) => lobby.ready.includes(m.id))) {
          return ack(false)
        }
        delete room.lobby
        sync(room)
        nearby()
        ack(true)
      })
      socket.on('follow', (id, done) => {
        if (!id) {
          guest.following = undefined
          return
        }
        if (typeof done !== 'function') return
        const target = guests.get(id)
        if (!team || target?.room !== room) return done(false)
        // A cycle would make each mirrored teleport trigger the next one forever.
        let leader: Guest | undefined = target
        while (leader) {
          if (leader === guest) return done(false)
          leader = leader.following ? guests.get(leader.following) : undefined
        }
        guest.following = id
        done(target.player)
      })
      socket.on('move', (pos, teleport) => {
        if (!pos || ![pos.x, pos.y, pos.z, pos.yaw, pos.pitch].every(Number.isFinite)) return
        const { bodyYaw } = pos
        if (bodyYaw !== undefined && !Number.isFinite(bodyYaw)) return
        const [x, z] = insetCityPoint(pos.x, pos.z)
        const point = {
          x,
          y: clamp(pos.y, -1, 64),
          z,
          yaw: Math.atan2(Math.sin(pos.yaw), Math.cos(pos.yaw)),
          bodyYaw: bodyYaw === undefined ? undefined : Math.atan2(Math.sin(bodyYaw), Math.cos(bodyYaw)),
          pitch: clamp(pos.pitch, -1.5, 1.5),
          seated: pos.seated === true,
        }
        const region = area(point.x, point.z)
        // Resolve simultaneous attempts to take the same chair in server order.
        if (
          point.seated &&
          !player.seated &&
          [...guests.values()].some(
            (other) =>
              other !== guest &&
              other.player.zone === region &&
              canSee(guest, other) &&
              other.player.seated &&
              Math.hypot(point.x - other.player.x, point.z - other.player.z) < 0.45
          )
        ) {
          socket.emit('warp', player)
          socket.emit('notice', 'Someone is sitting here. Try the other chair.')
          return
        }
        if (region !== player.zone) {
          Object.assign(player, point, { zone: region })
          sync(room)
          nearby()
        } else {
          Object.assign(player, point)
          if (player.voice) updateVoice()
        }
        const peers = audience(guest).except(socket.id)
        if (teleport === true) peers.emit('moved', socket.id, point, true)
        else peers.emit('moved', socket.id, point)
      })
      socket.on('drop', () => {
        if (!player.item) return
        const { item, x, y, z, yaw, pitch, bodyYaw } = player
        delete player.item
        audience(guest).emit('dropped', randomUUID(), item, { x, y, z, yaw: bodyYaw ?? yaw, pitch })
        sync(room)
        nearby()
      })
      socket.on('mingle', (value) => {
        player.public = value === true
        sync(room)
        nearby()
      })
      socket.on('voice', (active, scope) => {
        player.voice = active === true
        player.voiceScope = team && scope !== 'nearby' ? 'team' : 'nearby'
        guest.links = undefined
        sync(room)
        nearby()
      })
      socket.on('signal', (id, data) => {
        const other = guests.get(id)
        if (!other || !voiceLink(guest, other) || !data || typeof data !== 'object') return
        const { description, candidate } = data
        if (
          description &&
          (description.type === 'offer' || description.type === 'answer') &&
          typeof description.sdp === 'string'
        ) {
          io.to(id).emit('signal', player.id, { description })
        } else if (candidate && typeof candidate.candidate === 'string') {
          io.to(id).emit('signal', player.id, { candidate })
        }
      })
      // A packet sent just before launch must never leak into public chat.
      socket.on('lobbyChat', (value) => {
        const text = clean(value, 280)
        if (!room.lobby || !text) return
        const message = { id: randomUUID(), by: player.id, text, name }
        room.lobby.chat = [...room.lobby.chat.slice(-29), message]
        sync(room)
      })
      socket.on('chat', (value) => {
        const text = clean(value, 280)
        if (text) audience(guest).emit('chat', { id: randomUUID(), by: player.id, text, name })
      })
      socket.on('bell', () => audience(guest).emit('effect', player.id, 'bell'))
      socket.on('sip', () => {
        if (player.item) audience(guest).emit('effect', player.id, 'sip')
      })
      socket.on('disconnect', () => {
        guests.delete(player.id)
        room.members = room.members.filter((m) => m !== player)
        if (room.lobby) room.lobby.ready = room.lobby.ready.filter((id) => id !== player.id)
        if (!room.members.length) rooms.delete(code)
        else sync(room)
        if (!room.lobby) nearby()
      })
    })
  })
  return {
    http,
    warnBeforeRestart(seconds: number) {
      if (!guests.size) return false
      restarting = true
      io.emit('notice', `CamWalk restarts in ${seconds} seconds. Please rejoin after the update.`)
      return true
    },
    close: async () => {
      session.close()
      await io.close()
      db.close()
    },
  }
}
