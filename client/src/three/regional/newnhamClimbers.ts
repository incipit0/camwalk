import type { Kit } from '../kit'
import { octagon, side, type P2 } from './newnhamGate'
import { climber, creeper, evergreen } from './newnhamPlanting'

// Climbers on the college fronts, as they look in leaf. The extent follows
// the photographs below, kept off the windows. They belong to the walk, not
// to a building exported on its own.
// https://newn.cam.ac.uk/about/architecture/the-champneys-buildings (undated)
// https://commons.wikimedia.org/wiki/File:Newnham_College,_Cambridge_003.jpg (22 July 2014)
// https://www.geograph.org.uk/photo/7784924 (29 May 2024)
// https://commons.wikimedia.org/wiki/File:Sidgwick.JPG (12 April 2008)
type Rect = [x0: number, x1: number, y0: number, y1: number]
const wave = (x: number, seed: number) => 0.34 * Math.sin(x * 1.9 + seed) + 0.21 * Math.sin(x * 4.7 + seed * 2)
const windows = (centres: number[], half: number, rows: P2[]): Rect[] =>
  centres.flatMap((x) => rows.map(([a, b]): Rect => [x - half, x + half, a, b]))

/** Virginia creeper on the gatehouse and the range north of it. */
export function archClimbers(k: Kit) {
  if (k.scope === 'building') return
  // Turrets on the court. Storeys as in plainTurret.
  const rows: P2[] = [
    [1.2, 4.34],
    [5.62, 8.05],
    [9.02, 11.44],
  ]
  for (const z of [-4.8, 4.8]) {
    const points = octagon(-6.6, z, 4)
    for (const i of z < 0 ? [4, 5, 6, 7] : [5, 6, 7, 0]) {
      const plain = i === 4 || i === 0
      side(k, points[i], points[(i + 1) % 8], (w) =>
        climber(
          k,
          300 + i + Math.round(z),
          [-w / 2, w / 2],
          (x) => (z < 0 ? 8.9 : 8.4) + wave(x, i + z),
          plain ? [] : windows([0], 0.56, rows),
          creeper,
          { z: 0.05, size: 0.42, density: 52 }
        )
      )
    }
  }
  // Centre bay, round the arch and between the two rows of windows.
  side(k, [-6.3, -3.15], [-6.3, 3.15], () =>
    climber(
      k,
      341,
      [-2.95, 2.95],
      (x) => 8.7 + wave(x, 3),
      [[-2.35, 2.35, 0, 3.4], [-1.75, 1.75, 3, 4.1], ...windows([-1.565, 0, 1.565], 0.62, [[5.5, 7.75]])],
      creeper,
      { z: 0.13, size: 0.46, density: 46 }
    )
  )
  // Later range. Thick beside the turret and thin towards the far end.
  const bays = [-4.74, -1.58, 1.58, 4.74],
    casements: P2[] = [
      [0.82, 3.72],
      [4.62, 7.1],
    ]
  side(k, [-6.98, -20], [-6.98, -7.35], (w) =>
    climber(
      k,
      352,
      [-w / 2 + 1.4, w / 2],
      (x) => 4.35 + wave(x, 1) + 2.4 * Math.max(0, x - 3.4) ** 0.6,
      windows(bays, 0.95, casements),
      creeper,
      { size: 0.5, density: 30 }
    )
  )
  // The drive side, up the angle of the stair turret.
  side(k, [5.55, -7.35], [5.55, -20], (w) =>
    climber(
      k,
      363,
      [-w / 2, 1.2],
      (x) => Math.min(8.1, 5.6 - 1.05 * x - 3) + wave(x, 5),
      windows(bays, 0.95, casements),
      creeper,
      { size: 0.52, density: 38 }
    )
  )
  const tall = octagon(6.05, -4.8, 4)
  for (const i of [3, 4])
    side(k, tall[i], tall[(i + 1) % 8], (w) =>
      climber(
        k,
        370 + i,
        [i === 3 ? -0.2 : -w / 2, w / 2],
        (x) => (i === 3 ? 6.4 + 1.5 * x : 8.8) + wave(x, i),
        i === 3
          ? windows([0], 0.56, [
              [3.64, 6.3],
              [7.16, 9.8],
            ])
          : [],
        creeper,
        { z: 0.05, size: 0.45, density: 46 }
      )
    )
}

// Garden front of Sidgwick Hall in the frame of its model. X runs along the
// front from the west corner. The wall between the gables stands back.
export function sidgwickClimbers(k: Kit, middle: number, recess: number) {
  if (k.scope === 'building') return
  const rows: P2[] = [
    [1.02, 3.4],
    [4.26, 6.66],
  ]
  k.at(3.675, 0, 0, 0, () =>
    climber(k, 401, [-3.65, 3.65], (x) => 8 + wave(x, 2), [[-1.98, 1.98, 0.72, 10]], creeper, {
      z: 0.14,
      density: 34,
      size: 0.5,
    })
  )
  const columns = (s: number) => [4.25, 7.1, 9.95].map((d) => middle + s * d)
  k.at(0, 0, recess, 0, () => {
    climber(
      k,
      402,
      [7.4, middle - 3.7],
      (x) => 6.42 + 0.3 * wave(x, 4),
      windows(columns(-1), 0.68, rows),
      creeper,
      {
        density: 40,
        size: 0.5,
      }
    )
    // Darker evergreens on both sides of the porch and in the east half.
    climber(
      k,
      403,
      [middle - 3.72, middle - 2.2],
      (x) => 4.6 + wave(x, 6),
      windows(columns(-1), 0.68, rows),
      evergreen,
      {
        z: 0.1,
        density: 52,
      }
    )
    climber(
      k,
      404,
      [middle + 2.2, middle + 3.7],
      (x) => 5 + wave(x, 7),
      windows(columns(1), 0.68, rows),
      evergreen,
      {
        z: 0.1,
        density: 52,
      }
    )
    climber(
      k,
      405,
      [middle + 4.9, middle + 11.9],
      (x) => 5.9 - 0.16 * (x - middle - 8.9) ** 2 + wave(x, 8),
      windows(columns(1), 0.68, rows),
      evergreen,
      { z: 0.1, density: 48 }
    )
  })
}
