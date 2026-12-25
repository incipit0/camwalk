import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import { foundationLevel, wallFooting } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { masonry, opening, type Opening } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The single-storey annexe to the Master's Lodge. No clear photograph was
// found and there is no LiDAR height. The low flat roof and the glazed door
// to the garden follow the New Library section. Everything else, including
// the pair of doors to the drive, is an estimate and kept plain.
// https://www.archdaily.com/986471/new-library-magdalene-college-niall-mclaughlin-architects
const brick = 'stock:#d8c1a6',
  teak = '#6f4a31'
export const annexeHeight = 2.95
const overhang = 0.35

/** Move each corner out by the same distance from both of its walls. */
export function eavesLine(points: Vec2[], d: number): Vec2[] {
  const n = points.length
  const normal = (i: number): Vec2 => {
    const a = points[(i + n) % n],
      b = points[(i + 1) % n],
      yaw = yawOf(a, b)
    return [Math.sin(yaw), Math.cos(yaw)]
  }
  return points.map(([x, z], i) => {
    const [a, b] = normal(i - 1),
      [c, e] = normal(i),
      s = d / (1 + a * c + b * e)
    return [x + (a + c) * s, z + (b + e) * s]
  })
}

const model: BuildingDetail = {
  id: 'w137975127',
  name: "Master's Lodge annexe, Magdalene College",
  partOf: 'w137975134',
  // From the lodge drive, inside the wall to Chesterton Lane.
  view: [-127.3, -787.2, -116, -797, 2.2],
  wall: brick,
  roof: 'metal:#8b8f90',
  eaves: annexeHeight,
  mass(k, site) {
    const p = site.points,
      level = foundationLevel(site),
      h = annexeHeight
    for (let i = 1; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length],
        w = length(a, b)
      const { base, high } =
        k.scope === 'building'
          ? { base: -0.12, high: 0 }
          : { base: wallFooting(a, b, level, -0.12), high: 0.05 }
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        const holes: Opening[] = []
        if (i === 2)
          holes.push(
            opening(0, 1.5, high, 2.3, 0.14),
            opening(-2.6, 0.4, 0.2, 2.3, 0.14),
            opening(2.6, 0.4, 0.2, 2.3, 0.14)
          )
        if (i === 5) holes.push(opening(1.1, 2.3, 0.3, 2.5, 0.16), opening(3.8, 2.3, 0.15, 2.5, 0.16))
        masonry(k, w, base, h, brick, holes, '#a3805f')
        for (const o of holes) {
          const y = (o.sill + o.head) / 2,
            tall = o.head - o.sill,
            z = -o.depth + 0.03
          if (i === 5) {
            k.box(o.x, y, z, o.w, tall, 0.05, '#5b4231')
            for (let j = 0; j < 9; j++)
              k.box(o.x + (j - 4) * 0.25, y, z + 0.03, 0.235, tall - 0.04, 0.03, j % 2 ? '#6b4d38' : '#654834')
            continue
          }
          k.box(o.x, y, z, o.w, tall, 0.03, 'glass:#36424d')
          for (const s of [-1, 1]) {
            k.box(o.x + s * (o.w / 2 - 0.035), y, z + 0.03, 0.07, tall, 0.07, teak)
            k.box(o.x, y + s * (tall / 2 - 0.035), z + 0.03, o.w, 0.07, 0.07, teak)
            if (o.w > 1) k.box(o.x + s * 0.42, y, z + 0.03, 0.08, tall, 0.06, teak)
          }
        }
      })
    }
    // A flat felted roof with a timber edge, stopping against the lodge.
    const line = eavesLine(p, overhang)
    line[0] = p[0]
    line[1] = p[1]
    const ring = line.map((q) => new Vector2(...q))
    for (const [a, b, c] of ShapeUtils.triangulateShape(ring, [])) {
      const at = (n: number, y: number): [number, number, number] => [ring[n].x, y, ring[n].y]
      k.tri(at(a, h + 0.2), at(c, h + 0.2), at(b, h + 0.2), 'metal:#7b7f80')
      k.tri(at(a, h), at(b, h), at(c, h), '#83684d')
    }
    for (let i = 1; i < line.length; i++) {
      const a = line[i],
        b = line[(i + 1) % line.length]
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        k.box(0, h + 0.1, -0.03, length(a, b), 0.22, 0.06, '#5d4433')
        k.box(0, h + 0.22, -0.05, length(a, b) + 0.02, 0.03, 0.12, 'metal:#8b8f90')
      })
    }
    return true
  },
}
export default model
