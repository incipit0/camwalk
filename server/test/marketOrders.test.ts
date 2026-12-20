import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test, type TestContext } from 'node:test'
import type { Socket } from 'socket.io-client'
import {
  marketItem,
  marketStalls,
  terrainHeight,
  type ClientEvents,
  type Player,
  type Pose,
  type ServerEvents,
} from '@camwalk/shared'
import { createWorld } from '../src/world'
import { joinWalker, type WalkHost } from './teamFixtures'

type Walker = Socket<ServerEvents, ClientEvents>

function at(id: number): Pose {
  const stall = marketStalls.find((s) => s.id === id)!
  const { yaw } = stall
  const x = stall.x + Math.sin(yaw),
    z = stall.z + Math.cos(yaw)
  return { x, y: terrainHeight(x, z), z, yaw, pitch: 0 }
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
  return async (name: string, team?: 'host' | WalkHost) => {
    const walker = await joinWalker(url, name, team)
    const { socket } = walker
    clients.push(socket)
    const served: number[] = []
    let members: Player[] = walker.room.members,
      nearby: Player[] = []
    socket.on('room', (room) => (members = room.members))
    socket.on('nearby', (players) => (nearby = players))
    socket.on('servedFood', (id) => served.push(id))
    return {
      ...walker,
      served,
      item: (who = socket) => [...members, ...nearby].find((p) => p.id === who.id)?.item,
      flush: () => socket.emitWithAck('follow', 'not-a-member'),
    }
  }
}

test('Orders use the last accepted pose and only serve items from the selected stall', async (t) => {
  const join = await market(t)
  const { socket, served, item, flush } = await join('Ada')
  const order = (stall = 0, dish = 'orange') => socket.emitWithAck('orderFood', stall, dish)
  assert.equal(await order(), 'too-far')
  socket.emit('move', { ...at(0), seated: true }, true)
  assert.equal(await order(), 'too-far')
  socket.emit('move', { ...at(0), y: 0 }, true)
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
  const visit = await socket.emitWithAck('pipOpen')
  assert.ok(visit)
  let story = ''
  socket.on('pipUpdate', (id, update) => {
    if (id === visit.id && update.kind === 'answer') story = update.text
  })
  socket.emit('pipTurn', visit.id, { kind: 'story' })
  await flush()
  assert.match(story, /Cambridge Market/)
  assert.deepEqual(item(), marketItem(0, 'orange'))
  const effects: string[] = []
  socket.on('effect', (_, kind) => effects.push(kind))
  const drops: [string, number][] = []
  socket.on('dropped', (_, food, position) => drops.push([food.itemName, position.y]))
  socket.emit('sip')
  socket.emit('drop')
  socket.emit('move', at(20), true)
  assert.equal(await order(20, 'tea'), 'served')
  assert.deepEqual(drops, [['Orange juice', at(0).y]])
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

test('Only the buyer gets food and vendor reactions reach teammates and local walkers', async (t) => {
  const join = await market(t)
  const host = await join('Ada', 'host')
  const mate = await join('Lin', host)
  const guest = await join('Jo')
  const order = () => host.socket.emitWithAck('orderFood', 0, 'orange')
  assert.equal(await order(), 'unavailable')
  host.socket.emit('ready', true)
  mate.socket.emit('ready', true)
  await mate.flush()
  assert.ok(await host.socket.emitWithAck('startWalk'))

  host.socket.emit('move', at(0), true)
  assert.equal(await order(), 'served')
  await Promise.all([mate.flush(), guest.flush()])
  assert.deepEqual(mate.served, [0])
  assert.deepEqual(mate.item(host.socket), marketItem(0, 'orange'))
  assert.equal(mate.item(), undefined)
  assert.deepEqual(guest.served, [])
  assert.equal(guest.item(host.socket), undefined)

  guest.socket.emit('move', at(0), true)
  await guest.flush()
  host.socket.emit('drop')
  assert.equal(await order(), 'served')
  await Promise.all([mate.flush(), guest.flush()])
  assert.deepEqual(guest.served, [0])
  assert.deepEqual(guest.item(host.socket), marketItem(0, 'orange'))
  assert.equal(guest.item(), undefined)
  assert.deepEqual(mate.served, [0, 0])
})
