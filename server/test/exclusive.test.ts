import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test, type TestContext } from 'node:test'
import { io, type Socket } from 'socket.io-client'
import {
  coats,
  hireBerths,
  marketStalls,
  poseVersion,
  rizzRange,
  spawn,
  terrainHeight,
  type Chat,
  type ClientEvents,
  type Join,
  type Room,
  type ServerEvents,
} from '@camwalk/shared'
import { createWorld } from '../src/world'
import { inviteFriend, social, testAccount } from './teamFixtures'

type Visitor = Socket<ServerEvents, ClientEvents>
const profile = { name: 'Ada', coat: coats.Moss }
const lobby = { ...profile, team: 'invite' as const }
const exclusive = { ...profile, team: 'exclusive' as const }

async function setup(t: TestContext) {
  const world = createWorld(':memory:', undefined, {
    google: {
      clientId: 'exclusive-test',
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
  function connect(session?: string, transport = 'websocket') {
    const client: Visitor = io(url, {
      auth: { poseVersion, session },
      transports: [transport],
      reconnection: false,
      ackTimeout: 3000,
    })
    clients.push(client)
    return client
  }
  async function pair() {
    const ada = await testAccount(url, 'ada')
    const grace = await testAccount(url, 'grace')
    const host = connect(ada.token)
    const peer = connect(grace.token)
    const { room } = await enter(host, lobby)
    const invitation = await inviteFriend(url, ada, grace, room.code)
    const joined = await enter(peer, { ...lobby, name: 'Grace', invitation })
    return { host, peer, grace, room, joined }
  }
  return { url, connect, pair }
}

async function enter(socket: Visitor, options: Join) {
  const result = await socket.emitWithAck('join', options)
  if ('error' in result) assert.fail(result.error)
  return result
}

// Wait for earlier events on the same connection without racing a timer.
const flush = (socket: Visitor) => socket.emitWithAck('follow', 'not-a-member')

function roomWhen(socket: Visitor, accept: (room: Room) => boolean) {
  return new Promise<Room>((resolve) => {
    function changed(room: Room) {
      if (!accept(room)) return
      socket.off('room', changed)
      resolve(room)
    }
    socket.on('room', changed)
  })
}

async function start(host: Visitor, ...others: Visitor[]) {
  const started = [host, ...others].map((s) => roomWhen(s, (room) => !room.lobby))
  assert.equal(await host.emitWithAck('startExclusiveWalk'), true)
  for (const room of await Promise.all(started)) {
    assert.equal(room.exclusive, true)
    assert.equal(room.team, 'invite')
    assert.equal(room.members.length, 1 + others.length)
  }
}

test('a lobby cannot receive street activity queued with the join', async (t) => {
  const { url, connect } = await setup(t)
  const ada = await testAccount(url, 'ada')
  const host = connect(ada.token, 'polling')
  let receivedFleet = false
  host.on('fleet', () => {
    receivedFleet = true
  })
  // Queue these before connecting so polling can deliver them in one batch.
  const joined = enter(host, lobby)
  host.emit('fleet')
  host.emit('voice', true, 'nearby')
  const pip = host.emitWithAck('pipOpen')
  assert.ok((await joined).room.lobby)
  assert.equal(await pip, false)
  assert.equal(receivedFleet, false)
  const launch = roomWhen(host, (room) => !room.lobby)
  await start(host)
  assert.equal((await launch).members[0].voice, false)
})

test(
  'a solo host can start immediately and recover an exclusive walk without going public',
  { timeout: 15000 },
  async (t) => {
    const { url, connect } = await setup(t)
    assert('error' in (await connect().emitWithAck('join', exclusive)))
    const ada = await testAccount(url, 'ada')
    const grace = await testAccount(url, 'grace')
    const host = connect(ada.token)
    assert('error' in (await host.emitWithAck('join', { ...profile, team: 'introvert' } as unknown as Join)))
    const visitor = connect(grace.token)
    const counts: number[] = []
    visitor.on('onlineCount', (count) => counts.push(count))
    await enter(visitor, { ...profile, team: 'solo' })
    const { room } = await enter(host, lobby)
    await start(host)
    assert.equal(await host.emitWithAck('startWalk'), false)
    assert.equal(await host.emitWithAck('startExclusiveWalk'), false)
    assert('error' in (await connect(ada.token).emitWithAck('join', exclusive)))

    // The old team's invitation disappears when its last player disconnects.
    const invite = await inviteFriend(url, ada, grace, room.code)
    const [friend] = (await social(url, grace.token)).data
    assert.equal(friend.online, true)
    assert.deepEqual(friend.invitation, { id: invite, exclusive: true, walking: true, members: 1 })
    await flush(visitor)
    const expired = new Promise<void>((resolve) => visitor.once('friendsChanged', resolve))
    host.io.engine.close()
    await expired
    assert('error' in (await visitor.emitWithAck('acceptInvite', invite)))
    const returning = connect(ada.token)
    const resumed = await enter(returning, exclusive)
    assert.equal(resumed.room.exclusive, true)
    assert.equal(resumed.room.lobby, undefined)
    assert.equal(resumed.room.members.length, 1)
    await flush(visitor)
    assert.deepEqual(new Set(counts), new Set([1]))
  }
)

test(
  'only the host can start an exclusive team and only the disconnected member can reclaim a seat',
  { timeout: 15000 },
  async (t) => {
    const { url, connect, pair } = await setup(t)
    const { host, peer, grace, room, joined } = await pair()
    const lin = await testAccount(url, 'lin')
    assert.equal(await peer.emitWithAck('startExclusiveWalk'), false)
    await start(host, peer)
    const remaining = roomWhen(host, (r) => r.members.length === 1)
    peer.io.engine.close()
    assert.equal((await remaining).exclusive, true)
    const proof = { ...lobby, room: room.code, resume: joined.token }
    assert('error' in (await connect(lin.token).emitWithAck('join', proof)))
    const returning = connect(grace.token)
    assert('error' in (await returning.emitWithAck('join', { ...proof, resume: 'wrong' })))
    const resumed = await enter(returning, proof)
    assert.equal(resumed.room.code, room.code)
    assert.equal(resumed.room.exclusive, true)
    assert.equal(resumed.room.members.length, 2)
    assert.ok(await returning.emitWithAck('follow', host.id!))
  }
)

test(
  'exclusive teammates share chat, voice, movement and effects only inside their city',
  { timeout: 15000 },
  async (t) => {
    const { url, connect, pair } = await setup(t)
    const { host, peer, room } = await pair()
    const solo = connect((await testAccount(url, 'lin')).token)
    const visitor = connect()
    await start(host, peer)
    const separate = await enter(solo, exclusive)
    const walkers = [host, peer, solo, visitor]
    const leaks: string[] = []
    const chats: Chat[][] = walkers.map(() => [])
    const signals: string[] = []
    const effects: string[] = []
    const links: string[] = []
    const moves: string[] = []
    const counts: number[] = []
    for (const [i, socket] of walkers.entries()) {
      const permitted = (id: string) => {
        if (id === socket.id || (i < 2 && (id === host.id || id === peer.id))) return true
        leaks.push(id)
        return false
      }
      socket.on('onlineCount', (count) => {
        if (socket === visitor) counts.push(count)
        else leaks.push('onlineCount')
      })
      socket.on('nearby', (players) => leaks.push(...players.map((p) => p.id)))
      socket.on('walkersInRange', (players) => players.forEach((p) => permitted(p.id)))
      socket.on('voiceLinks', (_, peers) =>
        peers.forEach((p) => {
          if (permitted(p.id)) links.push(p.id)
        })
      )
      socket.on('signal', (id) => {
        if (permitted(id)) signals.push(id)
      })
      socket.on('moved', (id) => {
        if (permitted(id)) moves.push(id)
      })
      socket.on('teleport', (id) => permitted(id))
      socket.on('chat', (line) => {
        permitted(line.by)
        chats[i].push(line)
      })
      socket.on('effect', (id, kind) => {
        if (permitted(id) && socket === peer && id === host.id) effects.push(kind)
      })
      socket.on('rizz', (_, ids, caster) => {
        permitted(caster)
        ids.forEach(permitted)
      })
    }
    const outside = await enter(visitor, profile)
    for (const socket of walkers) {
      socket.emit('voice', true, 'nearby', true)
      await flush(socket)
    }
    for (const socket of walkers) {
      for (const other of walkers)
        if (other !== socket) socket.emit('signal', other.id!, { description: { type: 'offer', sdp: 'v=0' } })
      await flush(socket)
    }
    host.emit('chat', { scope: 'team', roomCode: room.code, text: 'Team' })
    host.emit('chat', { scope: 'global', roomCode: room.code, text: 'Never public' })
    solo.emit('chat', { scope: 'team', roomCode: separate.room.code, text: 'Solo team' })
    solo.emit('chat', { scope: 'global', roomCode: separate.room.code, text: 'Also private' })
    visitor.emit('chat', { scope: 'global', roomCode: outside.room.code, text: 'Public' })
    const origin = { ...spawn('parade', 0), yaw: 0 }
    const target = { ...origin, z: origin.z - rizzRange.z }
    for (const socket of [peer, solo, visitor]) {
      socket.emit('move', target)
      await flush(socket)
    }
    const impact = new Promise<string[]>((resolve) => peer.once('rizz', (_, ids) => resolve(ids)))
    host.emit('move', origin)
    host.emit('rizz', 'z', target)
    assert.deepEqual(await impact, [peer.id])

    const stall = marketStalls[0]
    const x = stall.x + Math.sin(stall.yaw)
    const z = stall.z + Math.cos(stall.yaw)
    for (const socket of [host, solo, visitor]) {
      socket.emit('move', { x, z, y: terrainHeight(x, z), yaw: 0, pitch: 0 }, true)
      assert.equal(await socket.emitWithAck('orderFood', stall.id, stall.dishes[0].id), 'served')
      socket.emit('sip')
      assert.ok(await socket.emitWithAck('pipOpen'))
    }
    await Promise.all(walkers.map(flush))
    assert.deepEqual(
      chats[2].map((m) => [m.scope, m.text]),
      [['team', 'Solo team']]
    )
    assert.deepEqual(
      chats[3].map((m) => m.text),
      ['Public']
    )
    for (const channel of chats.slice(0, 2)) {
      assert(channel.some((m) => m.text === 'Team'))
      assert(channel.some((m) => m.kind === 'rizz' && m.scope === 'team'))
    }
    assert.deepEqual(counts, [1])
    assert.deepEqual(new Set(links), new Set([host.id, peer.id]))
    assert.deepEqual(signals.sort(), [host.id, peer.id].sort())
    assert(moves.includes(host.id!))
    assert(effects.includes('bell') && effects.includes('sip'))
    assert.deepEqual(leaks, [])
  }
)

test(
  'accepting invitations switches the live socket between exclusive and public audiences',
  { timeout: 15000 },
  async (t) => {
    const { url, connect } = await setup(t)
    const ada = await testAccount(url, 'ada')
    const grace = await testAccount(url, 'grace')
    const lin = await testAccount(url, 'lin')
    const host = connect(ada.token)
    const traveller = connect(grace.token)
    const guide = connect(lin.token)
    const { room } = await enter(host, lobby)
    await start(host)
    const outside = await enter(guide, { ...profile, name: 'Lin', team: 'solo' })
    await enter(traveller, { ...profile, name: 'Grace', team: 'solo' })
    await flush(traveller)
    const counts: number[] = []
    const received: string[] = []
    traveller.on('onlineCount', (n) => counts.push(n))
    traveller.on('chat', (m) => received.push(m.text))
    const invitation = await inviteFriend(url, ada, grace, room.code)
    const inside = await traveller.emitWithAck('acceptInvite', invitation)
    assert('room' in inside && inside.room.exclusive && inside.room.code === room.code)
    assert.ok(await traveller.emitWithAck('follow', host.id!))
    guide.emit('chat', { scope: 'global', roomCode: outside.room.code, text: 'Public before' })
    await flush(guide)
    host.emit('chat', { scope: 'team', roomCode: room.code, text: 'Private before' })
    await flush(host)
    await flush(traveller)
    assert.deepEqual(received, ['Private before'])
    assert.deepEqual(counts, [])

    const back = await inviteFriend(url, lin, grace, outside.room.code)
    const returned = await traveller.emitWithAck('acceptInvite', back)
    assert('room' in returned && !returned.room.exclusive && returned.room.code === outside.room.code)
    assert.equal(await traveller.emitWithAck('follow', host.id!), false)
    assert.ok(await traveller.emitWithAck('follow', guide.id!))
    host.emit('chat', { scope: 'team', roomCode: room.code, text: 'Private after' })
    await flush(host)
    guide.emit('chat', { scope: 'global', roomCode: outside.room.code, text: 'Public after' })
    await flush(guide)
    await flush(traveller)
    assert.deepEqual(received, ['Private before', 'Public after'])
    assert.equal(counts.at(-1), 2)
  }
)

test(
  'public and exclusive players can use the same chair and hire the same punt independently',
  { timeout: 15000 },
  async (t) => {
    const { connect, pair } = await setup(t)
    const visitor = connect()
    await enter(visitor, profile)
    const { host: walker, peer: teammate } = await pair()
    await start(walker, teammate)
    const { x, z, yaw, height } = hireBerths[0]
    const landing = { x: x - 4.1 * Math.sin(yaw), z: z - 4.1 * Math.cos(yaw), y: height, yaw, pitch: 0 }
    const punt = { id: 0, x, z, yaw, control: false, speed: 0, phase: 0, stroke: 0, drive: 0, steer: 0, low: 0 }
    const warps: string[] = []
    for (const socket of [visitor, walker]) {
      socket.on('warp', () => warps.push(socket.id!))
      socket.emit('move', { ...spawn('parade', 0), seated: true })
      await flush(socket)
    }
    for (const socket of [visitor, walker, teammate]) {
      socket.emit('move', landing, true)
      socket.emit('move', { ...landing, punt })
      socket.emit('move', { ...landing, punt: { ...punt, seat: socket === teammate ? 1 : 0 } })
      await flush(socket)
    }
    for (const socket of [visitor, walker, teammate]) {
      const riders: string[][] = []
      socket.once('fleet', (boats) => riders.push(...boats.map((boat) => boat.riders)))
      socket.emit('fleet')
      await flush(socket)
      assert.deepEqual(riders, socket === visitor ? [[visitor.id]] : [[walker.id, teammate.id]])
    }
    assert.deepEqual(warps, [])
  }
)
