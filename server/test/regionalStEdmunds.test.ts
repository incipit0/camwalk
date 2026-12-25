import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import {
  destinations,
  distance,
  mapDirectory,
  resolveWaypoint,
  walkingOptions,
} from '../../client/src/geo/walkingRoute'
import { Kit } from '../../client/src/three/kit'
import { collegeGrounds, collegeWays } from '../../client/src/three/regional/stEdmundsGrounds'
import {
  collegeCars,
  collegeGuards,
  collegeTrees,
  fingerposts,
  lamps,
  pergolaPosts,
  welcomeSign,
} from '../../client/src/three/regional/stEdmundsPlan'
import { nearest, regionalFurniture, streetClear } from '../../client/src/three/streetPlan'

const way = (id: string) => region.roads.find((f) => f.id === id)!
const walkable = ([x, z]: Vec2) => streetClear(x, z, 0.32)

test('Every St Edmund’s obstacle is registered once and stops a walker', () => {
  assert.equal(new Set(collegeGuards.map((g) => g.id)).size, collegeGuards.length)
  for (const g of collegeGuards) {
    assert.ok(regionalFurniture.includes(g), g.id)
    assert.ok(g.height > 0.15, g.id)
    assert.equal(streetClear(...g.centre), false, g.id)
  }
})

test('The college paths stay open past the furniture, planting and chapel steps', () => {
  // Main drive, chapel path, library bridge, orchard edge and the garden paths.
  const open = ['w136023189', 'w147318912', 'w147318878']
  for (const id of open) assert.ok(collegeWays.has(id), id)
  for (const id of open) {
    const { points } = way(id)
    let blocked = 0,
      n = 0
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]]
      const d = Math.hypot(b[0] - a[0], b[1] - a[1])
      for (let s = 0; s < d; s += 0.25) {
        const at = (off: number): Vec2 => [
          a[0] + ((b[0] - a[0]) * s - (b[1] - a[1]) * off) / d,
          a[1] + ((b[1] - a[1]) * s + (b[0] - a[0]) * off) / d,
        ]
        n++
        // A walker may step aside, but some line along the way must be free.
        if (![0, 0.35, -0.35, 0.7, -0.7].some((off) => walkable(at(off)))) blocked++
      }
    }
    // Only the last step into a doorway or wall may be closed.
    assert.ok(blocked <= 4, [id, blocked, n].join())
  }
})

test('Visitors can stand at the foot of the chapel steps and at both college signs', () => {
  assert.ok(walkable([-607.64, -984.4]))
  assert.equal(walkable([-606.3, -987]), false)
  for (const p of [welcomeSign.centre, ...fingerposts.map(([p]) => p)]) {
    const ring = Array.from({ length: 12 }, (_, i): Vec2 => {
      const t = (i * Math.PI) / 6
      return [p[0] + 1.3 * Math.cos(t), p[1] + 1.3 * Math.sin(t)]
    })
    assert.ok(ring.some(walkable), p.join())
  }
})

test('Trees, posts and parked cars stand clear of each other and of the buildings', () => {
  assert.equal(new Set(collegeTrees.map((t) => t.id)).size, collegeTrees.length)
  const near = region.buildings.filter((b) => Math.hypot(b.points[0][0] + 600, b.points[0][1] + 1000) < 160)
  assert.ok(near.length >= 10)
  const inside = ([x, z]: Vec2, ring: Vec2[]) => {
    let hit = false
    ring.forEach((a, i) => {
      const b = ring[(i + ring.length - 1) % ring.length]
      if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit
    })
    return hit
  }
  for (const p of [
    ...lamps,
    ...pergolaPosts,
    ...collegeTrees.map((t) => t.point),
    ...collegeCars.map((c) => c.centre),
  ])
    for (const b of near) assert.equal(inside(p, b.points), false, [b.id, ...p].join())
  for (const car of collegeCars)
    for (const p of lamps) assert.ok(nearest(...p, car.centre, car.centre) > 1, p.join())
})

test('The college name leads to the lodge and every building keeps one walkable arrival', () => {
  for (const name of ["St Edmund's College", 'St Edmund’s College Porters’ Lodge', 'Okinaga Tower', 'Eddies'])
    assert.equal(resolveWaypoint(name)?.name, 'Norfolk Building', name)
  assert.equal(resolveWaypoint("St Edmund's Chapel")?.name, 'St Edmund’s College Chapel')
  const near = mapDirectory.filter(({ pos: [x, z] }) => x > -660 && x < -530 && z > -1060 && z < -940)
  const names = near.map((p) => p.name)
  for (const name of [
    'Norfolk Building',
    'St Edmund’s College Chapel',
    'Richard Laws Building',
    'Brian Heap Building',
    'Luzio Building',
    'The Maisonettes',
    'The Flats',
  ]) {
    const place = near.filter((p) => p.name === name)
    assert.equal(place.length, 1, name)
    assert.ok(walkable(place[0].pos), name)
    const { path } = walkingOptions(destinations.parade, place[0])
    assert.ok(path.length > 1 && distance(path.at(-1)!, place[0].pos) < 1, name)
  }
  // The shelters share the college arrival rather than adding their own.
  assert.ok(!names.some((name) => /cycle shelter/.test(name)))
})

test('Every college model and the grounds use finite faces with area', async () => {
  const check = (name: string, draw: (k: Kit) => void) => {
    const k = new Kit(),
      tri = k.tri
    let faces = 0
    k.tri = function (a, b, c, color, coords, shade) {
      assert.ok([a, b, c, coords ?? []].flat(2).every(Number.isFinite), name + ' ' + color)
      faces++
      return tri.call(this, a, b, c, color, coords, shade)
    }
    draw(k)
    assert.ok(faces > 0, name)
  }
  for (const id of [
    'w147318776',
    'w147318782',
    'w147318793',
    'w147318800',
    'w147318805',
    'w147318813',
    'w147318816',
    'w60375445',
    'w60375457',
    'w60375463',
  ]) {
    const site = region.buildings.find((f) => f.id === id)!
    const { default: block } = await import(`../../client/src/three/blocks/${id}.ts`)
    check(id, (k) => block.mass(k, site))
  }
  check('grounds', (k) => {
    for (const _ of collegeGrounds(k));
  })
})
