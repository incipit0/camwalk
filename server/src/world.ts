import express from 'express'
import { createServer } from 'node:http'
import { randomBytes, randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Server } from 'socket.io'
import {
  blinkCooldownMs,
  blinkRange,
  canOrderMarket,
  canTipSax,
  clamp,
  insetCityPoint,
  inStreetView,
  marketItem,
  coats,
  area,
  poseDistance,
  poseVersion,
  rizzCooldownMs,
  rizzImpactMs,
  rizzRange,
  spawn,
  teamSize,
  teleportDistance,
  tipCooldownMs,
  voiceRadius,
  withinCity,
  type TeleportPhase,
  type VoiceLink,
  type ClientEvents,
  type ServerEvents,
  type Player,
  type Pose,
  type RizzKey,
  type Room,
} from '@camwalk/shared'
import { hireFleet } from './punts'
import { openStore } from './store'
import { pipVisits } from './pipVisits'
import { accounts, type AuthServices } from './accounts'
import { friendRoutes } from './friends'
import { teamInvitations } from './invitations'
import { friendPresence } from './presence'

const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
// Prefer the Parade views facing the chapel before using the reverse view.
const paradeStarts = [0, 2, 3, 4, 5, 1].map((slot) => spawn('parade', slot))
const walkerNames = new Intl.ListFormat('en-GB')

// Allow a little variation in packet arrival times.
const castGraceMs = 200
function inBlinkRange(player: Player, at: Pose) {
  if (player.seated || player.punt || !at || ![at.x, at.y, at.z].every(Number.isFinite)) return false
  const distance = Math.hypot(at.x - player.x, at.z - player.z)
  // The client sends a fresh origin when moving. Allow for pose rounding.
  if (distance > blinkRange + 0.001) return false
  return Math.abs(at.y - player.y) <= distance + 1 && withinCity(at.x, at.z)
}

type RizzCast = { key: RizzKey; centre: Pick<Pose, 'x' | 'y' | 'z'> }

// Check the fixed range along the avatar's heading, leaving the exact
// pavement height to the client. Turning the camera alone is fine.
function aimedAt(player: Pose, { key, centre }: RizzCast) {
  const yaw = player.bodyYaw ?? player.yaw
  const range = rizzRange[key]
  const dx = centre.x - player.x + range * Math.sin(yaw)
  const dz = centre.z - player.z + range * Math.cos(yaw)
  return Math.hypot(dx, dz) <= 0.1 && Math.abs(centre.y - player.y) <= range + 1
}

type Guest = {
  player: Player
  room: Room
  token: string
  links?: string
  visible: Set<Guest>
  inRange?: Set<Guest>
  listeners?: number
  microphone?: boolean
  following?: string
}

function freeSlot(room: Room) {
  let slot = 0
  while (room.members.some((m) => m.slot === slot)) slot++
  return slot
}

// The same audience rules apply before and after a microphone goes live.
function canShareVoice(a: Guest, b: Guest) {
  const p = a.player,
    q = b.player
  if (a === b || !p.voice || !q.voice) return false
  return a.room === b.room || (p.voiceScope !== 'team' && q.voiceScope !== 'team')
}

function voiceLink(a: Guest, b: Guest): VoiceLink | undefined {
  if ((!a.microphone && !b.microphone) || !canShareVoice(a, b)) return
  const p = a.player,
    q = b.player
  const distance = poseDistance(p, q)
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
  // Invitations and reconnect proofs can address public and exclusive teams.
  const rooms = new Map<string, Room>()
  const joined = new Map<string, Guest>()
  const pip = pipVisits(io, joined, (guest, active, ai) => {
    const peers = io.to(guest.room.code)
    peers.emit('pipVisit', guest.player.id, active, ai)
    if (active) peers.emit('effect', guest.player.id, 'bell')
  })
  const publicCity = createCity()
  function publishOnlineCount() {
    io.to('walkers').emit('onlineCount', publicCity.guests.size)
  }
  // Lobbies occupy no city. Choose the city when the host starts, then resolve it
  // from the current room on every event, even after a live invitation switch.
  const exclusiveCities = new Map<Room, ReturnType<typeof createCity>>()
  function cityFor(room: Room) {
    if (!room.exclusive) return publicCity
    let city = exclusiveCities.get(room)
    if (!city) {
      city = createCity()
      exclusiveCities.set(room, city)
    }
    return city
  }
  function enterCity(guest: Guest) {
    const city = cityFor(guest.room)
    city.guests.set(guest.player.id, guest)
    if (city === publicCity) io.sockets.sockets.get(guest.player.id)?.join('walkers')
  }
  function refreshCity(room: Room) {
    const city = cityFor(room)
    if (city === publicCity) publishOnlineCount()
    city.nearby()
    city.fleetChanged()
  }
  function globalChat() {
    return io.to('walkers')
  }
  const reconnects = new Map<string, { token: string; code: string }>()
  let restarting = false
  function canSee(a: Guest, b: Guest) {
    if (a.room.lobby || b.room.lobby) return false
    return a.room === b.room || inStreetView(a.player, b.player)
  }
  function sync(room: Room) {
    io.to(room.code).emit('room', room)
  }
  function addMember(room: Room, player: Player, inviter?: Player) {
    // A new teammate must never inherit an earlier conversation or a pending answer.
    pip.endSession(room)
    if (inviter && room.startNearby) {
      delete room.startNearby
      // The host stays in this walk. Route their existing mic state to Team.
      const switching = inviter.voice && inviter.voiceScope === 'nearby'
      inviter.voiceScope = 'team'
      const notice = switching ? ' joined. Switched to Team voice.' : ' joined your walk.'
      io.to(inviter.id).emit('notice', player.name + notice)
    }
    room.members.push(player)
  }
  function updateRange(walkers: Guest[], moving?: Guest[]) {
    for (const g of walkers) {
      // A stationary walker only needs to recheck the moving walker or punt crew.
      // Rebuild on membership changes so disconnected players drop out.
      const candidates = moving && !moving.includes(g) ? moving : walkers
      const previous = g.inRange
      const range = moving && previous ? previous : new Set<Guest>()
      let changed = !previous
      for (const other of candidates) {
        if (g === other) continue
        if (poseDistance(g.player, other.player) < voiceRadius) {
          if (!previous?.has(other)) changed = true
          range.add(other)
        } else if (range.delete(other)) changed = true
      }
      if (changed || previous?.size !== range.size) {
        g.inRange = range
        io.to(g.player.id).emit(
          'walkersInRange',
          Array.from(range, ({ player: { id, name, playerId, coat } }) => ({ id, name, playerId, coat }))
        )
      } else if (moving) continue

      // Older clients still show how many nearby walkers could hear them.
      if (!g.player.voice || g.player.voiceScope === 'team') {
        g.listeners = undefined
        continue
      }
      let count = 0
      for (const other of range) if (canShareVoice(g, other)) count++
      if (g.listeners !== count) io.to(g.player.id).emit('nearbyListeners', count)
      g.listeners = count
    }
  }
  function updateVoice(walkers: Guest[], moving?: Guest[]) {
    if (moving && !moving.some((g) => g.player.voice)) return
    const active = walkers.filter((g) => g.player.voice)
    const speakers = active.filter((g) => g.microphone)
    if (moving && !speakers.length) return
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
  // Each exclusive team has its own occupants and punt fleet.
  function createCity() {
    const guests = new Map<string, Guest>()
    const fleet = hireFleet(fleetChanged)
    function fleetChanged() {
      for (const { room, player } of guests.values())
        if (!room.lobby) io.to(player.id).emit('fleet', fleet.snapshot(room, player))
    }
    function nearby(moved?: Guest, crew?: Set<Player>) {
      const commons = [...guests.values()].filter((g) => !g.room.lobby)
      const moving = moved && (crew ? commons.filter((g) => crew.has(g.player)) : [moved])
      updateRange(commons, moving)
      updateVoice(commons, moving)
      for (const g of commons) {
        // A walker can cross the sight line without either area changing.
        // During ordinary movement refresh the roster only on entry or exit.
        if (!moving) g.visible.clear()
        const candidates = moving && !moving.includes(g) ? moving : commons
        let changed = !moving
        let crewChanged = false
        for (const other of candidates) {
          if (g.room === other.room) continue
          const visible = inStreetView(g.player, other.player)
          if (visible === g.visible.has(other)) continue
          if (visible) g.visible.add(other)
          else g.visible.delete(other)
          changed = true
          if (other.player.punt) crewChanged = true
        }
        if (!changed) continue
        io.to(g.player.id).emit(
          'nearby',
          Array.from(g.visible, ({ player }) => (player.pip ? { ...player, pip: undefined } : player))
        )
        if (moving && crewChanged) io.to(g.player.id).emit('fleet', fleet.snapshot(g.room, g.player))
      }
    }
    function audience(g: Guest, scope: 'view' | 'area' = 'view') {
      const ids = [g.room.code]
      for (const other of guests.values()) {
        if (other.room === g.room || !canSee(g, other)) continue
        if (scope === 'view' || other.player.zone === g.player.zone) ids.push(other.player.id)
      }
      return io.to(ids)
    }
    return { guests, fleet, fleetChanged, nearby, audience }
  }

  app.use(express.json({ limit: '8kb' }))
  const presence = friendPresence(io, db.friends)
  const session = accounts(app, db, auth, presence.endSession)
  const invites = teamInvitations(presence.changed, auth?.now)
  friendRoutes(app, db.friends, session.lookup, presence, invites, (code) => rooms.get(code))
  // Resolve the deployment symlink on each request, even if Node is still
  // running from an older release. Lazy imports from open tabs may use old hashes.
  app.use(express.static(web?.current ?? fileURLToPath(new URL('../../client/dist', import.meta.url))))
  if (web?.previous) app.use('/assets', express.static(join(web.previous, 'assets'), { index: false }))

  // Allow clients to probe for the optional Blender export without an error on a procedural install.
  app.head('/models/cambridge.glb', (_, res) => res.sendStatus(204))
  io.on('connection', (socket) => {
    const account = session.lookup(socket.handshake.auth?.session)
    // A retired private client must refresh before it can publish presence.
    if (account && socket.handshake.auth?.introvert !== true) presence.subscribe(socket, account.playerId)
    socket.on('join', (options, done) => {
      if (typeof done !== 'function') return
      if (restarting) return done({ error: 'CamWalk is restarting. Please try again in a few seconds.' })
      const name = clean(options?.name, 20)
      if (!name || joined.has(socket.id)) return done({ error: 'Please enter your name.' })
      // Never fall back to public play on an old or mismatched connection.
      if (
        'public' in options ||
        socket.handshake.auth?.introvert !== undefined ||
        (options.team !== undefined &&
          options.team !== 'invite' &&
          options.team !== 'solo' &&
          options.team !== 'exclusive')
      )
        return done({ error: 'Refresh CamWalk to choose a walk.' })
      // A tab can reconnect with an older world after a deployment. Keep
      // incompatible positions out of the walk before reserving a place.
      if (socket.handshake.auth?.poseVersion !== poseVersion)
        return done({ error: 'Refresh CamWalk to load the updated city before joining.' })
      const signedIn = session.lookup(socket.handshake.auth?.session)
      // A last walker reconnecting privately must never fall back to a shared city.
      const exclusive = options.team === 'exclusive'
      if (exclusive && (options.room != null || options.invitation != null || options.invitePlayerId != null))
        return done({ error: 'Start an exclusive walk from the lobby.' })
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
      const solo = !invited && options.team === 'solo'
      const team = invited || options.team ? 'invite' : undefined
      const playerId = team ? signedIn?.playerId : undefined
      if (solo && !playerId) return done({ error: 'Sign in again to explore solo.' })
      if (team && !playerId) return done({ error: 'Sign in to join a team.' })
      const existing = playerId && [...joined.values()].find((g) => g.player.playerId === playerId)
      if (existing) return done({ error: 'You already have a walk open. Leave that walk first.' })
      // Inviting from the home screen always creates a new lobby.
      const target = options.invitePlayerId
      if (
        target != null &&
        (invited ||
          options.team !== 'invite' ||
          !playerId ||
          typeof target !== 'string' ||
          target.length !== 9 ||
          !db.friends.isFriend(playerId, target))
      )
        return done({ error: 'Add this player as a friend before inviting them.' })
      let room: Room = invited ?? {
        code: randomBytes(16).toString('hex').toUpperCase(),
        team,
        exclusive: exclusive || undefined,
        startNearby: solo || undefined,
        lobby: team && !solo && !exclusive ? { chat: [] } : undefined,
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
      // Separate arrivals without changing their room slot or avatar.
      if (!invited && !room.lobby && wanted === 'parade') {
        const street = [...cityFor(room).guests.values()]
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
        zone: area(start.x, start.z),
        voice: false,
        voiceScope: team && !solo ? 'team' : 'nearby',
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
      const guest: Guest = { room, player, token: randomUUID(), visible: new Set() }
      joined.set(socket.id, guest)
      socket.join(code)
      rooms.set(code, room)
      if (team) invites.roomChanged(room)
      if (!room.lobby) enterCity(guest)
      done({
        room,
        token: guest.token,
        invitedName: target ? db.friends.find(target)?.name : undefined,
        meet: inviter?.id,
      })
      sync(room)
      if (!room.lobby) refreshCity(room)
      // Check the current room when handling each event. A single polling batch can
      // include a join or a switch to a lobby followed by movement from the old walk.
      function onWalk<E extends keyof ClientEvents>(
        event: E,
        handle: (...args: Parameters<ClientEvents[E]>) => void
      ) {
        const dispatch = (...args: Parameters<ClientEvents[E]>) => {
          if (!room.lobby) return handle(...args)
          const ack: unknown = args.at(-1)
          if (typeof ack === 'function') ack(event === 'orderFood' ? 'unavailable' : false)
        }
        socket.on<keyof ClientEvents>(event, dispatch as ClientEvents[E])
      }
      function startWalk(exclusive: boolean, ack: (started: boolean) => void) {
        if (typeof ack !== 'function') return
        if (!room.lobby || room.members[0] !== player || restarting) return ack(false)
        delete room.lobby
        if (exclusive) room.exclusive = true
        for (const member of room.members) enterCity(joined.get(member.id)!)
        invites.roomChanged(room)
        sync(room)
        refreshCity(room)
        ack(true)
      }
      socket.on('startWalk', (ack) => startWalk(false, ack))
      socket.on('startExclusiveWalk', (ack) => startWalk(true, ack))
      onWalk('follow', (id, done) => {
        if (!id) {
          guest.following = undefined
          return
        }
        if (typeof done !== 'function') return
        const { guests } = cityFor(room)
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
      onWalk('fleet', () => socket.emit('fleet', cityFor(room).fleet.snapshot(room, player)))
      // Keep one mark per walker in the room so it also reaches a map
      // opened later. A new mark replaces the old one and its timer.
      let pingTimer: NodeJS.Timeout | undefined
      let nextPing = 0
      function clearPing() {
        clearTimeout(pingTimer)
        pingTimer = undefined
        if (room.pings) room.pings = room.pings.filter((ping) => ping.by !== player.id)
      }
      onWalk('mapPing', (code, x, z) => {
        if (!room.team || room.members.length < 2 || room.code !== code) return
        const now = auth?.now?.() ?? Date.now()
        if (now < nextPing || !Number.isFinite(x) || !Number.isFinite(z) || !withinCity(x, z)) return
        nextPing = now + 350
        clearPing()
        room.pings ??= []
        room.pings.push({ by: player.id, at: now, x, z })
        sync(room)
        pingTimer = setTimeout(() => {
          clearPing()
          sync(room)
        }, 60_000).unref()
      })
      // A lift is cosmetic. Only a validated move can announce the arrival.
      // Use the walker's current audience and pose at each end of the jump.
      let lift: NodeJS.Timeout | undefined
      let nextLift = 0
      function signalTeleport(phase: TeleportPhase) {
        const { x, y, z, yaw, pitch, bodyYaw } = player
        cityFor(room)
          .audience(guest)
          .except(socket.id)
          .emit('teleport', socket.id, phase, { x, y, z, yaw, pitch, bodyYaw })
      }
      function startLift() {
        const now = auth?.now?.() ?? Date.now()
        if (lift || now < nextLift) return false
        clearRizz()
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
      onWalk('teleport', (rising) => {
        if (rising === false) finishLift()
        if (rising === true && startLift()) lift = setTimeout(finishLift, 2500).unref()
      })
      let nextBlink = 0
      function correctPose() {
        clearRizz()
        socket.emit('warp', player)
      }
      onWalk('move', (pos, teleport, aboardWith) => {
        if (!pos || ![pos.x, pos.y, pos.z, pos.yaw, pos.pitch].every(Number.isFinite)) return finishLift()
        const { bodyYaw } = pos
        if (bodyYaw !== undefined && !Number.isFinite(bodyYaw)) return finishLift()
        if (teleport === 'blink') {
          const now = auth?.now?.() ?? Date.now()
          if (now < nextBlink || lift || pos.seated || pos.punt || !inBlinkRange(player, pos)) {
            finishLift()
            correctPose()
            return
          }
          nextBlink = now + blinkCooldownMs - castGraceMs
        }
        const [x, z] = insetCityPoint(pos.x, pos.z)
        const point: Pose = {
          x,
          y: clamp(pos.y, -1, 64),
          z,
          yaw: Math.atan2(Math.sin(pos.yaw), Math.cos(pos.yaw)),
          bodyYaw: bodyYaw === undefined ? undefined : Math.atan2(Math.sin(bodyYaw), Math.cos(bodyYaw)),
          pitch: clamp(pos.pitch, -1.5, 1.5),
          seated: pos.seated === true,
          punt: pos.punt || undefined,
        }
        const { guests, fleet, nearby, audience, fleetChanged } = cityFor(room)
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
          correctPose()
          socket.emit('notice', 'Someone is sitting here. Try the other chair.')
          return
        }
        const previous = player.punt
        const change =
          teleport === true && (point.punt || aboardWith !== undefined)
            ? fleet.meet(player, point, room.team ? room.members.find((m) => m.id === aboardWith) : undefined)
            : fleet.move(player, point)
        if (typeof change === 'string') {
          finishLift()
          socket.emit('fleet', fleet.snapshot(room, player))
          correctPose()
          socket.emit('notice', change)
          return
        }
        // Bow and stern can straddle the social boundary by Queens'.
        const region = point.punt ? area(point.punt.x, point.punt.z) : area(point.x, point.z)
        const crossed = region !== player.zone
        // Older clients and instant moves have no advance signal. Send both
        // cues in order, before a zone change removes or mounts the avatar.
        const landed =
          teleport === true && poseDistance(point, player) >= teleportDistance && (!!lift || startLift())
        if (teleport === true || crossed || change) finishLift(landed)
        Object.assign(player, point, { zone: region })
        if (teleport === true || teleport === 'blink' || point.punt || point.seated) clearRizz()
        // An active cast has a fixed impact point. Buffered casts must
        // still be in front of the walker when their wind-up begins.
        for (let i = rizzQueue.length - 1; i > 0; i--)
          if (!aimedAt(player, rizzQueue[i])) rizzQueue.splice(i, 1)
        if (landed) signalTeleport('fall')
        if (crossed || !!previous !== !!point.punt) {
          const groups = new Set([room])
          for (const other of fleet.riders(player) ?? []) groups.add(guests.get(other.id)!.room)
          for (const group of groups) sync(group)
          nearby()
        } else nearby(guest, previous?.control ? fleet.riders(player) : undefined)
        if (change || (crossed && !!point.punt)) fleetChanged()
        else if (crossed) socket.emit('fleet', fleet.snapshot(room, player))
        const peers = audience(guest).except(socket.id)
        if (teleport === true || teleport === 'blink') peers.emit('moved', socket.id, point, teleport)
        else peers.emit('moved', socket.id, point)
      })
      // Tips are brief gestures. Use the last accepted pose and the same
      // audience as a dropped snack, without changing the carried item.
      let nextTip = 0
      onWalk('tip', () => {
        const now = auth?.now?.() ?? Date.now()
        if (now < nextTip || !canTipSax(player)) return
        nextTip = now + tipCooldownMs
        const { x, y, z, yaw, pitch, bodyYaw } = player
        cityFor(room).audience(guest).emit('tipped', socket.id, { x, y, z, yaw, pitch, bodyYaw })
      })
      const nextRizz = { z: 0, x: 0, c: 0 }
      // The head is winding up. At most one entry per key, including
      // the head, even if successive commands arrive in one packet.
      const rizzQueue: RizzCast[] = []
      let rizzTimer: NodeJS.Timeout | undefined
      function clearRizz() {
        clearTimeout(rizzTimer)
        rizzTimer = undefined
        rizzQueue.length = 0
      }
      onWalk('clearRizzQueue', () => {
        // A new movement order replaces the buffered keys, leaving the
        // current wind-up and its original impact time intact.
        rizzQueue.splice(1)
      })
      onWalk('rizz', (key, at) => {
        if (typeof key !== 'string' || !Object.hasOwn(rizzRange, key)) return
        const now = auth?.now?.() ?? Date.now()
        if (now < nextRizz[key] || lift || player.seated || player.punt) return
        if (rizzQueue.some((cast) => cast.key === key)) return
        if (!at || ![at.x, at.y, at.z].every(Number.isFinite)) return
        const { x, y, z } = at
        const cast = { key, centre: { x, y, z } }
        if (!aimedAt(player, cast) || !withinCity(x, z)) return
        rizzQueue.push(cast)
        if (!rizzTimer) windUp()
      })
      function windUp() {
        const { audience, guests } = cityFor(room)
        audience(guest).emit('effect', player.id, 'rizz')
        rizzTimer = setTimeout(() => {
          rizzTimer = undefined
          const { key, centre } = rizzQueue.shift()!
          nextRizz[key] = (auth?.now?.() ?? Date.now()) + rizzCooldownMs
          // The circle stays put during the wind-up. Walkers can step in or
          // out, and a teammate in another area may see a different crowd.
          const viewers = [...guests.values()].filter((g) => canSee(guest, g))
          const hit = viewers.filter((g) => g !== guest && poseDistance(g.player, centre) <= 1.25)
          for (const viewer of viewers) {
            const ids = hit.filter((g) => canSee(viewer, g)).map((g) => g.player.id)
            io.to(viewer.player.id).emit('rizz', centre, ids, player.id)
          }
          // Announcements must stay in the same city as the gesture.
          if (hit.length)
            (room.exclusive ? io.to(room.code) : globalChat()).emit('chat', {
              id: randomUUID(),
              scope: room.exclusive ? 'team' : 'global',
              kind: 'rizz',
              by: player.id,
              name: player.name,
              text: 'rizzed ' + walkerNames.format(hit.map((g) => g.player.name)),
            })
          if (rizzQueue.length) windUp()
        }, rizzImpactMs).unref()
      }
      let nextBite = 0
      onWalk('orderFood', (stallId, dishId, done) => {
        if (typeof done !== 'function') return
        // Take only menu IDs from the client. Use the walker's accepted pose
        // in case they moved away after opening the menu.
        const item = marketItem(stallId, dishId)
        if (!item) return done('unavailable')
        if (!canOrderMarket(player, stallId)) return done('too-far')
        if (player.item) return done('hands-full')
        player.item = item
        nextBite = 0
        const city = cityFor(room)
        city.audience(guest).emit('servedFood', stallId, player.id)
        sync(room)
        city.nearby()
        done('served')
      })
      onWalk('drop', () => {
        if (!player.item) return
        const { item, x, y, z, yaw, pitch, bodyYaw } = player
        delete player.item
        const city = cityFor(room)
        city.audience(guest).emit('dropped', randomUUID(), item, { x, y, z, yaw: bodyYaw ?? yaw, pitch })
        sync(room)
        city.nearby()
      })
      onWalk('voice', (active, scope, microphone) => {
        if (room.exclusive && room.members.length === 1) return
        player.voice = active === true
        // Legacy clients joined only after acquiring a microphone.
        guest.microphone = player.voice && (microphone === undefined || microphone === true)
        player.voiceScope = room.exclusive || (room.team && scope !== 'nearby') ? 'team' : 'nearby'
        pip.voiceChanged(player.id)
        guest.links = undefined
        sync(room)
        cityFor(room).nearby()
      })
      onWalk('signal', (id, data) => {
        const other = cityFor(room).guests.get(id)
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
      onWalk('chat', (value) => {
        // Older tabs send bare strings. Never expand their original audience.
        const legacy = typeof value === 'string'
        if (!legacy && value?.roomCode !== room.code) return
        const text = clean(legacy ? value : value.text, 280)
        if (!text) return
        const scope = legacy ? 'global' : value.scope
        if (room.exclusive && scope !== 'team') return
        const { audience } = cityFor(room)
        if (scope !== 'global' && (scope !== 'team' || !room.team)) return
        const peers = legacy ? audience(guest, 'area') : scope === 'team' ? io.to(room.code) : globalChat()
        peers.emit('chat', { id: randomUUID(), by: player.id, text, name, scope })
      })
      pip.connect(socket, guest)
      onWalk('sip', () => {
        const item = player.item
        if (!item) return
        if (item.servings !== undefined) {
          const now = auth?.now?.() ?? Date.now()
          if (!item.servings || now < nextBite) return
          nextBite = now + 1200
          item.servings--
          sync(room)
          cityFor(room).nearby()
          // Keep the prop in hand until the final bite animation finishes.
          if (!item.servings) {
            setTimeout(() => {
              if (player.item !== item || !joined.has(player.id)) return
              delete player.item
              sync(room)
              if (!room.lobby) cityFor(room).nearby()
            }, 1150).unref()
          }
        }
        cityFor(room).audience(guest).emit('effect', player.id, 'sip')
      })
      function leaveRoom(reason?: string, keepCity = false) {
        pip.endSession(room)
        finishLift()
        clearRizz()
        clearPing()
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
        if (room.team) invites.roomChanged(room)
        if (room.exclusive && room.members.length === 1) {
          // Release the last walker's voice links before another invitation can be accepted.
          const last = joined.get(room.members[0].id)!
          last.player.voice = false
          last.microphone = false
          last.links = undefined
          io.to(last.player.id).emit('voiceLinks', 'team', [])
        }
        if (!room.lobby && !keepCity) {
          const city = cityFor(room)
          city.fleet.leave(player)
          city.guests.delete(player.id)
          if (city === publicCity) socket.leave('walkers')
          if (room.exclusive && !room.members.length) {
            city.fleet.close()
            exclusiveCities.delete(room)
          } else refreshCity(room)
        }
        if (!room.members.length) rooms.delete(room.code)
        else sync(room)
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
        const keepCity = !room.lobby && !next.lobby && !room.exclusive && !next.exclusive
        socket.leave(room.code)
        leaveRoom(undefined, keepCity)
        room = next
        guest.room = room
        guest.following = undefined
        guest.links = undefined
        guest.microphone = false
        player.voice = false
        player.voiceScope = 'team'
        player.slot = freeSlot(room)
        if (!keepCity) {
          guest.visible.clear()
          guest.inRange = undefined
          guest.listeners = undefined
          Object.assign(player, spawn('parade', player.slot))
          delete player.punt
          player.seated = false
          player.zone = 'parade'
          player.bodyYaw = player.yaw
          socket.emit('warp', player)
        }
        addMember(room, player, host)
        socket.join(room.code)
        if (!room.lobby && !keepCity) enterCity(guest)
        invites.roomChanged(room)
        ack({ room, token: guest.token, meet: room.lobby ? undefined : host.id })
        sync(room)
        if (!room.lobby) refreshCity(room)
      })
      socket.on('disconnect', (reason) => {
        joined.delete(player.id)
        leaveRoom(reason)
      })
    })
  })
  return {
    http,
    warnBeforeRestart(seconds: number) {
      if (!joined.size) return false
      restarting = true
      io.emit('notice', `CamWalk restarts in ${seconds} seconds. Please rejoin after the update.`)
      return true
    },
    close: async () => {
      invites.close()
      session.close()
      await io.close()
      publicCity.fleet.close()
      presence.close()
      db.close()
    },
  }
}
