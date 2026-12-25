import assert from 'node:assert/strict'
import { test } from 'node:test'
import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import chapel from '../../client/src/three/blocks/w112682557'
import lodge from '../../client/src/three/blocks/w112682552'
import staircase from '../../client/src/three/blocks/w138996685'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { chapelBays, chapelRidge } from '../../client/src/three/regional/selwynChapel'
import { lodgePorch, lodgeWall, step } from '../../client/src/three/regional/selwynLodge'
import { chapelPoint, lodgePoint, party, staircase as plan } from '../../client/src/three/regional/selwynPlan'
import { light, pierced, sheet } from '../../client/src/three/regional/selwynStone'
import { streetClear } from '../../client/src/three/streetPlan'

type Point = [number, number, number]
type Face = { points: Point[]; finish: string }
const site = (id: string) => region.buildings.find((b) => b.id === id)!

// Record faces in map coordinates, with heights above the foundation.
function trace(model: typeof chapel, scope: 'building' | 'district') {
  const k = new Kit(scope),
    faces: Face[] = [],
    tops: Point[] = []
  let place = (p: Point): Point => p
  k.at = (x, y, z, yaw, paint) => {
    const outer = place,
      c = Math.cos(yaw),
      s = Math.sin(yaw)
    place = ([a, b, d]) => outer([x + a * c + d * s, y + b, z - a * s + d * c])
    paint()
    place = outer
  }
  k.tri = (a, b, c, finish) => {
    const points = [a, b, c].map((p) => place(p as Point))
    assert.ok(points.flat().every(Number.isFinite))
    faces.push({ points, finish })
  }
  k.box = (x, y, z, w, h, d) => {
    assert.ok(Math.min(w, h, d) > 0, `Empty box ${w} ${h} ${d}`)
    tops.push(place([x, y + h / 2, z]))
  }
  k.ball = () => {}
  k.cyl = k.rod = () => {}
  assert.equal(model.mass!(k, site(model.id)), true)
  return { faces, tops }
}

const rise = ({ points: [a, b, c] }: Face) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])

/** Heights of the faces directly above a point of the map. */
function above(faces: Face[], [x, z]: Vec2) {
  const heights: number[] = []
  for (const face of faces) {
    const [a, b, c] = face.points,
      area = rise(face)
    if (Math.abs(area) < 1e-8) continue
    const u = ((c[0] - x) * (b[2] - z) - (b[0] - x) * (c[2] - z)) / area,
      v = ((a[0] - x) * (c[2] - z) - (c[0] - x) * (a[2] - z)) / area,
      w = 1 - u - v
    if (Math.min(u, v, w) >= -1e-6) heights.push(u * a[1] + v * b[1] + w * c[1])
  }
  return heights
}

test('A pierced Selwyn wall leaves its openings and no other gaps', () => {
  const k = new Kit('building')
  let area = 0
  k.tri = (a, b, c, finish) => {
    if (finish !== 'brick:#ffffff') return
    const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    assert.ok(cross > 0)
    area += cross / 2
  }
  const holes = [light(-1, 1.2, 1, 3), light(-1, 0.8, 4, 5.5), light(1.2, 0.9, 1.5, 4)]
  pierced(
    k,
    -3,
    3,
    -0.5,
    [
      [-3, 6],
      [0, 9],
      [3, 6],
    ],
    'brick:#ffffff',
    holes
  )
  const open = 1.2 * 2 + 0.8 * 1.5 + 0.9 * 2.5
  assert.ok(Math.abs(area - (6 * 6.5 + 9 - open)) < 1e-6)
})

test('The three Selwyn models share one approach and clear viewpoints', () => {
  assert.ok(chapel.aliases?.includes('Selwyn College'))
  assert.equal(chapel.partOf, undefined)
  for (const model of [chapel, lodge, staircase]) {
    assert.ok(streetClear(model.view[0], model.view[1], 0.45), model.id)
    if (model !== chapel) {
      assert.equal(model.partOf, chapel.id)
      assert.equal(model.aliases, undefined)
    }
  }
})

test('Selwyn Chapel has a closed roof, tall turrets, glazed bays and walls that reach the falling ground', () => {
  const level = foundationLevel(site(chapel.id))
  for (const scope of ['building', 'district'] as const) {
    const { faces, tops } = trace(chapel, scope)
    const tiles = faces.filter((f) => f.finish.startsWith('slate:') || f.finish === sheet)
    for (const f of tiles) assert.ok(rise(f) > 0)
    const highest = Math.max(...tiles.flatMap((f) => f.points.map((p) => p[1])))
    assert.ok(Math.abs(highest - chapelRidge) < 0.05)
    for (let u = 1.5; u < 29.5; u += 0.5)
      for (let v = -4.5; v <= 4.5; v += 0.5)
        assert.ok(
          above(tiles, chapelPoint(u, v)).some((y) => y > 11 && y <= chapelRidge + 0.01),
          `Roof gap at ${u}, ${v}`
        )
    // Both spirelets rise above the crosses on the gables.
    for (const v of [-4.3, 4.3]) {
      const [x, z] = chapelPoint(0.5, v)
      const top = Math.max(...tops.filter((p) => Math.hypot(p[0] - x, p[2] - z) < 1.5).map((p) => p[1]))
      assert.ok(top > 19 && top < 20.2, `Turret ${v}: ${top}`)
    }

    const panes = faces.filter((f) => f.finish.startsWith('leaded:'))
    for (const u of chapelBays)
      for (const v of [-5.1, 5.1]) {
        const [x, z] = chapelPoint(u, v)
        assert.ok(
          panes.some((f) =>
            f.points.every((p) => Math.hypot(p[0] - x, p[2] - z) < 1.7 && p[1] > 4 && p[1] < 11.2)
          ),
          `Window at ${u}, ${v}`
        )
      }

    if (scope === 'building') continue
    const brick = faces.filter((f) => f.finish.startsWith('brick:'))
    for (const [u, v] of [
      [10, -5.1],
      [18, -5.1],
      [31, 0],
      [31, 4],
      [10, 5.1],
      [26, 5.1],
      [27.5, -9.1],
    ]) {
      const [x, z] = chapelPoint(u, v)
      const low = Math.min(
        ...brick
          .filter((f) => f.points.some((p) => Math.hypot(p[0] - x, p[2] - z) < 3.2))
          .flatMap((f) => f.points.map((p) => p[1]))
      )
      assert.ok(low < terrainHeight(x, z) - level, `Wall base at ${u}, ${v}`)
    }
  }
})

test('Nothing crosses the nave windows between the sill and the arch', () => {
  const { faces } = trace(chapel, 'building')
  for (const u of chapelBays)
    for (const side of [-1, 1])
      for (const across of [-0.9, -0.3, 0.3, 0.9]) {
        // Under the relieving arch, then in the reveal in front of the tracery.
        for (const v of [5.2, 5.04]) {
          const heights = above(faces, chapelPoint(u + across, side * v)).filter((y) => y > 7.6 && y < 9)
          assert.deepEqual(heights, [], `Shelf at ${u + across}, ${side * v}`)
        }
      }
})

test('The Lodge and G staircase close along their shared wall', () => {
  const levels = [lodge, staircase].map((m) => foundationLevel(site(m.id)))
  assert.ok(Math.abs(levels[0] - levels[1] - step) < 0.03)
  // The main court wall is recessed behind the corridor and porch.
  assert.ok(lodgePorch.front < lodgeWall - 2)

  for (const scope of ['building', 'district'] as const) {
    const a = trace(lodge, scope).faces,
      b = trace(staircase, scope).faces
    const roofs = [
      ...a,
      ...b.map((f) => ({ ...f, points: f.points.map(([x, y, z]): Point => [x, y - step, z]) })),
    ].filter((f) => f.finish.startsWith('slate:#9d') || f.finish === sheet)
    for (const f of roofs) assert.ok(rise(f) > 0)
    const covered = (l: number, r: number, n: number, s: number, low: number) => {
      for (let u = l; u <= r; u += 0.3)
        for (let v = n; v <= s; v += 0.3)
          assert.ok(
            above(roofs, lodgePoint(u, v)).some((y) => y > low),
            `Roof gap at ${u.toFixed(1)}, ${v.toFixed(1)}`
          )
    }
    covered(0.3, 13.5, 0.1, 7.1, 7.5)
    covered(lodgeWall, 9.7, 7.1, party, 7.2)
    covered(plan.west + 0.3, plan.east - 0.3, party, plan.south, 10)
    covered(-2.5, 9.6, plan.south, 30, 2.8)
    covered(4, 12.7, 30, 33.7, 2.2)
    covered(-0.6, 1.2, 8.3, 15.3, 2.2)

    // The end of the middle roof is bricked up where it stands forward.
    const [e, s] = lodgePoint(plan.east + 0.1, party)
    const verge = a.filter(
      (f) => f.finish.startsWith('brick:') && f.points.some((p) => Math.hypot(p[0] - e, p[2] - s) < 0.2)
    )
    assert.ok(Math.max(...verge.flatMap((f) => f.points.map((p) => p[1]))) > 9)

    // Three windows light the narrow strip of north wall beside the court.
    const glass = b.filter((f) => f.finish.startsWith('glass:'))
    const [x, z] = lodgePoint(-1.5, party)
    const beside = glass.filter((f) => f.points.every((p) => Math.hypot(p[0] - x, p[2] - z) < 1.5))
    const sills = new Set(beside.map((f) => Math.min(...f.points.map((p) => p[1])).toFixed(1)))
    assert.deepEqual([...sills].sort(), ['1.4', '4.5', '7.5'])
  }
})
