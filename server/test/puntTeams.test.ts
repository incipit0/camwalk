import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import type { Socket } from 'socket.io-client'
import {
  hireBerths,
  puntArrival,
  type ClientEvents,
  type Pose,
  type Room,
  type ServerEvents,
} from '@camwalk/shared'
import { createWorld } from '../src/world'
import { joinWalker, type WalkHost } from './teamFixtures'

type Visitor = Socket<ServerEvents, ClientEvents>

test(
  'teammates and a guest share a single punt and agree on who is steering',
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
    async function join(name: string, team?: 'host' | WalkHost) {
      const walker = await joinWalker(url, name, team)
      clients.push(walker.socket)
      return walker
    }
    const leader = await join('Ada', 'host')
    const host = leader.socket
    const { socket: mate } = await join('Grace', leader)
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
    const { socket: guest } = await join('Ken')
    board(guest)
    await helm(guest, host.id)
    const denied = new Promise<string>((resolve) => guest.once('notice', resolve))
    guest.emit('move', step(2.86, true))
    assert.match(await denied, /steering/)
    await helm(guest, host.id)
    host.emit('move', step(2.86))
    await helm(mate)
    mate.emit('move', step(2.86, true))
    await helm(host, mate.id)
    await helm(guest, mate.id)

    // While the host is ashore, the punter backs into the river and turns.
    const ashore = { ...step(-4.5), punt: undefined }
    host.emit('move', ashore, true)
    const driver = step(2.86, true)
    const arrival = puntArrival(driver, 0)!
    const boat = driver.punt!
    boat.x += 3 * s
    boat.z += 3 * c
    boat.yaw += 0.2
    boat.speed = -1
    driver.x = boat.x + 2.86 * Math.sin(boat.yaw) + 0.27 * Math.cos(boat.yaw)
    driver.z = boat.z + 2.86 * Math.cos(boat.yaw) - 0.27 * Math.sin(boat.yaw)
    const moved = new Promise<void>((resolve) => {
      host.once('moved', () => resolve())
    })
    mate.emit('move', driver)
    await moved

    // A nearby guest cannot use a team jump. A forged pole or seat claim
    // cannot steal either, even on the correct team.
    const reject = async (sender: Visitor, pos: Pose) => {
      const correction = new Promise<Pose>((resolve) => sender.once('warp', resolve))
      sender.emit('move', pos, true, mate.id)
      return await correction
    }
    assert.equal((await reject(guest, arrival)).punt?.id, 0)
    assert.equal((await reject(host, driver)).punt, undefined)
    assert.equal((await reject(host, { ...arrival, punt: { ...arrival.punt, seat: 1 } })).punt, undefined)

    const joined = new Promise<Pose>((resolve) => {
      mate.once('moved', (id, point, teleport) => {
        assert.equal(id, host.id)
        assert.equal(teleport, true)
        resolve(point)
      })
    })
    // The lift began at the berth. Its stale position must not move the boat.
    host.emit('move', arrival, true, mate.id)
    const passenger = await joined
    assert.deepEqual(passenger, puntArrival(driver, 0))
    await helm(host, mate.id)
    await helm(guest, mate.id)
    const left = new Promise<void>((resolve) => host.once('moved', () => resolve()))
    mate.emit('move', ashore, true)
    await left
    const stillAboard = await reject(host, arrival)
    assert.equal(stillAboard.punt?.control, false)
    assert.equal(stillAboard.punt?.speed, 0)
    await helm(host)
  }
)
