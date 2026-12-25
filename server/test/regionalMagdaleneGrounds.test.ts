import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import {
  firstCourt,
  gardenWall,
  groundOver,
  kitchenWall,
  laneWall,
  libraryWall,
  lodgeGrounds,
  mastersWall,
  riverCourt,
  riverDoor,
  secondCourt,
  streetWall,
} from '../../client/src/three/regional/magdaleneGrounds'
import {
  bollards,
  collegeKerb,
  collegeRow,
  kerbPoint,
  lowerRow,
  prioritySign,
  shopKerb,
  upperRow,
} from '../../client/src/three/regional/magdaleneKerb'
import { length, nearest, roadWidth, streetClear } from '../../client/src/three/streetPlan'

const walls: [string, Vec2[], number][] = [
  ['lane', laneWall, 0.17],
  ['masters', mastersWall, 0.25],
  ['kitchen', kitchenWall, 0.25],
  ['library', libraryWall, 0.27],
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
  for (const p of inside) assert.ok(streetClear(...p, 0.2), String(p))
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
      assert.ok(streetClear(...p, 0.1), String(s))
      // Keep room to walk between the bollard and the wall behind it.
      assert.ok(streetClear(...kerbPoint(s, offset + Math.sign(offset) * 0.36), 0.3), String(s))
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
