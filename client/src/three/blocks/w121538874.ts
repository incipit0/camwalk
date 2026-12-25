import type { Kit } from '../kit'
import { foundationLevel } from '../foundations'
import { walkHeight } from '../walkHeight'
import {
  arc,
  balustrade,
  bellGable,
  both,
  chain,
  course,
  dormer,
  drain,
  flat,
  footing,
  halfDormer,
  iron,
  laterRange,
  lead,
  leadCourse,
  light,
  oval,
  plan,
  plane,
  quoins,
  red,
  rendered,
  rubbed,
  side,
  sooty,
  stack,
  stackPair,
  tile,
  toMap,
  wall,
  white,
  type P2,
} from '../regional/newnhamGate'
import { oldHallGrounds } from '../regional/newnhamGrounds'
import type { BuildingDetail } from './types'

// Old Hall, the first building of Newnham College. Basil Champneys, 1875.
// The plan uses the axes of the gatehouse. X runs east, Z runs south. The
// south half of the gatehouse is on this outline but belongs to w160958904.
// https://britishlistedbuildings.co.uk/101145879-newnham-college-old-hall-cambridge-newnham-ward
// https://www.geograph.org.uk/photo/950737 (garden front, 1995)
// https://commons.wikimedia.org/wiki/File:Old_Hall.JPG (west side, 12 April 2008)
// https://commons.wikimedia.org/wiki/File:Newnham_College,_Cambridge_003.jpg (court)
// https://www.countrylife.co.uk/architecture/arhictecture-for-education-newnham-college-cambridge-university-227288
const deck = 15.4,
  parapet = 12.9,
  eaves = 12.75,
  string = 11.55
const west = -23.9, // west face of the south range
  arm = -24.75, // west face of the north-west arm
  garden = 36.08,
  east = 5.4,
  court = 21.5
const ridgeWest = -20.75,
  ridgeEast = 2.28,
  pavilion = 6.3
const capped = '#96503a'
const leaded = 'leaded:#5c6876'

function row(k: Kit, xs: number[], sill: number, h: number, rise = 0, cols = 2, rows = 4) {
  for (const x of xs) {
    light(k, x, sill, { w: 1.12, h, rise: rise || undefined, cols, rows, head: rubbed })
    k.box(x, sill - 0.22, 0.012, 1.3, 0.24, 0.05, rubbed)
    for (const s of both) k.box(x + s * 0.56, sill - 0.42, 0.012, 0.16, 0.24, 0.05, rubbed)
  }
}

// A white timber Venetian window with leaded lights.
function venetian(k: Kit, sill: number, h: number, rise: number) {
  const w = 2.36,
    mid = 0.5,
    y = sill + h / 2
  k.box(0, y, 0.012, w, h, 0.03, leaded)
  for (const x of [-w / 2, -mid, mid, w / 2]) k.box(x, y, 0.03, 0.12, h, 0.1, white)
  for (const v of [sill + 0.04, sill + h * 0.56, sill + h]) k.box(0, v, 0.034, w + 0.12, 0.1, 0.09, white)
  k.box(0, sill - 0.05, 0.06, w + 0.26, 0.1, 0.18, white)
  const line = arc(2 * mid, rise, 8)
  for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1],
      [c, d] = line[i]
    k.tri([0, sill + h, 0.03], [c, sill + h + d, 0.03], [a, sill + h + b, 0.03], leaded)
  }
  chain(k, line, 0, sill + h, 0.04, 0.11, 0.1, white)
  chain(k, arc(2 * mid, rise, 8, 0.16), 0, sill + h, 0.01, 0.2, 0.06, rubbed)
}

// The end pavilions carry carved panels between the paired windows, and an
// oval light in the gable.
function gardenPavilion(k: Kit) {
  wall(k, pavilion, footing(k), 11.8, red)
  for (const s of both) {
    quoins(k, s * (pavilion / 2 - 0.23), 0.1, 11.3)
    quoins(k, s * (pavilion / 2 - 0.23), 11.95, 13.5)
    k.box(s * (pavilion / 2 - 0.14), (12.9 + footing(k)) / 2, -0.4, 0.28, 12.9 - footing(k), 0.72, red)
  }
  // French window with two rows of leaded lights.
  k.box(0, 1.2, 0.012, 2.1, 2.2, 0.03, 'glass:#354153')
  k.box(0, 2.92, 0.012, 2.1, 1.26, 0.03, leaded)
  for (const x of [-1.06, -0.44, 0.44, 1.06]) k.box(x, 1.82, 0.035, 0.13, 3.5, 0.11, white)
  for (const [y, h] of [
    [0.24, 0.3],
    [2.28, 0.13],
    [2.92, 0.09],
    [3.55, 0.13],
  ])
    k.box(0, y, 0.035, 2.2, h, 0.1, white)
  for (const y of [0.9, 1.55]) k.box(0, y, 0.03, 2.1, 0.035, 0.05, white)
  k.box(0, 1.25, 0.03, 0.035, 2, 0.05, white)
  // Urn and garlands between scrolled brackets.
  k.box(0, 4.2, 0.02, 2.3, 1.12, 0.05, rubbed)
  k.box(0, 3.68, 0.08, 3, 0.12, 0.22, sooty)
  k.cyl(0, 4.12, 0.1, 0.25, 0.12, 0.36, rubbed, 10)
  k.cyl(0, 4.4, 0.1, 0.16, 0.25, 0.2, rubbed, 10)
  k.cyl(0, 4.55, 0.1, 0.22, 0.16, 0.1, rubbed, 10)
  k.box(0, 3.85, 0.1, 0.3, 0.16, 0.2, rubbed)
  for (const s of both) {
    // Garlands of fruit falling from the handles.
    for (const [x, y, r] of [
      [0.3, 4.52, 0.1],
      [0.46, 4.42, 0.12],
      [0.58, 4.26, 0.13],
      [0.69, 4.09, 0.14],
      [0.84, 3.95, 0.14],
      [1.01, 3.86, 0.11],
    ])
      k.ball(s * x, y, 0.09, r, r * 0.92, 0.09, rubbed)
    k.box(s * 1.32, 4.2, 0.08, 0.24, 0.96, 0.18, rubbed)
    k.cyl(s * 1.32, 4.66, 0.12, 0.14, 0.14, 0.24, rubbed, 10, Math.PI / 2)
    k.cyl(s * 1.32, 3.88, 0.12, 0.19, 0.19, 0.26, rubbed, 10, Math.PI / 2)
    for (const [y, h] of [
      [6.2, 2.7],
      [9.75, 2.6],
    ])
      k.box(s * 1.2, y, 0.03, 0.24, h, 0.09, rubbed)
  }
  light(k, 0, 4.98, { w: 2.1, h: 2.35, cols: 4, rows: 4, pair: true, meet: true })
  light(k, 0, 8.55, { w: 2.1, h: 2.2, cols: 4, rows: 4, pair: true, meet: true })
  k.box(0, 4.86, 0.07, 2.9, 0.13, 0.18, sooty)
  k.box(0, 8.42, 0.07, 2.9, 0.13, 0.18, sooty)
  // Segmental hood over the first floor.
  chain(k, arc(2.9, 0.52, 9), 0, 7.56, 0.12, 0.17, 0.3, sooty)
  chain(k, arc(2.7, 0.46, 9), 0, 7.46, 0.07, 0.12, 0.18, rubbed)
  k.box(0, 11.1, 0.03, 2.36, 0.46, 0.06, rubbed)
  for (let i = -3; i <= 3; i++) {
    k.cyl(i * 0.3, 11.1, 0.08, 0.13, 0.13, 0.07, rubbed, 8, Math.PI / 2)
    k.box(i * 0.3 + 0.12, 11.1 + (i % 2 ? 0.1 : -0.1), 0.07, 0.2, 0.08, 0.07, rubbed, 0, 0, 0.7)
  }
  course(k, pavilion, 11.82, 0.28, 0.17)
  course(k, 2.7, 11.82, 0.28, 0.3)
  for (const s of both) {
    k.box(s * 0.86, 12.06, 0.1, 0.92, 0.17, 0.24, sooty, 0, 0, -s * 0.42)
    k.cyl(s * 0.42, 12.31, 0.12, 0.19, 0.19, 0.3, rubbed, 12, Math.PI / 2)
    k.cyl(s * 0.42, 12.31, 0.29, 0.07, 0.07, 0.05, sooty, 8, Math.PI / 2)
  }
  const y = 13.42
  oval(k, 0, y, 0.78, 1.2, 0.03, rubbed, 20)
  oval(k, 0, y, 0.64, 1.05, 0.055, white, 20)
  oval(k, 0, y, 0.5, 0.91, 0.07, 'glass:#354153', 20)
  for (const x of [-0.165, 0.165]) k.box(x, y, 0.08, 0.03, 1.72, 0.03, white)
  for (const v of [-0.46, 0, 0.46]) k.box(0, y + v, 0.08, v ? 0.86 : 0.98, v ? 0.03 : 0.05, 0.03, white)
  k.box(0, y + 1.3, 0.06, 0.2, 0.42, 0.12, rubbed)
  bellGable(k, pavilion / 2, 11.8, 13.6, 0.68, 17.1)
}

function gardenCentre(k: Kit) {
  const w = 3.9
  wall(k, w, footing(k), 11.2, red)
  for (const s of both) {
    quoins(k, s * (w / 2 - 0.2), 0.1, 10.9, 0.4)
    quoins(k, s * (w / 2 - 0.2), 11.4, 12.85, 0.4)
    k.box(s * (w / 2 - 0.14), (12.7 + footing(k)) / 2, -0.4, 0.28, 12.7 - footing(k), 0.72, red)
  }
  // Half-glazed door between two side lights, under a broken pediment.
  const door = 2.42
  k.box(0, 0.06, 0.12, 1.3, 0.14, 0.5, 'stone:#c9bda8')
  k.box(0, door / 2 + 0.1, 0.02, 0.98, door, 0.06, white)
  k.box(0, 1.84, 0.055, 0.62, 0.92, 0.02, 'glass:#354153')
  for (const u of [-0.1, 0.1]) k.box(u, 1.84, 0.07, 0.03, 0.92, 0.02, white)
  for (const v of [1.54, 1.84, 2.14]) k.box(0, v, 0.07, 0.62, 0.03, 0.02, white)
  k.box(0, 0.74, 0.06, 0.62, 0.7, 0.02, '#dedbd1')
  k.box(0.38, 1.24, 0.08, 0.05, 0.13, 0.06, '#8f7a4c')
  for (const s of both) {
    light(k, s * 0.98, 0.42, { w: 0.44, h: 2.08, cols: 1, rows: 3 })
    k.box(s * 0.65, 1.32, 0.07, 0.2, 2.5, 0.14, rubbed)
    k.box(s * 1.32, 1.32, 0.07, 0.2, 2.5, 0.14, rubbed)
    k.box(s * 0.74, 3.02, 0.12, 0.94, 0.14, 0.32, sooty, 0, 0, -s * 0.5)
    k.box(s * 0.32, 3.18, 0.1, 0.24, 0.3, 0.16, rubbed, 0, 0, s * 0.7)
  }
  k.box(0, 2.66, 0.12, 2.96, 0.2, 0.3, sooty)
  k.ball(0, 3.16, 0.12, 0.23, 0.32, 0.12, rubbed)
  venetian(k, 4.02, 1.62, 0.32)
  venetian(k, 7.12, 1.62, 0.32)
  for (const y of [3.84, 6.94]) course(k, 2.9, y, 0.12, 0.09)
  k.box(0, 9.6, 0.012, 2.5, 0.9, 0.05, rubbed)
  k.box(0, 9.6, 0.02, 2.2, 0.64, 0.05, red)
  k.box(0, 10.62, 0.03, 2.5, 0.44, 0.06, rubbed)
  for (let i = -3; i <= 3; i++) k.cyl(i * 0.33, 10.62, 0.08, 0.13, 0.13, 0.07, rubbed, 8, Math.PI / 2)
  course(k, w, 11.22, 0.28, 0.17)
  bellGable(k, w / 2, 11.2, 12.95, 0.46, 14.95, 0.85)
  k.at(0, 0, 0.02, 0, () => venetian(k, 11.42, 1.46, 0.49))
}

function gardenFront(k: Kit) {
  const mid = (east + west) / 2
  const centre = 1.95,
    inner = (east - west) / 2 - pavilion
  side(k, [mid - inner, garden - 0.35], [mid + inner, garden - 0.35], () => {
    for (const s of both) {
      const x = (s * (inner + centre)) / 2,
        w = inner - centre
      wall(k, w, footing(k), 11.3, red, x)
      const windows = both.map((u) => x + u * 1.58)
      row(k, windows, 1.22, 2.5, 0.16, 2, 6)
      row(k, windows, 4.98, 2.24, 0.14)
      row(k, windows, 8.36, 1.96)
      k.box(x, 4.3, 0.012, w, 0.09, 0.05, rubbed)
      k.box(x, 7.78, 0.012, w, 0.09, 0.05, rubbed)
      drain(k, s * (centre + 0.12), 0.1, 10.1)
      for (const u of windows)
        dormer(k, u, 11.86, 3.6, { w: 1.02, h: 1.72, rise: 0.67, cols: 2, rows: 4, pair: false })
      // Deep white cove. The gutter runs along its edge.
      const cove: P2[] = [
        [0.02, 10.36],
        [0.1, 10.42],
        [0.17, 10.62],
        [0.31, 10.82],
        [0.52, 10.98],
        [0.72, 11.04],
        [0.72, 11.2],
        [0.8, 11.24],
        [0.8, 11.32],
      ]
      for (let i = 1; i < cove.length; i++) {
        const [a, b] = cove[i - 1],
          [c, d] = cove[i]
        plane(
          k,
          [
            [x - w / 2, b, a],
            [x + w / 2, b, a],
            [x + w / 2, d, c],
            [x - w / 2, d, c],
          ],
          white
        )
      }
      k.box(x, 10.36, 0.04, w, 0.09, 0.1, white)
      k.box(x, 11.37, 0.76, w, 0.11, 0.16, iron)
    }
  })
  side(k, [mid - centre, garden], [mid + centre, garden], () => gardenCentre(k))
  for (const s of both) k.at(mid + s * (inner + pavilion / 2), 0, garden, 0, () => gardenPavilion(k))
}

// Three storeys and an attic breaking through the parapet, on the plainer
// faces to the west, the court and the east.
function range(k: Kit, w: number, windows: number[], ogee: boolean, waves = false) {
  wall(k, w, footing(k), parapet, red)
  leadCourse(k, w, string)
  // The lead coping stops against each window that breaks through it.
  const ends = [-w / 2, ...windows.flatMap((x) => [x - 0.86, x + 0.86]), w / 2]
  for (let i = 1; i < ends.length; i += 2) {
    const a = ends[i - 1],
      b = ends[i]
    if (waves && i > 1 && i < ends.length - 1) wave(k, a, b)
    else k.box((a + b) / 2, parapet + 0.03, -0.13, b - a, 0.1, 0.42, 'metal:#b5bbbd')
  }
  for (const x of windows) halfDormer(k, x, 12.02, parapet - 0.06, 3.3, ogee, ogee ? 1.86 : 2.05, waves)
}

// The coping swells into a hump between the windows of the west front.
// https://newn.cam.ac.uk/about/architecture/the-champneys-buildings
function wave(k: Kit, a: number, b: number) {
  const n = 14
  const line = Array.from({ length: n + 1 }, (_, i): P2 => {
    const u = (2 * i) / n - 1,
      hump = Math.abs(u) < 0.62 ? 0.21 * (1 + Math.cos((Math.PI * u) / 0.62)) : 0
    return [((b - a) / 2) * u, hump + 0.09 * Math.max(0, Math.abs(u) - 0.62) ** 0.5]
  })
  k.at((a + b) / 2, parapet, 0, 0, () => {
    for (let i = 1; i < line.length; i++) {
      const [x, y] = line[i - 1],
        [u, v] = line[i]
      if (y + v < 0.01) continue
      for (const z of [0, -0.26])
        plane(
          k,
          [
            [x, -0.01, z],
            [u, -0.01, z],
            [u, v, z],
            [x, y, z],
          ],
          red
        )
    }
    chain(k, line, 0, 0.03, -0.13, 0.08, 0.42, 'metal:#c4cacc')
  })
}

function westArm(k: Kit) {
  // N arm: three bays with quoins and pediments over the attic windows.
  side(k, [arm, 11.4], [arm, 23.6], (w) => {
    const xs = [-3.75, 0.05, 3.85]
    range(k, w, xs, false)
    course(k, w, 3.52, 0.2, 0.12)
    for (const s of both) {
      quoins(k, s * (w / 2 - 0.23), 3.6, 11.3)
      quoins(k, s * (w / 2 - 0.23), 11.65, 12.85)
    }
    row(k, xs, 4.16, 2.4, 0, 4, 6)
    row(k, xs, 7.98, 2.32, 0, 4, 6)
    for (const x of xs) {
      light(k, x, 2.5, { w: 1.72, h: 0.76, cols: 5, rows: 2 })
      course(k, 1.5, 7.34, 0.14, 0.12, x)
    }
    for (const x of [-5.1, -1.85, 1.95, 5.2]) drain(k, x, 2.5, 12.4)
  })
  side(k, [arm, 23.6], [west, 23.6], (w) => wall(k, w, footing(k), parapet, red))
  // S part, a little set back, with bell gablets.
  side(k, [west, 23.6], [west, garden], (w) => {
    const xs = [-4.1, 0.1, 3.95]
    range(k, w, xs, true, true)
    row(k, xs, 1.2, 2.45, 0.16, 3, 6)
    row(k, xs, 4.92, 2.24, 0.14, 3, 6)
    row(k, xs, 8.3, 2.05, 0, 3, 6)
    quoins(k, w / 2 - 0.23, 0.1, 11.3)
    quoins(k, w / 2 - 0.23, 11.7, 12.85)
    for (const x of [-1.95, 2.05, 5.3]) drain(k, x, 0.2, 12.4)
  })
  // N gable. A banded pilaster climbs between the two bays.
  const low = -14.7
  const gable = (paint: boolean) => {
    const half = (low - arm) / 2
    bellGable(k, half, parapet - 0.02, 13.35, 0.86, 17.1)
    if (!paint) return
    wall(k, half * 2, footing(k), parapet, red)
    leadCourse(k, half * 2, string)
    course(k, half * 2, 3.52, 0.2, 0.12)
    for (const s of both) {
      quoins(k, s * (half - 0.23), 3.6, 11.3)
      quoins(k, s * (half - 0.23), 11.65, 13.3)
      row(k, [s * 3.1], 4.16, 2.4, 0, 4, 6)
      row(k, [s * 3.1], 7.98, 2.32, 0, 4, 6)
      light(k, s * 3.1, 12, { w: 1.04, h: 1.05, cols: 4, rows: 3, head: rubbed })
    }
    quoins(k, 0, 3.6, 11.3, 1.1)
    k.box(0, 13.2, 0.02, 1, 3.2, 0.08, rubbed)
    k.box(0, 13.2, 0.04, 0.66, 2.7, 0.08, red)
    course(k, 1.2, 14.95, 0.2, 0.12)
    drain(k, half - 0.75, 0.2, 11.1)
    drain(k, 0.7 - half, 0.2, 11.1)
  }
  side(k, [low, 11.4], [arm, 11.4], () => gable(true))
  // The arm is higher than the south range, so its other gable shows too.
  side(k, [arm, 23.6], [low, 23.6], () => gable(false))
  // E face on the court, with the recess beside the main door.
  side(k, [low, 17.75], [low, 11.4], (w) => {
    wall(k, w, footing(k), parapet, red)
    course(k, w, string, 0.2, 0.12)
    for (const [sill, h] of [
      [1.2, 2.3],
      [4.7, 2.2],
      [8.1, 2.1],
    ])
      row(k, [-1.6, 1.6], sill, h, 0.13, 3, 6)
  })
  side(k, [-16.5, court], [-16.5, 17.75], (w) => {
    wall(k, w, footing(k), 13.95, red)
    course(k, w, string, 0.2, 0.12)
    row(k, [0], 4.7, 2.2, 0.13, 3, 6)
    row(k, [0], 8.1, 2.1, 0.13, 3, 6)
  })
  side(k, [-16.5, 17.75], [low, 17.75], (w) => {
    wall(k, w, footing(k), parapet, red)
    plane(
      k,
      [
        [-w / 2, parapet, 0],
        [w / 2, parapet, 0],
        [-w / 2, 13.95, 0],
      ],
      red
    )
  })
}

// Low brick rooms along the west side, under swan-neck pediments.
const lowWest: P2[] = [
  [arm, 11.79],
  [-26.95, 11.81],
  [-26.9, 14.41],
  [-26.36, 15.19],
  [-26.93, 15.72],
  [-27.01, 18.02],
  [-26.48, 18.5],
  [-27.06, 18.93],
  [-27.22, 21.44],
  [-26.38, 22.2],
  [arm, 22.21],
]
// A single storey runs the length of the east side. LiDAR gives about three
// metres. No photograph shows it, so the openings are estimates.
const lowEast: P2[] = [
  [5.36, 33.08],
  [6.5, 33.72],
  [7.45, 32.87],
  [7.53, 30.66],
  [6.88, 29.79],
  [7.53, 28.86],
  [7.53, 26.85],
  [6.88, 26.09],
  [7.54, 25.35],
  [7.54, 21.55],
  [8.32, 21.3],
  [8.43, 13.99],
  [7.12, 13.96],
  [7.13, 12.35],
  [5.23, 12.36],
]
const bow: P2[] = [
  [west, 28.07],
  [-25.63, 28.57],
  [-25.67, 31.57],
  [west, 32.28],
]
function lowRange(k: Kit, line: P2[], back: number, h: number, paint: (k: Kit, w: number, i: number) => void) {
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i]
    side(k, a, b, (w) => {
      wall(k, w, footing(k), h, red)
      course(k, w, h + 0.06, 0.18, 0.12)
      paint(k, w, i)
    })
    if (Math.abs(a[1] - b[1]) > 0.05)
      plane(
        k,
        [
          [back, h - 0.05, a[1]],
          [a[0], h - 0.05, a[1]],
          [b[0], h - 0.05, b[1]],
          [back, h - 0.05, b[1]],
        ],
        flat
      )
  }
}

function lowRooms(k: Kit) {
  lowRange(k, lowWest, arm, 2.34, (k, _w, i) => {
    // The three broad faces to the west, between short canted returns.
    if (i % 3 !== 2) return
    light(k, 0, 1.02, { w: 1.4, h: 0.98, cols: 6, rows: 3 })
    // The curved pediment rises above the parapet, with a carved boss.
    const line: P2[] = [
      [-1, 0],
      [-0.72, 0.05],
      [-0.42, 0.34],
      [-0.2, 0.44],
      [0.2, 0.44],
      [0.42, 0.34],
      [0.72, 0.05],
      [1, 0],
    ]
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1],
        [c, d] = line[i]
      for (const z of [0.02, -0.24])
        plane(
          k,
          [
            [a, 2.2, z],
            [c, 2.2, z],
            [c, 2.4 + d, z],
            [a, 2.4 + b, z],
          ],
          red
        )
    }
    chain(k, line, 0, 2.44, -0.08, 0.08, 0.46, 'metal:#b5bbbd')
    k.ball(0, 2.64, 0.05, 0.17, 0.17, 0.09, rubbed)
  })
  lowRange(k, bow, west, 3.4, (k, w, i) => {
    light(k, 0, 0.95, {
      w: i === 2 ? 2.1 : 1,
      h: 1.98,
      cols: i === 2 ? 4 : 2,
      rows: 4,
      pair: i === 2,
      head: rubbed,
    })
  })
  lowRange(k, lowEast, east - 0.1, 3.15, (k, w, i) => {
    // The Coach House stands against the long wall.
    if (i > 10 || w < 0.96) return
    if (w > 3) return row(k, [-0.95, 0.95], 0.95, 1.7, 0, 3, 4)
    if (w > 1.7) light(k, 0, 0.95, { w: 1.3, h: 1.7, cols: 4, rows: 4, pair: true, head: rubbed })
    else light(k, 0, 0.95, { w: 0.66, h: 1.7, cols: 2, rows: 4 })
  })
}

// White panelled door under an oval-patterned fanlight.
function courtDoor(k: Kit, x: number, level: number) {
  const step = k.scope === 'building' ? 0 : walkHeight(...toMap(-11.6 - x, court - 0.3)) - level
  k.at(x, 0, 0, 0, () => {
    k.box(0, step + 0.02, 0.16, 1.34, 0.12, 0.34, 'stone:#c9bda8')
    const low = step + 0.08,
      h = 2.24 - low
    k.box(0, low + h / 2, 0.02, 1, h, 0.07, '#f5f3ee')
    for (const s of both) {
      k.box(s * 0.56, 1.56, 0.04, 0.13, 3.02, 0.13, white)
      for (const [y, d] of [
        [0.21, 0.26],
        [0.53, 0.3],
        [0.85, 0.16],
      ]) {
        k.box(s * 0.225, low + h * y, 0.058, 0.3, h * d, 0.02, '#d9d6cd')
        k.box(s * 0.225, low + h * y, 0.068, 0.23, h * d - 0.09, 0.02, '#f5f3ee')
      }
    }
    k.box(0.4, 1.06, 0.08, 0.06, 0.06, 0.06, '#a58c55')
    k.box(0, 2.32, 0.05, 1.24, 0.15, 0.14, white)
    k.box(0, 2.7, 0.02, 1.02, 0.64, 0.04, 'glass:#354153')
    k.box(0, 3.06, 0.05, 1.24, 0.12, 0.13, white)
    // Hub and petals of the fanlight.
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4
      k.box(
        Math.cos(t) * 0.33,
        2.7 + Math.sin(t) * 0.22,
        0.05,
        0.24,
        0.03,
        0.03,
        white,
        0,
        0,
        Math.atan2(Math.sin(t) * 0.22, Math.cos(t) * 0.33)
      )
    }
    oval(k, 0, 2.7, 0.2, 0.13, 0.055, white)
    oval(k, 0, 2.7, 0.155, 0.09, 0.066, 'glass:#354153')
    for (const s of both) {
      k.box(s * 0.62, 3.44, 0.12, 0.62, 0.14, 0.3, sooty, 0, 0, -s * 0.3)
      k.cyl(s * 0.3, 3.62, 0.12, 0.11, 0.11, 0.28, sooty, 10, Math.PI / 2)
      k.box(s * 0.86, 3.2, 0.09, 0.2, 0.3, 0.22, rubbed)
    }
    k.ball(0, 3.5, 0.1, 0.18, 0.22, 0.1, rubbed)
  })
}
function courtFront(k: Kit, level: number) {
  side(k, [-6.7, court], [-16.5, court], (w) => {
    const xs = [-1.5, -0.5, 0.5, 1.5].map((i) => (i * w) / 4)
    range(k, w, xs, true)
    courtDoor(k, xs[1], level)
    row(k, [xs[0], xs[2], xs[3]], 0.9, 2.36, 0.15, 2, 6)
    row(k, xs, 4.55, 2.14, 0.14, 2, 6)
    row(k, xs, 8.12, 2.1, 0.14, 2, 6)
    for (const x of [-1, 0, 1]) drain(k, (x * w) / 4, 0.1, 12.2)
  })
  // The inner side of the east arm, above the later link.
  side(k, [-6.7, 12.4], [-6.7, court], (w) => {
    const xs = [-2.9, 0, 2.9]
    range(k, w, xs, true)
    row(k, xs, 0.9, 2.36, 0.15, 3, 6)
    row(k, xs, 4.55, 2.14, 0.14, 3, 6)
    row(k, xs, 8.12, 2.1, 0.14, 3, 6)
    quoins(k, 0.23 - w / 2, 0.1, 11.3)
    drain(k, 1.45, 0.1, 12.2)
  })
}

function eastSide(k: Kit) {
  side(k, [east, garden], [east, 12.4], (w) => {
    const xs = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i) => (i * w) / 6)
    range(k, w, xs, true)
    row(k, xs, 4.92, 2.24, 0.14, 3, 6)
    row(k, xs, 8.3, 2.05, 0, 3, 6)
    row(k, [xs[0] + 0.2], 1.2, 2.4, 0.16, 3, 6)
    quoins(k, 0.23 - w / 2, 3.4, 11.3)
    quoins(k, 0.23 - w / 2, 11.7, 12.85)
    for (const x of [-1, 1]) drain(k, (x * w) / 3, 3.3, 12.2)
  })
  // Two bell gables look north over the roof of the link.
  side(k, [east, 12.4], [-6.7, 12.4], (w) => {
    wall(k, w, footing(k), parapet, red)
    course(k, w, string, 0.2, 0.12)
    for (const s of both)
      k.at((s * w) / 4, 0, 0, 0, () => {
        bellGable(k, w / 4 - 0.02, parapet - 0.02, 13.35, 0.66, 16.3)
        for (const u of both) light(k, u * 0.92, 12, { w: 0.92, h: 1.24, cols: 3, rows: 4, head: rubbed })
      })
  })
}

// The slopes meet a long lead walk behind the balustrade. Each wing keeps
// its own ridge and the valleys fall where the planes cross.
function roofs(k: Kit) {
  const s0 = 25.5,
    s1 = 31.6,
    south = garden - 0.14
  const fall = (deck - 11.42) / (garden + 0.46 - s1)
  const drop = (z: number) => deck - fall * (z - s1)
  const inner = west + pavilion,
    outer = east - pavilion
  plane(
    k,
    [
      [ridgeWest, deck, s0],
      [ridgeWest, deck, s1],
      [ridgeEast, deck, s1],
      [ridgeEast, deck, s0],
    ],
    flat
  )
  plane(
    k,
    [
      [ridgeEast, eaves, court + 0.15],
      [ridgeWest, eaves, court + 0.15],
      [ridgeWest, deck, s0],
      [ridgeEast, deck, s0],
    ],
    tile
  )
  const sheets: [number, number, number][] = [
    [ridgeWest, inner, south],
    [inner, outer, garden + 0.46],
    [outer, ridgeEast, south],
  ]
  for (const [a, b, z] of sheets)
    plane(
      k,
      [
        [a, drop(z), z],
        [b, drop(z), z],
        [b, deck, s1],
        [a, deck, s1],
      ],
      tile
    )
  for (const [ridge, edge, flank, z] of [
    [ridgeWest, west + 0.14, inner, 23.5],
    [ridgeEast, east - 0.14, outer, 12.55],
  ]) {
    plane(
      k,
      [
        [edge, eaves, z],
        [edge, eaves, south],
        [ridge, deck, south],
        [ridge, deck, z],
      ],
      tile
    )
    plane(
      k,
      [
        [flank, eaves, south],
        [flank, eaves, s1],
        [ridge, deck, s1],
        [ridge, deck, south],
      ],
      tile
    )
    // Brick cheek where the pavilion roof stands clear of the main slope.
    k.box(flank - Math.sign(flank - ridge) * 0.14, 12.02, garden - 1.02, 0.28, 1.5, 1.98, red)
    k.rod(ridge, deck, s1, ridge, deck, south, 0.11, capped, 6)
  }
  // North-west arm.
  const low = -14.7,
    top = 15.8,
    mid = (arm + low) / 2
  const at = (x: number) => top - ((top - eaves) * Math.abs(x - mid)) / (mid - arm - 0.14)
  const [z0, z1] = [11.55, 23.45]
  plane(
    k,
    [
      [arm + 0.14, eaves, z0],
      [arm + 0.14, eaves, z1],
      [mid, top, z1],
      [mid, top, z0],
    ],
    tile
  )
  plane(
    k,
    [
      [low - 0.14, eaves, 17.75],
      [low - 0.14, eaves, z0],
      [mid, top, z0],
      [mid, top, 17.75],
    ],
    tile
  )
  plane(
    k,
    [
      [-16.6, at(-16.6), z1],
      [-16.6, at(-16.6), 17.75],
      [mid, top, 17.75],
      [mid, top, z1],
    ],
    tile
  )
  k.rod(mid, top, z0, mid, top, z1, 0.11, capped, 6)
  // North-east arm, two ridges with a lead valley between them.
  const second = -3.68,
    valley = -0.65,
    dip = 13.1
  plane(
    k,
    [
      [valley, dip, 25.4],
      [valley, dip, 12.55],
      [ridgeEast, deck, 12.55],
      [ridgeEast, deck, 25.4],
    ],
    tile
  )
  plane(
    k,
    [
      [valley, dip, 12.55],
      [valley, dip, 25.4],
      [second, 15.1, 25.4],
      [second, 15.1, 12.55],
    ],
    tile
  )
  plane(
    k,
    [
      [-6.56, eaves, 12.55],
      [-6.56, eaves, 25.4],
      [second, 15.1, 25.4],
      [second, 15.1, 12.55],
    ],
    tile
  )
  k.rod(second, 15.1, 12.55, second, 15.1, 24.9, 0.11, capped, 6)
  k.rod(ridgeEast, deck, 12.55, ridgeEast, deck, s0, 0.11, capped, 6)
  k.box(valley, dip + 0.04, 18.4, 0.4, 0.06, 11.6, lead)
  // The little roof behind the centre gable.
  const c = (east + west) / 2
  for (const s of both)
    plane(
      k,
      [
        [c + s * 1.9, 12.9, south],
        [c + s * 1.9, 12.9, 33],
        [c, 14.5, 32],
        [c, 14.5, south],
      ],
      tile
    )
  for (const s of both) k.box(c + s * 1.81, 12.1, 35, 0.28, 1.66, 1.9, red)
  // Balustrade round the walk.
  const [a, b] = [ridgeWest + 0.4, ridgeEast - 0.4]
  for (const z of [s0 + 0.12, s1 - 0.12]) k.at((a + b) / 2, 0, z, 0, () => balustrade(k, b - a, deck))
  for (const x of [a, b]) k.at(x, 0, (s0 + s1) / 2, Math.PI / 2, () => balustrade(k, s1 - s0 - 0.3, deck))
}

function stacks(k: Kit) {
  const pair = (a: P2, b: P2, base: number, top: number, w = 1.05, d = 1.35) =>
    stackPair(k, a, b, w, d, base, top)
  // The stacks on the west side are placed by projecting the college's view
  // of that front onto the plan. The pair nearest the front stands on the
  // slope, in front of the balustrade.
  // https://newn.cam.ac.uk/about/architecture/the-champneys-buildings
  stack(k, -20, 14.7, 2, 1.35, 14.6, 19.2, 3)
  stack(k, -19.4, 22.75, 1.8, 1.1, 14.4, 19.2, 3)
  stackPair(k, [-21.76, 27.85], [-19.09, 27.85], 1.65, 1.13, 13.3, 18.6, rendered)
  k.box(-21.76, 13.98, 27.85, 1.86, 0.1, 1.34, lead)
  stackPair(k, [-17.6, 32.5], [-17.6, 30.2], 1.1, 1.4, 12.4, 18.5, rendered, true)
  pair([-1.3, 33], [-1.3, 30], 12.4, 18.5)
  pair([-10.6, 29.6], [-7.9, 29.6], 15, 18.5)
  pair([-10.6, 26.5], [-7.9, 26.5], 15, 18.5)
  stack(k, 1.4, 22.4, 1.5, 1.1, 13, 17.7)
  pair([-0.4, 15.1], [2.1, 15.1], 12.8, 18.2)
  // The college bell hangs in the arch above the court door.
  const y = 17.02
  k.box(-9.25, y + 0.42, 26.5, 1.5, 0.1, 0.12, iron)
  k.cyl(-9.25, y + 0.28, 26.5, 0.07, 0.13, 0.12, 'metal:#5d6a58', 10)
  k.cyl(-9.25, y + 0.06, 26.5, 0.13, 0.24, 0.34, 'metal:#5d6a58', 10)
}

const model: BuildingDetail = {
  id: 'w121538874',
  name: 'Old Hall, Newnham College',
  partOf: 'w628604790',
  view: [-624, 538, -619.5, 521.7, 7.5],
  mass(k, site) {
    plan(k, () => {
      gardenFront(k)
      westArm(k)
      courtFront(k, foundationLevel(site))
      eastSide(k)
      lowRooms(k)
      roofs(k)
      stacks(k)
      // The link to the gatehouse, rebuilt with the range north of the arch.
      laterRange(k, -6.72, 5.2, 7.38, 12.4, 2, false)
    })
    oldHallGrounds(k)
    return true
  },
}
export default model
