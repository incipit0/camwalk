import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test, type TestContext } from 'node:test'
import { io, type Socket } from 'socket.io-client'
import {
  coats,
  hireBerths,
  poseVersion,
  puntReturnMs,
  puntSeat,
  type ClientEvents,
  type Player,
  type Pose,
  type PuntPose,
  type Room,
  type ServerEvents,
} from '@camwalk/shared'
import { createWorld } from '../src/world'
import { hireFleet } from '../src/punts'

function deck(id = 0, aft = -4.1, input: Partial<PuntPose> = {}): Pose {
  const { x, z, yaw, height } = hireBerths[id]
  const b: PuntPose = {
    id,
    x,
    z,
    yaw,
    phase: 0,
    drive: 0,
    control: false,
    speed: 0,
    stroke: 0,
    steer: 0,
    low: 0,
    ...input,
  }
  const s = Math.sin(b.yaw),
    c = Math.cos(b.yaw)
  const seat = b.seat === undefined ? undefined : puntSeat(b.seat)
  const side = seat?.x ?? (b.control ? 0.27 : 0)
  const d = seat?.z ?? aft
  return {
    x: b.x + side * c + d * s,
    z: b.z - side * s + d * c,
    y: d < -4 ? height : seat ? 0.115 : 0.4,
    yaw: b.yaw,
    pitch: 0,
    seated: !!seat,
    punt: b,
  }
}
function shore(id = 0) {
  return { ...deck(id, -4.6), punt: undefined }
}

async function setup(t: TestContext) {
  const world = createWorld(':memory:')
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
  return async (name: string) => {
    const socket: Socket<ServerEvents, ClientEvents> = io(url, {
      auth: { poseVersion },
      transports: ['websocket'],
      reconnection: false,
      ackTimeout: 3000,
    })
    sockets.push(socket)
    let self: Player
    let nearby: string[] = []
    let warps = 0,
      changes = 0
    socket.on('room', (r) => {
      self = r.members[0]
    })
    socket.on('walkersInRange', (walkers) => {
      nearby = walkers.map((p) => p.id)
    })
    socket.on('warp', () => {
      warps++
    })
    socket.on('fleet', () => {
      changes++
    })
    const result = await socket.emitWithAck('join', { name, coat: coats.Honey, zone: 'river' })
    if ('error' in result) assert.fail(result.error)
    // A round trip gives a barrier for testing races without relying on sleeps.
    const flush = () => socket.emitWithAck('follow', 'not-a-member')
    const fleetEvent = () =>
      new Promise<Parameters<ServerEvents['fleet']>[0]>((resolve) => socket.once('fleet', resolve))
    await flush()
    return {
      socket,
      id: socket.id!,
      fleetEvent,
      get changes() {
        return changes
      },
      async move(p: Pose, teleport = false, accepted = true) {
        const before = warps
        socket.emit('move', p, teleport)
        await flush()
        assert.equal(warps - before, accepted ? 0 : 1)
      },
      async board(id = 0) {
        socket.emit('move', shore(id), true)
        await this.move(deck(id))
      },
      async pose() {
        socket.emit('voice', false)
        await flush()
        return self
      },
      async inRange() {
        await flush()
        return nearby
      },
      async fleet() {
        await flush()
        const reply = fleetEvent()
        socket.emit('fleet')
        return reply
      },
    }
  }
}

test(
  'One helm and four seats are shared. A driver carries their passengers through a turn.',
  { timeout: 15000 },
  async (t) => {
    const join = await setup(t)
    const a = await join('Ada'),
      b = await join('Grace'),
      c = await join('Lin')
    await a.board()
    await a.move(deck(0, 2.86, { control: true }))
    await b.board()
    await c.board()
    await b.move(deck(0, 2.86, { control: true }), false, false)
    assert.equal((await b.pose()).punt?.control, false)
    await b.move(deck(0, 1.2, { seat: 0 }))
    await c.move(deck(0, 1.2, { seat: 0 }), false, false)
    await c.move(deck(0, 1.2, { seat: 1 }))
    const [boat] = await c.fleet()
    assert.equal(boat.driver, a.id)
    assert.deepEqual(boat.seats, [b.id, c.id, null, null])
    assert.deepEqual(boat.riders, [a.id, b.id, c.id])
    const { x, z, yaw } = hireBerths[0]
    const moved = { x: x - 2, z: z + 0.9, yaw: yaw - 0.25 }
    const changes = a.changes
    await a.move(deck(0, 2.86, { ...moved, control: true, speed: -1.5, drive: -3, steer: -2, low: -1 }))
    assert.equal(a.changes, changes, 'motion should use moved packets only')
    assert.equal((await a.pose()).punt?.drive, -1)
    assert.equal((await a.pose()).punt?.steer, -1)
    // Even a late seat packet describing the old bow must follow the current hull.
    await b.move(deck(0, 1.2, { seat: 0 }))
    for (const [seat, client] of [b, c].entries()) {
      const p = await client.pose(),
        expected = deck(0, 1.2, { ...moved, seat })
      assert.equal(p.seated, true)
      assert.equal(p.punt?.seat, seat)
      assert.ok(Math.hypot(p.x - expected.x, p.z - expected.z) < 1e-7)
      assert.ok(Math.abs(p.bodyYaw! - moved.yaw) < 1e-7)
    }
    await a.move(deck(0, 2.86, { ...moved, seat: 0 }), false, false)
    await a.move(deck(0, 2.86, moved))
    assert.equal((await b.fleet())[0].driver, undefined)
    await b.move(deck(0, 1.2, moved))
    await b.move(deck(0, 2.86, { ...moved, control: true }))
    assert.equal((await a.fleet())[0].driver, b.id)
    await b.move(shore(), true)
    assert.deepEqual((await a.fleet())[0].riders, [a.id, c.id])
    assert.equal((await c.pose()).seated, true)
    await a.move(deck(0, 2.86, { ...moved, control: true }))
    assert.equal((await c.fleet())[0].driver, a.id)
    const disconnected = c.fleetEvent()
    a.socket.disconnect()
    assert.equal((await disconnected)[0].driver, undefined)
    await c.move(deck(0, 1.2, moved))
    await c.move(deck(0, 2.86, { ...moved, control: true }))
    assert.equal((await c.fleet())[0].driver, c.id)
  }
)

test('A passer-by receives the crew on entering the river area', { timeout: 10000 }, async (t) => {
  const join = await setup(t)
  const driver = await join('Ada'),
    visitor = await join('Grace')
  await visitor.move({ ...shore(), x: 15, z: 0 }, true)
  await driver.board()
  await driver.move(deck(0, 2.86, { control: true }))
  const [remote] = await visitor.fleet()
  assert.deepEqual(remote.riders, [])
  const arrived = visitor.fleetEvent()
  await visitor.move(shore(), true)
  assert.equal((await arrived)[0].driver, driver.id)
})

test(
  'A passing walker sees the punt crew across areas as the hull enters and leaves view',
  { timeout: 10000 },
  async (t) => {
    const join = await setup(t)
    const driver = await join('Ada')
    const visitor = await join('Grace')
    const passenger = await join('Lin')
    const { x, z } = hireBerths[0]
    const bank = (distance: number) => ({ ...shore(), x: x + distance, z })
    await visitor.move(bank(121), true)
    await driver.board()
    await driver.move(deck(0, 2.86, { control: true }))
    await passenger.board()
    await passenger.move(deck(0, 1.2, { seat: 0 }))
    assert.deepEqual((await visitor.fleet())[0].riders, [])
    const seen: string[][] = []
    visitor.socket.on('nearby', (players) => seen.push(players.map((p) => p.id)))
    const arrived = visitor.fleetEvent()
    await visitor.move(bank(119))
    assert.equal((await arrived)[0].driver, driver.id)
    const changes = visitor.changes
    await visitor.move(bank(120))
    assert.equal(visitor.changes, changes)
    // Only the driver sends a pose. The hull carries both riders out of view.
    const left = visitor.fleetEvent()
    await driver.move(deck(0, 2.86, { control: true, x: x - 3 }))
    assert.deepEqual((await left)[0].riders, [])
    assert.deepEqual(seen, [[driver.id, passenger.id], []])
  }
)

test('A seated listener moves with a silent driver for nearby voice', { timeout: 10000 }, async (t) => {
  const join = await setup(t)
  const driver = await join('Ada'),
    listener = await join('Grace'),
    speaker = await join('Lin')
  await driver.board()
  await driver.move(deck(0, 2.86, { control: true }))
  await listener.board()
  await listener.move(deck(0, 1.2, { seat: 0 }))
  await speaker.move(shore(), true)
  const distance = () =>
    new Promise<number>((resolve) => {
      const check: ServerEvents['voiceLinks'] = (_, links) => {
        const d = links.find((l) => l.id === speaker.id)?.hear
        if (typeof d !== 'number') return
        listener.socket.off('voiceLinks', check)
        resolve(d)
      }
      listener.socket.on('voiceLinks', check)
    })
  const moored = distance()
  speaker.socket.emit('voice', true, 'nearby', true)
  listener.socket.emit('voice', true, 'nearby', false)
  const before = await moored
  const departing = distance()
  await driver.move(deck(0, 2.86, { control: true, x: hireBerths[0].x - 3 }))
  assert.ok((await departing) > before + 1)
})

test('A silent crew moves out of range together without a passenger update', async (t) => {
  const join = await setup(t)
  const driver = await join('Ada')
  const passenger = await join('Grace')
  const walker = await join('Lin')
  await driver.board()
  await driver.move(deck(0, 2.86, { control: true }))
  await passenger.board()
  const seat = deck(0, 1.2, { seat: 0 })
  await passenger.move(seat)
  await walker.move({ ...shore(), x: seat.x + 23, z: seat.z }, true)
  assert.ok((await passenger.inRange()).includes(walker.id))
  await driver.move(deck(0, 2.86, { control: true, x: hireBerths[0].x - 3 }))
  assert.deepEqual(await passenger.inRange(), [driver.id])
  assert.deepEqual(await walker.inRange(), [])
})

test('Every marked landing accepts a boarding step at the bow', { timeout: 10000 }, async (t) => {
  const join = await setup(t)
  const walker = await join('Ada')
  for (const id of hireBerths.keys()) {
    await walker.board(id)
    const [boat] = await walker.fleet()
    assert.equal(boat.id, id)
    assert.deepEqual(boat.riders, [walker.id])
  }
})

test(
  'A vacated punt holds its own place for later visitors, and the next berth can depart independently',
  { timeout: 10000 },
  async (t) => {
    const join = await setup(t)
    const a = await join('Ada')
    await a.board()
    await a.move(deck(0, 2.86, { control: true }))
    const { x, z } = hireBerths[0]
    const away = { x: x - 2, z: z + 0.9 }
    await a.move(deck(0, 2.86, { ...away, control: true, speed: -1 }))
    await a.move(shore(), true)
    const b = await join('Grace')
    const [empty] = await b.fleet()
    assert.deepEqual(
      { ...empty },
      { id: 0, ...away, yaw: hireBerths[0].yaw, riders: [], seats: [null, null, null, null], speed: 0 }
    )
    await a.move(deck(0), false, false)
    await b.board(1)
    await b.move(deck(1, 2.86, { control: true }))
    const boats = await a.fleet()
    assert.equal(boats.length, 2)
    assert.equal(boats.find((v) => v.id === 1)?.driver, b.id)
    assert.deepEqual(
      boats.find((v) => v.id === 0),
      empty
    )
  }
)

test(
  'Invalid hulls, claims made from shore and distant transfers cannot move or steal a punt',
  { timeout: 10000 },
  async (t) => {
    const join = await setup(t)
    const a = await join('Ada')
    await a.move(deck(0), false, false)
    // A short step at the river end still cannot bypass the landing.
    await a.move({ ...deck(0, 3.38), punt: undefined }, true)
    await a.move(deck(0, 3.38), false, false)
    await a.board()
    for (const invalid of [
      { id: 9999 },
      { seat: 4 },
      { seat: 0, control: true },
      { phase: Infinity },
      { x: -300, control: true },
    ])
      await a.move(deck(0, 2.86, invalid), false, false)
    await a.move(deck(hireBerths.length - 1), false, false)
    const [boat] = await a.fleet()
    assert.equal(boat.id, 0)
    assert.equal(boat.x, hireBerths[0].x)
    assert.equal(boat.driver, undefined)
    await a.move(shore(), true)
    assert.deepEqual(await a.fleet(), [])
  }
)

function vacantBoat(t: TestContext, { swapped = false } = {}) {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let returns = 0
  const fleet = hireFleet(() => returns++)
  t.after(() => fleet.close())
  const player: Player = {
    id: 'walker',
    name: 'Ada',
    coat: coats.Honey,
    slot: 0,
    zone: 'river',
    voice: false,
    ...shore(),
  }
  const room: Room = { code: 'trip', members: [player], fire: false, game: null }
  function move(p: Pose) {
    const status = fleet.move(player, p)
    assert.notEqual(typeof status, 'string', String(status))
    Object.assign(player, p)
  }
  const { x, z, yaw } = hireBerths[0]
  const away = swapped
    ? { x: hireBerths[1].x, z: hireBerths[1].z }
    : { x: x + 3 * Math.sin(yaw), z: z + 3 * Math.cos(yaw) }
  move(deck())
  move(deck(0, 2.86, { control: true }))
  move(deck(0, 2.86, { ...away, control: true }))
  move(shore(1))
  return { move, away, room, fleet, player, returns: () => returns }
}

test('An abandoned punt returns after one minute of continuous vacancy, including after a rescue', (t) => {
  const { move, away, room, fleet, player, returns } = vacantBoat(t)
  t.mock.timers.tick(puntReturnMs - 1)
  assert.equal(fleet.snapshot(room, player)[0].x, away.x)
  move(deck(1))
  move(deck(1, -0.25))
  move(deck(0, -3.34, away))
  t.mock.timers.tick(puntReturnMs)
  assert.equal(returns(), 0)
  move(shore())
  t.mock.timers.tick(puntReturnMs - 1)
  assert.equal(returns(), 0)
  t.mock.timers.tick(1)
  assert.equal(returns(), 1)
  assert.deepEqual(fleet.snapshot(room, player), [])
})

test('A manoeuvring punt blocks return until the home berth clears', (t) => {
  const { move, returns } = vacantBoat(t)
  move(deck(1))
  move(deck(1, 2.86, { control: true }))
  const { x, z } = hireBerths[0]
  move(deck(1, 2.86, { x, z, control: true }))
  t.mock.timers.tick(puntReturnMs)
  assert.equal(returns(), 0)
  move(deck(1, 2.86, { control: true }))
  t.mock.timers.tick(5000)
  assert.equal(returns(), 1)
})

test('Deserted punts that traded berths can return together after the second timer expires', (t) => {
  const { move, room, fleet, player, returns } = vacantBoat(t, { swapped: true })
  t.mock.timers.tick(1000)
  move(deck(1))
  move(deck(1, 2.86, { control: true }))
  const { x, z } = hireBerths[0]
  move(deck(1, 2.86, { x, z, control: true }))
  move(shore())
  t.mock.timers.tick(puntReturnMs - 1)
  assert.equal(fleet.snapshot(room, player).length, 2)
  t.mock.timers.tick(1)
  assert.deepEqual(fleet.snapshot(room, player), [])
  t.mock.timers.tick(5000)
  assert.equal(returns(), 1)
})

test('Closing the walk cancels vacant boat returns', (t) => {
  const { fleet, returns } = vacantBoat(t)
  fleet.close()
  t.mock.timers.tick(puntReturnMs)
  assert.equal(returns(), 0)
})

test('An abandoned punt stays visible to a different party until it returns', (t) => {
  const { fleet, player, away, returns } = vacantBoat(t)
  const guest = { ...player, id: 'other' }
  const room: Room = { code: 'new', members: [guest], fire: false, game: null }
  assert.equal(fleet.snapshot(room, guest)[0].x, away.x)
  t.mock.timers.tick(puntReturnMs)
  assert.equal(returns(), 1)
  assert.deepEqual(fleet.snapshot(room, guest), [])
})
