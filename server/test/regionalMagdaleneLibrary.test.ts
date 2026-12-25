import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import library, { lanterns, outline } from '../../client/src/three/blocks/w1204142218'
import { chimneys } from '../../client/src/three/regional/magdalenePlan'
import annexe, { annexeHeight, eavesLine } from '../../client/src/three/blocks/w137975127'
import houses, { plots } from '../../client/src/three/blocks/w137983081'
import corner, { profile } from '../../client/src/three/blocks/w137983092'
import lodge, { lodgeRoof } from '../../client/src/three/blocks/w26216892'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import { length, streetClear, yawOf } from '../../client/src/three/streetPlan'

type V = [number, number, number]
const models: [BuildingDetail, number][] = [
  [library, 60000],
  // Includes 210 m of boundary wall and the evergreens behind it.
  [lodge, 52000],
  [annexe, 4000],
  [houses, 40000],
  [corner, 25000],
]
const site = (m: BuildingDetail) => region.buildings.find((b) => b.id === m.id)!

/** Distance from a plan point to the nearest wall of a footprint. */
function offset(points: [number, number][], x: number, z: number) {
  return Math.min(
    ...points.map((a, i) => {
      const b = points[(i + 1) % points.length],
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)))
      return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz)
    })
  )
}

test('Each Magdalene model draws sound solids in both scopes and has a public view', () => {
  for (const [model, budget] of models) {
    const [x, z] = model.view
    assert.ok(streetClear(x, z, 0.45), model.id)
    for (const scope of ['building', 'district'] as const) {
      const k = new Kit(scope),
        box = k.box.bind(k),
        tri = k.tri.bind(k)
      let triangles = 0
      k.box = (...args: Parameters<Kit['box']>) => {
        assert.ok(Math.min(args[3], args[4], args[5]) > 0, `${model.id} box ${args}`)
        assert.ok(args.slice(0, 6).every(Number.isFinite), `${model.id} box ${args}`)
        triangles += 12
        return box(...args)
      }
      k.tri = (...args: Parameters<Kit['tri']>) => {
        assert.ok(args.slice(0, 3).flat().every(Number.isFinite), `${model.id} triangle ${args}`)
        triangles++
        return tri(...args)
      }
      k.sign = (_x, _y, _z, _w, _h, text) => {
        assert.match(text, /^\d\d[AaBb]?$/, 'Fascias carry street numbers only')
      }
      assert.equal(model.mass!(k, site(model)), true)
      assert.ok(triangles > 100 && triangles < budget, `${model.id} ${triangles}`)
    }
  }
})

test('The New Library keeps its twelve lanterns and eleven chimneys on the mapped plan', () => {
  assert.equal(lanterns.length, 12)
  assert.equal(chimneys.length, 11)
  const { points } = site(library),
    [o, east] = [points[1], points[2]]
  const yaw = yawOf(o, east)
  const plan = (x: number, depth: number): [number, number] => [
    o[0] + x * Math.cos(yaw) - depth * Math.sin(yaw),
    o[1] - x * Math.sin(yaw) - depth * Math.cos(yaw),
  ]
  // The walls form one closed ring close to the surveyed outline.
  let area = 0
  outline.forEach(({ to: a }, i) => {
    const b = outline[(i + 1) % outline.length].to
    area += (a[0] * b[1] - b[0] * a[1]) / 2
    assert.ok(length(a, b) > 0.05)
    assert.ok(offset(points, ...plan(...a)) < 0.75, `corner ${i}`)
  })
  let mapped = 0
  points.forEach(([x, z], i) => {
    const [u, v] = points[(i + 1) % points.length]
    mapped += (x * v - u * z) / 2
  })
  assert.ok(Math.abs(Math.abs(area) / Math.abs(mapped) - 1) < 0.08, `${area} ${mapped}`)
  chimneys.forEach(({ at: [x, z] }, i) => {
    for (const { at: b } of chimneys.slice(i + 1)) assert.ok(Math.hypot(x - b[0], z - b[1]) > 1.5)
  })
})

test('The lodge roof closes over its walls and falls outwards on all four sides', () => {
  const k = new Kit('building')
  let area = 0
  k.tri = (a: V, b: V, c: V, finish) => {
    if (finish !== 'slate:#ffb084') return
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
    assert.ok(up > 0)
    area += up / 2
    for (const [, y] of [a, b, c]) assert.ok(y > lodge.eaves! && y <= lodgeRoof.ridge)
  }
  const { points } = site(lodge)
  lodge.mass!(k, site(lodge))
  const over = 2 * lodgeRoof.overhang
  const want = (length(points[0], points[1]) + over) * (length(points[1], points[2]) + over)
  assert.ok(Math.abs(area - want) < 0.5, `${area} ${want}`)
})

test('The annexe eaves follow every wall and its roof has no gaps', () => {
  const { points } = site(annexe)
  for (const [x, z] of eavesLine(points, 0.35))
    assert.ok(offset(points, x, z) > 0.34 && offset(points, x, z) < 0.6)
  const k = new Kit('building')
  let top = 0,
    under = 0
  k.tri = (a, b, c) => {
    const up = ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])) / 2
    if (a[1] === annexeHeight + 0.2 && b[1] === a[1] && c[1] === a[1]) top += up
    if (a[1] === annexeHeight && b[1] === a[1] && c[1] === a[1]) under -= up
  }
  annexe.mass!(k, site(annexe))
  assert.ok(top > 144 && top < 170, `${top}`)
  assert.ok(Math.abs(top - under) < 0.01, `${under}`)
})

test('The Magdalene Street plots fill the mapped front beneath a rising mansard', () => {
  const front = length(site(houses).points[6], site(houses).points[7])
  assert.ok(plots.at(-1)! < front - 8)
  plots.slice(1).forEach((x, i) => assert.ok(x - plots[i] > 4))
  assert.ok(profile.eave < profile.knee && profile.knee < profile.ridge)
})
