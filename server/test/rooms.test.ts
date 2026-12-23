import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { join as joinPath } from 'node:path'
import { tmpdir } from 'node:os'
import { test, type TestContext } from 'node:test'
import { io, type Socket } from 'socket.io-client'
import {
  blinkCooldownMs,
  blinkRange,
  camDeckHeight,
  cityBoundary,
  coats,
  poseVersion,
  rizzCooldownMs,
  rizzImpactMs,
  rizzRange,
  spawn,
  teleportDistance,
  terrainHeight,
  withinCity,
  type Chat,
  type ClientEvents,
  type MapPing,
  type NearbyWalker,
  type ServerEvents,
  type Zone,
} from '@camwalk/shared'
import { createWorld } from '../src/world'
import { inviteFriend, sendInvite, social } from './teamFixtures'
import { volumeAt } from '../../client/src/VoiceRoom'

type Visitor = Socket<ServerEvents, ClientEvents>

// Filter repeated snapshots by content so the assertions do not depend on packet timing.
function next<E extends keyof ServerEvents>(
  socket: Visitor,
  event: E,
  accept: (...args: Parameters<ServerEvents[E]>) => boolean = () => true
) {
  return new Promise<Parameters<ServerEvents[E]>>((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.offAny(receive)
      reject(new Error(`Timed out waiting for ${event}`))
    }, 3000)
    function receive(name: string, ...args: Parameters<ServerEvents[E]>) {
      if (name !== event || !accept(...args)) return
      clearTimeout(timer)
      socket.offAny(receive)
      resolve(args)
    }
    socket.onAny(receive)
  })
}

const inbox = new Map<string, string>()
async function setup(t: TestContext, filename = ':memory:', now = Date.now) {
  const world = createWorld(filename, undefined, {
    now,
    sendCode: async (email, code) => {
      inbox.set(email, code)
    },
  })
  const clients: Visitor[] = []
  t.after(async () => {
    for (const client of clients) client.disconnect()
    await world.close()
  })
  world.http.listen(0, '127.0.0.1')
  await once(world.http, 'listening')
  const address = world.http.address()
  assert(address && typeof address !== 'string')
  const url = 'http://127.0.0.1:' + address.port
  function connect(session?: string, coordinates: { poseVersion?: number } = { poseVersion }): Visitor {
    const client: Visitor = io(url, {
      auth: { session, ...coordinates },
      reconnection: false,
      transports: ['websocket'],
      ackTimeout: 3000,
    })
    clients.push(client)
    return client
  }
  async function join(name: string, zone?: Zone) {
    const socket = connect()
    const welcome = await socket.emitWithAck('join', {
      name,
      coat: coats.Moss,
      zone,
    })
    if ('error' in welcome) assert.fail(welcome.error)
    return { ...welcome, socket }
  }
  async function pair() {
    const ada = await account(url, 'Ada')
    const charles = await account(url, 'Charles')
    async function member(name: string, token?: string, invitation?: string) {
      const socket = connect(token)
      const welcome = await socket.emitWithAck('join', { ...teamProfile, name, invitation })
      if ('error' in welcome) assert.fail(welcome.error)
      return { ...welcome, socket }
    }
    const a = await member('Ada', ada.token)
    const invitation = await inviteFriend(url, ada, charles, a.room.code)
    const b = await member('Charles', charles.token, invitation)
    await startTeam(a.socket, b.socket)
    return { a, b }
  }
  return { join, pair, connect, url, world }
}

async function localStory(socket: Visitor, id: string) {
  const reply = next(socket, 'pipUpdate', (visit, update) => visit === id && update.kind === 'answer')
  socket.emit('pipTurn', id, { kind: 'story' })
  const [, answer] = await reply
  assert(answer.kind === 'answer')
  return answer.text
}

test('an idle restart skips the wait, an active one warns players and pauses admissions', async (t) => {
  const { join, connect, world } = await setup(t)
  assert.equal(world.warnBeforeRestart(20), false)
  const player = await join('Ada')
  const notice = next(player.socket, 'notice')
  assert.equal(world.warnBeforeRestart(20), true)
  assert.match((await notice)[0], /20 seconds/)
  assert.equal(player.socket.connected, true)
  const reply = await connect().emitWithAck('join', { name: 'Grace', coat: coats.Moss })
  assert.ok('error' in reply && reply.error.includes('restarting'))
})

test('a team syncs position and chat, and refuses admission by room code', async (t) => {
  const { pair, connect } = await setup(t)
  const { a, b } = await pair()
  assert.equal(b.room.members.length, 2)
  assert.deepEqual(
    b.room.members.map(({ zone, x, y, z, yaw, pitch }) => [zone, x, y, z, yaw, pitch]),
    [
      ['parade', 5.45, terrainHeight(5.45, -10), -10, 0.16, -0.025],
      ['parade', 7.15, terrainHeight(7.15, -13.55), -13.55, 2.72, 0],
    ]
  )
  assert.notEqual(a.token, b.token)
  const extra = await connect().emitWithAck('join', {
    room: a.room.code,
    name: 'Edith',
    coat: coats.Rose,
  })
  assert('error' in extra)
  const position = { x: 1, y: terrainHeight(1, 3) + 0.6, z: 3, yaw: 0, pitch: 0.22, seated: false }
  const moved = next(b.socket, 'moved')
  a.socket.emit('move', position)
  assert.deepEqual(await moved, [a.socket.id, position])
  const turned = next(b.socket, 'moved')
  a.socket.emit('move', { ...position, bodyYaw: Infinity })
  a.socket.emit('move', { ...position, bodyYaw: (5 * Math.PI) / 2 })
  const [, reported] = await turned
  assert.ok(reported.bodyYaw !== undefined && Math.abs(reported.bodyYaw - Math.PI / 2) < 1e-6)
  assert.equal(reported.yaw, position.yaw)
  const message = next(a.socket, 'chat', (m) => m.text === 'Hello Ada')
  b.socket.emit('chat', 'Hello Ada')
  assert.equal((await message)[0].name, 'Charles')
})

test('map pings are team-only, bounded, replaceable and expire one minute after the latest click', async (t) => {
  let now = Date.now()
  const { join, pair } = await setup(t, ':memory:', () => now)
  const { a, b } = await pair()
  const guest = await join('Visitor')
  const code = a.room.code
  const events: MapPing[][] = []
  const outside: MapPing[][] = []
  b.socket.on('room', (room) => events.push(room.pings ?? []))
  guest.socket.on('room', (room) => outside.push(room.pings ?? []))
  const flush = async () => {
    for (const client of [a, b, guest]) await client.socket.emitWithAck('follow', 'nobody')
    return events.splice(0)
  }
  await flush()
  outside.length = 0
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const advance = (ms: number) => {
    now += ms
    t.mock.timers.tick(ms)
  }
  guest.socket.emit('mapPing', code, 0, 0)
  guest.socket.emit('mapPing', guest.room.code, 0, 0)
  a.socket.emit('mapPing', 'previous room', 0, 0)
  a.socket.emit('mapPing', code, NaN, 0)
  a.socket.emit('mapPing', code, 1e6, 1e6)
  assert.deepEqual(await flush(), [])
  const first = { by: a.socket.id!, at: now, x: 14.2, z: -60 }
  a.socket.emit('mapPing', code, first.x, first.z)
  a.socket.emit('mapPing', code, 2, 3)
  assert.deepEqual(await flush(), [[first]])
  const second = { by: b.socket.id!, at: now, x: 2369, z: 801 }
  b.socket.emit('mapPing', code, second.x, second.z)
  assert.deepEqual(await flush(), [[first, second]])
  advance(5000)
  const latest = { ...first, at: now, x: -100 }
  a.socket.emit('mapPing', code, latest.x, latest.z)
  assert.deepEqual(await flush(), [[second, latest]])
  advance(55_000)
  assert.deepEqual(await flush(), [[latest]])
  advance(5000)
  assert.deepEqual(await flush(), [[]])
  t.mock.timers.reset()
  a.socket.emit('mapPing', code, first.x, first.z)
  assert.deepEqual(await flush(), [[{ ...first, at: now }]])
  const left = next(b.socket, 'room', (room) => room.members.length === 1)
  a.socket.disconnect()
  assert.deepEqual((await left)[0].pings, [])
  assert.deepEqual(outside, [])
})

test('guest rooms never accept a room code, even when the original guest is present', async (t) => {
  const { join, connect } = await setup(t)
  const a = await join('Ada')
  const code = a.room.code
  const blocked = await connect().emitWithAck('join', {
    name: 'Charles',
    coat: coats.Moss,
    room: code,
  })
  assert('error' in blocked)
  const observer = await join('Edith')
  const empty = next(observer.socket, 'nearby', (players) => players.length === 0)
  a.socket.disconnect()
  await empty
  const stale = await connect().emitWithAck('join', { name: 'Ada', coat: coats.Moss, room: code })
  assert('error' in stale)
  assert.match(stale.error, /expired/)
})

test('visitors cross city districts at the same coordinates and Pip follows their area', async (t) => {
  const { pair } = await setup(t)
  const { a, b } = await pair()
  const visit = await a.socket.emitWithAck('pipOpen')
  assert.ok(visit)
  const warps: unknown[] = []
  a.socket.on('warp', (p) => warps.push(p))
  for (const [zone, x, z, pattern] of [
    ['trumpington', 4, 69, /Trumpington|Parade/],
    ['court', 78, 246, /Pembroke/],
    ['river', -130, 232, /River Cam/],
    ['market', 90, -131, /Market/],
    ['parade', 5, -0.5, /King’s Parade/],
    ['centre', 163, -344, /Sidney Sussex/],
    ['west', -1888, -675, /West Cambridge/],
    ['northwest', -2086.2, -1586.9, /Eddington/],
    ['north', 369, -889.5, /Jesus Green/],
    ['east', 1778, -953, /Museum of Technology/],
    ['south', 1334, 1076, /Railway Station/],
    ['southeast', 2369, 801, /Romsey/],
    ['museum', 164.08, 400.99, /Fitzwilliam/],
  ] as const) {
    const move = next(b.socket, 'moved')
    const entered = next(a.socket, 'room', (r) => r.members[0].zone === zone)
    const p = { x, y: terrainHeight(x, z) + 0.02, z, yaw: 0, pitch: 0.01, seated: false }
    a.socket.emit('move', p)
    assert.deepEqual(await move, [a.socket.id, p])
    await entered
    assert.match(await localStory(a.socket, visit.id), pattern)
  }
  assert.deepEqual(warps, [])
})
test('non-finite coordinates are ignored and extreme inputs stay on the metre grid', async (t) => {
  const { pair } = await setup(t)
  const { a, b } = await pair()
  const moved = next(b.socket, 'moved')
  const position = { ...spawn('parade', 0), x: 1e10, z: -1e10, yaw: 0 }
  a.socket.emit('move', { ...position, x: Number.NaN })
  a.socket.emit('move', position)
  const [id, clipped] = await moved
  assert.equal(id, a.socket.id)
  assert.ok(withinCity(clipped.x, clipped.z))
  // At this distance the nearest edge is the furthest extent northeast.
  const northeast = Math.max(...cityBoundary.map(([x, z]) => x - z))
  assert.ok(Math.abs(clipped.x - clipped.z - northeast) < 0.001)
  const east = next(b.socket, 'moved')
  const atPostOffice = { ...position, x: 370, z: -30 }
  a.socket.emit('move', atPostOffice)
  assert.deepEqual(await east, [a.socket.id, atPostOffice])
  const romsey = next(b.socket, 'moved')
  const atMosque = { ...position, x: 2369, z: 801 }
  a.socket.emit('move', atMosque, true)
  const [sender, marker] = await romsey
  assert.equal(sender, a.socket.id)
  assert.deepEqual(marker, atMosque)
})

test('online count includes public walkers across zones only after leaving the lobby', async (t) => {
  const { connect, join, url } = await setup(t)
  const idle = connect()
  const idleCounts: number[] = []
  idle.on('onlineCount', (count) => idleCounts.push(count))
  assert('error' in (await idle.emitWithAck('join', teamProfile)))

  const viewer = connect()
  const counts: number[] = []
  viewer.on('onlineCount', (count) => counts.push(count))
  await viewer.emitWithAck('join', { name: 'Ada', coat: coats.Moss })
  const market = (await join('Charles', 'market')).socket
  const otherWalker = (await join('Edith')).socket
  market.emit('move', spawn('parade', 1))
  await market.emitWithAck('follow', 'nobody')

  const waiting = connect((await account(url, 'waiting')).token)
  const waitingCounts: number[] = []
  waiting.on('onlineCount', (count) => waitingCounts.push(count))
  const welcome = await waiting.emitWithAck('join', teamProfile)
  assert('room' in welcome && welcome.room.lobby)
  await viewer.emitWithAck('follow', 'nobody')
  await waiting.emitWithAck('follow', 'nobody')
  assert.deepEqual(counts, [1, 2, 3])
  assert.deepEqual(waitingCounts, [])
  const joined = next(viewer, 'onlineCount', (count) => count === 4)
  await startTeam(waiting)
  await joined
  const alone = next(viewer, 'onlineCount', (count) => count === 1)
  waiting.disconnect()
  otherWalker.disconnect()
  market.disconnect()
  await alone
  assert.deepEqual(counts, [1, 2, 3, 4, 3, 2, 1])
  assert.deepEqual(idleCounts, [])
})

test('walkers stay in sight down Senate House Hill beyond the area and voice boundaries', async (t) => {
  const { join } = await setup(t)
  const viewer = (await join('Ada')).socket
  const walker = (await join('Edith')).socket
  const seen: string[][] = []
  const reverse: string[][] = []
  const nearby: string[][] = []
  const moves: number[] = []
  const heard: string[] = []
  viewer.on('nearby', (ps) => seen.push(ps.map((p) => p.id)))
  walker.on('nearby', (ps) => reverse.push(ps.map((p) => p.id)))
  viewer.on('walkersInRange', (ps) => nearby.push(ps.map((p) => p.id)))
  viewer.on('moved', (_, p) => moves.push(p.z))
  viewer.on('chat', (message) => heard.push(message.text))
  async function move(who: Visitor, x: number, z: number) {
    who.emit('move', { ...spawn('parade', 0), x, z })
    await who.emitWithAck('follow', 'nobody')
    await (who === walker ? viewer : walker).emitWithAck('follow', 'nobody')
  }
  await move(walker, 22, -145)
  for (const [x, z, count] of [
    [22, -131, 1],
    [21, -124, 1],
    [19, -114, 0],
  ]) {
    await move(viewer, x, z)
    assert.deepEqual(seen.at(-1), [walker.id])
    assert.deepEqual(reverse.at(-1), [viewer.id])
    assert.equal(nearby.at(-1)?.length, count)
  }
  // Neither walker changes area again. Only crossing the view radius should
  // refresh their rosters. Legacy area chat must keep its narrower audience.
  seen.length = reverse.length = moves.length = 0
  walker.emit('chat', 'Morning')
  await move(walker, 22, -146)
  await move(viewer, 22, -30)
  assert.deepEqual(heard, [])
  assert.deepEqual(seen, [])
  await move(viewer, 22, -20)
  await move(walker, 22, -147)
  await move(walker, 22, -136)
  assert.deepEqual(seen, [[], [walker.id]])
  assert.deepEqual(reverse, [[], [viewer.id]])
  assert.deepEqual(moves, [-146, -136])

  // A longer view entirely within the centre still works.
  await move(viewer, 22, -140)
  await move(walker, 22, -282)
  assert.deepEqual(seen.at(-1), [walker.id])
  assert.equal(moves.at(-1), -282)
})

test('walkers in range follow distance across zones even with voice off and equal-size swaps', async (t) => {
  const { connect, join } = await setup(t)
  const viewer = connect()
  const rosters: NearbyWalker[][] = []
  viewer.on('walkersInRange', (walkers) => rosters.push(walkers))
  await viewer.emitWithAck('join', { name: 'Ada', coat: coats.Honey })
  const near = (await join('Charles')).socket
  const far = (await join('Edith', 'market')).socket
  const origin = { ...spawn('parade', 0), x: 29 }
  // Exactly 25 m from the origin, across the area boundary.
  far.emit('move', { ...origin, x: 53, y: origin.y + 7 })
  await far.emitWithAck('follow', 'nobody')
  viewer.emit('move', origin)
  viewer.emit('voice', true, 'nearby', true)
  viewer.emit('move', { ...origin, yaw: 1 })
  viewer.emit('voice', false)
  viewer.emit('move', { ...origin, x: 31 }, true)
  await viewer.emitWithAck('follow', 'nobody')
  assert.deepEqual(rosters, [
    [],
    [{ id: near.id, name: 'Charles', coat: coats.Moss }],
    [{ id: far.id, name: 'Edith', coat: coats.Moss }],
  ])
  const alone = next(viewer, 'walkersInRange')
  far.disconnect()
  assert.deepEqual(await alone, [[]])
})

test('clients using incompatible coordinates cannot enter the walk or affect the online count', async (t) => {
  const { connect } = await setup(t)
  const profile = { name: 'Ada', coat: coats.Moss }
  for (const client of [{}, { poseVersion: poseVersion + 1 }]) {
    const old = connect(undefined, client)
    const reply = await old.emitWithAck('join', profile)
    assert('error' in reply && /Refresh/.test(reply.error))
  }
  const current = connect()
  const count = next(current, 'onlineCount')
  const reply = await current.emitWithAck('join', profile)
  assert('room' in reply)
  assert.equal(reply.room.members[0].y, spawn('parade', 0).y)
  assert.deepEqual(await count, [1])
})

test('outdated tabs must refresh before entering the shared walk', async (t) => {
  const { connect } = await setup(t)
  const tab = connect()
  const profile = { name: 'Ada', coat: coats.Moss }
  for (const value of [false, true]) {
    const old = { ...profile, public: value }
    const reply = await tab.emitWithAck('join', old)
    assert('error' in reply && /Refresh/.test(reply.error))
  }
  const reply = await tab.emitWithAck('join', profile)
  assert('room' in reply && !('public' in reply.room.members[0]))
})

test('Global reaches each active walker once across zones while Team stays in the walk', async (t) => {
  const { pair, join, connect, url } = await setup(t)
  const { a, b } = await pair()
  const local = await join('Grace')
  const distant = await join('Edith', 'river')
  const waiting = connect((await account(url, 'waiting')).token)
  const lobby = await waiting.emitWithAck('join', teamProfile)
  assert('room' in lobby && lobby.room.lobby)
  const home = connect()
  assert('error' in (await home.emitWithAck('join', teamProfile)))
  const active = [a.socket, b.socket, local.socket, distant.socket]
  const [host, peer, nearby, river, pending, idle] = [...active, waiting, home].map((socket) => {
    const lines: Chat[] = []
    socket.on('chat', (line) => lines.push(line))
    return lines
  })
  waiting.emit('chat', { scope: 'global', roomCode: lobby.room.code, text: 'Still waiting' })
  await waiting.emitWithAck('follow', 'nobody')
  const incoming = next(a.socket, 'chat', (line) => line.text === 'Morning')
  distant.socket.emit('chat', { scope: 'global', roomCode: distant.room.code, text: '  Morning  ' })
  await incoming
  const delivered = next(distant.socket, 'chat', (line) => line.text === 'Hello')
  a.socket.emit('chat', { scope: 'team', roomCode: a.room.code, text: 'Just us' })
  a.socket.emit('chat', { scope: 'global', roomCode: a.room.code, text: 'Hello' })
  await delivered
  await Promise.all([...active, waiting].map((s) => s.emitWithAck('follow', 'nobody')))
  assert('error' in (await home.emitWithAck('join', teamProfile)))
  assert.deepEqual(
    host.map(({ scope, name, text }) => [scope, name, text]),
    [
      ['global', 'Edith', 'Morning'],
      ['team', 'Ada', 'Just us'],
      ['global', 'Ada', 'Hello'],
    ]
  )
  assert.deepEqual(peer, host)
  assert.deepEqual(nearby, [host[0], host[2]])
  assert.deepEqual(river, nearby)
  assert.deepEqual(pending, [])
  assert.deepEqual(idle, [])
})

test('invalid chat requests and guest Team sends never fall back to public delivery', async (t) => {
  const { join } = await setup(t)
  const { socket, room } = await join('Guest')
  const seen: string[] = []
  socket.on('chat', (line) => seen.push(line.text))
  for (const scope of ['team', 'unknown', undefined]) {
    const invalid = { scope, roomCode: room.code, text: 'Private' }
    socket.emit('chat', invalid as Parameters<ClientEvents['chat']>[0])
  }
  socket.emit('chat', { scope: 'global', roomCode: room.code, text: '   ' })
  const delivered = next(socket, 'chat', (line) => line.text === 'Sent')
  socket.emit('chat', { scope: 'global', roomCode: room.code, text: 'Sent' })
  await delivered
  assert.deepEqual(seen, ['Sent'])
})

test('legacy chat strings keep their original area audience, including after travel', async (t) => {
  const { join } = await setup(t)
  const a = await join('Ada')
  const b = await join('Charles')
  const c = await join('Edith', 'market')
  const parade: string[] = []
  const market: string[] = []
  b.socket.on('chat', (message) => parade.push(message.text))
  c.socket.on('chat', (message) => market.push(message.text))
  const first = next(b.socket, 'chat', (m) => m.text === 'Morning')
  a.socket.emit('chat', 'Morning')
  await first
  const gone = next(b.socket, 'nearby', (players) => !players.length)
  const arrived = next(c.socket, 'nearby', (players) => players.some((p) => p.id === a.socket.id))
  a.socket.emit('move', spawn('market', 0), true)
  await Promise.all([gone, arrived])
  const second = next(c.socket, 'chat', (m) => m.text === 'Market day')
  a.socket.emit('chat', 'Market day')
  await second
  await b.socket.emitWithAck('follow', 'nobody')
  assert.deepEqual(parade, ['Morning'])
  assert.deepEqual(market, ['Market day'])
})

test('joining from a saved indoor location takes visitors to King’s Parade', async (t) => {
  const { join } = await setup(t)
  for (const zone of ['pub', 'observatory', 'cavendish'] as const) {
    const { room } = await join('Ada', zone)
    const p = room.members[0]
    assert.equal(p.zone, 'parade')
    assert.equal(p.x, spawn('parade', 0).x)
    assert.equal(p.y, terrainHeight(p.x, p.z))
    assert.equal(p.z, spawn('parade', 0).z)
    assert.equal(room.game, null)
    assert(!('unlocked' in room))
  }
})

test('the Silver Street deck height survives arrival, a teleport and a teammate following', async (t) => {
  const { join, pair } = await setup(t)
  const visitor = (await join('Grace', 'river')).room.members[0]
  assert.equal(visitor.y, camDeckHeight(visitor.x, visitor.z))
  const { a, b } = await pair()
  const bridge = spawn('centre', 0, 'bridge')
  // The crossing is about three metres above water, independently of bare-earth DTM.
  assert.ok(bridge.y > 2.5 && bridge.y < 3.5)
  assert.equal(bridge.y, camDeckHeight(bridge.x, bridge.z))
  const landing = next(b.socket, 'teleport', (_, phase) => phase === 'fall')
  const moved = next(b.socket, 'moved')
  a.socket.emit('move', bridge, true)
  assert.equal((await landing)[2].y, bridge.y)
  assert.equal((await moved)[1].y, bridge.y)
  const following = await b.socket.emitWithAck('follow', a.socket.id!)
  assert.ok(following && following.y === bridge.y)
})

test('legacy game and ticket packets cannot start an activity or interrupt a shared walk', async (t) => {
  const { pair } = await setup(t)
  const { a, b } = await pair()
  const stale: string[] = []
  a.socket.onAny((event, ...args) => {
    if (
      event === 'ticket' ||
      event === 'game' ||
      (event === 'room' && (args[0].game || 'unlocked' in args[0] || args[0].fire))
    )
      stale.push(event)
  })
  a.socket.emit('play', 'telescope')
  const legacy = a.socket as Socket
  legacy.emit('unlock', 'pass')
  a.socket.emit('play', 'punting')
  a.socket.emit('input', { pole: true })
  a.socket.emit('end')
  a.socket.emit('play', 'cavendish_prism')
  a.socket.emit('fire', true)
  const destination = spawn('market', 0)
  const moves = next(b.socket, 'moved')
  const sync = next(a.socket, 'room', (r) => r.members[0].zone === 'market')
  a.socket.emit('move', destination)
  assert.deepEqual(await moves, [a.socket.id, destination])
  const [room] = await sync
  assert.deepEqual(stale, [])
  assert.equal(room.game, null)
  assert(!('unlocked' in room))
})

test('café chairs seat both visitors but cannot be claimed twice', async (t) => {
  const { pair } = await setup(t)
  const { a, b } = await pair()
  const chair = { x: 5.7, y: terrainHeight(5.7, 12.85), z: 12.85, yaw: 0, pitch: -0.11, seated: true }
  const first = next(b.socket, 'moved')
  a.socket.emit('move', chair)
  assert.deepEqual(await first, [a.socket.id, chair])
  const occupied = next(b.socket, 'warp')
  b.socket.emit('move', chair)
  assert.equal((await occupied)[0].seated, false)
  const second = next(a.socket, 'moved')
  const other = { ...chair, y: terrainHeight(chair.x, 10.95), z: 10.95, yaw: Math.PI }
  b.socket.emit('move', other)
  assert.deepEqual(await second, [b.socket.id, other])
})

test('legacy clients cannot save or request photos during a walk', async (t) => {
  const { join } = await setup(t)
  const a = await join('Ada')
  const legacy = a.socket as Socket
  const replies: string[] = []
  legacy.on('saved', () => replies.push('saved'))
  legacy.emit('photo', { caption: 'Tea', data: 'data:image/png;base64,YWJj' }, () => replies.push('photo'))
  legacy.emit('album', 0, () => replies.push('album'))

  // Socket.IO preserves packet order. Wait for the next round trip instead of sleeping.
  const delivered = next(a.socket, 'chat', (m) => m.text === 'Still here')
  a.socket.emit('chat', 'Still here')
  await delivered
  assert.deepEqual(replies, [])
})

test('Ringing Pip shares one local story and one visit without giving anyone items or moving them', async (t) => {
  const { pair } = await setup(t)
  const { a, b } = await pair()
  const visits: string[] = []
  b.socket.on('effect', (id, kind) => {
    if (kind === 'bell') visits.push(id)
  })
  const message = next(b.socket, 'chat', (m) => m.by === 'pip')
  const visit = await a.socket.emitWithAck('pipOpen')
  assert.ok(visit)
  const story = await localStory(a.socket, visit.id)
  assert.match(story, /King’s College Chapel/)
  assert.equal((await message)[0].text, story)
  assert.deepEqual(visits, [a.socket.id])
  const synced = next(a.socket, 'room', (r) => r.members[0].voice)
  a.socket.emit('voice', true, 'nearby', false)
  const [room] = await synced
  assert.ok(room.members.every((p) => !p.item && p.zone === 'parade'))
  assert.equal(room.game, null)
  assert(!('unlocked' in room))
})

test('nearby voice signals reach only opted-in peers on compatible channels in range', async (t) => {
  const { pair, join } = await setup(t)
  const {
    a,
    b: { socket: partner },
  } = await pair()
  const { socket: stranger } = await join('Edith')
  const sender = a.socket
  const teamInbox: Parameters<ServerEvents['signal']>[] = []
  const publicInbox: Parameters<ServerEvents['signal']>[] = []
  partner.on('signal', (...args) => teamInbox.push(args))
  stranger.on('signal', (...args) => publicInbox.push(args))

  async function voice(socket: Visitor, on: boolean) {
    const changed = next(socket, 'room', (room) =>
      room.members.some((p) => p.id === socket.id && p.voice === on)
    )
    socket.emit('voice', on, 'nearby')
    await changed
  }
  const offer = { description: { type: 'offer' as const, sdp: 'v=0\r\n' } }
  const ice = { candidate: { candidate: 'candidate:1 1 UDP 1 127.0.0.1 1234 typ host' } }
  await voice(sender, true)
  sender.emit('signal', partner.id!, offer) // Recipient has not opted in.
  await voice(sender, false)
  await voice(partner, true)
  await voice(stranger, true)
  sender.emit('signal', partner.id!, offer) // Sender has opted out.
  sender.emit('voice', true, 'team')
  sender.emit('signal', stranger.id!, ice) // Team channel.
  sender.emit('voice', true, 'nearby')
  sender.emit('move', spawn('market', 0))
  sender.emit('signal', partner.id!, offer) // Same team, out of range.
  sender.emit('signal', stranger.id!, ice) // Different zones, out of range.
  sender.emit('move', spawn('parade', 0))

  // Successful relays to each socket act as ordered barriers for the rejected packets.
  const teamSignal = next(partner, 'signal', (_, data) => !!data.candidate)
  sender.emit('signal', partner.id!, ice)
  await teamSignal
  const publicSignal = next(stranger, 'signal', (_, data) => !!data.description)
  sender.emit('signal', stranger.id!, offer)
  await publicSignal
  assert.deepEqual(teamInbox, [[sender.id, ice]])
  assert.deepEqual(publicInbox, [[sender.id, offer]])
})

async function account(url: string, username: string, create = true, password = 'a test passphrase') {
  const email = username.toLowerCase() + '@example.org'
  const post = (body: object) =>
    fetch(url + '/api/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  let response = await post({ username, email, create, password })
  if (response.status === 202) {
    const { challenge } = await response.json()
    response = await post({ challenge, code: inbox.get(email) })
    inbox.delete(email)
  }
  return {
    status: response.status,
    ...((await response.json()) as { token?: string; playerId?: string; error?: string }),
  }
}
const teamProfile = { name: 'Walker', coat: coats.Honey, team: 'invite' as const }
async function startTeam(...clients: Visitor[]) {
  const started = clients.map((c) => next(c, 'room', (r) => !r.lobby))
  assert.equal(await clients[0].emitWithAck('startWalk'), true)
  await Promise.all(started)
}
test('starting a team always opens a separate lobby and rejects obsolete join modes', async (t) => {
  const { url, connect } = await setup(t)
  const a = connect((await account(url, 'team_one')).token)
  const b = connect((await account(url, 'team_two')).token)
  const first = await a.emitWithAck('join', teamProfile)
  assert('room' in first && first.room.lobby)
  // A cached client must not enter an existing lobby or a guest walk by accident.
  // The retired lobby reads a ready list that no longer exists.
  const legacyAuth = { poseVersion, introvert: false }
  const legacy = connect((await account(url, 'old_lobby')).token, legacyAuth)
  const obsolete = await legacy.emitWithAck('join', teamProfile)
  assert('error' in obsolete && /Refresh/.test(obsolete.error))
  const outdated = { ...teamProfile, team: 'match' } as unknown as typeof teamProfile
  const refused = await b.emitWithAck('join', outdated)
  assert('error' in refused && /Refresh/.test(refused.error))
  const second = await b.emitWithAck('join', teamProfile)
  assert('room' in second && second.room.lobby)
  assert.notEqual(second.room.code, first.room.code)
  assert.deepEqual(
    second.room.members.map((p) => p.id),
    [b.id]
  )
  const updated = next(a, 'room', (r) => !r.lobby)
  assert.ok(await a.emitWithAck('startWalk'))
  assert.deepEqual(
    (await updated)[0].members.map((p) => p.id),
    [a.id]
  )
})

test('lobby isolates chat and world actions, allows only the host to start and promotes a new host', async (t) => {
  const { url, connect, join } = await setup(t)
  const visitor = (await join('Guest')).socket
  const hostAccount = await account(url, 'lobby_host')
  const host = connect(hostAccount.token)
  const leaderAccount = await account(url, 'lobby_b')
  const b = connect(leaderAccount.token)
  const third = await account(url, 'lobby_c')
  const c = connect(third.token)
  const observed: string[] = []
  visitor.on('chat', (m) => observed.push(m.text))
  visitor.on('nearby', (players) => observed.push(...players.map((p) => p.name)))
  const joined = await host.emitWithAck('join', teamProfile)
  if ('error' in joined) assert.fail(joined.error)
  assert.deepEqual(joined.room.lobby, { chat: [] })
  const inviteB = await inviteFriend(url, hostAccount, leaderAccount, joined.room.code)
  assert('room' in (await b.emitWithAck('join', { ...teamProfile, invitation: inviteB })))
  host.emit('move', spawn('market', 0))
  host.emit('voice', true, 'nearby')
  assert.equal(await b.emitWithAck('follow', host.id!), false)
  const sent = next(b, 'room', (r) => r.lobby?.chat.at(-1)?.text === 'Lobby only')
  host.emit('lobbyChat', 'Lobby only')
  const [state] = await sent
  assert.equal(state.members[0].voice, false)
  assert.equal(state.members[0].zone, 'parade')
  assert.equal(await host.emitWithAck('pipOpen'), false)
  assert.equal(await b.emitWithAck('startWalk'), false)
  assert.equal(await b.emitWithAck('startExclusiveWalk'), false)
  const inviteC = await inviteFriend(url, hostAccount, third, joined.room.code)
  assert('room' in (await c.emitWithAck('join', { ...teamProfile, invitation: inviteC })))
  const promoted = next(b, 'room', (r) => r.members[0].id === b.id)
  host.disconnect()
  assert.equal((await promoted)[0].lobby?.chat.at(-1)?.text, 'Lobby only')
  assert.equal(await c.emitWithAck('startWalk'), false)
  const barrier = next(visitor, 'chat', (m) => m.text === 'barrier')
  visitor.emit('chat', 'barrier')
  await barrier
  assert.deepEqual(observed, ['barrier'])
  const present = next(visitor, 'nearby', (ps) => ps.some((p) => p.id === b.id))
  await startTeam(b, c)
  await present
  assert.equal(await b.emitWithAck('startWalk'), false)
  assert.equal(await b.emitWithAck('startExclusiveWalk'), false)
  const afterLaunch = next(visitor, 'chat', (m) => m.text === 'Walking')
  b.emit('lobbyChat', 'Late lobby message')
  b.emit('chat', 'Walking')
  await afterLaunch
  assert(!observed.includes('Late lobby message'))
  const otherHost = connect((await account(url, 'another_walker')).token)
  const fresh = await otherHost.emitWithAck('join', teamProfile)
  if ('error' in fresh) assert.fail(fresh.error)
  assert.notEqual(fresh.room.code, joined.room.code)
  assert.ok(fresh.room.lobby)
  const lateAccount = await account(url, 'late_walker')
  const late = connect(lateAccount.token)
  assert('error' in (await late.emitWithAck('join', { ...teamProfile, room: joined.room.code })))
  const invitation = await inviteFriend(url, leaderAccount, lateAccount, joined.room.code)
  const live = await late.emitWithAck('join', { ...teamProfile, invitation })
  if ('error' in live) assert.fail(live.error)
  assert.equal(live.room.lobby, undefined)
})
test('six-person teams require a fresh invitation for a vacated seat and reject follow loops', async (t) => {
  let now = Date.now()
  const { url, connect } = await setup(t, ':memory:', () => now)
  const leader = await account(url, 'walker0')
  const token = leader.token
  assert(token)
  assert.equal((await account(url, 'Walker0')).status, 409)
  assert.equal((await account(url, 'walker0', false, 'wrong password')).status, 401)
  const login = await account(url, 'walker0', false)
  assert.equal(login.status, 200)
  assert.notEqual(login.token, token)
  const headers = { Authorization: 'Bearer ' + login.token }
  assert.equal((await (await fetch(url + '/api/session', { headers })).json()).handle, 'walker0')
  await fetch(url + '/api/session', { method: 'DELETE', headers })
  assert('error' in (await connect(login.token).emitWithAck('join', teamProfile)))
  const first = connect(token)
  const initial = await first.emitWithAck('join', teamProfile)
  if ('error' in initial) assert.fail(initial.error)
  const room = initial.room.code
  assert.match(room, /^[0-9A-F]{32}$/)
  assert(!JSON.stringify(initial.room).includes('walker0'))
  assert('error' in (await connect().emitWithAck('join', { ...teamProfile, room, team: undefined })))
  assert('error' in (await connect(token).emitWithAck('join', teamProfile)))
  const waiting = await account(url, 'another')
  const invitation = await inviteFriend(url, leader, waiting, room)
  const members = [first]
  for (let i = 1; i <= 6; i++) {
    const walker = await account(url, 'walker' + i)
    const visitor = connect(walker.token)
    const invitation = i < 6 ? await inviteFriend(url, leader, walker, room) : undefined
    const reply = await visitor.emitWithAck('join', { ...teamProfile, invitation })
    if ('error' in reply) assert.fail(reply.error)
    assert.equal(reply.room.code === room, i < 6)
    assert.equal(reply.room.members.length, i < 6 ? i + 1 : 1)
    assert.equal(new Set(reply.room.members.map((p) => p.x + ',' + p.z)).size, reply.room.members.length)
    members.push(visitor)
  }
  const extra = connect(waiting.token)
  assert.equal((await social(url, waiting.token)).data[0].invitation, undefined)
  assert.equal((await social(url, leader.token, waiting.playerId, 'invite', { room })).status, 409)
  assert('error' in (await extra.emitWithAck('join', { ...teamProfile, room })))
  const leave = next(first, 'room', (r) => r.members.length === 5)
  members[2].disconnect()
  await leave
  assert('error' in (await extra.emitWithAck('join', { ...teamProfile, invitation })))
  now += 31_000
  const fresh = await sendInvite(url, leader, waiting, room)
  const filled = await extra.emitWithAck('join', { ...teamProfile, invitation: fresh })
  if ('error' in filled) assert.fail(filled.error)
  assert.equal(filled.room.code, room)
  assert.equal(filled.room.members.at(-1)?.slot, 2)
  members[2] = extra
  await startTeam(...members.slice(0, 6))
  assert.ok(await first.emitWithAck('follow', members[1].id!))
  assert.ok(await members[1].emitWithAck('follow', members[2].id!))
  assert.equal(await members[2].emitWithAck('follow', first.id!), false)
  assert.equal(await first.emitWithAck('follow', members[6].id!), false)
  const moved = next(first, 'moved')
  members[1].emit('move', spawn('market', 1), true)
  assert.equal((await moved)[2], true)
})

test('teleport cues reach the two street audiences in order without echoing or duplicating teammates', async (t) => {
  const { pair, join } = await setup(t)
  const { a, b } = await pair()
  const sender = a.socket
  const origin = (await join('Parade')).socket
  const destination = (await join('Market', 'market')).socket
  const distant = (await join('River', 'river')).socket
  const mate = b.socket
  const flush = (s: Visitor) => s.emitWithAck('follow', 'nobody')
  await flush(mate)
  await flush(sender)
  function listen(s: Visitor) {
    const log: Parameters<ServerEvents['teleport']>[] = []
    s.on('teleport', (...event) => log.push(event))
    return log
  }
  const [self, leaving, arriving, team, river] = [sender, origin, destination, mate, distant].map(listen)
  const order: string[] = []
  destination.on('teleport', (_, phase) => order.push(phase))
  destination.on('nearby', (players) => {
    if (players.some((p) => p.id === sender.id)) order.push('nearby')
  })
  destination.on('moved', (id) => {
    if (id === sender.id) order.push('moved')
  })
  sender.emit('teleport', true)
  await flush(sender)
  await flush(origin)
  const { x, y, z, yaw, pitch } = spawn('parade', 0)
  assert.deepEqual(leaving, [[sender.id, 'rise', { x, y, z, yaw, pitch }]])
  assert.deepEqual(arriving, [])
  const market = { ...spawn('market', 0), yaw: 0, pitch: 0 }
  const moved = next(destination, 'moved')
  sender.emit('move', { ...market, y: -1000 }, true)
  assert.deepEqual(await moved, [sender.id, { ...market, y: -1 }, true])
  await Promise.all([sender, origin, destination, mate, distant].map(flush))
  assert.deepEqual(order, ['fall', 'nearby', 'moved'])
  assert.deepEqual(arriving, [[sender.id, 'fall', { x: market.x, y: -1, z: market.z, yaw: 0, pitch: 0 }]])
  assert.equal(leaving.length, 1)
  assert.deepEqual(team, [...leaving, ...arriving])
  assert.deepEqual(self, [])
  assert.deepEqual(river, [])
})

test('teleport cues reject spoofed phases, expire and cancel without moving the player', async (t) => {
  let now = Date.now()
  const { join } = await setup(t, ':memory:', () => now)
  const sender = (await join('Walker')).socket
  const peer = (await join('Witness')).socket
  const phases: string[] = []
  peer.on('teleport', (_, phase) => phases.push(phase))
  const flush = async () => {
    await sender.emitWithAck('follow', 'nobody')
    await peer.emitWithAck('follow', 'nobody')
    return phases.splice(0)
  }
  const raw: Socket = sender
  raw.emit('teleport', 'fall', spawn('market', 0))
  sender.emit('teleport', false)
  assert.deepEqual(await flush(), [])
  sender.emit('teleport', true)
  sender.emit('teleport', true)
  sender.emit('teleport', false)
  sender.emit('teleport', true)
  assert.deepEqual(await flush(), ['rise', 'cancel'])
  now += 1000
  sender.emit('teleport', true)
  sender.emit('move', { ...spawn('market', 0), yaw: NaN }, true)
  assert.deepEqual(await flush(), ['rise', 'cancel'])
  now += 1000
  t.mock.timers.enable({ apis: ['setTimeout'] })
  sender.emit('teleport', true)
  assert.deepEqual(await flush(), ['rise'])
  t.mock.timers.tick(2500)
  assert.deepEqual(await flush(), ['cancel'])
  t.mock.timers.reset()

  // A legacy client sends move alone. Check the cutoff and ordinary movement.
  now += 3000
  const start = spawn('parade', 0)
  sender.emit('move', { ...start, z: start.z - teleportDistance + 1 }, true)
  sender.emit('move', start)
  assert.deepEqual(await flush(), [])
  sender.emit('move', { ...start, z: start.z - teleportDistance }, true)
  assert.deepEqual(await flush(), ['rise', 'fall'])
})

test('Blink moves once without a lift and corrects invalid or repeated attempts', async (t) => {
  let now = Date.now()
  const { join } = await setup(t, ':memory:', () => now)
  const sender = (await join('Walker')).socket
  const peer = (await join('Witness')).socket
  const start = { ...spawn('parade', 0), yaw: 0 }
  const end = { ...start, z: start.z - blinkRange }
  const moves: Parameters<ServerEvents['moved']>[] = []
  const phases: string[] = []
  peer.on('moved', (...event) => moves.push(event))
  peer.on('teleport', (_, phase) => phases.push(phase))
  const rejected = async (point: typeof start, expectedZ: number) => {
    const warp = next(sender, 'warp')
    sender.emit('move', point, 'blink')
    assert.equal((await warp)[0].z, expectedZ)
  }
  await rejected({ ...end, z: end.z - 0.1 }, start.z)
  await rejected({ ...end, seated: true }, start.z)
  sender.emit('move', end, 'blink')
  await rejected(start, end.z)
  now += blinkCooldownMs
  const back = next(peer, 'moved', (_, p) => p.z === start.z)
  sender.emit('move', start, 'blink')
  await back
  assert.deepEqual(moves, [
    [sender.id, end, 'blink'],
    [sender.id, start, 'blink'],
  ])
  assert.deepEqual(phases, [])
})

test('Rizz queues one cast per key in order, starts cooldowns on impact and cancels on disconnect', async (t) => {
  let now = Date.now()
  const { join } = await setup(t, ':memory:', () => now)
  const sender = (await join('Walker')).socket
  const peer = (await join('Witness')).socket
  const start = { ...spawn('parade', 0), yaw: Math.PI / 2, bodyYaw: 0 }
  const ahead = (distance: number) => ({ x: start.x, y: start.y, z: start.z - distance })
  const near = ahead(rizzRange.z)
  const mid = ahead(rizzRange.x)
  const far = ahead(rizzRange.c)
  const events: (string | typeof near)[] = []
  peer.on('effect', (_, kind) => events.push(kind))
  peer.on('rizz', (at) => events.push(at))
  const flush = async () => {
    await sender.emitWithAck('follow', 'nobody')
    await peer.emitWithAck('follow', 'nobody')
  }
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const advance = (ms: number) => {
    now += ms
    t.mock.timers.tick(ms)
    return flush()
  }
  const raw: Socket = sender
  sender.emit('move', { ...start, seated: true })
  sender.emit('rizz', 'z', near)
  sender.emit('move', start)
  raw.emit('rizz', 'constructor', near)
  sender.emit('rizz', 'z', { ...near, y: NaN })
  sender.emit('rizz', 'z', { ...near, y: near.y + 50 })
  sender.emit('rizz', 'z', ahead(-rizzRange.z))
  sender.emit('rizz', 'z', mid)
  sender.emit('rizz', 'c', near)
  await flush()
  assert.deepEqual(events, [])
  raw.emit('rizz', 'z', { ...near, extra: 'ignored' })
  await flush()
  assert.equal(rizzImpactMs, 550)
  await advance(rizzImpactMs - 1)
  // Commands arriving just before impact still get a full wind-up.
  sender.emit('rizz', 'c', far)
  sender.emit('rizz', 'c', far)
  sender.emit('rizz', 'x', mid)
  sender.emit('rizz', 'z', near)
  await flush()
  assert.deepEqual(events.splice(0), ['rizz'])
  await advance(1)
  assert.deepEqual(events.splice(0), [near, 'rizz'])
  await advance(rizzImpactMs - 1)
  assert.deepEqual(events, [])
  await advance(1)
  assert.deepEqual(events.splice(0), [far, 'rizz'])
  await advance(rizzImpactMs)
  assert.deepEqual(events.splice(0), [mid])
  await advance(rizzCooldownMs - 2 * rizzImpactMs - 1)
  sender.emit('rizz', 'z', near)
  await flush()
  assert.deepEqual(events, [])
  now++
  t.mock.timers.reset()
  sender.emit('rizz', 'z', near)
  await flush()
  assert.deepEqual(events, ['rizz'])
  const gone = next(peer, 'nearby', (players) => !players.length)
  sender.disconnect()
  await gone
  // A later cast must be the next impact. Disconnect with the real clock
  // running so Socket.IO can clean up its own heartbeat timers.
  const later = next(peer, 'rizz')
  peer.emit('move', start)
  peer.emit('rizz', 'c', far)
  assert.deepEqual(await later, [far, [], peer.id])
})

test('Clearing Rizz keeps the active impact and lets canceled keys be cast again immediately', async (t) => {
  const { join } = await setup(t, ':memory:', () => 10_000)
  const sender = (await join('Walker')).socket
  const start = { ...spawn('parade', 0), yaw: 0 }
  const cast = (key: keyof typeof rizzRange) =>
    sender.emit('rizz', key, { x: start.x, y: start.y, z: start.z - rizzRange[key] })
  const events: (string | number)[] = []
  sender.on('effect', (_, kind) => events.push(kind))
  sender.on('rizz', (at) => events.push(start.z - at.z))
  const flush = () => sender.emitWithAck('follow', 'nobody')
  t.mock.timers.enable({ apis: ['setTimeout'] })
  sender.emit('move', start)
  cast('z')
  cast('x')
  cast('c')
  await flush()
  t.mock.timers.tick(rizzImpactMs - 1)
  sender.emit('clearRizzQueue')
  await flush()
  t.mock.timers.tick(1)
  await flush()
  assert.deepEqual(events.splice(0), ['rizz', rizzRange.z])
  cast('z')
  cast('c')
  cast('x')
  await flush()
  t.mock.timers.tick(rizzImpactMs)
  t.mock.timers.tick(rizzImpactMs)
  await flush()
  t.mock.timers.reset()
  assert.deepEqual(events, ['rizz', rizzRange.c, 'rizz', rizzRange.x])
})

test('Moving invalidates buffered Rizz targets and a warp clears the timer and queue', async (t) => {
  const { join } = await setup(t)
  const sender = (await join('Walker')).socket
  const start = { ...spawn('parade', 0), yaw: 0 }
  const cast = (key: keyof typeof rizzRange) => {
    sender.emit('rizz', key, { x: start.x, y: start.y, z: start.z - rizzRange[key] })
  }
  const events: string[] = []
  sender.on('effect', (_, kind) => events.push(kind))
  sender.on('rizz', () => events.push('impact'))
  const flush = () => sender.emitWithAck('follow', 'nobody')
  t.mock.timers.enable({ apis: ['setTimeout'] })
  sender.emit('move', start)
  cast('z')
  cast('x')
  sender.emit('move', { ...start, x: start.x + 1 })
  sender.emit('move', start)
  await flush()
  t.mock.timers.tick(rizzImpactMs)
  await flush()
  assert.deepEqual(events.splice(0), ['rizz', 'impact'])
  cast('x')
  cast('c')
  sender.emit('move', start, true)
  await flush()
  t.mock.timers.tick(rizzImpactMs)
  await flush()
  assert.deepEqual(events.splice(0), ['rizz'])
  cast('c')
  await flush()
  t.mock.timers.tick(rizzImpactMs)
  await flush()
  t.mock.timers.reset()
  assert.deepEqual(events, ['rizz', 'impact'])
})

test('Rizz samples positions at impact, announces hits globally and keeps halo IDs local', async (t) => {
  const { join, pair } = await setup(t)
  const { a, b } = await pair()
  const sender = a.socket
  const teammate = b.socket
  const arriving = (await join('Arriving')).socket
  const leaving = (await join('Leaving')).socket
  const distant = (await join('Distant', 'river')).socket
  const start = { ...spawn('parade', 0), yaw: 0 }
  const target = { x: start.x, y: start.y, z: start.z - rizzRange.x }
  const flush = (s: Visitor) => s.emitWithAck('follow', 'nobody')
  function watch(s: Visitor) {
    const seen: Parameters<ServerEvents['rizz']>[] = []
    s.on('rizz', (...args) => seen.push(args))
    return seen
  }
  const [self, team, street, hidden] = [sender, teammate, arriving, distant].map(watch)
  const announcements = [sender, arriving, distant].map((s) => {
    const messages: Chat[] = []
    s.on('chat', (line) => messages.push(line))
    return messages
  })
  sender.emit('move', start)
  teammate.emit('move', spawn('market', 0))
  arriving.emit('move', start)
  leaving.emit('move', { ...start, ...target })
  await Promise.all([sender, teammate, arriving, leaving].map(flush))
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const windup = next(sender, 'effect')
  sender.emit('rizz', 'x', target)
  assert.deepEqual(await windup, [sender.id, 'rizz'])
  sender.emit('move', { ...start, ...target })
  arriving.emit('move', { ...start, ...target, x: target.x + 1.25 })
  leaving.emit('move', { ...start, ...target, y: target.y + 1.3 })
  await Promise.all([sender, arriving, leaving].map(flush))
  t.mock.timers.tick(rizzImpactMs)
  await Promise.all([sender, teammate, arriving, distant].map(flush))
  t.mock.timers.reset()
  assert.deepEqual(self, [[target, [arriving.id], sender.id]])
  assert.deepEqual(street, self)
  assert.deepEqual(team, [[target, [], sender.id]])
  assert.deepEqual(hidden, [])
  const id = announcements[0][0]?.id
  assert.ok(id)
  for (const lines of announcements)
    assert.deepEqual(lines, [
      { id, by: sender.id, name: 'Ada', scope: 'global', kind: 'rizz', text: 'rizzed Arriving' },
    ])
})

test('A miss is silent and a multi-player Rizz produces one Global line', async (t) => {
  const { join } = await setup(t)
  const caster = await join('Alex')
  const luna = await join('Luna')
  const grace = await join('Grace')
  const origin = { ...spawn('parade', 0), yaw: 0, bodyYaw: 0 }
  const target = { ...origin, z: origin.z - rizzRange.x }
  const lines: Chat[] = []
  caster.socket.on('chat', (line) => lines.push(line))
  caster.socket.emit('move', origin)
  for (const { socket } of [luna, grace]) {
    socket.emit('move', target)
    await socket.emitWithAck('follow', 'nobody')
  }
  const miss = next(caster.socket, 'rizz')
  caster.socket.emit('rizz', 'z', { ...origin, z: origin.z - rizzRange.z })
  assert.deepEqual((await miss)[1], [])
  const hit = next(caster.socket, 'chat')
  caster.socket.emit('rizz', 'x', target)
  assert.equal((await hit)[0].text, 'rizzed Luna and Grace')
  await caster.socket.emitWithAck('follow', 'nobody')
  assert.equal(lines.length, 1)
})

test('A vertical teleport broadcasts departure below the bridge and arrival on its deck', async (t) => {
  const { join } = await setup(t)
  const sender = (await join('Walker')).socket
  const peer = (await join('Witness')).socket
  const lower = { x: 564, y: 1.16, z: -1017.6, yaw: 0, pitch: 0 }
  const upper = { ...lower, y: 5.1 }
  for (const socket of [sender, peer]) {
    socket.emit('move', lower)
    await socket.emitWithAck('follow', 'nobody')
  }
  const events: Parameters<ServerEvents['teleport']>[] = []
  peer.on('teleport', (...event) => events.push(event))
  const moved = next(peer, 'moved', (id, pose, jump) => id === sender.id && !!jump && pose.y === upper.y)
  sender.emit('teleport', true)
  sender.emit('move', upper, true)
  await moved
  assert.deepEqual(events, [
    [sender.id, 'rise', lower],
    [sender.id, 'fall', upper],
  ])
})

test('nearby voice fades from three metres to silence at the boundary', () => {
  assert.equal(volumeAt(0), 1)
  assert.equal(volumeAt(3), 1)
  assert(volumeAt(3) > volumeAt(10) && volumeAt(10) > volumeAt(24.5))
  assert(volumeAt(24.5) > 0)
  assert.equal(volumeAt(25), 0)
  assert.equal(volumeAt(100), 0)
})

test('silent Nearby listeners count across area boundaries until they leave range or opt out', async (t) => {
  const { join } = await setup(t)
  const a = (await join('Ada')).socket
  const b = (await join('Charles')).socket
  const origin = { ...spawn('parade', 0), x: 31 }
  const edge = { ...origin, x: origin.x + 24, y: origin.y + 7 } // Exactly 25 m away, in the next area.
  const count = (socket: Visitor, n: number) => next(socket, 'nearbyListeners', (value) => value === n)
  const both = (n: number) => Promise.all([count(a, n), count(b, n)])
  const far = both(0)
  a.emit('move', origin)
  b.emit('move', edge)
  for (const socket of [a, b]) socket.emit('voice', true, 'nearby', false)
  await far
  const closer = both(1)
  b.emit('move', { ...edge, y: origin.y })
  await closer
  const away = both(0)
  a.emit('move', { ...origin, x: origin.x - 1 })
  await away
  const back = both(1)
  a.emit('move', origin)
  await back

  const c = (await join('Edith')).socket
  c.emit('move', origin)
  const three = both(2)
  c.emit('voice', true, 'nearby', false)
  await three
  const optedOut = both(1)
  c.emit('voice', false)
  await optedOut
  const alone = count(a, 0)
  b.disconnect()
  await alone
})

test('Nearby includes teammates on Team and other walkers using Nearby', async (t) => {
  const { join, pair } = await setup(t)
  const { a, b } = await pair()
  const outside = (await join('Guest')).socket
  const guestCount = next(outside, 'nearbyListeners')
  outside.emit('voice', true, 'nearby', false)
  assert.deepEqual(await guestCount, [0])
  const teammate = next(a.socket, 'nearbyListeners', (n) => n === 2)
  const guest = next(outside, 'nearbyListeners', (n) => n === 1)
  b.socket.emit('voice', true, 'team', false)
  a.socket.emit('voice', true, 'nearby', false)
  await Promise.all([teammate, guest])
  const away = next(a.socket, 'nearbyListeners')
  b.socket.emit('move', spawn('river', 0), true)
  assert.deepEqual(await away, [1])
})

test('nearby voice connects a listener only to live public speakers and follows camera yaw', async (t) => {
  const { join } = await setup(t)
  const a = (await join('Ada')).socket
  const b = (await join('Charles')).socket
  const counts: number[] = []
  a.on('nearbyListeners', (count) => counts.push(count))
  for (const socket of [a, b]) {
    const silent = next(socket, 'voiceLinks')
    socket.emit('voice', true, 'nearby', false)
    assert.deepEqual(await silent, ['nearby', []])
  }
  const origin = { ...spawn('parade', 0), x: 5, yaw: 0 }
  const received: unknown[] = []
  b.on('signal', (...message) => received.push(message))
  a.emit('signal', b.id!, { description: { type: 'offer', sdp: 'v=0' } })
  const moved = next(b, 'moved', (id) => id === a.id)
  a.emit('move', origin)
  await moved
  assert.deepEqual(received, [])

  const listen = next(a, 'voiceLinks', (_, links) => links.length === 1)
  const broadcast = next(b, 'voiceLinks', (_, links) => links.length === 1)
  b.emit('move', { ...origin, x: origin.x + 5 })
  b.emit('voice', true, 'nearby', true)
  assert.deepEqual((await listen)[1], [{ id: b.id, name: 'Charles', send: false, hear: 5, pan: 1 }])
  assert.deepEqual((await broadcast)[1], [{ id: a.id, name: 'Ada', send: true, hear: null, pan: 0 }])
  const turn = next(a, 'voiceLinks')
  a.emit('move', { ...origin, yaw: Math.PI, bodyYaw: 0 })
  assert.equal((await turn)[1][0].pan, -1)
  const far = next(a, 'voiceLinks', (_, links) => !links.length)
  a.emit('move', { ...origin, x: origin.x - 20 })
  await far
  const close = next(a, 'voiceLinks', (_, links) => links.length === 1)
  a.emit('move', origin)
  await close
  const disabled = next(a, 'voiceLinks', (_, links) => !links.length)
  b.emit('voice', false)
  await disabled
  const restored = next(a, 'voiceLinks', (_, links) => links.length === 1)
  b.emit('voice', true, 'nearby', true)
  await restored
  const stopped = next(a, 'voiceLinks', (_, links) => !links.length)
  b.emit('voice', true, 'nearby', false)
  await stopped
  // Only arrival, distance and voice opt-out changed the count, never mic state or camera yaw.
  assert.deepEqual(counts, [0, 1, 0, 1, 0, 1])
})

test('team voice crosses the city, mixed channels are directional, guests can only speak nearby', async (t) => {
  const { url, connect, join } = await setup(t)
  const one = await account(url, 'team_one'),
    two = await account(url, 'team_two')
  const a = connect(one.token)
  const b = connect(two.token)
  const invitation = await a.emitWithAck('join', teamProfile)
  if ('error' in invitation) assert.fail(invitation.error)
  const room = invitation.room.code
  const inviteId = await inviteFriend(url, one, two, room)
  assert('room' in (await b.emitWithAck('join', { ...teamProfile, invitation: inviteId, zone: 'river' })))
  await startTeam(a, b)
  const guest = (await join('Guest')).socket
  // Test the centred audio mix when two walkers reach the same position.
  guest.emit('move', spawn('parade', 0))
  assert.equal(await guest.emitWithAck('follow', a.id!), false)
  const visible = next(guest, 'room', (r) => r.members[0].voice)
  guest.emit('voice', true, 'team')
  assert.equal((await visible)[0].members[0].voiceScope, 'nearby')
  const linked = next(a, 'voiceLinks', (_, links) => links.length === 1)
  a.emit('voice', true, 'team')
  b.emit('voice', true, 'team')
  assert.deepEqual(await linked, ['team', [{ id: b.id, name: 'Walker', send: true, hear: 'team', pan: 0 }]])
  const offer = { description: { type: 'offer' as const, sdp: 'v=0' } }
  const received = next(b, 'signal')
  a.emit('signal', b.id!, offer)
  assert.deepEqual(await received, [a.id, offer])
  const mixed = next(b, 'voiceLinks', (scope) => scope === 'nearby')
  const distant = next(b, 'nearbyListeners')
  b.emit('voice', true, 'nearby')
  assert.deepEqual((await mixed)[1], [{ id: a.id, name: 'Walker', send: false, hear: 'team', pan: 0 }])
  assert.deepEqual(await distant, [0])
  const local = next(a, 'voiceLinks', (scope) => scope === 'nearby')
  a.emit('voice', true, 'nearby')
  assert.deepEqual((await local)[1], [{ id: guest.id, name: 'Guest', send: true, hear: 0, pan: 0 }])
  const out = next(guest, 'voiceLinks', (_, links) => !links.length)
  a.emit('move', { ...spawn('parade', 0), z: -40 })
  await out
  const back = next(guest, 'voiceLinks', (_, links) => links.length === 1)
  a.emit('move', spawn('parade', 0))
  await back
  const isolated = next(guest, 'voiceLinks', (_, links) => !links.length)
  a.emit('voice', true, 'team')
  await isolated
})

test('solo entry requires a session and starts a one-person team in Nearby without a lobby', async (t) => {
  const { url, connect, join } = await setup(t)
  const a = await account(url, 'solo')
  const b = await account(url, 'other_host')
  const solo = { ...teamProfile, name: 'Ada', team: 'solo' as const }
  const stale = await connect(a.token, {}).emitWithAck('join', solo)
  assert('error' in stale && /Refresh/.test(stale.error))
  assert('error' in (await connect().emitWithAck('join', solo)))
  const host = connect(a.token)
  const created = await host.emitWithAck('join', solo)
  if ('error' in created) assert.fail(created.error)
  assert.equal(created.room.team, 'invite')
  assert.equal(created.room.members.length, 1)
  assert.equal(created.room.startNearby, true)
  assert.equal(created.room.lobby, undefined)
  assert.equal(await host.emitWithAck('startWalk'), false)
  assert.equal(created.room.members[0].playerId, a.playerId)
  assert.equal(created.room.members[0].y, spawn('parade', 0).y)
  assert.equal(created.room.members[0].voiceScope, 'nearby')
  const duplicate = connect(a.token)
  assert('error' in (await duplicate.emitWithAck('join', solo)))
  assert('error' in (await duplicate.emitWithAck('join', teamProfile)))
  const other = connect(b.token)
  assert('error' in (await other.emitWithAck('join', { ...solo, room: created.room.code })))
  const separate = await other.emitWithAck('join', teamProfile)
  assert('room' in separate && separate.room.lobby && separate.room.code !== created.room.code)
  const publicWalker = next(host, 'nearby', (players) => players.some((p) => p.name === 'Visitor'))
  const guest = await join('Visitor')
  assert.equal((await publicWalker)[0][0].playerId, undefined)
  const visitor = guest.room.members[0]
  const owner = created.room.members[0]
  assert.equal(visitor.slot, 0)
  assert(Math.hypot(visitor.x - owner.x, visitor.z - owner.z) >= 1.2)
  const visible = next(guest.socket, 'nearby', (players) => players.some((p) => p.playerId === a.playerId))
  guest.socket.emit('voice', true, 'nearby', false)
  await visible
  const hidden = next(guest.socket, 'nearby', (players) => !players.length)
  host.emit('move', spawn('river', 0), true)
  await hidden
})

test('the first friend joins in place and the host’s live mic moves from Nearby to Team', async (t) => {
  const { url, connect, join } = await setup(t)
  const a = await account(url, 'solo_host')
  const b = await account(url, 'solo_friend')
  const host = connect(a.token)
  const created = await host.emitWithAck('join', { ...teamProfile, team: 'solo', name: 'Ada' })
  if ('error' in created) assert.fail(created.error)
  const code = created.room.code
  const guest = (await join('Nearby', 'market')).socket
  const live = next(guest, 'voiceLinks', (_, links) => links.some((l) => l.id === host.id))
  guest.emit('voice', true, 'nearby', false)
  const position = spawn('market', 0)
  host.emit('move', position, true)
  host.emit('voice', true, 'nearby', true)
  await live
  const invitation = await inviteFriend(url, a, b, code)
  assert.equal((await social(url, b.token)).data[0].invitation.walking, true)
  assert('error' in (await connect().emitWithAck('join', { ...teamProfile, invitation })))
  // A signed-in tab from the previous map cannot consume an invitation or switch the host’s channel.
  const stale = await connect(b.token, {}).emitWithAck('join', { ...teamProfile, invitation })
  assert('error' in stale && /Refresh/.test(stale.error))
  const stillSolo = next(host, 'room')
  host.emit('voice', true, 'nearby', true)
  const [pending] = await stillSolo
  assert.equal(pending.team, 'invite')
  assert.equal(pending.members.length, 1)
  assert.equal(pending.members[0].voiceScope, 'nearby')
  const soloVisit = await host.emitWithAck('pipOpen')
  assert.ok(soloVisit)
  await localStory(host, soloVisit.id)
  const ended = next(host, 'pipUpdate', (id, event) => id === soloVisit.id && event.kind === 'left')
  const joined = next(host, 'room', (r) => r.members.length === 2)
  const stopped = next(guest, 'voiceLinks', (_, links) => !links.length)
  const notice = next(host, 'notice')
  const friend = connect(b.token)
  const result = await friend.emitWithAck('join', { ...teamProfile, name: 'Charlie', invitation })
  if ('error' in result) assert.fail(result.error)
  assert.deepEqual(await notice, ['Charlie joined. Switched to Team voice.'])
  assert.equal(result.meet, host.id)
  const [room] = await joined
  assert.equal(room.code, code)
  await ended
  assert.equal(room.members[0].pip, undefined)
  assert.equal(room.team, 'invite')
  assert.equal(room.startNearby, undefined)
  assert.equal(room.lobby, undefined)
  assert.equal(room.members[0].id, host.id)
  assert.equal(room.members[0].x, position.x)
  assert.equal(room.members[0].y, position.y)
  assert.equal(room.members[0].z, position.z)
  assert(room.members.every((p) => p.voiceScope === 'team'))
  await stopped
  const teamAudio = next(friend, 'voiceLinks', (_, links) => links.length === 1)
  friend.emit('voice', true, 'team', false)
  assert.equal((await teamAudio)[1][0].hear, 'team')
  assert(await host.emitWithAck('follow', friend.id!))
  const left = next(friend, 'room', (r) => r.members.length === 1)
  host.io.engine.close()
  await left
  const rejoined = await connect(a.token).emitWithAck('join', {
    ...teamProfile,
    room: code,
    resume: created.token,
  })
  assert('room' in rejoined && rejoined.room.code === code && !rejoined.meet)
})

test('direct starts are spaced apart and a host already using Team keeps a live mic', async (t) => {
  const { url, connect } = await setup(t)
  const a = await account(url, 'solo_a')
  const b = await account(url, 'solo_b')
  const host = connect(a.token)
  const friend = connect(b.token)
  const solo = { ...teamProfile, team: 'solo' as const }
  const first = await host.emitWithAck('join', solo)
  const second = await friend.emitWithAck('join', solo)
  assert('room' in first && 'room' in second)
  const [p] = first.room.members
  const [q] = second.room.members
  assert.notEqual(first.room.code, second.room.code)
  assert(Math.hypot(p.x - q.x, p.z - q.z) >= 1.2)
  const live = next(host, 'voiceLinks', (scope) => scope === 'team')
  host.emit('voice', true, 'team', true)
  await live
  const invitation = await inviteFriend(url, a, b, first.room.code)
  const notice = next(host, 'notice')
  const joined = await friend.emitWithAck('acceptInvite', invitation)
  assert('room' in joined && joined.room.code === first.room.code)
  assert.deepEqual(await notice, ['Walker joined your walk.'])
  const audio = next(friend, 'voiceLinks', (_, links) => links.some((l) => l.id === host.id))
  friend.emit('voice', true, 'team', false)
  assert.equal((await audio)[1][0].hear, 'team')
})

test('switching walks keeps the socket and rejects invalid invitations before leaving', async (t) => {
  const { url, connect, join } = await setup(t)
  const a = await account(url, 'traveller')
  const b = await account(url, 'inviter')
  const c = await account(url, 'lobby_host')
  const traveller = connect(a.token)
  const inviter = connect(b.token)
  const lobbyHost = connect(c.token)
  const solo = { ...teamProfile, team: 'solo' as const }
  const initial = await traveller.emitWithAck('join', solo)
  const walk = await inviter.emitWithAck('join', solo)
  const lobby = await lobbyHost.emitWithAck('join', teamProfile)
  assert('room' in initial && 'room' in walk && 'room' in lobby)
  const id = traveller.id!
  const live = await inviteFriend(url, b, a, walk.room.code)
  const guest = (await join('Guest')).socket
  assert('error' in (await guest.emitWithAck('acceptInvite', live)))
  assert('error' in (await lobbyHost.emitWithAck('acceptInvite', live)))
  assert('error' in (await traveller.emitWithAck('acceptInvite', 'invalid')))
  const unchanged = next(traveller, 'room')
  traveller.emit('voice', true, 'nearby', true)
  assert.equal((await unchanged)[0].code, initial.room.code)
  const voiceOffNotice = next(inviter, 'notice')
  const joined = await traveller.emitWithAck('acceptInvite', live)
  assert('room' in joined)
  assert.deepEqual(await voiceOffNotice, ['Walker joined your walk.'])
  assert.equal(joined.room.code, walk.room.code)
  assert.equal(joined.token, initial.token)
  assert.equal(joined.meet, inviter.id)
  assert.equal(joined.room.members[1].id, id)
  assert.equal(joined.room.members[1].voice, false)
  assert.equal(joined.room.members[1].voiceScope, 'team')
  // The same socket can have an old team's draft in flight during the switch.
  const received: string[] = []
  inviter.on('chat', (line) => received.push(line.text))
  const current = next(inviter, 'chat', (line) => line.text === 'New walk')
  traveller.emit('chat', { scope: 'team', roomCode: initial.room.code, text: 'Old team' })
  traveller.emit('chat', { scope: 'global', roomCode: initial.room.code, text: 'Old walk' })
  traveller.emit('chat', { scope: 'team', roomCode: joined.room.code, text: 'New walk' })
  await current
  assert.deepEqual(received, ['New walk'])
  assert('error' in (await traveller.emitWithAck('acceptInvite', live)))
  assert(await traveller.emitWithAck('follow', inviter.id!))
  const pending = await inviteFriend(url, c, a, lobby.room.code)
  const left = next(inviter, 'room', (r) => r.members.length === 1)
  const outside = next(inviter, 'walkersInRange')
  const waiting = await traveller.emitWithAck('acceptInvite', pending)
  assert('room' in waiting && waiting.room.lobby)
  assert.equal(waiting.room.members[1].id, id)
  assert.equal((await left)[0].members[0].id, inviter.id)
  const [remaining] = await outside
  assert.deepEqual(remaining, [{ id: guest.id, name: 'Guest', coat: coats.Moss }])
  assert.equal(await traveller.emitWithAck('follow', inviter.id!), false)
  const launched = next(traveller, 'walkersInRange')
  await startTeam(lobbyHost, traveller)
  const [walkers] = await launched
  const teammate = walkers.find((p) => p.id === lobbyHost.id)
  assert.deepEqual(teammate, {
    id: lobbyHost.id,
    playerId: c.playerId,
    name: teamProfile.name,
    coat: teamProfile.coat,
  })
  const away = next(traveller, 'walkersInRange')
  const moved = next(lobbyHost, 'moved', (who) => who === id)
  traveller.emit('move', spawn('market', 0), true)
  await moved
  assert.deepEqual(await away, [[]])
  const disconnected = next(lobbyHost, 'room', (r) => r.members.length === 1)
  traveller.io.engine.close()
  await disconnected
  const resume = await connect(a.token).emitWithAck('join', {
    ...teamProfile,
    room: lobby.room.code,
    resume: initial.token,
  })
  assert('room' in resume && resume.room.code === lobby.room.code)
})

test('inviting from home creates a lobby only if the invitation can be sent', async (t) => {
  const { url, connect } = await setup(t)
  const a = await account(url, 'rowan')
  const b = await account(url, 'charlie')
  const host = connect(a.token)
  const create = { ...teamProfile, invitePlayerId: b.playerId }
  assert('error' in (await connect().emitWithAck('join', create)))
  assert('error' in (await host.emitWithAck('join', create)))
  await social(url, a.token, b.playerId, 'request')
  assert('error' in (await host.emitWithAck('join', create)))
  await social(url, b.token, a.playerId, 'accept')
  assert('error' in (await host.emitWithAck('join', { ...create, team: 'solo' })))
  const created = await host.emitWithAck('join', create)
  if ('error' in created) assert.fail(created.error)
  assert.equal(created.room.team, 'invite')
  assert.equal(created.room.members.length, 1)
  assert.ok(created.invitedName)
  const invitation = (await social(url, b.token)).data[0].invitation.id
  const friend = connect(b.token)
  const joined = await friend.emitWithAck('join', { ...teamProfile, invitation })
  assert('room' in joined && joined.room.code === created.room.code)
  const left = next(friend, 'room', (room) => room.members.length === 1)
  host.disconnect()
  await left
  const retry = connect(a.token)
  const limited = await retry.emitWithAck('join', create)
  assert('error' in limited && limited.error.includes('30 seconds'))
  assert('room' in (await retry.emitWithAck('join', teamProfile)))
})

test('only accepted friends can send invites, only the recipient can join, and duplicate tabs cannot move a second avatar', async (t) => {
  const { url, connect } = await setup(t)
  const a = await account(url, 'host'),
    b = await account(url, 'friend'),
    c = await account(url, 'third')
  const host = connect(a.token),
    guest = connect(b.token),
    stranger = connect(c.token)
  const lobby = await host.emitWithAck('join', teamProfile)
  if ('error' in lobby) assert.fail(lobby.error)
  const room = lobby.room.code
  const send = () => social(url, a.token, b.playerId, 'invite', { room })
  assert.equal((await send()).status, 403)
  assert.equal((await social(url, a.token, b.playerId, 'request')).status, 200)
  assert.equal((await send()).status, 403)
  await social(url, b.token, a.playerId, 'accept')
  assert.equal((await social(url, b.token, a.playerId, 'invite', { room })).status, 409)
  assert.equal((await social(url, a.token, b.playerId, 'invite', { room: 'fake' })).status, 409)
  const incoming = next(guest, 'friendsChanged')
  const sent = await send()
  await incoming
  assert.equal(sent.status, 200)
  const invitation = sent.data[0].sentInvite
  const list = (await social(url, b.token)).data
  assert.deepEqual(list[0].invitation, { id: invitation, walking: false, members: 1 })
  assert(!JSON.stringify(list).includes(room))
  assert.equal((await send()).status, 409)
  assert('error' in (await stranger.emitWithAck('join', { ...teamProfile, invitation })))
  assert('error' in (await connect().emitWithAck('join', { ...teamProfile, invitation })))
  assert('error' in (await guest.emitWithAck('join', { ...teamProfile, room })))
  const joined = await guest.emitWithAck('join', { ...teamProfile, invitation })
  if ('error' in joined) assert.fail(joined.error)
  assert.equal(joined.room.code, room)
  assert.equal((await social(url, a.token)).data[0].sentInvite, undefined)
  assert.equal((await social(url, b.token)).data[0].invitation, undefined)
  const duplicate = connect((await account(url, 'friend', false)).token)
  const denied = await duplicate.emitWithAck('join', teamProfile)
  assert('error' in denied && denied.error.includes('already'))
  await startTeam(host, guest)
  const seen = next(host, 'moved')
  duplicate.emit('move', spawn('market', 1), true)
  assert('error' in (await duplicate.emitWithAck('join', teamProfile)))
  const target = spawn('river', 1)
  guest.emit('move', target, true)
  const [mover, pose] = await seen
  assert.equal(mover, guest.id)
  assert.equal(pose.x, target.x)
  const remaining = next(host, 'room', (r) => r.members.length === 1)
  guest.io.engine.close()
  await remaining
  assert('error' in (await duplicate.emitWithAck('join', { ...teamProfile, invitation })))
  assert('error' in (await stranger.emitWithAck('join', { ...teamProfile, room, resume: joined.token })))
  assert('error' in (await duplicate.emitWithAck('join', { ...teamProfile, room, resume: 'not-the-token' })))
  const resumed = await connect(b.token).emitWithAck('join', { ...teamProfile, room, resume: joined.token })
  assert('room' in resumed && resumed.room.code === room)
})

test('decline, cancellation, expiry, removal and leaving a team invalidate pending invitations', async (t) => {
  let time = Date.now()
  const { url, connect } = await setup(t, ':memory:', () => time)
  const a = await account(url, 'inviter'),
    b = await account(url, 'recipient')
  const host = connect(a.token),
    guest = connect(b.token)
  const lobby = await host.emitWithAck('join', teamProfile)
  if ('error' in lobby) assert.fail(lobby.error)
  const room = lobby.room.code
  const stale = async (invitation: string) => {
    assert('error' in (await guest.emitWithAck('join', { ...teamProfile, invitation })))
    assert.equal((await social(url, b.token)).data[0]?.invitation, undefined)
    time += 31_000
  }
  const send = async () => {
    const sent = await social(url, a.token, b.playerId, 'invite', { room })
    assert.equal(sent.status, 200)
    return sent.data[0].sentInvite
  }
  let id = await inviteFriend(url, a, b, room)
  assert.equal((await social(url, b.token, a.playerId, 'dismissInvite', { id })).status, 200)
  await stale(id)
  id = await send()
  assert.equal((await social(url, a.token, b.playerId, 'dismissInvite', { id })).status, 200)
  await stale(id)
  id = await send()
  time += 600_000
  await stale(id)
  id = await send()
  await social(url, a.token, b.playerId, 'remove')
  await stale(id)
  id = await inviteFriend(url, a, b, room)
  const expired = next(guest, 'friendsChanged')
  host.disconnect()
  await expired
  await stale(id)
})

test('strangers in separate teams can exchange IDs and become friends only by mutual consent', async (t) => {
  const { url, connect, join } = await setup(t)
  const a = await account(url, 'private_first')
  const b = await account(url, 'private_second')
  const c = await account(url, 'third_account')
  assert.match(a.playerId!, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/)
  assert.notEqual(a.playerId, b.playerId)
  const first = connect(a.token)
  const second = connect(b.token)
  const seen = next(first, 'nearby', (players) => players.some((p) => p.playerId === b.playerId))
  await first.emitWithAck('join', { ...teamProfile, name: 'Ruby' })
  await second.emitWithAck('join', { ...teamProfile, name: 'Jun' })
  await startTeam(first)
  await startTeam(second)
  const [[walker]] = await seen
  assert.equal(walker.name, 'Jun')
  assert(!JSON.stringify(walker).includes('private_second'))
  const guest = await join('Guest')
  assert.equal(guest.room.members[0].playerId, undefined)
  assert.equal((await social(url, guest.token, b.playerId, 'request')).status, 401)
  assert.equal((await social(url, undefined, b.playerId)).status, 401)
  assert.equal((await social(url, a.token, a.playerId, 'request')).status, 400)
  assert.equal((await social(url, a.token, 'missing')).status, 404)
  const lookup = await social(url, a.token, b.playerId!.toLowerCase().replace('-', ''))
  assert.deepEqual(lookup.data, { name: 'Jun', playerId: b.playerId })
  const alert = next(second, 'friendsChanged')
  const sent = await social(url, a.token, b.playerId, 'request')
  assert.equal(sent.status, 200)
  await alert
  assert.deepEqual(sent.data, [{ name: 'Jun', playerId: b.playerId, state: 'outgoing', unread: 0 }])
  assert.deepEqual((await social(url, b.token)).data, [
    { name: 'Ruby', playerId: a.playerId, state: 'incoming', unread: 0 },
  ])
  for (const action of ['request', 'accept', 'decline', 'remove', 'toString'])
    assert.equal((await social(url, a.token, b.playerId, action)).status, 409)
  assert.equal((await social(url, b.token, a.playerId, 'request')).status, 409)
  assert.equal((await social(url, c.token, a.playerId, 'accept')).status, 409)
  assert.deepEqual((await social(url, c.token)).data, [])
  assert.equal((await social(url, b.token, a.playerId, 'decline')).status, 200)
  assert.deepEqual((await social(url, a.token)).data, [])
  await social(url, a.token, b.playerId, 'request')
  assert.equal((await social(url, a.token, b.playerId, 'cancel')).status, 200)
  await social(url, a.token, b.playerId, 'request')
  const accepted = await social(url, b.token, a.playerId, 'accept')
  assert.equal(accepted.data[0].state, 'friends')
  assert.equal((await social(url, a.token)).data[0].state, 'friends')
  assert.equal((await social(url, b.token, a.playerId, 'remove')).status, 200)
  assert.deepEqual((await social(url, a.token)).data, [])
})

function connected(client: Visitor) {
  return new Promise<void>((resolve, reject) => {
    client.once('connect', resolve)
    client.once('connect_error', reject)
  })
}

test('only accepted friends see home and walk presence, including across reconnects', async (t) => {
  const { url, connect } = await setup(t)
  const a = await account(url, 'observer')
  const b = await account(url, 'walker')
  const c = await account(url, 'pending')
  const observer = connect(a.token)
  const pending = connect(c.token)
  await Promise.all([connected(observer), connected(pending)])
  await social(url, a.token, b.playerId, 'request')
  await social(url, b.token, a.playerId, 'accept')
  await social(url, c.token, b.playerId, 'request')
  const status = async () => (await social(url, a.token)).data[0]?.online
  assert.equal(await status(), false)
  const leaks: string[] = []
  pending.on('friendsChanged', () => leaks.push('pending'))
  const appeared = next(observer, 'friendsChanged')
  const home = connect(b.token, {})
  await Promise.all([connected(home), appeared])
  assert.equal(await status(), true)
  const walk = connect(b.token)
  assert('room' in (await walk.emitWithAck('join', { ...teamProfile, team: 'solo' })))
  home.disconnect()
  assert.equal(await status(), true)
  assert.equal((await social(url, c.token)).data[0].online, undefined)
  assert.equal(
    (await social(url, b.token)).data.find((e: { playerId: string }) => e.playerId === c.playerId).online,
    undefined
  )
  assert.equal((await social(url, c.token, b.playerId)).data.online, undefined)

  let updates = 0
  observer.on('friendsChanged', () => updates++)
  walk.disconnect()
  const reconnected = connect(b.token)
  assert('room' in (await reconnected.emitWithAck('join', { ...teamProfile, team: 'solo' })))
  assert.equal(await status(), true)
  assert.equal(updates, 0)
  const offline = next(observer, 'friendsChanged')
  reconnected.disconnect()
  await offline
  assert.equal(await status(), false)
  assert.equal(updates, 1)
  assert.deepEqual(leaks, [])
  await social(url, a.token, b.playerId, 'remove')
  assert.deepEqual((await social(url, a.token)).data, [])
  const before = updates
  const again = connect(b.token)
  assert('room' in (await again.emitWithAck('join', teamProfile)))
  assert.equal(updates, before)
})

test('signing out revokes presence for that session across tabs without affecting another session', async (t) => {
  const { url, connect } = await setup(t)
  const a = await account(url, 'amy')
  const b = await account(url, 'ben')
  const second = await account(url, 'ben', false)
  const observer = connect(a.token)
  const tabs = [observer, connect(b.token), connect(b.token), connect(second.token)]
  await Promise.all(tabs.map(connected))
  assert('room' in (await tabs[3].emitWithAck('join', teamProfile)))
  await social(url, b.token, a.playerId, 'request')
  const accepted = await social(url, a.token, b.playerId, 'accept')
  assert.equal(accepted.data[0].online, true)
  const signOut = (token?: string) =>
    fetch(url + '/api/session', {
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + token },
    })
  await signOut(b.token)
  assert.equal((await social(url, a.token)).data[0].online, true)
  const offline = next(observer, 'friendsChanged')
  await signOut(second.token)
  await offline
  assert.equal((await social(url, a.token)).data[0].online, false)
  const revoked = connect(b.token)
  await connected(revoked)
  assert.equal((await social(url, a.token)).data[0].online, false)
})

async function direct(
  url: string,
  token: string | undefined,
  id: string | undefined,
  body?: object,
  suffix = ''
) {
  const response = await fetch(url + '/api/friends/' + id + '/messages' + suffix, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  assert.match(response.headers.get('cache-control') ?? '', /no-store/)
  return { status: response.status, data: await response.json() }
}

test('direct messages stay between accepted friends, even in a shared lobby', async (t) => {
  const { url, connect, join } = await setup(t)
  const a = await account(url, 'sender')
  const b = await account(url, 'recipient')
  const c = await account(url, 'bystander')
  const guest = await join('Guest')
  const text = 'Meet me by the river.'
  assert.equal((await direct(url, guest.token, b.playerId, { text })).status, 401)
  assert.equal((await direct(url, a.token, a.playerId, { text })).status, 403)
  await social(url, a.token, b.playerId, 'request')
  assert.equal((await direct(url, a.token, b.playerId, { text })).status, 403)
  assert.equal((await direct(url, b.token, a.playerId)).status, 403)
  await social(url, b.token, a.playerId, 'accept')
  const sender = connect(a.token),
    recipient = connect(b.token),
    bystander = connect(c.token)
  const lobbyEntry = await sender.emitWithAck('join', teamProfile)
  if ('error' in lobbyEntry) assert.fail(lobbyEntry.error)
  const { code } = lobbyEntry.room
  const inviteB = await sendInvite(url, a, b, code)
  assert('room' in (await recipient.emitWithAck('join', { ...teamProfile, invitation: inviteB })))
  // After the invitation the bystander can stay in the lobby without either friendship.
  const inviteC = await inviteFriend(url, b, c, code)
  assert('room' in (await bystander.emitWithAck('join', { ...teamProfile, invitation: inviteC })))
  assert.equal((await social(url, c.token, b.playerId, 'remove')).status, 200)
  await bystander.emitWithAck('follow', 'nobody')
  const leaks: string[] = []
  bystander.onAny((event, ...args) => {
    if (event === 'friendsChanged' || JSON.stringify(args).includes(text)) leaks.push(event)
  })
  for (const invalid of ['', '   ', 'x'.repeat(501), { image: 'attachment' }])
    assert.equal((await direct(url, a.token, b.playerId, { text: invalid })).status, 400)
  const changed = next(recipient, 'friendsChanged')
  const sent = await direct(url, a.token, b.playerId, { text, sender: c.playerId, recipient: c.playerId })
  assert.equal(sent.status, 201)
  assert.equal(sent.data.sender, a.playerId)
  await changed
  assert.equal((await direct(url, c.token, b.playerId)).status, 403)
  assert.equal((await direct(url, c.token, a.playerId, { through: sent.data.id }, '/read')).status, 403)
  const history = await direct(url, b.token, a.playerId)
  assert.deepEqual(history.data.messages, [sent.data])
  assert.equal((await social(url, b.token)).data[0].unread, 1)
  assert.equal((await social(url, a.token)).data[0].unread, 0)
  const second = await direct(url, a.token, b.playerId, { text: 'Later today' })
  assert.equal((await social(url, b.token)).data[0].unread, 2)
  await direct(url, b.token, a.playerId, { through: sent.data.id }, '/read')
  assert.equal((await social(url, b.token)).data[0].unread, 1)
  await direct(url, b.token, a.playerId, { through: second.data.id }, '/read')
  assert.equal((await social(url, b.token)).data[0].unread, 0)
  const lobby = next(bystander, 'room', (room) => room.lobby?.chat.at(-1)?.text === 'Team hello')
  sender.emit('lobbyChat', 'Team hello')
  await lobby
  assert.deepEqual(leaks, [])
  // Even an accepted friend of the sender only sees their own thread.
  await social(url, c.token, a.playerId, 'request')
  await social(url, a.token, c.playerId, 'accept')
  assert.deepEqual((await direct(url, c.token, a.playerId)).data.messages, [])
  await direct(url, c.token, a.playerId, { text: 'Other conversation' })
  const earlier = await direct(url, a.token, b.playerId, undefined, '?before=' + second.data.id)
  assert.deepEqual(earlier.data.messages, [sent.data])
  assert.equal((await direct(url, a.token, b.playerId, undefined, '?before=-1')).status, 400)
  await social(url, a.token, b.playerId, 'remove')
  assert.equal((await direct(url, b.token, a.playerId)).status, 403)
  assert.equal((await direct(url, a.token, b.playerId, { text })).status, 403)
  await social(url, a.token, b.playerId, 'request')
  assert.equal((await direct(url, b.token, a.playerId)).status, 403)
  await social(url, b.token, a.playerId, 'accept')
  const restored = await direct(url, b.token, a.playerId)
  assert.deepEqual(restored.data.messages, [sent.data, second.data])
})

test('a restart keeps accounts, IDs, friendships and offline messages but expires invitations', async (t) => {
  const dir = mkdtempSync(joinPath(tmpdir(), 'camwalk-registration-'))
  const file = joinPath(dir, 'test.db')
  try {
    let savedId = '',
      oldToken = '',
      guestCode = '',
      teamCode = ''
    await t.test('register on localhost without email or Google', async (t) => {
      const { url, join, connect } = await setup(t, file)
      const a = await account(url, 'testing')
      const b = await account(url, 'testing2')
      assert.equal(a.status, 200)
      savedId = a.playerId!
      oldToken = a.token!
      assert.equal((await social(url, a.token, b.playerId, 'request')).status, 200)
      assert.equal((await social(url, b.token, savedId, 'accept')).status, 200)
      assert.equal((await direct(url, b.token, savedId, { text: 'A walk tomorrow?' })).status, 201)
      guestCode = (await join('Guest')).room.code
      const team = await connect(a.token).emitWithAck('join', teamProfile)
      if ('error' in team) assert.fail(team.error)
      teamCode = team.room.code
    })
    await t.test('sign in to the same account after restarting', async (t) => {
      const { url, connect } = await setup(t, file)
      assert.equal((await social(url, oldToken)).status, 401)
      const login = await account(url, 'TESTING', false)
      assert.equal(login.playerId, savedId)
      const friend = (await social(url, login.token)).data[0]
      assert.equal(friend.state, 'friends')
      assert.equal(friend.unread, 1)
      assert.equal((await direct(url, oldToken, friend.playerId)).status, 401)
      const history = await direct(url, login.token, friend.playerId)
      assert.equal(history.data.messages[0].text, 'A walk tomorrow?')
      for (const room of [guestCode, teamCode]) {
        const reply = await connect(login.token).emitWithAck('join', { ...teamProfile, room })
        assert('error' in reply)
        assert.match(reply.error, /expired/)
      }
    })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
