import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import {
  firstCourt,
  gardenWall,
  groundOver,
  lodgeGrounds,
  riverCourt,
  secondCourt,
  streetWall,
} from '../../client/src/three/regional/magdaleneGrounds'
import {
  collegeKerb,
  collegeRow,
  courtWall,
  kerbPoint,
  kitchenWall,
  lamps,
  laneWall,
  libraryWall,
  lowerRow,
  maples,
  mastersWall,
  narrowRow,
  riverDoor,
  riverWall,
  shopKerb,
  upperRow,
  yew,
} from '../../client/src/three/regional/magdalenePlan'
import { bollards, prioritySign } from '../../client/src/three/regional/magdaleneKerb'
import { gardenTree, riverFacing, riverTrees } from '../../client/src/three/regional/magdaleneRiverside'
import { footwayReach } from '../../client/src/three/regional/magdaleneStreet'
import { length, nearest, onWater, roadWidth, streetClear } from '../../client/src/three/streetPlan'

const walls: [string, Vec2[], number][] = [
  ['lane', laneWall, 0.17],
  ['masters', mastersWall, 0.25],
  ['kitchen', kitchenWall, 0.25],
  ['library', libraryWall, 0.27],
  ['garden court', courtWall, 0.27],
]
const samples = (a: Vec2, b: Vec2, step = 0.1) => {
  const n = Math.ceil(length(a, b) / step)
  return Array.from(
    { length: n + 1 },
    (_, i): Vec2 => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]
  )
}
const gap = ([x, z]: Vec2, line: Vec2[]) =>
  Math.sqrt(Math.min(...line.slice(1).map((b, i) => nearest(x, z, line[i], b))))

test('The garden walls of Magdalene leave every mapped road, drive and path open', () => {
  // This college path stops at a door in the wall.
  const doors = new Set(['w137975156'])
  // The private lodge drive is mapped 2.5 m from the public footway at one bend.
  // The wall between them leaves the footway whole and takes its room from the drive.
  const drive = 'w137975159',
    driveRoom = 1.3
  const near = region.roads.filter((f) => f.points.some(([x, z]) => x > -220 && x < 40 && z > -920 && z < -640))
  for (const [name, line, half] of walls)
    for (let i = 1; i < line.length; i++)
      for (const p of samples(line[i - 1], line[i]))
        for (const f of near) {
          if (doors.has(f.id)) continue
          const d = gap(p, f.points)
          assert.ok(
            d > (f.id === drive ? driveRoom : roadWidth(f) / 2) + half,
            `${name} ${p.map((v) => v.toFixed(1))} ${f.id} ${d.toFixed(2)}`
          )
        }
})

test('The gateway to the river spans the mapped path with room on both sides', () => {
  const [a, b] = riverDoor
  const path = region.roads.find((f) => f.id === 'w137975161')!.points
  // Clear opening between the inner faces of the two piers.
  const w = length(a, b)
  const inside = samples(a, b, 0.02).filter((p) => length(a, p) > 0.32 && length(p, b) > 0.35)
  const crossing = inside.reduce((best, p) => (gap(p, path) < gap(best, path) ? p : best))
  assert.ok(gap(crossing, path) < 0.03)
  assert.ok(length(a, crossing) - 0.32 > 0.95 && w - length(a, crossing) - 0.35 > 0.95)
  // The jambs are solid, and a walker passes between them.
  const face = (p: Vec2) => Math.min(length(a, p) - 0.32, length(p, b) - 0.35)
  for (const p of inside) assert.equal(streetClear(...p, 0.2), face(p) > 0.2, String(p))
  assert.ok(streetClear(...crossing, 0.9))
})

test('Lamps and trees stand on dry ground beside the drives and paths', () => {
  const near = region.roads.filter((f) => f.points.some(([x, z]) => x > -120 && x < 40 && z > -830 && z < -640))
  const spots: [string, Vec2, number][] = [
    ...lamps.map((p): [string, Vec2, number] => ['lamp', p, 0.2]),
    ...maples.map(([x, z]): [string, Vec2, number] => ['maple', [x, z], 0.15]),
    ['yew', yew, 0.6],
  ]
  for (const [name, p, r] of spots) {
    assert.ok(!onWater(...p, r + 0.3), `${name} ${p} stands in the river`)
    // They are solid themselves, so only look for buildings and walls.
    assert.ok(streetClear(...p, r, true), `${name} ${p}`)
    assert.ok(!streetClear(...p, 0), `${name} ${p}`)
    for (const f of near) assert.ok(gap(p, f.points) > roadWidth(f) / 2 + r, `${name} ${p} ${f.id}`)
  }
})

test('The river wall follows the mapped shore and stays clear of the drive', () => {
  const river = region.water.find((f) => f.id === 'w144555410')!.points
  const shore = [...river, river[0]]
  const drive = region.roads.find((f) => f.id === 'w128363769')!
  riverWall.forEach(([b], i) => {
    if (i)
      for (const p of samples(riverWall[i - 1][0], b, 0.5)) {
        assert.ok(gap(p, shore) < 0.06, String(p))
        assert.ok(gap(p, drive.points) > roadWidth(drive) / 2 + 0.3, String(p))
      }
  })
})

test('Paving reaches the public footway along every shop from No. 21 to No. 28', () => {
  const footway = region.roads.find((f) => f.id === 'w1447831383')!
  for (const [a, b] of [
    [
      [-102, -675.7],
      [-111.1, -684.9],
    ],
    [
      [-111.1, -684.9],
      [-135.1, -706.9],
    ],
  ] as [Vec2, Vec2][]) {
    const w = length(a, b)
    for (let d = 0; d <= w; d += 0.5) {
      const out = footwayReach(a, b, d)
      const p: Vec2 = [
        a[0] + ((b[0] - a[0]) * d) / w - ((b[1] - a[1]) * out) / w,
        a[1] + ((b[1] - a[1]) * d) / w + ((b[0] - a[0]) * out) / w,
      ]
      assert.ok(out > 0 && gap(p, footway.points) < roadWidth(footway) / 2, `${d} ${out}`)
    }
  }
})

test('Bollards stand on the kerbs of Magdalene Street and leave its gates open', () => {
  const street = region.roads.find((f) => f.id === 'w3992970')!
  for (const [row, offset] of [
    [collegeRow, collegeKerb],
    [lowerRow, shopKerb],
    [upperRow, shopKerb],
  ] as const) {
    assert.ok(row.length > 3)
    for (const s of row) {
      const p = kerbPoint(s, offset)
      const d = gap(p, street.points) - roadWidth(street) / 2
      assert.ok(d > 0.06 && d < 0.4, `${s} ${d}`)
      // The first six stand too close to First Court to be solid as well.
      const narrow = offset === collegeKerb && narrowRow.includes(s)
      assert.ok(streetClear(...p, 0.1, true) && streetClear(...p, 0) === narrow, String(s))
      // Keep room to walk between the bollard and the wall behind it.
      assert.ok(streetClear(...kerbPoint(s, offset + Math.sign(offset) * 0.36), 0.3, true), String(s))
      if (narrow) assert.ok(streetClear(...kerbPoint(s, offset + 0.33)), String(s))
      // The college gateway and the carriageway beside No. 25.
      for (const door of [
        [-98.3, -686.1],
        [-112.1, -685.8],
      ] as Vec2[])
        assert.ok(length(p, door) > 3, `${s} ${door}`)
    }
  }
})

test('The grounds use finite pieces and stay within a modest budget', () => {
  const ground = groundOver(1.8)
  for (const [paint, budget] of [
    [firstCourt, 12000],
    [riverCourt, 4000],
    [secondCourt, 90000],
    [gardenWall, 14000],
    [lodgeGrounds, 24000],
    [streetWall, 22000],
    [prioritySign, 300],
    [(k: Kit) => riverFacing(k, 1.8), 4000],
    [(k: Kit) => riverTrees(k, 1.8), 14000],
    [(k: Kit) => gardenTree(k, 1.8), 16000],
    [(k: Kit) => bollards(k, ground, collegeRow, collegeKerb), 10],
  ] as const) {
    const k = new Kit()
    let triangles = 1
    k.box = (...args) => {
      assert.ok(
        args.slice(0, 6).every(Number.isFinite) && Math.min(args[3], args[4], args[5]) > 0,
        String(args)
      )
      triangles += 12
    }
    k.tri = (a, b, c) => {
      assert.ok([...a, ...b, ...c].every(Number.isFinite))
      triangles++
    }
    k.sign = () => {}
    paint(k, ground)
    assert.ok(triangles < budget, `${paint.name} ${triangles}`)
  }
})
