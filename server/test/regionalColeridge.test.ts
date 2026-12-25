import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import hall from '../../client/src/three/blocks/w543508281'
import school, {
  bayTop,
  classrooms,
  entry,
  middle,
  rangeTop,
  rear,
  towerTop,
} from '../../client/src/three/blocks/w44023552'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import {
  felt,
  groupWidth,
  toMap,
  toPlan,
  topAt,
  type Spot,
} from '../../client/src/three/regional/coleridgeSchool'
import {
  coleridgeFurniture,
  fence,
  gate,
  shelter,
  shelters,
  trees,
} from '../../client/src/three/regional/coleridgePlan'
import { occupies, regionalFurniture, roadWidth, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

const siteOf = (m: BuildingDetail) => region.buildings.find((b) => b.id === m.id)!
type P = [number, number, number]

// A kit that keeps world positions instead of building meshes.
function draw(m: BuildingDetail, scope: 'building' | 'district') {
  const k = new Kit(scope)
  let [x, y, z, yaw] = [0, 0, 0, 0]
  const world = ([u, v, r]: P): P => [
    x + u * Math.cos(yaw) + r * Math.sin(yaw),
    y + v,
    z + r * Math.cos(yaw) - u * Math.sin(yaw),
  ]
  const out = {
    boxes: [] as { at: P; size: P; tint: string }[],
    tris: [] as { points: P[]; tint: string }[],
    signs: [] as string[],
    ground: 0,
    count: 0,
  }
  k.at = (a, b, c, turn, paint) => {
    const from = [x, y, z, yaw]
    ;[x, y, z] = world([a, b, c])
    yaw += turn
    paint()
    ;[x, y, z, yaw] = from
  }
  k.box = (a, b, c, w, h, d, tint) => {
    out.boxes.push({ at: world([a, b, c]), size: [w, h, d], tint })
    out.count += 12
  }
  k.tri = (a, b, c, tint) => {
    out.tris.push({ points: [a, b, c].map(world), tint })
    out.count++
  }
  k.cyl = (_x, _y, _z, _r, _b, h, _tint, sides = 12) => {
    assert.ok(h > 0)
    out.count += 4 * sides
  }
  k.rod = () => {
    out.count += 32
  }
  k.ball = () => {
    out.count += 80
  }
  k.sign = (_x, _y, _z, _w, _h, text) => {
    out.signs.push(text)
  }
  k.convexGround = () => {
    out.ground++
  }
  assert.equal(m.mass!(k, siteOf(m)), true, m.name)
  return out
}
const near = (a: number, b: number, by: number, note = '') =>
  assert.ok(Math.abs(a - b) <= by, `${note} ${a.toFixed(2)} is not ${b}`)
/** Triangle seen from above that covers a point of the map. */
function covers([a, b, c]: P[], [x, z]: readonly [number, number]) {
  const side = (p: P, q: P) => (q[0] - p[0]) * (z - p[2]) - (q[2] - p[2]) * (x - p[0])
  const all = [side(a, b), side(b, c), side(c, a)]
  const area = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])
  return Math.abs(area) > 1e-6 && (all.every((v) => v > 0) || all.every((v) => v < 0))
}

test('Coleridge has one arrival on Radegund Road and the hall belongs to it', () => {
  assert.equal(school.partOf, undefined)
  assert.equal(hall.partOf, school.id)
  for (const m of [school, hall]) {
    const [x, z] = m.view
    assert.ok(streetClear(x, z, 0.45), m.name)
  }
})

test('The plan frame follows the mapped front and turns back into the map', () => {
  for (const spot of [
    [0, 0],
    [54.1, 20],
    [107.2, 9],
  ] as Spot[]) {
    const back = toPlan(toMap(spot))
    near(back[0], spot[0], 1e-9)
    near(back[1], spot[1], 1e-9)
  }
  // The clock tower stands behind the wall that the map draws.
  assert.ok(!occupies(...toMap([middle, -1]), siteOf(school)))
  assert.ok(occupies(...toMap([middle, 2]), siteOf(school)))
})

test('Three yards stay open to the sky inside the solid outline', () => {
  const site = siteOf(school)
  const { tris, boxes } = draw(school, 'building')
  const yards: [string, Spot[]][] = [
    [
      'west',
      [
        [5, 12],
        [8.5, 21],
        [12, 31],
      ],
    ],
    [
      'middle',
      [
        [27, 12],
        [36, 27],
        [46.5, 42],
      ],
    ],
    [
      'east',
      [
        [64, 12],
        [73, 27],
        [83, 42],
      ],
    ],
  ]
  for (const [name, spots] of yards)
    for (const spot of spots) {
      const at = toMap(spot)
      assert.ok(occupies(...at, site), name)
      assert.equal(topAt(rear, ...spot), -Infinity, name)
      assert.ok(!tris.some((t) => covers(t.points, at)), name)
      assert.ok(!boxes.some((b) => Math.hypot(b.at[0] - at[0], b.at[2] - at[1]) < 1), name)
    }
  // The ranges round them are roofed at the surveyed heights.
  for (const [s, t, top] of [
    [30, 5, rangeTop],
    [-3, 20, 7.8],
    [17, 25, 6.6],
    [56, 30, 7.45],
    [90, 30, 6.05],
    [30, 48, 8.25],
  ]) {
    const roof = tris.filter((r) => covers(r.points, toMap([s, t])))
    assert.ok(roof.length > 0, `${s}, ${t}`)
    near(Math.max(...roof.flatMap((r) => r.points.map((p) => p[1]))), top, 0.12, `${s}, ${t}`)
  }
})

test('Every block stays on the mapped plot and no two share a roof', () => {
  const site = siteOf(school)
  for (const b of rear) {
    const [s0, s1, t0, t1] = b.at
    assert.ok(s1 > s0 && t1 > t0 && b.top > 2)
    for (const s of [s0, s1])
      for (const t of [t0, t1]) assert.ok(occupies(...toMap([s, t]), site, 1.2), `${s}, ${t}`)
  }
  rear.forEach((a, i) => {
    for (const b of rear.slice(i + 1)) {
      const wide = Math.min(a.at[1], b.at[1]) - Math.max(a.at[0], b.at[0])
      const deep = Math.min(a.at[3], b.at[3]) - Math.max(a.at[2], b.at[2])
      // Lift and stair heads stand on a lower roof and must rise above it.
      if (wide > 0.01 && deep > 0.01) assert.ok(Math.abs(a.top - b.top) > 1, `${a.at} and ${b.at}`)
    }
  })
})

test('Both schools have the same windows about the clock tower', () => {
  const [west, east] = [classrooms(-1), classrooms(1)]
  assert.equal(west.length, 14)
  assert.equal(east.length, 14)
  west.forEach((w, i) => {
    const e = east[i]
    near(middle - w.at, e.at - middle, 0.16)
    assert.deepEqual(w.lights, e.lights)
  })
  for (const side of [west, east]) {
    const spans = side
      .filter((_, i) => i % 2 === 0)
      .map((g) => [g.at - groupWidth(g) / 2, g.at + groupWidth(g) / 2])
      .sort((a, b) => a[0] - b[0])
    for (let i = 1; i < spans.length; i++) assert.ok(spans[i][0] - spans[i - 1][1] > 0.7)
    // The entrance bays and the main bay are clear of them.
    for (const [a, b] of spans)
      for (const [at, half] of [
        [middle, 6.25],
        [middle - entry.e, entry.half],
        [middle + entry.e, entry.half],
      ])
        assert.ok(b < at - half || a > at + half)
  }
})

test('The tower rises over the bays and carries a clock on its front', () => {
  assert.ok(towerTop > bayTop + 4 && bayTop > rangeTop + 0.5)
  const { boxes } = draw(school, 'building')
  const dial = boxes.filter((b) => b.tint === '#ece9d8' && b.size[0] === b.size[1])
  assert.equal(dial.length, 1)
  const [s, t] = toPlan([dial[0].at[0], dial[0].at[2]])
  near(s, middle, 0.02)
  assert.ok(t > 0 && t < 0.4, `${t}`)
  assert.ok(dial[0].at[1] > bayTop && dial[0].at[1] < towerTop - 1)
})

test('The hall roof falls to the west between the surveyed eaves', () => {
  const site = siteOf(hall)
  const roof = draw(hall, 'building').tris.filter((t) => t.tint === felt)
  assert.equal(roof.length, 2)
  const points = roof.flatMap((t) => t.points)
  const [west, east] = [Math.min, Math.max].map((pick) => {
    const s = pick(...points.map((p) => toPlan([p[0], p[2]])[0]))
    return points.filter((p) => Math.abs(toPlan([p[0], p[2]])[0] - s) < 1).map((p) => p[1])
  })
  for (const y of west) near(y, 8.1, 0.1)
  for (const y of east) near(y, 8.65, 0.1)
  for (const [x, , z] of points) assert.ok(occupies(x, z, site, 0.05))
})

test('Walkers meet the railings, piers, hedge and trunks, and the gateway stays open', () => {
  assert.equal(new Set(coleridgeFurniture.map((f) => f.id)).size, coleridgeFurniture.length)
  const inPlace = new Set<unknown>(regionalFurniture)
  for (const f of coleridgeFurniture) {
    assert.ok(inPlace.has(f), f.id)
    assert.ok(f.height > 1.2 && f.height < 3.7, f.id)
    assert.ok(!streetClear(...f.centre, 0.2), f.id)
    assert.ok(!occupies(...f.centre, siteOf(school)), f.id + ' stands in the building')
  }
  // Up the drive, between the piers and the canopy posts, to the door.
  for (let t = -28; t < -0.8; t += 0.2)
    assert.ok(streetClear(...toMap([t < -8 ? gate.at : middle, t]), 0.6), `drive ${t}`)
  // No other opening through the front railings.
  for (let s = -8.8; s < 110; s += 0.2)
    assert.equal(streetClear(...toMap([s, fence]), 0.33), Math.abs(s - gate.at) < gate.half - 0.66, `${s}`)
  // Every mapped road and path beside the school keeps its full width.
  for (const way of region.roads)
    for (let i = 1; i < way.points.length; i++) {
      const [a, b] = [way.points[i - 1], way.points[i]]
      const d = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (Math.min(...[a, b].map((p) => Math.hypot(p[0] - 2375, p[1] - 1290))) > 90) continue
      for (let along = 0; along <= d; along += 0.5)
        for (const side of [-1, 0, 1]) {
          const out = side * (roadWidth(way) / 2 - 0.35)
          const at = [
            a[0] + ((b[0] - a[0]) * along - (b[1] - a[1]) * out) / d,
            a[1] + ((b[1] - a[1]) * along + (b[0] - a[0]) * out) / d,
          ] as const
          // The drive ends between the canopy posts, which the views show.
          for (const f of coleridgeFurniture)
            if ((side === 0 || f.part !== 'post') && Math.hypot(f.centre[0] - at[0], f.centre[1] - at[1]) < 5)
              assert.ok(!occupies(...at, f, 0.33), `${way.id} at ${at} meets ${f.id}`)
        }
    }
})

test('Everything in front of the school within reach stands on one of its solids', () => {
  const site = siteOf(school)
  const { boxes } = draw(school, 'district')
  let count = 0
  for (const { at, size } of boxes) {
    const [x, y, z] = at
    const over = y + foundationLevel(site) - walkHeight(x, z)
    if (toPlan([x, z])[1] > -1.5 || over - size[1] / 2 > 1.5 || over + size[1] / 2 < 0.2) continue
    count++
    // Boxes are turned with the pieces, so allow for half of the longest side.
    const near = coleridgeFurniture.some((f) => occupies(x, z, f, 0.2))
    assert.ok(near, `${toPlan([x, z])} ${over}`)
  }
  assert.ok(count > 900, `${count}`)
  for (const { at } of trees) assert.ok(!streetClear(...toMap(at), 0.1))
  for (const { from, to } of shelters)
    assert.ok(!streetClear(...toMap([from + (to - from) * shelter.stem, -10.5]), 0.1))
})

test('Both models are finite and within budget, with the ground in front only in the district', () => {
  for (const [m, most] of [
    [school, 60000],
    [hall, 5000],
  ] as const)
    for (const scope of ['building', 'district'] as const) {
      const { boxes, tris, signs, ground, count } = draw(m, scope)
      const street = m === school && scope === 'district'
      // The boundary adds a thousand railing bars, which share one instanced box.
      assert.ok(count < most + (street ? 40000 : 0), `${m.name} ${count}`)
      assert.deepEqual(signs, street ? ['Main Entrance'] : [])
      assert.equal(ground, street ? 9 : 0)
      for (const { at, size, tint } of boxes)
        assert.ok(Math.min(...size) > 0 && at.every(Number.isFinite), `${m.name} ${tint} ${size}`)
      for (const { points, tint } of tris) assert.ok(points.flat().every(Number.isFinite), `${m.name} ${tint}`)
    }
})
