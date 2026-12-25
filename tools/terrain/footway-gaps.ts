// node --import tsx tools/terrain/footway-gaps.ts
// Derive dropped sections at skew junctions and beside parallel carriageways.
// The decimetre road layer simplifies long spans, so comparing only mapped
// nodes can leave a kerb across a lane. Sample each side independently.
// Cycle tracks that a place has surveyed also need a dropped kerb.
import { readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import type { Feature, Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { mouths, placeWays, unraised } from '../../client/src/three/regional/places'
import { length, nearest, roadWidth, streetAxes } from '../../client/src/three/streetPlan'
import {
  clearance,
  footWidth,
  profiles,
  ramp,
  roadSection,
  streets,
} from '../../client/src/three/regional/roadSection'

type Arm = { f: Feature; a: Vec2; b: Vec2; radius: number }
const track = ({ id, tags }: Feature) => tags.highway === 'cycleway' && placeWays.has(id)
/** A track beside a road shares its pavement. Only one that runs across it needs a drop. */
const across = ({ f, a, b }: Arm, [x, z]: Vec2, [X, Z]: Vec2) =>
  !track(f) ||
  Math.abs((b[0] - a[0]) * (X - x) + (b[1] - a[1]) * (Z - z)) < 0.87 * length(a, b) * Math.hypot(X - x, Z - z)
/** Extra reach of a street beside a side street, where its lanes were surveyed. */
const extra = (street: Feature, side?: Feature) =>
  unraised.has(street.id) ? (side ? (mouths.get(side.id) ?? 0) : Math.max(0, ...mouths.values())) : 0
const index = new Map<number, Arm[]>()
const cell = (x: number) => Math.floor(x / 24)
const key = (x: number, z: number) => x * 4096 + z
for (const f of [...region.roads, ...streetAxes]) {
  if (!streets.has(f.tags.highway) && f.tags.highway !== 'service' && !track(f)) continue
  if (f.tags.tunnel === 'yes' || (f.tags.bridge && f.tags.bridge !== 'no')) continue
  const radius = roadWidth(f) / 2
  for (let i = 1; i < f.points.length; i++) {
    const a = f.points[i - 1],
      b = f.points[i]
    const arm = { f, a, b, radius }
    const near = radius + extra(f) + 1
    for (let x = cell(Math.min(a[0], b[0]) - near); x <= cell(Math.max(a[0], b[0]) + near); x++)
      for (let z = cell(Math.min(a[1], b[1]) - near); z <= cell(Math.max(a[1], b[1]) + near); z++) {
        const id = key(x, z)
        const bin = index.get(id)
        if (bin) bin.push(arm)
        else index.set(id, [arm])
      }
  }
}

// Gaps are packed as start/end stations in decimetres, left then right.
const result: Record<string, number[][]> = {}
const joins = new Map<string, { gaps: number[]; station: number; low: boolean }[]>()
for (const [f, { stations, cuts, before, after }] of profiles) {
  const sides = [-1, 1].map((side) => {
    const gaps: number[] = []
    if (f.tags.sidewalk === (side < 0 ? 'right' : 'left')) return gaps
    const width = footWidth(f)
    for (let i = 0; i + 1 < stations.length; i++) {
      const { point, d, half } = roadSection(f, i)
      const n = Math.ceil(d / 0.25)
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n
        const s = stations[i] + d * t
        if (cuts.some((c) => Math.abs(c - s) <= clearance)) continue
        const [x, , z] = point(t, side * (half + width / 2), 0)
        const roads = index.get(key(cell(x), cell(z)))
        if (
          !roads ||
          !roads.some(
            (arm) =>
              arm.f !== f &&
              across(arm, f.points[i], f.points[i + 1]) &&
              nearest(x, z, arm.a, arm.b) < (arm.radius + extra(arm.f, f) + width / 2 - 0.15) ** 2
          )
        )
          continue
        const low = Math.floor(10 * s) - 3,
          high = Math.ceil(10 * s) + 3
        if (gaps.length && low - gaps.at(-1)! <= 20 * ramp) gaps[gaps.length - 1] = high
        else gaps.push(low, high)
      }
    }
    // A ramp reaching a way boundary must continue onto the adjacent
    // section. Pair the actual road edges so reversed ways swap sides.
    for (const t of [0, 1]) {
      if (!(t ? after : before)) continue
      const { point, half } = roadSection(f, t ? stations.length - 2 : 0)
      const [x, , z] = point(t, side * half, 0)
      const id = Math.round(x * 100) + ',' + Math.round(z * 100)
      const pair = joins.get(id) ?? []
      const s = t ? stations.at(-1)! : 0
      const low =
        cuts.some((c) => Math.abs(c - s) <= clearance + ramp) ||
        gaps.some((a, i) => i % 2 === 0 && a < (s + ramp) * 10 && gaps[i + 1] > (s - ramp) * 10)
      pair.push({ gaps, station: 10 * s, low })
      joins.set(id, pair)
    }
    return gaps
  })
  result[f.id] = sides
}
for (const pair of joins.values()) {
  if (pair.length !== 2) throw new Error('Unmatched through-way pavement edge')
  if (!pair.some((end) => end.low)) continue
  for (const { gaps, station } of pair) {
    if (station) {
      if (gaps.length && gaps.at(-1)! >= station - ramp * 10) gaps[gaps.length - 1] = Math.ceil(station)
      else gaps.push(Math.floor(station), Math.ceil(station))
    } else if (gaps.length && gaps[0] <= ramp * 10) gaps[0] = 0
    else gaps.unshift(0, 0)
  }
}
for (const [id, sides] of Object.entries(result)) if (!sides.some((s) => s.length)) delete result[id]
const { values } = parseArgs({ options: { check: { type: 'boolean' }, out: { type: 'string' } } })
const output = values.out ?? new URL('../../client/src/geo/footwayGaps.json', import.meta.url)
const data = JSON.stringify(result) + '\n'
if (values.check) {
  if (readFileSync(output, 'utf8').replace(/\r\n/g, '\n') !== data)
    throw new Error('Footway gaps have changed. Rebuild with node --import tsx tools/terrain/footway-gaps.ts')
} else writeFileSync(output, data)
console.log('Dropped sections on', Object.keys(result).length, 'ways')
