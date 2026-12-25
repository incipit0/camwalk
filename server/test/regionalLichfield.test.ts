import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Euler, Vector3 } from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import hall from '../../client/src/three/blocks/w172660675'
import annexe from '../../client/src/three/blocks/w172660704'
import pub from '../../client/src/three/blocks/w172791781'
import gardenDoors from '../../client/src/three/blocks/w173044313'
import flats from '../../client/src/three/blocks/w173044319'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { adkinsWest } from '../../client/src/three/regional/adkinsWest'
import { lichfieldFurniture, ramp } from '../../client/src/three/regional/lichfieldPlan'
import { nearest, occupies, regionalFurniture, roadWidth, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

const site = (id: string) => region.buildings.find((b) => b.id === id)!
const models = [hall, annexe, pub, adkinsWest, flats, gardenDoors]

/** Corners of everything a model draws, as map position and height over the ground there. */
function drawn(model: (typeof models)[number]) {
  const k = new Kit()
  const base = foundationLevel(site(model.id))
  const points: [x: number, z: number, y: number][] = []
  let frame = { x: 0, y: 0, z: 0, yaw: 0 }
  k.at = (x, y, z, yaw, paint) => {
    const before = frame
    const [s, c] = [Math.sin(before.yaw), Math.cos(before.yaw)]
    frame = {
      x: before.x + x * c + z * s,
      y: before.y + y,
      z: before.z - x * s + z * c,
      yaw: before.yaw + yaw,
    }
    paint()
    frame = before
  }
  const mark = (x: number, y: number, z: number) => {
    const [s, c] = [Math.sin(frame.yaw), Math.cos(frame.yaw)]
    const at: Vec2 = [frame.x + x * c + z * s, frame.z - x * s + z * c]
    points.push([...at, frame.y + y + base - walkHeight(...at)])
  }
  const block = (x: number, y: number, z: number, w: number, h: number, d: number, a = 0, b = 0, c = 0) => {
    // Along the longer sides as well, so that a wide thing has no gap.
    const [n, m] = [w, d].map((l) => Math.max(1, Math.ceil(l / 0.4)))
    const turn = new Euler(a, b, c)
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++)
        for (const t of [-0.5, 0, 0.5]) {
          const p = new Vector3((i / n - 0.5) * w, t * h, (j / m - 0.5) * d).applyEuler(turn)
          mark(x + p.x, y + p.y, z + p.z)
        }
  }
  k.box = (x, y, z, w, h, d, _tint, a, b, c) => block(x, y, z, w, h, d, a, b, c)
  k.cyl = (x, y, z, a, b, h, _tint, _sides, turn = 0, _yaw = 0, roll = 0) => {
    if (!turn && !roll) block(x, y, z, Math.min(a, b), h, Math.min(a, b))
  }
  k.rod = (x, y, z, u, v, w) => {
    for (let i = 0; i <= 6; i++) mark(x + ((u - x) * i) / 6, y + ((v - y) * i) / 6, z + ((w - z) * i) / 6)
  }
  k.tri = (...corners) => {
    for (const p of corners.slice(0, 3) as number[][]) mark(p[0], p[1], p[2])
  }
  k.convexGround = () => {}
  k.sign = () => {}
  k.mountSign = () => {}
  if ('paint' in model) model.paint(k, site(model.id))
  else model.mass!(k, site(model.id))
  return points
}

test('What stands around the hall, the pub, the flats and Adkins Corner is solid where it is drawn', () => {
  assert.equal(new Set(lichfieldFurniture.map((f) => f.id)).size, lichfieldFurniture.length)
  for (const f of lichfieldFurniture) {
    assert.ok(regionalFurniture.includes(f), f.id)
    assert.ok(f.height > 0 && f.height < 1.8, f.id)
    assert.equal(streetClear(...f.centre, 0.05), false, f.id)
  }
  for (const model of models) {
    const own = lichfieldFurniture.filter((f) => f.id.startsWith(model.id))
    assert.ok(own.length, model.id)
    const points = drawn(model)
    const outline = site(model.id)
    const solids: { points: Vec2[]; tags: typeof outline.tags; id: string; height?: number }[] = [
      outline,
      ...own,
    ]
    for (const [x, z, y] of points)
      if (y > 0.4 && y < 1.5)
        assert.ok(
          // Twigs reach a little beyond the solid of a shrub.
          // A slab or a step does not stop anybody at the height of a rail.
          solids.some((f) => (f.height ?? Infinity) > y - 0.5 && occupies(x, z, f, 0.27)),
          [model.id, 'draws something which walkers pass through at', x, z, y].join(' ')
        )
    for (const f of own)
      assert.ok(
        points.some(([x, z, y]) => y > f.height * 0.6 - 0.1 && y < f.height + 0.7 && occupies(x, z, f)),
        f.id + ' has nothing drawn at it'
      )
  }
})

test('The furniture leaves the mapped ways, the ramp and the entrances open', () => {
  for (const { id, points } of lichfieldFurniture)
    for (const way of region.roads)
      for (let i = 1; i < way.points.length; i++) {
        const [a, b] = [way.points[i - 1], way.points[i]]
        for (const p of points)
          assert.ok(nearest(...p, a, b) > (roadWidth(way) / 2) ** 2, id + ' stands in ' + way.id)
      }
  // Beside the ramp the rails stand clear of a walker on it. Its steps are low.
  const steps = lichfieldFurniture.filter((f) => /-(ramp-\d|landing)$/.test(f.id) && !f.id.includes('rail'))
  assert.equal(steps.length, 5)
  const heights = steps.map((f) => f.height).sort((a, b) => a - b)
  for (const [i, h] of heights.entries()) assert.ok(h - (heights[i - 1] ?? 0) < 0.12)
  const rails = lichfieldFurniture.filter((f) => f.id.includes('-rail-'))
  for (const { centre } of steps) assert.ok(rails.every((r) => !occupies(...centre, r, 0.45)))
  assert.ok(ramp.far > ramp.end)
  // The same behind 161–171, up to its garden door.
  const slabs = lichfieldFurniture.filter((f) => /-door-(lower|upper|step)$/.test(f.id))
  assert.equal(slabs.length, 3)
  const rises = slabs.map((f) => f.height).sort((a, b) => a - b)
  for (const [i, h] of rises.entries()) assert.ok(h - (rises[i - 1] ?? 0) < 0.12)
})
