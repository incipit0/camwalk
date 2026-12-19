import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test, type TestContext } from 'node:test'
import { io, type Socket } from 'socket.io-client'
import {
  coats,
  marketItem,
  marketStalls,
  type ClientEvents,
  type Player,
  type Pose,
  type ServerEvents,
} from '@camwalk/shared'
import { createWorld } from '../src/world'

type Walker = Socket<ServerEvents, ClientEvents>

function at(id: number): Pose {
  const stall = marketStalls.find((s) => s.id === id)!
  const { x, z, yaw } = stall
  return { x: x + Math.sin(yaw), y: 0, z: z + Math.cos(yaw), yaw, pitch: 0 }
}

async function market(t: TestContext, now = Date.now) {
  const world = createWorld(':memory:', undefined, {
    now,
    google: {
      clientId: 'market-test',
      verify: async (sub) => ({ sub, email: sub + '@example.org', email_verified: true }),
    },
  })
  const clients: Walker[] = []
  t.after(async () => {
    for (const client of clients) client.disconnect()
    await world.close()
  })
  world.http.listen(0, '127.0.0.1')
  await once(world.http, 'listening')
  const address = world.http.address()
  assert(address && typeof address !== 'string')
  const url = 'http://127.0.0.1:' + address.port
  return async (name: string, team = false) => {
    let session
    if (team) {
      const reply = await fetch(url + '/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: name }),
      })
      assert.ok(reply.ok)
      session = (await reply.json()).token
    }
    const socket: Walker = io(url, {
      auth: { session },
      transports: ['websocket'],
      reconnection: false,
      ackTimeout: 3000,
    })
    clients.push(socket)
    const served: number[] = []
    let members: Player[] = [],
      nearby: Player[] = []
    socket.on('room', (room) => (members = room.members))
    socket.on('nearby', (players) => (nearby = players))
    socket.on('servedFood', (id) => served.push(id))
    const welcome = await socket.emitWithAck('join', {
      name,
      coat: coats.Honey,
      public: !team,
      team: team ? 'match' : undefined,
    })
    if ('error' in welcome) assert.fail(welcome.error)
    return {
      socket,
      served,
      item: (who = socket) => [...members, ...nearby].find((p) => p.id === who.id)?.item,
      flush: () => socket.emitWithAck('follow', 'not-a-member'),
    }
  }
}

test('Orders use the last accepted pose and only serve items from the selected stall', async (t) => {
  const join = await market(t)
  const { socket, served, item } = await join('Ada')
  const order = (stall = 0, dish = 'orange') => socket.emitWithAck('orderFood', stall, dish)
  assert.equal(await order(), 'too-far')
  socket.emit('move', { ...at(0), seated: true }, true)
  assert.equal(await order(), 'too-far')
  socket.emit('move', at(0), true)
  assert.equal(await order(-1), 'unavailable')
  assert.equal(await order(0, 'tea'), 'unavailable')
  assert.equal(await order(0, { itemName: 'Tea' } as unknown as string), 'unavailable')
  assert.equal(await order(20, 'tea'), 'too-far')
  assert.equal(item(), undefined)
  assert.deepEqual(served, [])

  assert.equal(await order(), 'served')
  assert.equal(await order(0, 'apple'), 'hands-full')
  assert.deepEqual(served, [0])
  assert.equal(item()?.itemName, 'Orange juice')
  const effects: string[] = []
  socket.on('effect', (_, kind) => effects.push(kind))
  const drops: string[] = []
  socket.on('dropped', (_, food) => drops.push(food.itemName))
  socket.emit('sip')
  socket.emit('drop')
  socket.emit('move', at(20), true)
  assert.equal(await order(20, 'tea'), 'served')
  assert.deepEqual(drops, ['Orange juice'])
  assert.deepEqual(effects, ['sip'])
  assert.equal(item()?.itemName, 'Tea')
  assert.deepEqual(served, [0, 20])
})

test(
  'Three spaced bites finish an order without clearing a replacement item',
  { timeout: 10000 },
  async (t) => {
    let now = Date.now()
    const join = await market(t, () => now)
    const first = await join('Ada')
    const second = await join('Jo')
    const buyers: string[] = []
    second.socket.on('servedFood', (_, buyer) => buyers.push(buyer))
    for (const { socket } of [first, second]) socket.emit('move', at(16), true)
    await second.flush()
    for (const { socket } of [first, second]) {
      assert.equal(await socket.emitWithAck('orderFood', 16, 'falafel'), 'served')
    }
    assert.deepEqual(buyers, [first.socket.id, second.socket.id])
    const bites: string[] = []
    first.socket.on('effect', (id, kind) => {
      if (kind === 'sip') bites.push(id)
    })
    for (const remaining of [2, 1, 0]) {
      for (const buyer of [first, second]) {
        buyer.socket.emit('sip')
        await buyer.flush()
        assert.equal(buyer.item()?.servings, remaining)
      }
      now += 1199
      for (const buyer of [first, second]) {
        buyer.socket.emit('sip')
        await buyer.flush()
        assert.equal(buyer.item()?.servings, remaining)
      }
      now++
    }
    await first.flush()
    assert.equal(bites.length, 6)
    assert.equal(first.item(second.socket)?.servings, 0)
    first.socket.emit('drop')
    assert.equal(await first.socket.emitWithAck('orderFood', 16, 'halloumi'), 'served')
    await new Promise<void>((resolve) => {
      if (!second.item()) return resolve()
      second.socket.on('room', () => {
        if (!second.item()) resolve()
      })
    })
    await first.flush()
    assert.equal(first.item(second.socket), undefined)
    assert.deepEqual(first.item(), marketItem(16, 'halloumi'))
  }
)

test('Only the buyer gets food and vendor reactions respect lobby and walk visibility', async (t) => {
  const join = await market(t)
  const host = await join('Ada', true)
  const mate = await join('Lin', true)
  const guest = await join('Jo')
  const order = () => host.socket.emitWithAck('orderFood', 0, 'orange')
  assert.equal(await order(), 'unavailable')
  host.socket.emit('ready', true)
  mate.socket.emit('ready', true)
  await mate.flush()
  assert.ok(await host.socket.emitWithAck('startWalk'))

  guest.socket.emit('move', at(0), true)
  await guest.flush()
  host.socket.emit('move', at(0), true)
  assert.equal(await order(), 'served')
  await Promise.all([mate.flush(), guest.flush()])
  assert.deepEqual(mate.served, [0])
  assert.deepEqual(mate.item(host.socket), marketItem(0, 'orange'))
  assert.equal(mate.item(), undefined)
  assert.deepEqual(guest.served, [])
  assert.equal(guest.item(host.socket), undefined)

  host.socket.emit('mingle', true)
  host.socket.emit('drop')
  assert.equal(await order(), 'served')
  await Promise.all([mate.flush(), guest.flush()])
  assert.deepEqual(guest.served, [0])
  assert.deepEqual(guest.item(host.socket), marketItem(0, 'orange'))
  assert.equal(guest.item(), undefined)
  assert.deepEqual(mate.served, [0, 0])
})
