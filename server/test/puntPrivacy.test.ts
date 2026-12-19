import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import { io, type Socket } from 'socket.io-client'
import { coats, hireBerths, type ClientEvents, type Pose, type Room, type ServerEvents } from '@camwalk/shared'
import { createWorld } from '../src/world'

type Visitor = Socket<ServerEvents, ClientEvents>

test(
  'private teammates share a helm while a public guest hires the same berth independently',
  { timeout: 10000 },
  async (t) => {
    const world = createWorld(':memory:', undefined, {
      google: {
        clientId: 'team-test',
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
    const privateIds = new Set<string>(),
      publicIds = new Set<string>()
    async function signIn(name: string) {
      const reply = await fetch(url + '/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: name }),
      })
      assert.ok(reply.ok)
      return (await reply.json()).token
    }
    async function join(name: string, team: boolean) {
      const session = team ? await signIn(name) : undefined
      const socket: Visitor = io(url, { auth: { session }, transports: ['websocket'], reconnection: false })
      clients.push(socket)
      const seen = team ? privateIds : publicIds
      socket.on('moved', (id) => seen.add(id))
      socket.on('nearby', (players) => players.forEach(({ id }) => seen.add(id)))
      socket.on('fleet', (boats) => {
        for (const { driver, riders, seats } of boats)
          for (const id of [driver, ...riders, ...seats]) if (id) seen.add(id)
      })
      const reply = await socket.emitWithAck('join', {
        name,
        coat: coats.Honey,
        public: !team,
        team: team ? 'match' : undefined,
      })
      if ('error' in reply) assert.fail(reply.error)
      return socket
    }

    const host = await join('Ada', true)
    const mate = await join('Grace', true)
    function teamState(accept: (room: Room) => boolean) {
      return new Promise<void>((resolve) => {
        const check: ServerEvents['room'] = (room) => {
          if (!accept(room)) return
          host.off('room', check)
          resolve()
        }
        host.on('room', check)
      })
    }
    const ready = teamState((r) => r.lobby?.ready.length === 2)
    for (const client of [host, mate]) client.emit('ready', true)
    await ready
    assert.ok(await host.emitWithAck('startWalk'))

    const { x, z, yaw, height } = hireBerths[0]
    const s = Math.sin(yaw),
      c = Math.cos(yaw)
    function step(aft: number, control = false): Pose {
      const side = control ? 0.27 : 0
      return {
        x: x + aft * s + side * c,
        z: z + aft * c - side * s,
        y: aft < -4 ? height : 0.4,
        yaw,
        pitch: 0,
        punt: { id: 0, x, z, yaw, control, speed: 0, phase: 0, stroke: 0, drive: 0, steer: 0, low: 0 },
      }
    }
    function board(client: Visitor) {
      client.emit('move', { ...step(-4.5), punt: undefined }, true)
      client.emit('move', step(-4.1))
      client.emit('move', step(2.86))
    }
    function helm(client: Visitor, driver?: string) {
      return new Promise<void>((resolve) => {
        const check: ServerEvents['fleet'] = (boats) => {
          if (!boats.some((b) => b.id === 0 && b.driver === driver && b.riders.includes(client.id!))) return
          client.off('fleet', check)
          resolve()
        }
        client.on('fleet', check)
        client.emit('fleet')
      })
    }
    board(host)
    host.emit('move', step(2.86, true))
    await helm(host, host.id)
    board(mate)
    await helm(mate, host.id)
    // The public guest arrives after the private pair have occupied the berth.
    const guest = await join('Ken', false)
    board(guest)
    guest.emit('move', step(2.86, true))
    await helm(guest, guest.id)
    // Opting in alone must not reveal a teammate’s boat or strand its riders.
    const mixed = teamState((r) => r.members[0].public && !r.members[1].public)
    host.emit('mingle', true)
    await mixed
    host.emit('move', step(2.86))
    await helm(mate)
    mate.emit('move', step(2.86, true))
    await helm(host, mate.id)
    await helm(guest, guest.id)
    assert.deepEqual(privateIds, new Set([host.id, mate.id]))
    assert.deepEqual(publicIds, new Set([guest.id]))
  }
)
