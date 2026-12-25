import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import giles from '../../client/src/three/blocks/w127761106'
import peter from '../../client/src/three/blocks/w127812958'
import mallory from '../../client/src/three/blocks/w137983085'
import shop from '../../client/src/three/blocks/w137983087'
import buckingham from '../../client/src/three/blocks/w137992302'
import castle from '../../client/src/three/blocks/w146626435'
import house from '../../client/src/three/blocks/w146626438'
import green from '../../client/src/three/blocks/w146626439'
import wing from '../../client/src/three/blocks/w146626441'
import galleries from '../../client/src/three/blocks/w146626443'
import benson from '../../client/src/three/blocks/w26216792'
import { bicycle } from '../../client/src/three/furniture'
import { Kit } from '../../client/src/three/kit'
import {
  castleFront,
  castleStreetPaving,
  honeyGreen,
  kerbRays,
  peterYard,
} from '../../client/src/three/regional/castleEndGround'
import { peterWall } from '../../client/src/three/regional/castleEndPlan'
import { houseGarden, yardGround } from '../../client/src/three/regional/kettlesGround'
import {
  bensonTerrace,
  buckinghamAlley,
  malloryGround,
  villageGate,
} from '../../client/src/three/regional/magdaleneVillageGround'
import { museumYard } from '../../client/src/three/regional/museumWing'
import { churchyard } from '../../client/src/three/regional/stGilesYard'
import { nearest, roadWidth } from '../../client/src/three/streetPlan'

type P = [number, number, number]
type Piece = { key: string; face: boolean; points: P[]; r: number; low: number; top: number; tint: string }
// Each setting is painted by one building of the group.
const settings: [BuildingDetail, (k: Kit) => void][] = [
  [giles, churchyard],
  [peter, peterYard],
  [castle, castleStreetPaving],
  [galleries, yardGround],
  [house, houseGarden],
  [wing, museumYard],
  [green, (k) => honeyGreen(k, bicycle)],
  [mallory, malloryGround],
  [shop, villageGate],
  [benson, bensonTerrace],
  [buckingham, buckinghamAlley],
]

// Record pieces in map coordinates. Every frame here turns about Y only.
function record(scope: 'building' | 'district', paint: (k: Kit) => void) {
  const k = new Kit(scope),
    out: Piece[] = []
  let x = 0,
    y = 0,
    z = 0,
    yaw = 0
  const world = ([u, v, w]: P): P => [
    x + u * Math.cos(yaw) + w * Math.sin(yaw),
    y + v,
    z + w * Math.cos(yaw) - u * Math.sin(yaw),
  ]
  const add = (tint: string, local: P[], r = 0, half = 0, face = false) => {
    const points = local.map(world),
      heights = points.map((p) => p[1])
    const key = [tint, r, half, ...points.flat()].map((v) => (typeof v === 'number' ? v.toFixed(3) : v)).join()
    out.push({ key, face, points, r, low: Math.min(...heights) - half, top: Math.max(...heights) + half, tint })
  }
  k.at = (a, b, c, turn, paint) => {
    const from = [x, y, z, yaw]
    ;[x, y, z] = world([a, b, c])
    yaw += turn
    paint()
    ;[x, y, z, yaw] = from
  }
  k.box = (a, b, c, w, h, d, tint) => {
    const n = Math.max(1, Math.ceil(w / 0.3))
    const points = Array.from({ length: n + 1 }, (_, i) =>
      [-0.5, 0.5].map((s): P => [a + w * (i / n - 0.5), b, c + s * d])
    )
    add(tint, points.flat(), 0, h / 2)
  }
  k.tri = (a, b, c, tint) => add(tint, [a, b, c] as P[], 0, 0, true)
  k.cyl = (a, b, c, top, base, h, tint) => add(tint, [[a, b, c]], Math.max(top, base), h / 2)
  k.ball = (a, b, c, rx, ry, rz, tint) => add(tint, [[a, b, c]], Math.max(rx, rz), ry)
  k.rod = (a, b, c, d, e, f, r, tint) =>
    add(
      tint,
      [
        [a, b, c],
        [d, e, f],
      ],
      r
    )
  k.sign = () => {}
  paint(k)
  return out
}
const grounds = settings.map(([m, paint]) => ({ m, pieces: record('district', paint) }))
const site = (m: BuildingDetail) => region.buildings.find((f) => f.id === m.id)!
const rise = ([a, b, c]: P[]) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])

test('Walls, fences, stands and shrubs around Castle End leave every mapped way open', () => {
  const legs = region.roads.flatMap((f) =>
    f.points.slice(1).map((q, i) => ({ id: f.id, p: f.points[i], q, half: roadWidth(f) / 2 }))
  )
  let checked = 0
  for (const { m, pieces } of grounds)
    for (const { face, points, r, low, top, tint } of pieces) {
      // Kerbs and edgings lie flush. Lamp heads and boughs hang overhead.
      if (face || top < 0.2 || low > 2.1) continue
      checked++
      for (const [x, , z] of points)
        for (const { id, p, q, half } of legs)
          assert.ok(
            nearest(x, z, p, q) > (half + r - 0.03) ** 2,
            `${m.name} ${tint} stands on ${id} at ${x.toFixed(2)}, ${z.toFixed(2)}`
          )
    }
  assert.ok(checked > 500, String(checked))
})

test('Courts and pavements are level faces that look up and lie below the walking surface', () => {
  for (const { m, pieces } of grounds) {
    const ground = pieces.filter((p) => p.face && /^(grass|pavement|flint|aggregate|asphalt)/.test(p.tint))
    if (![galleries, house, shop].includes(m)) assert.ok(ground.length > 0, m.name)
    for (const { points, top, tint } of ground) {
      assert.ok(rise(points) > -1e-9, `${m.name} ${tint} is upside down`)
      assert.ok(top < 0 && top > -0.09, `${m.name} ${tint} lies at ${top}`)
    }
  }
})

test('The pavement reaches from the kerb to the wall along Castle Street and St Peter’s Street', () => {
  for (const [line, ways, limit] of [
    [castleFront, ['w148815865', 'w431083496', 'w3792618'], 7],
    [peterWall.slice(0, 7), ['w148815865', 'w431083496', 'w148815880'], 9],
  ] as [Vec2[], string[], number][]) {
    const rays = kerbRays(line, ways, limit)
    const paved = rays.filter((r) => r.depth > 0)
    assert.ok(paved.length > rays.length * 0.6, `${paved.length} of ${rays.length}`)
    for (const { depth, out } of rays) {
      assert.ok(depth < limit + 0.2)
      assert.ok(Math.abs(Math.hypot(...out) - 1) < 1e-9)
    }
  }
})

test('A building reused on its own leaves its setting in the district', () => {
  for (const { m, pieces } of grounds) {
    const alone = new Set(record('building', (k) => assert.equal(m.mass!(k, site(m)), true)).map((p) => p.key))
    const full = new Set(record('district', (k) => assert.equal(m.mass!(k, site(m)), true)).map((p) => p.key))
    for (const { key, tint } of pieces) {
      assert.ok(full.has(key), `${m.name} omits ${tint}`)
      assert.ok(!alone.has(key), `${m.name} carries ${tint} away from its site`)
    }
  }
})
