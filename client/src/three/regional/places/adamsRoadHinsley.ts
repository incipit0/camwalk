import type { Vec2 } from '../../../geo'
import { path } from '../adamsRoadParts'
import type { Place } from '../placePainters'
import { along, lampColumn, pave, shrub } from '../placeParts'
import { strip } from '../ruralParts'
import plan, { beds, lamps, lane, terraces } from './plans/adamsRoadHinsley'

// Hinsley Lane and the gardens of its five northern terraces, by Allies and Morrison for
// St John's College, finished in June 2025.
//
// Seen in the photographs of 2025 at https://www.alliesandmorrison.com/projects/hinsley-lane:
// pale paving between margins of red brick, planted beds, low brick walls below dark
// railings, slender lamps, young trees in lawns, and timber screens between the doors.
//
// Estimates: every width, the places of the lamps, beds, walls and trees, and the paths
// to the doors, because no photograph shows the whole ground.
const pale = 'flags:#ddd5c6',
  red = 'herringbone:#b9775f',
  dark = 'metal:#33383b',
  oak = 'wood:#b28b5f'

const place: Place = {
  // Feet stay on the ground here, so the lane has no kerb.
  ribbon(k, _f, _i, s) {
    strip(k, s, -1.9, 1.9, pale, -0.012)
    for (const side of [-1, 1]) strip(k, s, side * 1.9, side * 2.45, red, -0.012)
  },
  *paint(k) {
    for (const { at, long, deep, reach } of terraces) {
      const [w, e] = reach
      // A terrace before the garden doors and a path along the front doors.
      for (const [from, to, tint] of [
        [0, 2.5, pale],
        [-deep - 1.9, -deep, red],
      ] as const) {
        const cuts = Math.ceil(long / 12)
        const line = [-w, ...Array.from({ length: cuts + 1 }, (_, i) => (long * i) / cuts), long + e]
        const mid = (from + to) / 2
        path(
          k,
          line.filter((u, i) => !i || u - line[i - 1] > 0.05).map((u): Vec2 => at(u, mid)),
          to - from,
          -0.018,
          tint
        )
      }
      yield
    }
    for (const [name, line, depth, height] of plan.walls) {
      if (name.startsWith('wall'))
        along(k, line, 3, (size, _, last) => {
          k.box(0, 0.12, 0, size + 0.01, 0.76, depth, 'brick:#c98a75')
          k.box(0, 0.53, 0, size + 0.01, 0.06, depth + 0.04, 'stone:#d9d5ca')
          for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 0.78, 0, 0.05, 0.46, 0.05, dark)
          k.box(0, height, 0, size, 0.04, 0.05, dark)
          for (let x = -size / 2 + 0.15; x < size / 2; x += 0.15) k.box(x, 0.78, 0, 0.015, 0.44, 0.015, dark)
        })
      else
        along(k, line, 4, (size) => {
          for (const x of [-size / 2, size / 2]) k.box(x, height / 2 - 0.05, 0, 0.09, height + 0.1, 0.09, oak)
          for (let y = 0.2; y < height; y += 0.17) k.box(0, y, 0, size, 0.11, 0.03, oak)
        })
      yield
    }
    const greens = ['#6d8a4a', '#86955a', '#5d7f45', '#8c8f63']
    for (const [from, to, r] of beds) {
      pave(
        k,
        [lane(from, r - 0.9), lane(to, r - 0.9), lane(to, r + 0.9), lane(from, r + 0.9)],
        -0.02,
        'aggregate:#6f5a47'
      )
      for (let s = from + 0.5, i = 0; s < to; s += 1, i++)
        shrub(k, ...lane(s, r + (i % 2 ? 0.35 : -0.35)), 0.5 + ((i * 3) % 4) * 0.12, greens[(i * 3) % 4])
      yield
    }
    // Small beds beside each screen.
    for (const { at, long, homes } of terraces) {
      for (let i = 1; i < homes; i++)
        for (const v of [2.9, 3.4]) shrub(k, ...at((i * long) / homes + (v - 3.1), v), 0.5, greens[i % 4])
      yield
    }
    lamps.forEach(([x, z], i) => lampColumn(k, x, z, i % 2 ? -Math.PI / 2 : Math.PI / 2, 4.2, dark))
  },
}
export default place
