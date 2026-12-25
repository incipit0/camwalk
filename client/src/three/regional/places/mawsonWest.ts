import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import { along, boardFence, garageDoor, gardenWall, pave, shrub } from '../placeParts'
import {
  churchWalls,
  court,
  drive,
  ends,
  front,
  garage,
  gate,
  lane,
  north,
  south,
  yard,
  yards,
} from './plans/mawsonWest'

// Forecourt of King's Church on Tenison Road, the yard walls of Wilkin Street
// and the end of Tenison Court.
//
// Seen: the red wall with stone copings and piers, the block paving with its
// pale strip, the clipped bush and the handrail, October 2025.
// https://commons.wikimedia.org/wiki/File:Kings_Church,_Tenison_Road,_Cambridge_(October_2025)_(3).jpg
// https://commons.wikimedia.org/wiki/File:Kings_Church,_Tenison_Road,_Cambridge_(October_2025)_(4).jpg
// The yellow garage with its white door, the gate and the long yard wall, May 2024.
// https://www.geograph.org.uk/photo/7784268
// Estimated: every distance from the buildings, the side boundaries, the size
// of the garage and the paving in Tenison Court.
const red = 'brick:#cfbdb2',
  gault = 'stock:#cfcbb7',
  coping = 'portland:#c9bda1',
  black = '#22252a'

/** Red wall with a weathered coping. A part in the middle stands higher. */
function forecourtWall(k: Kit, [a, b]: Vec2[]) {
  const d = length(a, b),
    at = (t: number): Vec2 => [a[0] + ((b[0] - a[0]) * t) / d, a[1] + ((b[1] - a[1]) * t) / d]
  for (const [from, to, high] of [
    [0.25, d * 0.42, 0.62],
    [d * 0.42, d * 0.72, 0.88],
    [d * 0.72, d - 0.25, 0.62],
  ])
    gardenWall(k, [at(from), at(to)], high, red, coping, 0.26)
  for (const t of [0.12, d - 0.12])
    terrain(k, () =>
      k.at(...([at(t)[0], 0, at(t)[1]] as const), yawOf(a, b), () => {
        k.box(0, 0.42, 0, 0.46, 1.24, 0.46, red)
        k.box(0, 1.08, 0, 0.54, 0.1, 0.54, coping)
      })
    )
}

const place: Place = {
  *paint(k) {
    const strip = (u0: number, u1: number, v0: number, v1: number, y: number, finish: string) =>
      pave(k, [yard(u0, v0), yard(u1, v0), yard(u1, v1), yard(u0, v1)], y, finish)
    const out = front + 0.35
    strip(ends[0], 5.55, 0.02, front, -0.03, 'pavers:#b98f80')
    strip(7.05, ends[1], 0.02, front, -0.03, 'pavers:#b98f80')
    strip(5.75, 6.85, 0.02, out, -0.03, 'pavers:#d3bd98')
    for (const u of [5.55, 6.85]) strip(u, u + 0.2, 0.02, out, -0.03, 'pavers:#8a8d92')
    strip(drive[0], 5.55, front, out, -0.03, 'pavers:#b98f80')
    strip(7.05, drive[1], front, out, -0.03, 'pavers:#b98f80')
    yield
    for (const wall of churchWalls) forecourtWall(k, wall)
    gardenWall(k, north, 1.5, gault, 'stone:#a9a294')
    boardFence(k, south, 1.5)
    yield
    // Clipped bush, low planting and the rail of the ramp.
    for (const [u, v, size] of [
      [1.6, 1.1, 1.35],
      [9.5, 0.9, 1],
      [10.7, 0.8, 0.8],
      [13.2, 9.6, 1.1],
      [-2.2, 9.4, 0.9],
    ])
      shrub(k, ...yard(u, v), size, '#4d6a3a')
    along(k, [yard(9.8, 8.9), yard(13.2, 8.9)], 1.7, (size) => {
      for (const y of [0.6, 0.98]) k.box(0, y, 0, size, 0.045, 0.045, black)
      k.box(-size / 2, 0.48, 0, 0.045, 1.04, 0.045, black)
    })
    yield
    // Paving between the end of Tenison Court and its doors.
    pave(k, court, -0.03, 'pavers:#b98f80')
    gardenWall(k, yards, 1.95, gault, 'stone:#a9a294', 0.24)
    along(k, gate, 3, (size) => {
      k.box(0, 0.98, 0, size, 1.9, 0.05, black)
      for (const s of [-1, 1]) k.box(s * (size / 2 - 0.05), 1.05, 0, 0.12, 2.2, 0.12, black)
    })
    const middle = lane((garage.from + garage.to) / 2, garage.front),
      wide = garage.to - garage.from,
      deep = garage.back - garage.front
    rigid(k, k.ground(...middle), () =>
      k.at(middle[0], 0, middle[1], yawOf(lane(1, 0), lane(0, 0)), () => {
        k.box(0, 1.15, -deep / 2, wide, 2.9, deep, gault)
        k.box(0, 2.64, -deep / 2, wide + 0.12, 0.1, deep + 0.12, 'stone:#a9a294')
        garageDoor(k, 0.6, 0, 3.6, '#e7e8e6')
      })
    )
  },
}
export default place
