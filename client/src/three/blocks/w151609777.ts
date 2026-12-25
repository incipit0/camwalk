import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import type { P3 } from '../regional/placeParts'
import { at, facing, mainRoof, wcmcRoof, wingRoof } from '../regional/wcmcRoof'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The court and wing are measured from a photograph of 26 October 2000,
// solved against the mapped walls and 1 m lidar. Built in 1992, architects
// Annand and Mustoe. The west, north and south walls were not seen. They repeat the
// court's brick, arched casements and black boarding as estimates.
// https://cambridge2000.com/cambridge2000/html/0010/PA262767.html
// https://environment.data.gov.uk/survey
// https://www.openstreetmap.org/way/151609777
const brick = 'stock:#fff3dc',
  arch = 'brick:#b5654a',
  stain = 'matte:#7b3f2b',
  black = 'matte:#2d2c2b',
  pipe = 'metal:#2e302d',
  sill = 'stone:#d9d2c0',
  glass = 'glass:#5a6f7e'
const foot = -0.9

type Side = (k: Kit, w: number) => void
/** One wall between two points in S and T, left to right from outdoors. */
function wall(k: Kit, [s, t]: Vec2, [S, T]: Vec2, y: number, Y: number, finish: string, paint?: Side) {
  const w = Math.hypot(S - s, T - t)
  k.at(-(s + S) / 2, 0, (t + T) / 2, yawOf([-s, t], [-S, T]), () => {
    const ring: P3[] = [
      [-w / 2, foot, 0],
      [w / 2, foot, 0],
      [w / 2, Y, 0],
      [-w / 2, y, 0],
    ]
    facing(k, ring, finish, [0, 0, 1])
    paint?.(k, w)
  })
}

/** Lapped black boards below a straight or sloping top. */
function boards(k: Kit, x: number, X: number, y: number, top: (x: number) => number) {
  const rows = Math.floor((Math.max(top(x), top(X)) - y) / 0.22)
  for (let i = 0; i < rows; i++) {
    const low = y + i * 0.22,
      high = low + 0.22
    let [a, b] = [x, X]
    const slope = (top(X) - top(x)) / (X - x)
    if (slope < 0) b = Math.min(X, x + (high - top(x)) / slope)
    if (slope > 0) a = Math.max(x, x + (high - top(x)) / slope)
    if (b - a < 0.05 || (!slope && high > top(x) + 0.01)) continue
    facing(
      k,
      [
        [a, low, 0.045],
        [b, low, 0.045],
        [b, high, 0.015],
        [a, high, 0.015],
      ],
      i % 3 ? black : 'matte:#353331',
      [0, 0, 1]
    )
  }
}

/** Timber casement or glazed door under a segmental brick arch. */
function arched(k: Kit, x: number, y: number, w: number, h: number, lights: number, solid = 0) {
  const rise = w * 0.13,
    spring = y + h - rise
  const curve = (u: number, grow = 0) => spring + rise * (1 - (2 * u) ** 2) + grow
  const n = 6
  facing(
    k,
    [
      [x - w / 2, y, 0.014],
      [x + w / 2, y, 0.014],
      ...Array.from({ length: n + 1 }, (_, i): P3 => [x + w * (0.5 - i / n), curve(0.5 - i / n), 0.014]),
    ],
    stain,
    [0, 0, 1]
  )
  for (let i = 0; i < n; i++) {
    const [u, v] = [i / n - 0.5, (i + 1) / n - 0.5],
      spread = 1 + 0.2 / w
    facing(
      k,
      [
        [x + u * w, curve(u), 0.026],
        [x + v * w, curve(v), 0.026],
        [x + v * w * spread, curve(v, 0.3), 0.026],
        [x + u * w * spread, curve(u, 0.3), 0.026],
      ],
      arch,
      [0, 0, 1]
    )
  }
  const low = y + 0.1 + solid,
    light = (w - 0.2) / lights
  for (let i = 0; i < lights; i++)
    k.box(
      x + (i - (lights - 1) / 2) * light,
      (low + spring - 0.06) / 2,
      0.03,
      light - 0.11,
      spring - 0.06 - low,
      0.02,
      glass
    )
  if (solid) k.box(x, y + solid / 2 + 0.04, 0.03, w - 0.2, solid - 0.1, 0.03, 'matte:#8a4931')
  else k.box(x, y - 0.05, 0.05, w + 0.16, 0.1, 0.16, sill)
}

/** A run of glass between posts. */
function strip(k: Kit, x: number, X: number, y: number, Y: number, lights: number, frame = stain) {
  const w = X - x,
    mid = (x + X) / 2
  k.box(mid, (y + Y) / 2, 0.045, w, Y - y, 0.04, glass)
  for (let i = 0; i <= lights; i++) k.box(x + (w * i) / lights, (y + Y) / 2, 0.06, 0.09, Y - y, 0.08, frame)
  for (const v of [y, Y]) k.box(mid, v, 0.065, w + 0.09, 0.1, 0.09, frame)
}

const plinth: Side = (k, w) => {
  k.box(0, (foot + 0.75) / 2, 0.02, w, 0.75 - foot, 0.06, brick)
}
const drain = (k: Kit, x: number, y: number) => k.rod(x, foot, 0.09, x, y, 0.09, 0.05, pipe, 6)

function court(k: Kit) {
  // The wall continues behind the wing, up to where its roof meets the eaves.
  wall(k, [28.6, 13.4], [7.74, 13.4], 5.35, 5.35, brick)
  // Local x is minus S here, so the photographed positions carry over.
  k.at(0, 0, 13.4, 0, () => {
    for (const s of [21.5, 18.35, 15.85, 13.1]) arched(k, -s, 3.62, 1.15, 1.25, 2)
    arched(k, -24.45, 3.62, 1.2, 1.25, 2)
    for (const [s, w] of [
      [21.4, 2.2],
      [18.1, 1.75],
      [15.4, 2.1],
    ])
      arched(k, -s, 0.05, w, 2.15, w > 2 ? 3 : 2, 0.62)
    for (const s of [23.35, 17]) drain(k, -s, 5.05)
    k.box(-16.95, 2.75, 0.3, 0.09, 0.09, 0.5, pipe)
    k.cyl(-16.95, 2.68, 0.55, 0.17, 0.11, 0.34, '#e6e2d3', 8)
    // First-floor bay, cut on its right by the low slope.
    k.box(-9.83, 4.4, 0.05, 4.18, 1.9, 0.2, stain)
    k.box(-9.83, 3.55, 0.12, 4.3, 0.32, 0.3, 'matte:#8a4931')
    k.at(0, 0, 0.15, 0, () => {
      strip(k, -11.85, -7.8, 3.76, 5.15, 7)
      k.box(-9.83, 4.82, 0.05, 4.05, 0.08, 0.08, stain)
    })
    k.box(-9.7, (foot + 3.4) / 2, 0.02, 3.9, 3.4 - foot, 0.03, black)
    boards(k, -11.6, -7.75, 0.1, () => 3.4)
  })
}

function lowRange(k: Kit) {
  // South return below the verge, then the long low wall behind the hedge.
  wall(k, [7.74, 13.4], [7.74, 16.95], 5.35, 2.66, black, (_, w) => {
    plinth(k, w)
    boards(k, -w / 2, w / 2, 0.75, (x) => 4 - (x / w) * 2.69)
  })
  wall(k, [7.74, 16.95], [-5.1, 16.95], 2.65, 2.65, black, (_, w) => {
    plinth(k, w)
    boards(k, -w / 2, w / 2, 0.75, () => 2.6)
    // Door below the small gable.
    k.box(-4.18, 1.2, 0.06, 1.25, 2.3, 0.1, stain)
    k.box(-4.18, 1.5, 0.12, 0.85, 1.4, 0.03, glass)
    strip(k, -2, 1.4, 1.05, 2.1, 4)
    strip(k, 3, 5.6, 1.05, 2.1, 3)
  })
  wall(k, [-5.1, 16.95], [-5.1, 6.75], 3, 3, black, (_, w) => {
    k.box(0, 0.1, 0.02, w, 2.2, 0.06, brick)
    boards(k, -w / 2, w / 2, 1.2, () => 2.95)
    strip(k, -3.6, -0.2, 1.45, 2.5, 4)
    strip(k, 1.4, 4, 1.45, 2.5, 3)
  })
  wall(k, [-5.1, 6.75], [-3.1, 6.75], mainRoof(-5.1, 6.75), mainRoof(-3.1, 6.75), brick)
  wall(k, [-3.1, 6.75], [-3.1, 1.6], 4.55, 4.55, brick, () => arched(k, 0.2, 1.75, 1.6, 1.7, 3))
  wall(k, [-3.1, 1.6], [0, 1.6], 4.55, 6.65, brick)
  wall(k, [0, 1.6], [0, 0], 6.62, 5.35, brick)
}

function westAndSouth(k: Kit) {
  wall(k, [0, 0], [42.3, 0], 5.35, 5.35, brick, (_, w) => {
    for (let i = 0; i < 12; i++) {
      const x = (i - 5.5) * 3.5
      arched(k, x, 3.62, 1.15, 1.25, 2)
      arched(k, x, 1.45, 1.35, 1.3, 2)
    }
    for (const x of [-w / 2 + 0.3, -7, 7, w / 2 - 0.3]) drain(k, x, 5.05)
  })
  wall(k, [42.3, 0], [42.3, 0.7], 5.35, 5.35, brick)
  wall(k, [42.3, 0.7], [45.45, 0.7], 5.35, 3, brick)
  wall(k, [45.45, 0.7], [45.45, 12.7], 2.95, 2.95, black, (_, w) => {
    plinth(k, w)
    boards(k, -w / 2, w / 2, 0.75, () => 2.9)
    strip(k, -4.9, -1, 1.05, 2.25, 5)
    strip(k, 1, 4.9, 1.05, 2.25, 5)
  })
  wall(k, [45.45, 12.7], [42.25, 12.7], 3, 5.35, brick)
  wall(k, [42.25, 12.7], [42.25, 13.4], 5.35, 5.35, brick)
  wall(k, [42.25, 13.4], [34.2, 13.4], 5.35, 5.35, brick, () => {
    for (const x of [-2.6, 0.5]) arched(k, x, 3.62, 1.15, 1.25, 2)
    arched(k, -2.6, 0.05, 2.1, 2.15, 3, 0.62)
    arched(k, 0.5, 0.9, 1.6, 1.3, 3)
  })
}

function eastWing(k: Kit) {
  const end = 23.5
  // North side. A strip of windows meets the covered entrance by the court.
  wall(k, [25.1, end], [25.1, 16], 2.65, 2.65, black, (_, w) => {
    plinth(k, w)
    k.box(0, 2.32, 0.03, w, 0.55, 0.05, black)
    strip(k, -w / 2 + 0.7, w / 2 - 0.1, 0.85, 2, 9)
    k.box(-w / 2 + 0.06, 1.3, 0.05, 0.16, 2.6, 0.16, stain)
    drain(k, w / 2 + 0.05, 2.4)
  })
  wall(k, [27.2, 16], [27.2, 13.4], 3, 3, black, () => {
    k.box(0, 1.1, 0.03, 2.2, 2.2, 0.06, stain)
    for (const x of [-0.52, 0.52]) k.box(x, 1.2, 0.07, 0.8, 1.8, 0.03, glass)
  })
  wall(k, [25.1, 16], [27.2, 16], 3, 3, black)
  k.box(-26.1, -0.42, 14.7, 2.4, 0.95, 2.6, 'flags:#b9b2a4')
  facing(k, [at(24.8, 13.4, 2.6), at(27.2, 13.4, 2.6), at(27.2, 16, 2.6), at(24.8, 16, 2.6)], black, [0, -1, 0])

  // East end: a glazed room stands between the two boarded aisles.
  wall(k, [38.6, end], [25.1, end], 2.4, 2.65, black, (_, w) => {
    plinth(k, w)
    boards(k, -w / 2, w / 2, 0.75, () => 2.3)
    // The wall's middle is at S 31.85 and the room's at 31.3.
    for (const s of [28.6, 34]) drain(k, 31.85 - s, 2.6)
    k.at(0.55, 0, 0, 0, () => {
      k.box(0, 3.95, 0.05, 5.2, 2.65, 0.14, stain)
      k.box(0, 2.85, 0.16, 5.3, 0.36, 0.26, 'matte:#8a4931')
      k.at(0, 0, 0.12, 0, () => {
        strip(k, -2.45, 2.45, 3.08, 5.05, 8)
        k.box(0, 3.7, 0.06, 4.9, 0.12, 0.09, 'matte:#8a4931')
      })
    })
  })
  // Side glass of the same room, above the aisle roofs.
  for (const [s, foot, side] of [
    [28.7, 24.75, 1],
    [33.9, 38.9, -1],
  ]) {
    const y = wingRoof(foot)
    k.at(-s, 0, 0, (side * Math.PI) / 2, () => {
      const x = (t: number) => -side * t
      const pane = (t: number, T: number, low: number, tint: string, z: number) =>
        facing(
          k,
          [
            [x(t), low, z],
            [x(T), low, z],
            [x(T), 5.3, z],
            [x(t), 5.3, z],
          ],
          tint,
          [0, 0, 1]
        )
      pane(19, end, y, stain, 0)
      pane(20.6, 21.9, y + 0.7, glass, 0.03)
      pane(22.05, end - 0.12, y + 0.7, glass, 0.03)
    })
  }

  // South side, stepped round the store.
  wall(k, [35.55, 13.4], [35.55, 16.9], 4.4, 4.4, brick, () => arched(k, 0, 1, 1.6, 1.3, 3))
  wall(k, [35.55, 16.9], [38.6, 16.9], wingRoof(35.55), wingRoof(38.6), brick)
  wall(k, [38.6, 16.9], [38.6, 20.2], 2.28, 2.28, black, (_, w) => plinth(k, w))
  wall(k, [38.6, 20.2], [43.2, 20.2], 2.28, 2.28, black, (_, w) => {
    plinth(k, w)
    k.box(0.4, 1.05, 0.05, 1.9, 2.05, 0.08, stain)
    k.box(0.4, 1.05, 0.1, 0.03, 2, 0.02, black)
  })
  wall(k, [43.2, 20.2], [43.2, 23.6], 2.28, 2.28, black, (_, w) => {
    plinth(k, w)
    boards(k, -w / 2, w / 2, 0.75, () => 2.2)
  })
  wall(k, [43.2, 23.6], [38.6, 23.6], 2.28, 2.28, black, (_, w) => {
    plinth(k, w)
    boards(k, -w / 2, w / 2, 0.75, () => 2.2)
  })
}

const model: BuildingDetail = {
  id: 'w151609777',
  name: 'World Conservation Monitoring Centre',
  aliases: ['UNEP-WCMC'],
  view: [-1726.8, -1759.6, -1752, -1758, 4.5],
  wall: brick,
  eaves: 5.4,
  roofRise: 0,
  mass(k, site) {
    // A resurvey falls back to the default building.
    if (site.points.length !== 26) return false
    // The frame starts at the north corner of the west wall.
    k.at(-1753.6, 0, -1781.6, 0.979, () => {
      wcmcRoof(k)
      court(k)
      lowRange(k)
      westAndSouth(k)
      eastWing(k)
    })
    return true
  },
}
export default model
