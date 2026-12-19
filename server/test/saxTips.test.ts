import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import { io, type Socket } from 'socket.io-client'
import {
  canTipSax,
  coats,
  saxCase,
  tipCooldownMs,
  type ClientEvents,
  type Pose,
  type ServerEvents,
} from '@camwalk/shared'
import { createWorld } from '../src/world'

const near: Pose = { ...saxCase, z: saxCase.z - 2, y: 0.033, yaw: 0, pitch: -0.3, bodyYaw: 3 }

test('Only a walker on the pavement within reach of the case can tip', () => {
  assert.ok(canTipSax({ ...near, z: saxCase.z - 2.84 }))
  assert.ok(!canTipSax({ ...near, z: saxCase.z - 2.86 }))
  assert.ok(!canTipSax({ ...near, y: 0.8 }))
  assert.ok(!canTipSax({ ...near, seated: true }))
  assert.ok(!canTipSax({ ...near, punt: {} as Pose['punt'] }))
})

test(
  'Tips echo once per walker and respect private teams and public visibility',
  { timeout: 10000 },
  async (t) => {
    let now = Date.now()
    const world = createWorld(':memory:', undefined, {
      now: () => now,
      google: {
        clientId: 'tip-test',
        verify: async (sub) => ({ sub, email: sub + '@example.org', email_verified: true }),
      },
    })
    const sockets: Socket<ServerEvents, ClientEvents>[] = []
    t.after(async () => {
      for (const socket of sockets) socket.disconnect()
      await world.close()
    })
    world.http.listen(0, '127.0.0.1')
    await once(world.http, 'listening')
    const address = world.http.address()
    assert(address && typeof address !== 'string')
    const url = 'http://127.0.0.1:' + address.port
    async function join(name: string, team: boolean) {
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
      const socket: Socket<ServerEvents, ClientEvents> = io(url, {
        auth: { session },
        transports: ['websocket'],
        reconnection: false,
      })
      sockets.push(socket)
      const tips: Parameters<ServerEvents['tipped']>[] = []
      socket.on('tipped', (id, origin) => tips.push([id, origin]))
      const welcome = await socket.emitWithAck('join', {
        name,
        coat: coats.Honey,
        public: !team,
        team: team ? 'match' : undefined,
      })
      if ('error' in welcome) assert.fail(welcome.error)
      // Flush the socket in order, including during the lobby, without sleeps.
      const flush = () => socket.emitWithAck('follow', 'not-a-member')
      return { socket, tips, flush }
    }
    const host = await join('Ada', true)
    const mate = await join('Lin', true)
    const guest = await join('Grace', false)
    for (const { socket } of [host, mate]) socket.emit('ready', true)
    await mate.flush()
    assert.ok(await host.socket.emitWithAck('startWalk'))
    guest.socket.emit('move', near, true)
    await guest.flush()
    host.socket.emit('tip') // still on King's Parade
    host.socket.emit('move', { ...near, y: 1 }, true)
    host.socket.emit('tip')
    host.socket.emit('move', near, true)
    host.socket.emit('tip')
    host.socket.emit('tip')
    await host.flush()
    await Promise.all([mate.flush(), guest.flush()])
    assert.deepEqual(host.tips, [[host.socket.id, near]])
    assert.deepEqual(mate.tips, host.tips)
    assert.deepEqual(guest.tips, [])

    host.socket.emit('mingle', true)
    await host.flush()
    guest.socket.emit('tip')
    await guest.flush()
    now += tipCooldownMs - 1
    host.socket.emit('tip')
    await host.flush()
    assert.deepEqual(host.tips.at(-1), [guest.socket.id, near])
    assert.equal(host.tips.length, 2)
    now++
    host.socket.emit('tip')
    await host.flush()
    await Promise.all([mate.flush(), guest.flush()])
    assert.deepEqual(guest.tips, [
      [guest.socket.id, near],
      [host.socket.id, near],
    ])
    assert.deepEqual(mate.tips, [
      [host.socket.id, near],
      [host.socket.id, near],
    ])
  }
)
