import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test, type TestContext } from 'node:test'
import { io, type Socket } from 'socket.io-client'
import {
  coats,
  hireBerths,
  marketStalls,
  poseVersion,
  spawn,
  terrainHeight,
  type ClientEvents,
  type Join,
  type ServerEvents,
} from '@camwalk/shared'
import { createWorld } from '../src/world'
import { makeFriends, sendInvite, social, testAccount } from './teamFixtures'

type Visitor = Socket<ServerEvents, ClientEvents>
const profile = { name: 'Ada', coat: coats.Moss }
const privateWalk = { ...profile, team: 'introvert' as const }

async function setup(t: TestContext) {
  const world = createWorld(':memory:', undefined, {
    google: {
      clientId: 'introvert-test',
      verify: async (sub) => ({ sub, email: sub + '@example.org', email_verified: true }),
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
  function connect(session?: string, mode?: 'home' | 'introvert') {
    const client: Visitor = io(url, {
      auth: mode === 'home' ? { session } : { poseVersion, session, introvert: mode === 'introvert' },
      transports: ['websocket'],
      reconnection: false,
      ackTimeout: 3000,
    })
    clients.push(client)
    return client
  }
  return { url, connect }
}

async function enter(socket: Visitor, options: Join) {
  const result = await socket.emitWithAck('join', options)
  if ('error' in result) assert.fail(result.error)
  return result.room
}

// Wait for earlier events on the same connection without racing a timer.
const flush = (socket: Visitor) => socket.emitWithAck('follow', 'not-a-member')

test('Introvert mode requires a signed-in private connection and cannot silently become public', async (t) => {
  const { url, connect } = await setup(t)
  const ada = await testAccount(url, 'ada')
  const guest = connect(undefined, 'introvert')
  assert('error' in (await guest.emitWithAck('join', privateWalk)))
  assert('error' in (await connect(ada.token).emitWithAck('join', privateWalk)))
  const silent = connect(ada.token, 'introvert')
  assert('error' in (await silent.emitWithAck('join', profile)))
  assert('error' in (await silent.emitWithAck('join', { ...profile, team: 'solo' })))

  const host = await testAccount(url, 'grace')
  await makeFriends(url, host, ada)
  const walk = await enter(connect(host.token), { ...profile, name: 'Grace', team: 'solo' })
  const invitation = await sendInvite(url, host, ada, walk.code)
  assert('error' in (await silent.emitWithAck('join', { ...privateWalk, invitation })))
  assert('error' in (await silent.emitWithAck('join', { ...privateWalk, invitePlayerId: host.playerId })))
})

test(
  'Home and private entry stay offline and only the home tab receives an invitation',
  { timeout: 10000 },
  async (t) => {
    const { url, connect } = await setup(t)
    const ada = await testAccount(url, 'ada')
    const grace = await testAccount(url, 'grace')
    await makeFriends(url, grace, ada)
    const friend = connect(grace.token)
    const walk = await enter(friend, { ...profile, name: 'Grace', team: 'solo' })
    const listing = async () => (await social(url, grace.token)).data[0]
    const before = await listing()
    assert.notEqual(before.name, privateWalk.name)
    let changes = 0
    friend.on('friendsChanged', () => changes++)
    const home = connect(ada.token, 'home')
    await new Promise<void>((resolve) => home.once('connect', resolve))
    assert.equal((await listing()).online, false)
    const walker = connect(ada.token, 'introvert')
    let pings = 0
    walker.on('friendsChanged', () => pings++)
    const room = await enter(walker, privateWalk)
    assert.equal(room.introvert, true)
    assert.equal(room.team, undefined)
    assert.equal(room.lobby, undefined)
    assert.equal(room.members[0].name, privateWalk.name)
    assert.deepEqual(
      room.members.map((p) => p.playerId),
      [ada.playerId]
    )
    const duplicate = connect(ada.token)
    assert('error' in (await duplicate.emitWithAck('join', { ...profile, team: 'solo' })))
    await flush(friend)
    assert.equal(changes, 0, 'Private entry should never flash online')
    assert.deepEqual(await listing(), before, 'A private rename must not update the public profile')

    const incoming = new Promise<void>((resolve) => home.once('friendsChanged', resolve))
    const invite = await sendInvite(url, grace, ada, walk.code)
    await incoming
    assert('error' in (await walker.emitWithAck('acceptInvite', invite)))
    assert.equal(pings, 0)
    assert.equal((await social(url, ada.token, grace.playerId, 'invite', { room: room.code })).status, 409)
    assert.equal((await listing()).online, false)
  }
)

test('A private walk cancels the public reconnect grace period and reconnects privately', async (t) => {
  const { url, connect } = await setup(t)
  const ada = await testAccount(url, 'ada')
  const grace = await testAccount(url, 'grace')
  await makeFriends(url, grace, ada)
  const online = async () => (await social(url, grace.token)).data[0].online
  const publicWalk = connect(ada.token)
  await enter(publicWalk, { ...profile, team: 'solo' })
  assert.equal(await online(), true)
  publicWalk.disconnect()
  const first = connect(ada.token, 'introvert')
  const walk = await enter(first, privateWalk)
  assert.equal(await online(), false)
  first.disconnect()
  const next = connect(ada.token, 'introvert')
  const resumed = await enter(next, { ...privateWalk, zone: walk.members[0].zone })
  assert.equal(resumed.introvert, true)
  assert.equal(await online(), false)
})

test('Private walks share no roster, voice, signals, chat or street events in either direction', async (t) => {
  const { url, connect } = await setup(t)
  const ada = await testAccount(url, 'ada')
  const grace = await testAccount(url, 'grace')
  const visitor = connect()
  const walkers = [visitor, connect(ada.token, 'introvert'), connect(grace.token, 'introvert')]
  const leaks: string[] = []
  const counts: number[] = []
  const chats: [string, string][] = []
  const effects: string[] = []
  for (const socket of walkers) {
    socket.on('onlineCount', (count) => {
      if (socket === visitor) counts.push(count)
      else leaks.push('onlineCount')
    })
    socket.on('nearby', (players) => leaks.push(...players.map((p) => p.id)))
    socket.on('walkersInRange', (players) => leaks.push(...players.map((p) => p.id)))
    socket.on('voiceLinks', (_, links) => leaks.push(...links.map((l) => l.id)))
    socket.on('signal', (id) => leaks.push(id))
    socket.on('moved', (id) => leaks.push(id))
    socket.on('teleport', (id) => leaks.push(id))
    socket.on('chat', (line) => chats.push([socket.id!, line.text]))
    socket.on('effect', (id, kind) => {
      if (id !== socket.id) leaks.push(id)
      else effects.push(kind)
    })
  }
  const rooms = []
  for (const socket of walkers) {
    const room = await enter(socket, socket === visitor ? profile : privateWalk)
    rooms.push(room.code)
    socket.emit('voice', true, 'nearby', true)
    await flush(socket)
  }
  assert.equal(new Set(rooms).size, walkers.length)
  for (const [i, socket] of walkers.entries()) {
    for (const other of walkers)
      if (other !== socket) socket.emit('signal', other.id!, { description: { type: 'offer', sdp: 'v=0' } })
    socket.emit('chat', {
      scope: 'global',
      roomCode: rooms[i],
      text: socket === visitor ? 'Public' : 'Private',
    })
    const stall = marketStalls[0]
    const x = stall.x + Math.sin(stall.yaw)
    const z = stall.z + Math.cos(stall.yaw)
    socket.emit('move', { x, z, y: terrainHeight(x, z), yaw: 0, pitch: 0 }, true)
    assert.equal(await socket.emitWithAck('orderFood', stall.id, stall.dishes[0].id), 'served')
    socket.emit('sip')
    assert.ok(await socket.emitWithAck('pipOpen'))
  }
  await Promise.all(walkers.map(flush))
  assert.deepEqual(chats, [[visitor.id, 'Public']])
  assert.deepEqual(counts, [1])
  assert.equal(effects.filter((kind) => kind === 'sip').length, walkers.length)
  assert.equal(effects.filter((kind) => kind === 'bell').length, walkers.length)
  assert.deepEqual(leaks, [])
})

test('Public and private players can use the same chair and hire the same punt independently', async (t) => {
  const { url, connect } = await setup(t)
  const ada = await testAccount(url, 'ada')
  const visitor = connect()
  const walker = connect(ada.token, 'introvert')
  await enter(visitor, profile)
  await enter(walker, privateWalk)
  const { x, z, yaw, height } = hireBerths[0]
  const landing = { x: x - 4.1 * Math.sin(yaw), z: z - 4.1 * Math.cos(yaw), y: height, yaw, pitch: 0 }
  const punt = { id: 0, x, z, yaw, control: false, speed: 0, phase: 0, stroke: 0, drive: 0, steer: 0, low: 0 }
  const warps: string[] = []
  for (const socket of [visitor, walker]) {
    socket.on('warp', () => warps.push(socket.id!))
    socket.emit('move', { ...spawn('parade', 0), seated: true })
    await flush(socket)
  }
  for (const socket of [visitor, walker]) {
    socket.emit('move', landing, true)
    socket.emit('move', { ...landing, punt })
    socket.emit('move', { ...landing, punt: { ...punt, seat: 0 } })
    await flush(socket)
  }
  for (const socket of [visitor, walker]) {
    const riders: string[][] = []
    socket.once('fleet', (boats) => riders.push(...boats.map((boat) => boat.riders)))
    socket.emit('fleet')
    await flush(socket)
    assert.deepEqual(riders, [[socket.id]])
  }
  assert.deepEqual(warps, [])
})
