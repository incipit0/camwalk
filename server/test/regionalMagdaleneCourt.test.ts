import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Matrix4, Vector3 } from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import benson from '../../client/src/three/blocks/w137975128'
import hall from '../../client/src/three/blocks/w137975131'
import court from '../../client/src/three/blocks/w137975134'
import chapel from '../../client/src/three/blocks/w137975137'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { headAt, hole, wall, type Light } from '../../client/src/three/regional/magdaleneCourt'
import { gateLine } from '../../client/src/three/regional/magdaleneRiverCourt'
import { nearest, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'
import type { BuildingDetail } from '../../client/src/three/blocks/types'

type Box = { at: Vector3[]; low: number; finish: string }
type Capture = { boxes: Box[]; ridges: Vector3[][]; tiles: number; dials: Vector3[]; shafts: number }

// Record the parts in map metres, with heights above the river datum.
function capture(model: BuildingDetail, scope: 'building' | 'district') {
  const site = region.buildings.find((f) => f.id === model.id)!
  const lift = foundationLevel(site)
  const out: Capture = { boxes: [], ridges: [], tiles: 0, dials: [], shafts: 0 }
  const k = new Kit(scope)
  const world = (x: number, y: number, z: number) => {
    const v = new Vector3(x, y, z).applyMatrix4((k as unknown as { base: Matrix4 }).base)
    v.y += lift
    return v
  }
  k.tri = (a, b, c, finish) => {
    const u = new Vector3(...b).sub(new Vector3(...a)),
      v = new Vector3(...c).sub(new Vector3(...a))
    const area = u.cross(v)
    assert.ok([...a, ...b, ...c].every(Number.isFinite), `${model.id} ${finish}`)
    if (!finish.startsWith('slate:')) return
    // Tiles face the sky, never the rafters.
    assert.ok(area.y > 0, `${model.id} ${finish} ${a}`)
    out.tiles += area.y / 2
  }
  k.box = (x, y, z, w, h, d, finish) => {
    assert.ok(Math.min(w, h, d) > 0, `${model.id} ${finish} ${w} ${h} ${d}`)
    const at = [
      [0, 0],
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
      [0, 1],
      [0, -1],
    ].map(([s, t]) => world(x + (s * w) / 2, y - h / 2, z + (t * d) / 2))
    out.boxes.push({ at, low: at[0].y, finish })
  }
  k.rod = (x, y, z, u, v, w, r, finish) => {
    if (r === 0.1 && finish.startsWith('#')) out.ridges.push([world(x, y, z), world(u, v, w)])
  }
  k.cyl = (x, y, z, _top, _bottom, _h, finish) => {
    if (finish === '#263d63') out.dials.push(world(x, y, z))
    // Each brick shaft ends in a dark flue.
    if (finish === '#2d2622') out.shafts++
  }
  assert.equal(model.mass!(k, site), true)
  return out
}

test('Openings are cut out of the brickwork and leave the rest of the wall whole', () => {
  const light: Light = { x: 3, sill: 1.2, w: 1, h: 1.5, lights: 2 }
  const o = hole(light)
  const k = new Kit('building')
  let area = 0
  k.box = () => {}
  k.tri = (a, b, c) => {
    const s = ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2
    assert.ok(s > 0)
    area += s
    const x = (a[0] + b[0] + c[0]) / 3,
      y = (a[1] + b[1] + c[1]) / 3
    assert.ok(Math.abs(x - o.x) > o.w / 2 || y < o.low || y > o.high)
  }
  // A gable of six metres over a wall of four, less the opening.
  wall(
    k,
    6,
    0,
    [
      [0, 4],
      [3, 7],
      [6, 4],
    ],
    'stock:#ffffff',
    [o]
  )
  assert.ok(Math.abs(area - (24 + 9 - o.w * (o.high - o.low))) < 1e-6)
  assert.equal(headAt(1, 0.3), 0)
  assert.ok(Math.abs(headAt(0, 0.3) - 1) < 1e-9)
})

test('First Court, the Hall and the Chapel share their ridge lines and keep one clock turret', () => {
  for (const scope of ['building', 'district'] as const) {
    const [a, b, c, d] = [court, hall, chapel, benson].map((m) => capture(m, scope))
    // The ridge of the south range ends on the Hall ridge.
    const [south, north] = b.ridges[0]
    const meets = (p: Vector3) => nearest(p.x, p.z, [south.x, south.z], [north.x, north.z]) < 0.05
    assert.equal(a.ridges.flat().filter(meets).length, 1)
    assert.ok(Math.hypot(north.x + 80.2, north.z + 732.1) < 0.6)
    assert.ok(
      b.ridges
        .concat(a.ridges)
        .every((r) => Math.abs(r[0].y - r[1].y) < 1e-6 && Math.abs(r[0].y - south.y) < 0.02)
    )
    assert.ok(Math.abs(c.ridges[0][0].y - south.y) < 0.2)
    // Two dials stand back to back on the Hall and nowhere else.
    assert.deepEqual(
      [a, b, c, d].map((q) => q.dials.length),
      [0, 2, 0, 0]
    )
    assert.ok(b.dials[0].distanceTo(b.dials[1]) < 2.1)
    // Four groups of three on the river wall, one on the street, two behind.
    assert.equal(a.shafts, 4 * 3 + 3 + 2)
    for (const q of [a, b, c, d]) assert.ok(q.tiles > 100 && q.tiles < 1300)
  }
})

test('The river gates and the lodge gates leave both private drives open', () => {
  const [a, b] = gateLine
  const middle: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  const across: Vec2 = [(b[1] - a[1]) / w, -(b[0] - a[0]) / w]
  const lodge = region.roads.find((f) => f.id === 'w137975159')!.points.slice(0, 2)
  for (const [model, line, gap] of [
    [court, [-4, 4].map((t): Vec2 => [middle[0] + across[0] * t, middle[1] + across[1] * t]), 1.35],
    [benson, lodge, 1.2],
  ] as const) {
    let near = 0
    for (const { at, low, finish } of capture(model, 'district').boxes) {
      const [x, z] = [at[0].x, at[0].z]
      if (low > walkHeight(x, z) + 2.1) continue
      const distance = Math.sqrt(Math.min(...at.map((p) => nearest(p.x, p.z, line[0], line[1]))))
      if (distance < 6) near++
      assert.ok(distance > gap, `${model.id} ${finish} ${x.toFixed(2)},${z.toFixed(2)} ${distance.toFixed(2)}`)
    }
    assert.ok(near > 40)
  }
})

test('Each public view stands on open ground outside its building', () => {
  for (const { id, partOf, view } of [court, hall, chapel, benson]) {
    assert.ok(streetClear(view[0], view[1], 0.45), id)
    assert.equal(partOf, id === court.id ? undefined : court.id)
  }
})
