import express from 'express'
import { createServer } from 'node:http'
import { randomBytes, randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Server } from 'socket.io'
import {
  canOrderMarket,
  canTipSax,
  clamp,
  hireBerths,
  insetCityPoint,
  marketItem,
  coats,
  area,
  spawn,
  teamSize,
  teleportDistance,
  tipCooldownMs,
  voiceRadius,
  type TeleportPhase,
  type VoiceLink,
  type ClientEvents,
  type ServerEvents,
  type Player,
  type Pose,
  type Room,
} from '@camwalk/shared'
import { fleetScope, hireFleet } from './punts'
import { openStore } from './store'
import { concierge } from './concierge'
import { accounts, type AuthServices } from './accounts'
import { friendRoutes } from './friends'
import { teamInvitations } from './invitations'
import { friendPresence } from './presence'

const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
// Prefer the Parade views facing the chapel before using the reverse view.
const paradeStarts = [0, 2, 3, 4, 5, 1].map((slot) => spawn('parade', slot))

type Guest = {
  player: Player
  room: Room
  token: string
  pending?: boolean
  links?: string
  listeners?: Set<string>
  microphone?: boolean
  following?: string
}

function freeSlot(room: Room) {
  let slot = 0
  while (room.members.some((m) => m.slot === slot)) slot++
  return slot
}

function sharePublicWalk(a: Guest, b: Guest) {
  if (!a.player.public || !b.player.public) return false
  return (!a.player.punt && !b.player.punt) || fleetScope(a.room) === fleetScope(b.room)
}

// The same audience rules apply before and after a microphone goes live.
function voiceDistance(a: Guest, b: Guest) {
  const p = a.player,
    q = b.player
  if (a === b || !p.voice || !q.voice) return
  if (a.room !== b.room && (!sharePublicWalk(a, b) || p.voiceScope === 'team' || q.voiceScope === 'team'))
    return
  return Math.hypot(q.x - p.x, p.y - q.y, q.z - p.z)
}

function voiceLink(a: Guest, b: Guest): VoiceLink | undefined {
  if (!a.microphone && !b.microphone) return
  const distance = voiceDistance(a, b)
  if (distance === undefined) return
  const p = a.player,
    q = b.player
  const dx = q.x - p.x,
    dz = q.z - p.z
  const near = distance < voiceRadius
  const send = !!a.microphone && (p.voiceScope === 'team' || near)
  const hear = !b.microphone
    ? null
    : q.voiceScope === 'team'
      ? 'team'
      : near
        ? Math.floor(distance * 2) / 2
        : null
  if (!send && hear === null) return
  // Project onto the listener's camera-right axis, including when strafing.
  // Round to suppress tiny changes and centre voices at coincident spawns.
  const pan =
    typeof hear === 'number'
      ? Math.round((20 * (dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw))) / Math.max(1, distance)) / 20
      : 0
  return {
    id: q.id,
    name: q.name,
    send,
    hear,
    pan,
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
  // Count accepted players across walks and lobbies, excluding home-screen
  // connections. Only the total crosses visibility and team boundaries.
  function publishOnlineCount() {
    io.to('walkers').emit('onlineCount', guests.size)
  }
  const reconnects = new Map<string, { token: string; code: string }>()
  let restarting = false
  const fleet = hireFleet(fleetChanged)
  function fleetChanged(scope?: string) {
    for (const { room, player } of guests.values())
      if (!room.lobby && (scope === undefined || scope === fleetScope(room)))
        io.to(player.id).emit('fleet', fleet.snapshot(room, player))
  }
  function moveFleet(room: Room) {
    fleet.reconcile(room, (member) => {
      Object.assign(member, {
        x: -108,
        y: 0,
        z: 268.8,
        yaw: hireBerths[0].yaw,
        pitch: -0.32,
        bodyYaw: hireBerths[0].yaw,
        zone: area(-108, 268.8),
        punt: undefined,
        seated: false,
      })
      io.to(member.id).emit('warp', member)
      io.to(member.id).emit('notice', 'That punt is already in use in this walk. You are back at Mill Lane.')
    })
  }
  function canSee(a: Guest, b: Guest) {
    if (a.room.lobby || b.room.lobby) return false
    return a.room === b.room || (a.player.zone === b.player.zone && sharePublicWalk(a, b))
  }
  function sync(room: Room) {
    io.to(room.code).emit('room', room)
  }
  function addMember(room: Room, player: Player, inviter?: Player) {
    // Promote a solo host only on acceptance. Keep their position, never their live mic.
    if (inviter && !room.team) {
      room.team = 'invite'
      inviter.voiceScope = 'team'
      guests.get(inviter.id)!.microphone = false
      io.to(inviter.id).emit('notice', player.name + ' joined your walk. Your mic is off.')
    }
    room.members.push(player)
  }
  function updateNearbyListeners(active: Guest[], moving?: Guest[]) {
    for (const g of guests.values()) {
      if (!g.player.voice || g.player.voiceScope === 'team') {
        g.listeners = undefined
        continue
      }
      // A stationary walker only needs to recheck the moving walker or punt crew.
      // Rebuild on changes to membership, visibility or voice settings.
      const candidates = moving && !moving.includes(g) ? moving : active
      const previous = g.listeners?.size
      const listeners = (g.listeners ??= new Set<string>())
      if (!moving) listeners.clear()
      for (const other of candidates) {
        const distance = voiceDistance(g, other)
        if (distance !== undefined && distance < voiceRadius) listeners.add(other.player.id)
        else listeners.delete(other.player.id)
      }
      if (listeners.size !== previous) io.to(g.player.id).emit('nearbyListeners', listeners.size)
    }
  }
  function updateVoice(moved?: Guest, crew?: Set<Player>) {
    if (moved && !moved.player.voice) {
      if (!crew || crew.size === 1) return
      let listening = false
      for (const rider of crew) if (rider.voice) listening = true
      if (!listening) return
    }
    const active = [...guests.values()].filter((g) => g.player.voice)
    const moving = moved && (crew ? active.filter((g) => crew.has(g.player)) : [moved])
    updateNearbyListeners(active, moving)
    const speakers = active.filter((g) => g.microphone)
    if (moved && !speakers.length) return
    const speaking = moving?.some((g) => g.microphone)
    for (const g of active) {
      // Moving listeners can only change their own links and the speakers'.
      if (moving && !speaking && !moving.includes(g) && !g.microphone) continue
      const candidates = g.microphone ? active : speakers
      const links = candidates.map((b) => voiceLink(g, b)).filter((l): l is VoiceLink => !!l)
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
  const presence = friendPresence(io, db.friends.contacts)
  const session = accounts(app, db, auth, presence.endSession)
  const invites = teamInvitations(presence.changed, auth?.now)
  friendRoutes(app, db.friends, session.lookup, presence, invites, (code) => rooms.get(code))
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
      if (guests.get(player.id)?.room !== room) return void res.sendStatus(410)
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
    const account = session.lookup(socket.handshake.auth?.session)
    if (account) presence.connect(socket, account.playerId)
    socket.on('join', (options, done) => {
      if (typeof done !== 'function') return
      if (restarting) return done({ error: 'CamWalk is restarting. Please try again in a few seconds.' })
      const name = clean(options?.name, 20)
      if (!name || guests.has(socket.id)) return done({ error: 'Please enter your name.' })
      const signedIn = session.lookup(socket.handshake.auth?.session)
      // A raw room code never grants admission. Briefly allow an interrupted
      // socket to resume its own seat using the previous walk's private token.
      const resume = signedIn && reconnects.get(signedIn.playerId)
      const invitation =
        options.room == null ? invites.resolve(options.invitation, signedIn?.playerId) : undefined
      const invited =
        options.room != null
          ? resume && resume.token === options.resume && resume.code === options.room
            ? rooms.get(resume.code)
            : undefined
          : invitation?.room
      if ((options.room != null || options.invitation != null) && !invited)
        return done({
          error: 'This invitation has expired or is invalid. Ask for a new invitation or start a new walk.',
        })
      const team = invited
        ? (invited.team ?? 'invite')
        : options.team === 'match' || options.team === 'invite'
          ? options.team
          : undefined
      const solo = !team && options.team === 'solo'
      const playerId = team || solo ? signedIn?.playerId : undefined
      if (solo && !playerId) return done({ error: 'Sign in again to explore solo.' })
      if (team && !playerId) return done({ error: 'Sign in to join a team.' })
      const existing = playerId && [...guests.values()].find((g) => g.player.playerId === playerId)
      if (existing)
        return done({
          error: existing.room.team
            ? 'You already have a team walk open. Leave that walk first.'
            : 'You already have a solo walk open. Leave that walk first.',
        })
      // A home-screen invitation can only create a new friends-only lobby.
      const target = options.invitePlayerId
      if (
        target != null &&
        (invited ||
          team !== 'invite' ||
          !playerId ||
          typeof target !== 'string' ||
          target.length !== 9 ||
          !db.friends.isFriend(playerId, target))
      )
        return done({ error: 'Add this player as a friend before inviting them.' })
      // Matchmaking only fills waiting public teams.
      const match =
        invited ??
        (team === 'match'
          ? [...rooms.values()].find((r) => r.team === 'match' && r.lobby && r.members.length < teamSize)
          : undefined)
      let room: Room = match ?? {
        code: randomBytes(16).toString('hex').toUpperCase(),
        team,
        lobby: team ? { ready: [], chat: [] } : undefined,
        members: [],
        // Legacy fields stay neutral for existing clients.
        game: null,
        fire: false,
      }
      const { code } = room
      if (room.members.length >= (team ? teamSize : 1))
        return done({ error: 'This walk is full. Try a new walk.' })
      const slot = freeSlot(room)
      const coat = Object.values(coats).includes(options.coat) ? options.coat : coats.Rose
      const inviter =
        invitation && !room.lobby ? room.members.find((p) => p.playerId === invitation.from) : undefined
      const wanted = inviter?.zone ?? options.zone ?? room.members[0]?.zone ?? 'parade'
      // Reconnections from older versions can still request an obsolete indoor zone.
      let start = spawn(['court', 'market', 'river', 'trumpington'].includes(wanted) ? wanted : 'parade', slot)
      // Separate public arrivals without changing their room slot or avatar.
      if (!team && options.public && wanted === 'parade') {
        const street = [...guests.values()].filter((g) => g.player.public && !g.room.lobby)
        start =
          paradeStarts.find(({ x, z }) =>
            street.every(({ player }) => Math.hypot(player.x - x, player.z - z) >= 1.2)
          ) ?? start
      }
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
      addMember(room, player, inviter)
      // The new room is still private to this handler. If sending fails, no
      // membership or empty lobby is left behind.
      if (target && playerId) {
        const error = invites.send(playerId, target, room)
        if (error) return done({ error })
      }
      if (playerId) {
        reconnects.delete(playerId)
        db.friends.saveProfile(playerId, player)
      }
      const guest: Guest = { room, player, token: randomUUID() }
      guests.set(socket.id, guest)
      rooms.set(code, room)
      if (team) invites.roomChanged(room)
      socket.join([code, 'walkers'])
      publishOnlineCount()
      if (!room.lobby) moveFleet(room)
      done({
        room,
        token: guest.token,
        invitedName: target ? db.friends.find(target)?.name : undefined,
        meet: inviter?.id,
      })
      sync(room)
      if (!room.lobby) {
        nearby()
        fleetChanged()
      }
      // Joining reserves a seat only. Keep all world actions out of the lobby,
      // including if another client version sends movement before the start.
      socket.use(([event, ...args], next) => {
        if (
          !room.lobby ||
          event === 'ready' ||
          event === 'startWalk' ||
          event === 'lobbyChat' ||
          event === 'acceptInvite'
        )
          return next()
        const ack = args.at(-1)
        if (typeof ack === 'function') ack(event === 'orderFood' ? 'unavailable' : false)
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
        invites.roomChanged(room)
        sync(room)
        nearby()
        fleetChanged()
        ack(true)
      })
      socket.on('follow', (id, done) => {
        if (!id) {
          guest.following = undefined
          return
        }
        if (typeof done !== 'function') return
        const target = guests.get(id)
        if (!room.team || target?.room !== room) return done(false)
        // A cycle would make each mirrored teleport trigger the next one forever.
        let leader: Guest | undefined = target
        while (leader) {
          if (leader === guest) return done(false)
          leader = leader.following ? guests.get(leader.following) : undefined
        }
        guest.following = id
        done(target.player)
      })
      socket.on('fleet', () => socket.emit('fleet', fleet.snapshot(room, player)))
      // A lift is cosmetic. Only a validated move can announce the arrival.
      // Use the walker's current audience and pose at each end of the jump.
      let lift: NodeJS.Timeout | undefined
      let nextLift = 0
      function signalTeleport(phase: TeleportPhase) {
        const { x, y, z, yaw, pitch, bodyYaw } = player
        audience(guest).except(socket.id).emit('teleport', socket.id, phase, { x, y, z, yaw, pitch, bodyYaw })
      }
      function startLift() {
        const now = auth?.now?.() ?? Date.now()
        if (lift || now < nextLift) return false
        nextLift = now + 500
        signalTeleport('rise')
        return true
      }
      function finishLift(landed = false) {
        if (!lift) return
        clearTimeout(lift)
        lift = undefined
        if (!landed) signalTeleport('cancel')
      }
      socket.on('teleport', (rising) => {
        if (rising === false) finishLift()
        if (rising === true && startLift()) lift = setTimeout(finishLift, 2500).unref()
      })
      socket.on('move', (pos, teleport) => {
        if (!pos || ![pos.x, pos.y, pos.z, pos.yaw, pos.pitch].every(Number.isFinite)) return finishLift()
        const { bodyYaw } = pos
        if (bodyYaw !== undefined && !Number.isFinite(bodyYaw)) return finishLift()
        const [x, z] = insetCityPoint(pos.x, pos.z)
        const point: Pose = {
          x,
          y: clamp(pos.y, -1, 64),
          z,
          yaw: Math.atan2(Math.sin(pos.yaw), Math.cos(pos.yaw)),
          bodyYaw: bodyYaw === undefined ? undefined : Math.atan2(Math.sin(bodyYaw), Math.cos(bodyYaw)),
          pitch: clamp(pos.pitch, -1.5, 1.5),
          seated: pos.seated === true,
          punt: teleport === true || !pos.punt ? undefined : pos.punt,
        }
        // Resolve simultaneous attempts to take the same chair in server order.
        if (
          point.seated &&
          !point.punt &&
          !player.seated &&
          [...guests.values()].some(
            (other) =>
              other !== guest &&
              other.player.zone === area(point.x, point.z) &&
              canSee(guest, other) &&
              other.player.seated &&
              !other.player.punt &&
              Math.hypot(point.x - other.player.x, point.z - other.player.z) < 0.45
          )
        ) {
          finishLift()
          socket.emit('warp', player)
          socket.emit('notice', 'Someone is sitting here. Try the other chair.')
          return
        }
        const previous = player.punt
        const change = fleet.move(room, player, point)
        if (typeof change === 'string') {
          finishLift()
          socket.emit('fleet', fleet.snapshot(room, player))
          socket.emit('warp', player)
          socket.emit('notice', change)
          return
        }
        // Bow and stern can straddle the social boundary by Queens'.
        const region = point.punt ? area(point.punt.x, point.punt.z) : area(point.x, point.z)
        const crossed = region !== player.zone
        // Older clients and instant moves have no advance signal. Send both
        // cues in order, before a zone change removes or mounts the avatar.
        const landed =
          teleport === true &&
          Math.hypot(point.x - player.x, point.z - player.z) >= teleportDistance &&
          (!!lift || startLift())
        if (teleport === true || crossed || change) finishLift(landed)
        Object.assign(player, point, { zone: region })
        if (landed) signalTeleport('fall')
        if (crossed || !!previous !== !!point.punt) {
          const groups = new Set([room])
          for (const other of fleet.riders(player) ?? []) groups.add(guests.get(other.id)!.room)
          for (const group of groups) sync(group)
          nearby()
        } else updateVoice(guest, previous?.control ? fleet.riders(player) : undefined)
        if (change || (crossed && !!point.punt)) fleetChanged(fleetScope(room))
        else if (crossed) socket.emit('fleet', fleet.snapshot(room, player))
        const peers = audience(guest).except(socket.id)
        if (teleport === true) peers.emit('moved', socket.id, point, true)
        else peers.emit('moved', socket.id, point)
      })
      // Tips are brief gestures. Use the last accepted pose and the same
      // audience as a dropped snack, without changing the carried item.
      let nextTip = 0
      socket.on('tip', () => {
        const now = auth?.now?.() ?? Date.now()
        if (now < nextTip || !canTipSax(player)) return
        nextTip = now + tipCooldownMs
        const { x, y, z, yaw, pitch, bodyYaw } = player
        audience(guest).emit('tipped', socket.id, { x, y, z, yaw, pitch, bodyYaw })
      })
      let nextBite = 0
      socket.on('orderFood', (stallId, dishId, done) => {
        if (typeof done !== 'function') return
        // Take only menu IDs from the client. Use the walker's accepted pose
        // in case they moved away after opening the menu.
        const item = marketItem(stallId, dishId)
        if (!item) return done('unavailable')
        if (!canOrderMarket(player, stallId)) return done('too-far')
        if (player.item) return done('hands-full')
        player.item = item
        nextBite = 0
        audience(guest).emit('servedFood', stallId, player.id)
        sync(room)
        nearby()
        done('served')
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
        if (player.public !== (value === true)) finishLift()
        player.public = value === true
        moveFleet(room)
        fleetChanged()
        sync(room)
        nearby()
      })
      socket.on('voice', (active, scope, microphone) => {
        player.voice = active === true
        // Legacy clients joined only after acquiring a microphone.
        guest.microphone = player.voice && (microphone === undefined || microphone === true)
        player.voiceScope = room.team && scope !== 'nearby' ? 'team' : 'nearby'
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
        const item = player.item
        if (!item) return
        if (item.servings !== undefined) {
          const now = auth?.now?.() ?? Date.now()
          if (!item.servings || now < nextBite) return
          nextBite = now + 1200
          item.servings--
          sync(room)
          nearby()
          // Keep the prop in hand until the final bite animation finishes.
          if (!item.servings) {
            setTimeout(() => {
              if (player.item !== item || !guests.has(player.id)) return
              delete player.item
              sync(room)
              nearby()
            }, 1150).unref()
          }
        }
        audience(guest).emit('effect', player.id, 'sip')
      })
      function leaveRoom(reason?: string) {
        finishLift()
        room.members = room.members.filter((m) => m !== player)
        if (
          reason &&
          playerId &&
          room.members.length &&
          reason !== 'client namespace disconnect' &&
          reason !== 'server namespace disconnect'
        ) {
          const proof = { token: guest.token, code: room.code }
          reconnects.set(playerId, proof)
          setTimeout(() => {
            if (reconnects.get(playerId) === proof) reconnects.delete(playerId)
          }, 60_000).unref()
        }
        if (playerId) invites.roomChanged(room)
        if (room.lobby) room.lobby.ready = room.lobby.ready.filter((id) => id !== player.id)
        if (!room.members.length) {
          rooms.delete(room.code)
          fleet.forget(room)
        } else {
          moveFleet(room)
          sync(room)
        }
      }
      socket.on('acceptInvite', (id, ack) => {
        if (typeof ack !== 'function') return
        if (restarting) return ack({ error: 'CamWalk is restarting. Please try again in a few seconds.' })
        if (!playerId || session.lookup(socket.handshake.auth?.session)?.playerId !== playerId)
          return ack({ error: 'Sign in again to join a team.' })
        const invite = invites.resolve(id, playerId)
        const next = invite?.room
        const host = next?.members.find((p) => p.playerId === invite?.from)
        if (!next || !host || next === room || next.members.length >= teamSize)
          return ack({ error: 'This invitation is no longer available. Ask for a new invitation.' })

        // Validate before leaving. All handlers on this socket follow the new room.
        if (next.lobby) fleet.leave(player)
        socket.leave(room.code)
        leaveRoom()
        room = next
        guest.room = room
        guest.following = undefined
        guest.links = undefined
        guest.microphone = false
        player.voice = false
        player.voiceScope = 'team'
        player.slot = freeSlot(room)
        if (room.lobby) {
          Object.assign(player, spawn('parade', player.slot))
          delete player.punt
          player.seated = false
          player.zone = 'parade'
          player.bodyYaw = player.yaw
          socket.emit('warp', player)
        }
        addMember(room, player, host)
        moveFleet(room)
        fleetChanged()
        socket.join(room.code)
        invites.roomChanged(room)
        ack({ room, token: guest.token, meet: room.lobby ? undefined : host.id })
        sync(room)
        nearby()
      })
      socket.on('disconnect', (reason) => {
        fleet.leave(player)
        guests.delete(player.id)
        publishOnlineCount()
        leaveRoom(reason)
        if (!room.lobby) {
          nearby()
          fleetChanged()
        }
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
      invites.close()
      session.close()
      await io.close()
      fleet.close()
      presence.close()
      db.close()
    },
  }
}
