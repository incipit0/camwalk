import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import lodge, { lodgePlan, lodgeRing } from '../../client/src/three/blocks/w119609782'
import fawcett from '../../client/src/three/blocks/w121541626'
import garrod, { garrodPlan, garrodRing } from '../../client/src/three/blocks/w628604790'
import { bay, layout, pairWidth, ribPitch, sawtooth } from '../../client/src/three/regional/newnhamGarrod'
import { joinery } from '../../client/src/three/regional/streetStudies'
import { length, occupies, streetClear } from '../../client/src/three/streetPlan'

const site = (id: string) => region.buildings.find((f) => f.id === id)!

type Frame = { x: number; y: number; z: number; yaw: number }
type Solid = { frame: Frame; size: number[]; at: number[]; tilt: boolean; finish: string }
type Face = { points: number[][]; finish: string }

// Record a model in map space without building any meshes.
function record(model: BuildingDetail, scope: 'district' | 'building' = 'building') {
  const k = new Kit(scope)
  const boxes: Solid[] = [],
    faces: Face[] = []
  let frame: Frame = { x: 0, y: 0, z: 0, yaw: 0 }
  const move = ({ x, y, z, yaw }: Frame, u: number, v: number, w: number) => [
    x + u * Math.cos(yaw) + w * Math.sin(yaw),
    y + v,
    z - u * Math.sin(yaw) + w * Math.cos(yaw),
  ]
  k.at = (x, y, z, yaw, paint) => {
    const before = frame
    const [u, v, w] = move(frame, x, y, z)
    frame = { x: u, y: v, z: w, yaw: before.yaw + yaw }
    paint()
    frame = before
  }
  k.box = (x, y, z, w, h, d, finish, rx = 0, ry = 0, rz = 0) => {
    assert.ok(Math.min(w, h, d) > 0, `${model.id} ${finish} ${[w, h, d]}`)
    assert.doesNotMatch(finish, /Window:|^sash:|^lattice:/)
    boxes.push({ frame, at: [x, y, z], size: [w, h, d], tilt: !!(rx || ry || rz), finish })
  }
  k.tri = (a, b, c, finish) => {
    faces.push({ points: [a, b, c].map((p) => move(frame, ...p)), finish })
  }
  k.cyl = k.rod = k.ball = k.sign = () => {}
  assert.equal(model.mass!(k, site(model.id)), true)
  return { boxes, faces }
}
type Record = ReturnType<typeof record>

// The highest solid above a point on the map.
function height({ boxes, faces }: Record, x: number, z: number) {
  let top = -Infinity
  for (const { frame: f, at, size, tilt } of boxes) {
    if (tilt) continue
    const dx = x - f.x,
      dz = z - f.z
    const u = dx * Math.cos(f.yaw) - dz * Math.sin(f.yaw) - at[0],
      v = dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw) - at[2]
    if (Math.abs(u) <= size[0] / 2 && Math.abs(v) <= size[2] / 2) top = Math.max(top, f.y + at[1] + size[1] / 2)
  }
  for (const { points } of faces) {
    const [a, b, c] = points
    const p = b[0] - a[0],
      q = b[2] - a[2],
      s = c[0] - a[0],
      t = c[2] - a[2],
      det = p * t - q * s
    if (Math.abs(det) < 1e-6) continue
    const e = ((x - a[0]) * t - (z - a[2]) * s) / det,
      f = ((z - a[2]) * p - (x - a[0]) * q) / det
    if (e >= -1e-9 && f >= -1e-9 && e + f <= 1 + 1e-9)
      top = Math.max(top, a[1] + e * (b[1] - a[1]) + f * (c[1] - a[1]))
  }
  return top
}

test('The square plans of the Garrod Building and the Lodge follow the mapped corners', () => {
  for (const [id, { map }, ring] of [
    ['w628604790', garrodPlan, garrodRing],
    ['w119609782', lodgePlan, lodgeRing],
  ] as const) {
    const { points } = site(id)
    assert.equal(ring.length, points.length)
    ring.forEach((p, i) => assert.ok(length(map(...p), points[i]) < 0.12, `${id} corner ${i}`))
  }
})

test('Whole window modules fit each front without touching a corner or a brick panel', () => {
  const pair = 'pair' as const,
    panel = 'panel' as const
  for (const [w, lead, scale, row] of [
    [44.03, 0.67, 1.07, ['single', panel, pair, panel, pair, panel, pair, panel, pair, panel, 'single']],
    [68.8, 0.9, 1.052, Array.from({ length: 15 }, (_, i) => (i % 2 ? panel : pair))],
    [29.41, 1.2, 1.05, [pair, panel, pair, panel, pair, panel]],
    [39.82, 0.86, 1.08, Array.from({ length: 9 }, (_, i) => (i % 2 ? pair : panel))],
  ] as [number, number, number, ('single' | 'pair' | 'panel')[]][]) {
    const { columns, panels, end } = layout(w, lead, scale, row)
    assert.ok(scale > 0.92 && scale <= 1.08)
    assert.ok(end > 0.5 && end < 3.2, `${w} leaves ${end}`)
    const parts = [...columns, ...panels].sort((a, b) => a.x - b.x)
    parts.forEach((p, i) => {
      const left = i ? parts[i - 1].x + parts[i - 1].w / 2 : -w / 2
      assert.ok(p.x - p.w / 2 - left >= bay.pier * 0.99, `${w} part ${i}`)
    })
  }
  assert.ok(Math.abs(pairWidth + bay.panel + 2 * bay.pier - 8.18) < 0.01)
})

test('Brick ribs reach the wall face and leave alternate gaps only in the open part', () => {
  const k = new Kit('building')
  const ribs: number[] = [],
    rows = new Map<string, number[]>()
  k.box = (x, _y, z, w, _h, _d, _finish, _rx, ry = 0) => {
    if (!ry) return
    const front = z + w * Math.SQRT1_2
    assert.ok(front <= 0.002 && front > -0.02)
    ribs.push(x)
  }
  k.tri = (a, b, c) => {
    // Counter-clockwise from outdoors, below the head and behind the ribs.
    assert.ok((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0)
    assert.ok(c[1] < 2.94 && a[1] > 0.1)
    assert.ok(a[2] < -0.02)
    const key = a[1].toFixed(3)
    rows.set(key, [...(rows.get(key) ?? []), a[0]])
  }
  sawtooth(k, -1.08, 1.08, 0.1, 10.5, 2.94)
  assert.equal(ribs.length, Math.round(2.16 / ribPitch) + 1)
  const lines = [...rows.values()].map((xs) => Math.min(...xs))
  assert.ok(lines.length > 20)
  lines.slice(1).forEach((x, i) => assert.ok(Math.abs(x - lines[i]) > 0.04))
})

test('The roofs close over both halves of the Fawcett range and around the light wells', () => {
  const parts = [record(garrod), record(fawcett)]
  const inside = [site('w628604790'), site('w121541626')]
  const top = (x: number, z: number) => Math.max(...parts.map((p) => height(p, x, z)))
  let checked = 0
  for (let x = -614.1; x < -551; x += 0.61)
    for (let z = 405.9; z < 482; z += 0.61) {
      if (!inside.some((f) => occupies(x, z, f))) continue
      // The porch and the first metre of its outline stay open to the court.
      if (x > -603.6 && x < -599.4 && z > 433) continue
      assert.ok(top(x, z) > 3.4, `Gap at ${x.toFixed(2)}, ${z.toFixed(2)}`)
      checked++
    }
  assert.ok(checked > 4500)
  // The slope and the flat run straight through the line between the models.
  for (const z of [431.3, 432, 432.6])
    assert.ok(Math.abs(top(-607.5, z) - top(-607.1, z)) < 0.12, `Step at ${z}`)
  assert.ok(top(-601.6, 433.05) > 11.4)
  assert.ok(Math.abs(top(-557.5, 430) - 14.18) < 0.05)
  assert.ok(Math.abs(top(-590.5, 411.55) - 10.54) < 0.05)
})

test('The Lodge has a closed roof above an open colonnade of eight columns', () => {
  const part = record(lodge)
  const b = site('w119609782')
  for (let x = -571; x < -547.5; x += 0.53)
    for (let z = 493.2; z < 516.5; z += 0.53)
      if (occupies(x, z, b)) {
        const y = height(part, x, z)
        assert.ok(y > 3.8 && y < 7.6, `${x.toFixed(2)}, ${z.toFixed(2)} at ${y}`)
      }
  const front = part.boxes.filter(
    (s) => s.at[2] === 0.14 && s.size[0] === s.size[2] && s.frame.yaw === lodgePlan.yaw
  )
  assert.equal(front.length, 8)
  const gaps = front
    .map((s) => s.at[0])
    .sort((a, b) => a - b)
    .map((x, i, all) => (i ? x - all[i - 1] : 2.78))
  assert.ok(gaps.every((d) => d > 2.7 && d < 2.85))
})

test('Newnham models replace the shared joinery and share one public arrival', () => {
  assert.ok(!joinery.has('w628604790'))
  assert.equal(garrod.partOf, undefined)
  for (const wing of [fawcett, lodge]) {
    assert.equal(wing.partOf, garrod.id)
    assert.equal(wing.aliases, undefined)
  }
  for (const { id, view } of [garrod, fawcett, lodge]) {
    const [x, z, u, v] = view
    assert.ok(streetClear(x, z, 0.45), id)
    assert.ok(occupies(u, v, site(id), 1.6), id)
  }
  // Paving belongs to the street and drops out of a detached building.
  const paved = (scope: 'district' | 'building') =>
    record(garrod, scope).faces.filter((f) => /^(setts|flags|pavement):/.test(f.finish)).length
  assert.equal(paved('building'), 0)
  assert.ok(paved('district') > 0)
})
