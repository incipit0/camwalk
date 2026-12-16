import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test, type TestContext } from 'node:test'
import { io, type Socket } from 'socket.io-client'
import { coats, spawn, type ClientEvents, type ServerEvents, type PipReply, type Zone } from '@camwalk/shared'
import { createWorld } from '../src/world'

process.env.OPENAI_API_KEY = ''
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

async function setup(t: TestContext) {
  const world = createWorld(':memory:')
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
  function connect(): Visitor {
    const client: Visitor = io(url, { reconnection: false, transports: ['websocket'], ackTimeout: 3000 })
    clients.push(client)
    return client
  }
  async function join(name: string, room?: string, mingle = false, zone?: Zone) {
    const socket = connect()
    const welcome = await socket.emitWithAck('join', {
      name,
      coat: coats.Moss,
      public: mingle,
      room,
      zone,
    })
    if ('error' in welcome) assert.fail(welcome.error)
    return { ...welcome, socket }
  }
  return { join, connect, url }
}

test('an invitation admits a second visitor, syncs position and chat, and refuses a third', async (t) => {
  const { join, connect } = await setup(t)
  const a = await join('Ada')
  assert.match(a.room.code, /^[a-z0-9]{4}$/i)
  const b = await join('Charles', a.room.code)
  assert.equal(b.room.members.length, 2)
  assert.deepEqual(
    b.room.members.map(({ zone, x, y, z, yaw, pitch }) => [zone, x, y, z, yaw, pitch]),
    [
      ['parade', 5.45, 0, -10, 0.16, -0.025],
      ['parade', 7.15, 0, -13.55, 2.72, 0],
    ]
  )
  assert.notEqual(a.token, b.token)
  const extra = await connect().emitWithAck('join', {
    room: a.room.code,
    name: 'Edith',
    coat: coats.Rose,
    public: false,
  })
  assert('error' in extra)
  const position = { x: 1, y: 0.6, z: 3, yaw: 0, pitch: 0.22, seated: false }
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

test('visitors cross city districts at the same coordinates and Pip follows their area', async (t) => {
  const { join, url } = await setup(t)
  const a = await join('Ada'),
    b = await join('Charles', a.room.code)
  const warps: unknown[] = []
  a.socket.on('warp', (p) => warps.push(p))
  for (const [zone, x, z, pattern] of [
    ['trumpington', 4, 69, /Trumpington|Parade/],
    ['court', 78, 246, /Pembroke/],
    ['river', -130, 232, /River Cam/],
    ['market', 90, -131, /Market/],
    ['parade', 5, -0.5, /King’s Parade/],
    ['centre', 163, -344, /Sidney Sussex/],
  ] as const) {
    const move = next(b.socket, 'moved')
    const entered = next(a.socket, 'room', (r) => r.members[0].zone === zone)
    const p = { x, y: 0.02, z, yaw: 0, pitch: 0.01, seated: false }
    a.socket.emit('move', p)
    assert.deepEqual(await move, [a.socket.id, p])
    await entered
    const res = await fetch(url + '/api/concierge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: a.token, request: 'Where am I?' }),
    })
    assert.match(((await res.json()) as PipReply).message, pattern)
  }
  assert.deepEqual(warps, [])
})
test('non-finite coordinates are ignored and extreme inputs stay on the metre grid', async (t) => {
  const { join } = await setup(t)
  const a = await join('Ada'),
    b = await join('Charles', a.room.code)
  const moved = next(b.socket, 'moved')
  const position = { ...spawn('parade', 0), x: 1e10, z: -1e10, yaw: 0 }
  a.socket.emit('move', { ...position, x: Number.NaN })
  a.socket.emit('move', position)
  assert.deepEqual(await moved, [a.socket.id, { ...position, x: 358, z: -428 }])
})

test('only opt-in visitors meet in the commons and private chat stays in its room', async (t) => {
  const { join } = await setup(t)
  const a = await join('Ada', undefined, true)
  const b = await join('Charles', undefined, true)
  const c = await join('Edith')
  const publicMessages: string[] = []
  const privateMessages: string[] = []
  b.socket.on('chat', (message) => publicMessages.push(message.text))
  c.socket.on('chat', (message) => privateMessages.push(message.text))
  const first = next(b.socket, 'chat', (m) => m.text === 'Morning')
  a.socket.emit('chat', 'Morning')
  await first
  const hidden = next(b.socket, 'nearby', (players) => !players.some((p) => p.id === a.socket.id))
  a.socket.emit('mingle', false)
  await hidden
  a.socket.emit('chat', 'Secret')
  const visible = next(b.socket, 'nearby', (players) => players.some((p) => p.id === a.socket.id))
  a.socket.emit('mingle', true)
  const [nearby] = await visible
  assert(!nearby.some((p) => p.id === c.socket.id))
  assert(!publicMessages.includes('Secret'))
  assert(!privateMessages.includes('Morning'))
})

test('joining from a saved indoor location takes visitors to King’s Parade', async (t) => {
  const { join } = await setup(t)
  for (const zone of ['pub', 'observatory', 'cavendish'] as const) {
    const { room } = await join('Ada', undefined, false, zone)
    const p = room.members[0]
    assert.equal(p.zone, 'parade')
    assert.equal(p.x, spawn('parade', 0).x)
    assert.equal(p.y, 0)
    assert.equal(p.z, spawn('parade', 0).z)
    assert.equal(room.game, null)
    assert.deepEqual(room.unlocked, [])
  }
})

test('legacy game and ticket packets cannot start an activity or interrupt a shared walk', async (t) => {
  const { join } = await setup(t)
  const a = await join('Ada')
  const b = await join('Charles', a.room.code)
  const stale: string[] = []
  a.socket.onAny((event, ...args) => {
    if (
      event === 'ticket' ||
      event === 'game' ||
      (event === 'room' && (args[0].game || args[0].unlocked.length || args[0].fire))
    )
      stale.push(event)
  })
  a.socket.emit('play', 'telescope')
  a.socket.emit('unlock', 'pass')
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
  assert.deepEqual(room.unlocked, [])
})

test('café chairs seat both visitors but cannot be claimed twice', async (t) => {
  const { join } = await setup(t)
  const a = await join('Ada', undefined, false, 'parade')
  const b = await join('Charles', a.room.code)
  const chair = { x: 5.7, y: 0, z: 12.85, yaw: 0, pitch: -0.11, seated: true }
  const first = next(b.socket, 'moved')
  a.socket.emit('move', chair)
  assert.deepEqual(await first, [a.socket.id, chair])
  const occupied = next(b.socket, 'warp')
  b.socket.emit('move', chair)
  assert.equal((await occupied)[0].seated, false)
  const second = next(a.socket, 'moved')
  const other = { ...chair, z: 10.95, yaw: Math.PI }
  b.socket.emit('move', other)
  assert.deepEqual(await second, [b.socket.id, other])
})

test('a photo belongs to the duo album alone', async (t) => {
  const { join } = await setup(t)
  const a = await join('Ada')
  const b = await join('Charles', a.room.code)
  const c = await join('Edith')
  const photo = {
    caption: 'A quiet afternoon',
    data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9ZHGIAAAAASUVORK5CYII=',
  }
  assert.equal(await a.socket.emitWithAck('photo', photo), true)
  const album = await b.socket.emitWithAck('album', 0)
  assert.equal(album.length, 1)
  assert.equal(album[0].caption, photo.caption)
  assert.equal(album[0].data, photo.data)
  assert.deepEqual(await c.socket.emitWithAck('album', 0), [])
})

test('Pip serves both visitors over HTTP and Socket.IO with no API key', async (t) => {
  const { join, url } = await setup(t)
  const a = await join('Ada')
  const b = await join('Charles', a.room.code)
  const served = next(b.socket, 'room', (room) => room.members.every((m) => !!m.item))
  const visits: string[] = []
  b.socket.on('effect', (id, kind) => {
    if (kind === 'bell') visits.push(id)
  })
  const response = await fetch(url + '/api/concierge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: a.token, request: 'two hot chocolates and scones' }),
  })
  const [room] = await served
  assert.deepEqual(visits, [a.socket.id])
  assert.equal(response.status, 200)
  const reply = (await response.json()) as PipReply
  assert.equal(reply.action.kind, 'spawn_item')
  assert.equal(room.members.length, 2)
  for (const visitor of room.members) assert.match(visitor.item!.itemName, /chocolate/i)
  const drop = next(b.socket, 'dropped')
  const update = next(a.socket, 'room', (r) => !r.members[0].item)
  a.socket.emit('drop')
  const [, item, pose] = await drop
  assert.equal(item.itemName, room.members[0].item!.itemName)
  assert.equal(pose.x, room.members[0].x)
  assert.ok((await update)[0].members[1].item)
})

test('Pip gives directions without creating unwanted props or changing rooms', async (t) => {
  const { join, url } = await setup(t)
  const a = await join('Ada')
  const b = await join('Charles', a.room.code)
  const message = next(b.socket, 'chat', (m) => m.by === 'pip')
  const response = await fetch(url + '/api/concierge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: a.token, request: 'Play Cavendish prism' }),
  })
  const reply = (await response.json()) as PipReply
  assert.equal(reply.action.kind, 'tell_cambridge_lore')
  assert.match(reply.message, /Free School Lane/)
  assert.equal((await message)[0].text, reply.message)
  const synced = next(a.socket, 'room', (r) => r.members[0].public)
  a.socket.emit('mingle', true)
  const [room] = await synced
  assert.ok(room.members.every((p) => !p.item && p.zone === 'parade'))
  assert.equal(room.game, null)
  assert.deepEqual(room.unlocked, [])
})

test('voice signals reach only opted-in, visible peers in the same zone', async (t) => {
  const { join } = await setup(t)
  const a = await join('Ada')
  const { socket: partner } = await join('Charles', a.room.code)
  const { socket: stranger } = await join('Edith', undefined, true)
  const sender = a.socket
  const privateInbox: Parameters<ServerEvents['signal']>[] = []
  const publicInbox: Parameters<ServerEvents['signal']>[] = []
  partner.on('signal', (...args) => privateInbox.push(args))
  stranger.on('signal', (...args) => publicInbox.push(args))

  async function voice(socket: Visitor, on: boolean) {
    const changed = next(socket, 'room', (room) =>
      room.members.some((p) => p.id === socket.id && p.voice === on)
    )
    socket.emit('voice', on)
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
  sender.emit('voice', true)
  sender.emit('signal', stranger.id!, ice) // Private duo.
  sender.emit('move', spawn('market', 0))
  sender.emit('signal', partner.id!, offer) // Same duo, different zone.
  sender.emit('mingle', true)
  sender.emit('signal', stranger.id!, ice) // Both public, different zones.
  sender.emit('move', spawn('parade', 0))
  sender.emit('mingle', false)

  // Successful relays to each socket act as ordered barriers for the rejected packets.
  const privateSignal = next(partner, 'signal', (_, data) => !!data.candidate)
  sender.emit('signal', partner.id!, ice)
  await privateSignal
  const publicSignal = next(stranger, 'signal', (_, data) => !!data.description)
  sender.emit('mingle', true)
  sender.emit('signal', stranger.id!, offer)
  await publicSignal
  assert.deepEqual(privateInbox, [[sender.id, ice]])
  assert.deepEqual(publicInbox, [[sender.id, offer]])
})
