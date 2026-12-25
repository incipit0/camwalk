import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { face, masonry, slope, strip } from '../regional/barnabasChurch'
import { fill, lining, outline, type Arch } from '../regional/mawsonWestParts'
import { threshold } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The Salisbury Arms, 76 Tenison Road, a corner public house of the 1880s with
// a long low range on Wilkin Street. The pub trades under this name in 2026.
// https://www.salisburyarmscambridge.co.uk/
// Blue walls, dormers and west gable, 28 May 2024:
// https://www.geograph.org.uk/photo/7784268
// White front, bay and doors, 2015 and 2018, and the wide gable in 2008:
// https://www.geograph.org.uk/photo/4904886
// https://www.geograph.org.uk/photo/5885003
// https://www.geograph.org.uk/photo/829613
// https://www.geograph.org.uk/photo/7873405 (July 2023, before the blue paint)
//
// Measured: eaves, both ridges, the flat top of the gable and the low west end
// from the Environment Agency 1 m height survey of 11 December 2019.
// Estimated: openings of the Wilkin Street range on the ground floor, all sizes
// scaled from oblique photographs, the colour of the Tenison Road front since
// 2024, and the plain back.
const blue = 'paintedStock:#6189ad',
  white = 'paintedStock:#efede6',
  gault = 'stock:#cfcbb7',
  slate = 'slate:#aeabae',
  trim = '#e9e7df',
  navy = '#1f3d5c',
  red = '#8a3f3d',
  black = '#22252a',
  gold = '#e7c87a'
const long = 27,
  deep = 6.2,
  house = 9.1,
  foot = -0.5,
  eaves = 5.5,
  ridge = 7.15,
  split = 3.25
const slant = (ridge - eaves) / (deep / 2)

/** An opening with a flat head where `rise` is 0. */
const ring = (o: Arch): Vec2[] =>
  o.rise
    ? outline(o)
    : [
        [o.x - o.w / 2, o.sill],
        [o.x + o.w / 2, o.sill],
        [o.x + o.w / 2, o.spring],
        [o.x - o.w / 2, o.spring],
      ]
const flat = (x: number, sill: number, w: number, h: number): Arch => ({
  x,
  sill,
  spring: sill + h,
  w,
  rise: 0,
})

/** Recess, sash and painted surround of one window. */
function sash(k: Kit, o: Arch, paint: string, wall: string, surround = '') {
  const { x, sill, spring, w, rise } = o,
    top = spring + rise,
    back = -0.13
  if (rise) {
    lining(k, o, o, 0, back, wall)
    fill(k, o, back, 'glass:#46525a')
  } else {
    k.box(x, (sill + spring) / 2, back - 0.01, w, spring - sill, 0.02, 'glass:#46525a')
    for (const s of [-1, 1])
      k.box(x + s * (w / 2 + 0.01), (sill + spring) / 2, back / 2, 0.02, spring - sill, -back, wall)
    k.box(x, spring + 0.01, back / 2, w, 0.02, -back, wall)
  }
  const z = back + 0.025,
    mid = (sill + spring) / 2 + rise * 0.4
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 - 0.035), (sill + spring) / 2, z, 0.07, spring - sill, 0.05, paint)
  for (const v of [sill + 0.05, mid]) k.box(x, v, z, w - 0.1, v === mid ? 0.05 : 0.1, 0.05, paint)
  if (rise) strip(k, outline(o).slice(2), 0.045, back, 0.05, paint)
  else k.box(x, spring - 0.035, z, w - 0.1, 0.07, 0.05, paint)
  if (w > 0.9) k.box(x, (sill + top) / 2, z, 0.03, top - sill - 0.1, 0.03, paint)
  k.box(x, sill - 0.05, 0.05, w + 0.24, 0.1, 0.2, surround || paint)
  if (!surround) return
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 + 0.1), (sill + spring) / 2, 0.01, 0.2, spring - sill, 0.05, surround)
  if (rise) strip(k, outline({ ...o, w: w + 0.2, rise: rise + 0.1 }).slice(2), 0.1, 0, 0.04, surround)
  else k.box(x, spring + 0.1, 0.01, w + 0.4, 0.2, 0.05, surround)
}

/** Panelled door with a light over it. */
function door(k: Kit, o: Arch, paint: string, step: number, wall: string) {
  const { x, spring, w, rise } = o,
    back = -0.16
  if (rise) lining(k, o, o, 0, back, wall)
  const head = Math.min(spring, step + 2.05)
  k.box(x, (step + head) / 2, back, w, head - step, 0.05, paint)
  for (const s of [-1, 1])
    for (const [v, h] of [
      [0.5, 0.6],
      [1.35, 0.85],
    ])
      k.box(x + s * w * 0.22, step + v, back + 0.03, w * 0.3, h, 0.02, paint, 0)
  fill(k, { ...o, sill: head }, back, 'glass:#4d5960')
  k.box(x, head, back + 0.03, w, 0.07, 0.06, paint)
  k.box(x + w * 0.36, step + 1.02, back + 0.05, 0.05, 0.12, 0.05, 'metal:#c9b26a')
  k.box(x, step - 0.1, 0.08, w + 0.24, 0.2, 0.46, 'stone:#bdb5a6')
}

/** Black lantern on a bracket. */
function lantern(k: Kit, x: number, y: number) {
  k.rod(x, y, 0, x, y + 0.1, 0.55, 0.018, black, 5)
  k.rod(x, y - 0.35, 0, x, y + 0.06, 0.4, 0.014, black, 5)
  k.cyl(x, y - 0.22, 0.55, 0.15, 0.09, 0.36, '#cfc8ae', 6)
  k.cyl(x, y + 0.02, 0.55, 0.03, 0.18, 0.14, black, 6)
}
/** Sign seen from both ends of the street. */
function hanging(k: Kit, x: number, y: number) {
  k.rod(x, y + 0.72, 0, x, y + 0.72, 1.2, 0.025, black, 6)
  k.box(x, y, 0.68, 0.06, 1.2, 0.88, navy)
  k.box(x, y + 0.5, 0.68, 0.075, 0.2, 0.92, black)
  for (const s of [-1, 1])
    k.at(x + s * 0.042, y, 0.68, (s * Math.PI) / 2, () => {
      k.sign(0, 0.5, 0, 0.84, 0.17, 'WELLS & CO', black, trim, 0, { border: false, height: 0.6, weight: 600 })
      k.sign(0, -0.1, -0.006, 0.8, 0.26, 'SALISBURY', navy, gold, 0, {
        border: false,
        height: 0.6,
        weight: 700,
      })
      k.sign(0, -0.36, -0.006, 0.8, 0.26, 'ARMS', navy, gold, 0, { border: false, height: 0.6, weight: 700 })
      k.cyl(0, 0.21, 0.004, 0.13, 0.13, 0.012, gold, 8, Math.PI / 2)
    })
}

const gable: Vec2[] = [
  [house, 6.1],
  [6.7, 8.75],
  [4, 8.75],
  [0, 6.2],
]

/** Wide gable of the corner house on Wilkin Street. */
function flank(k: Kit, step: number) {
  const windows: Arch[] = [
    { x: 1.75, sill: 1.05, spring: 2.35, w: 1.25, rise: 0.25 },
    { x: 8.1, sill: 1.05, spring: 2.3, w: 0.95, rise: 0.22 },
    flat(6.75, 1.25, 0.6, 1.1),
    flat(5, 3.7, 0.8, 1.6),
    flat(8.1, 3.75, 0.72, 1.45),
    flat(3.75, 6.55, 0.78, 1.25),
    flat(6.2, 6.5, 0.72, 1.15),
  ]
  const way: Arch = { x: 5.2, sill: foot, spring: 2.35, w: 0.95, rise: 0 }
  masonry(k, [[0, foot], [house, foot], ...gable], [...windows, way].map(ring), blue)
  for (const o of windows) sash(k, o, navy, blue, blue)
  door(k, way, navy, step, blue)
  for (const s of [-1, 1]) k.box(5.2 + s * 0.58, 1.15, 0.02, 0.2, 2.5, 0.07, blue)
  k.box(5.2, 2.48, 0.03, 1.36, 0.24, 0.09, blue)
  k.sign(2.2, 5.15, 0.02, 3.7, 0.72, 'THE SALISBURY ARMS', 'transparent', '#f0ede3', 0, {
    border: false,
    height: 0.62,
    weight: 800,
  })
  // Coping of the clipped gable, and the pipe down its middle.
  strip(k, gable, 0.07, -0.06, 0.12, trim)
  k.cyl(5.75, 5.8, 0.08, 0.05, 0.05, 5.8, blue, 7)
  lantern(k, 4.4, 3.1)
}

/** The range beside it: white above, blue below, with dormers through the eaves. */
const dormers = [11.5, 15.4, 19.3, 23.2]
function range(k: Kit, step: (x: number) => number) {
  const half = 0.68,
    wall = 6.35,
    peak = 6.98
  const lights = dormers.map((x) => flat(x, 5, 0.82, 1.3))
  masonry(
    k,
    [
      [house, split],
      [long, split],
      [long, eaves],
      ...dormers
        .slice()
        .reverse()
        .flatMap((x): Vec2[] => [
          [x + half, eaves],
          [x + half, wall],
          [x, peak],
          [x - half, wall],
          [x - half, eaves],
        ]),
      [house, eaves],
    ],
    lights.map(ring),
    white
  )
  for (const o of lights) sash(k, o, trim, white)
  const windows = [10.8, 15, 17.6, 22].map((x): Arch => ({ x, sill: 1.1, spring: 2.3, w: 1.15, rise: 0.22 }))
  const doors = [13, 19.8, 24.6].map((x): Arch => ({ x, sill: foot, spring: 2.3, w: 0.98, rise: 0.22 }))
  masonry(
    k,
    [
      [house, foot],
      [long, foot],
      [long, split],
      [house, split],
    ],
    [...windows, ...doors].map(ring),
    blue
  )
  for (const o of windows) sash(k, o, navy, blue, blue)
  for (const o of doors) door(k, o, navy, step(o.x), blue)
  k.box((house + long) / 2, split, 0.02, long - house, 0.12, 0.07, white)
  for (const x of dormers) {
    const at = (y: number) => -(y - eaves) / slant
    for (const s of [-1, 1]) {
      const u = x + s * half,
        out = x + s * (half + 0.13),
        low = wall - 0.13 * ((peak - wall) / half)
      // Cheeks in the slate of the roof.
      const cheek: [number, number, number][] = [
        [u, eaves, 0],
        [u, wall, 0],
        [u, wall, at(wall)],
      ]
      if (s < 0) cheek.reverse()
      k.tri(cheek[0], cheek[2], cheek[1], slate, [
        [0, 0],
        [1.6, 0.9],
        [0, 0.9],
      ])
      slope(
        k,
        [
          [out, low + 0.03, 0.13],
          [out, low + 0.03, at(low)],
          [x, peak + 0.04, at(peak) - 0.05],
          [x, peak + 0.04, 0.13],
        ],
        slate
      )
      strip(
        k,
        [
          [out, low],
          [x, peak],
        ],
        0.055,
        0.02,
        0.1,
        black
      )
    }
  }
  // Gutters stop at each dormer.
  const stops = [house, ...dormers.flatMap((x) => [x - half, x + half]), long]
  for (let i = 0; i < stops.length; i += 2)
    k.box((stops[i] + stops[i + 1]) / 2, eaves - 0.05, 0.12, stops[i + 1] - stops[i], 0.1, 0.13, black)
  lantern(k, 14.05, 3.2)
  lantern(k, 20.8, 3.2)
  hanging(k, 25.7, 4.2)
}

/** Canted bay through both floors on Tenison Road, with the pub doors in it. */
function bay(k: Kit, step: number) {
  const plan: Vec2[] = [
    [1.85, 0],
    [2.5, 0.6],
    [4.2, 0.6],
    [4.85, 0],
  ]
  for (let i = 0; i < 3; i++)
    face(k, plan[i], plan[i + 1], (w) => {
      const x = w / 2,
        middle = i === 1
      const high = flat(x, 3.95, middle ? 1.05 : 0.56, 1.75),
        low = middle ? flat(x, foot, 1.25, 2.75 - foot) : flat(x, 0.75, 0.56, 1.95)
      masonry(
        k,
        [
          [0, foot],
          [w, foot],
          [w, 6.3],
          [0, 6.3],
        ],
        [ring(high), ring(low)],
        white
      )
      sash(k, high, trim, white)
      if (!middle) sash(k, low, trim, white)
      else {
        const z = -0.14
        for (const s of [-1, 1]) {
          k.box(x + s * 0.31, step + 1.05, z, 0.6, 2.1, 0.05, red)
          k.box(x + s * 0.31, step + 1.42, z + 0.03, 0.38, 1.05, 0.02, 'glass:#46525a')
          k.box(x + s * 0.63, (2.75 + foot) / 2, z / 2, 0.02, 2.75 - foot, -z, white)
        }
        k.box(x, (step + 2.1 + 2.75) / 2, z, 1.25, 0.65 - step, 0.05, 'glass:#46525a')
        k.box(x, step + 2.13, z + 0.03, 1.25, 0.08, 0.06, red)
        k.box(x, step - 0.1, 0.1, 1.5, 0.2, 0.5, 'stone:#bdb5a6')
      }
      // Panels between the floors under a moulded sill.
      k.box(x, 3.4, 0.015, w * 0.66, 0.34, 0.04, white)
      k.box(x, 3.02, 0.05, w + 0.06, 0.14, 0.16, white)
      k.box(x, 6.12, 0.05, w + 0.06, 0.1, 0.14, white)
      k.box(x, 6.34, 0.07, w + 0.1, 0.16, 0.2, white)
    })
  slope(
    k,
    [
      [1.85, 6.4, 0],
      [2.5, 6.4, 0.6],
      [4.2, 6.4, 0.6],
      [4.85, 6.4, 0],
    ],
    'metal:#8d9296'
  )
}

function front(k: Kit, step: number) {
  const way: Arch = { x: 0.8, sill: foot, spring: 2.1, w: 0.92, rise: 0.46 }
  masonry(
    k,
    [
      [0, foot],
      [deep, foot],
      [deep, 6.2],
      [0, 6.2],
    ],
    [ring(way)],
    white
  )
  door(k, way, red, step, white)
  strip(k, outline({ ...way, w: 1.14, rise: 0.57 }).slice(1), 0.1, 0, 0.07, white)
  k.box(0.8, 2.72, 0.05, 0.22, 0.3, 0.12, white)
  bay(k, step)
  for (const [a, b] of [
    [0, 0.28],
    [1.32, 1.85],
    [4.85, deep],
  ])
    k.box((a + b) / 2, 0.15, 0.015, b - a, 1, 0.05, black)
  k.box(deep / 2, 5.95, 0.04, deep, 0.12, 0.1, white)
  k.box(deep / 2, 6.14, 0.14, deep + 0.05, 0.1, 0.13, black)
  lantern(k, 5.4, 3)
  hanging(k, 5.5, 4.5)
}

const model: BuildingDetail = {
  id: 'w134707033',
  name: 'The Salisbury Arms',
  aliases: ['Salisbury Arms', '76 Tenison Road'],
  view: [1238.2, 622.2, 1227.6, 630.6, 4],
  wall: blue,
  roof: slate,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    if (site.points.length !== 4) return false
    const [a, b] = [site.points[1], site.points[2]],
      yaw = yawOf(a, b)
    const side = { a, b, w: long, h: eaves, x: a[0], z: a[1], yaw }
    const step = (x: number) => threshold(k, site, side, x)
    k.at(a[0], 0, a[1], yaw, () => {
      flank(k, step(5.2))
      range(k, step)
      face(k, [0, -deep], [0, 0], () => {
        const [c] = [site.points[0]]
        front(k, threshold(k, site, { a: c, b: a, w: deep, h: 6.2, x: c[0], z: c[1], yaw: yawOf(c, a) }, 3.3))
      })
      // West gable over the low kitchen.
      face(k, [long, 0], [long, -deep], (w) => {
        const small = [1.75, 4.45].map((x) => flat(x, 4.35, 0.42, 0.75))
        masonry(
          k,
          [
            [0, foot],
            [w, foot],
            [w, eaves],
            [w / 2, ridge],
            [0, eaves],
          ],
          small.map(ring),
          blue
        )
        for (const o of small) sash(k, o, navy, blue)
        k.box(w / 2, 4.75, 0.05, 1.9, 1.15, 0.1, navy)
        k.sign(w / 2, 5.0, 0.102, 1.75, 0.42, 'SALISBURY', navy, gold, 0, {
          border: false,
          height: 0.62,
          weight: 700,
        })
        k.sign(w / 2, 4.58, 0.102, 1.75, 0.42, 'ARMS', navy, gold, 0, {
          border: false,
          height: 0.62,
          weight: 700,
        })
      })
      // The low end lies outside the outline of the map. A place keeps feet off it.
      const end = 30.4
      face(k, [long, 0], [end, 0], (w) => {
        const small = [1, 2.3].map((x) => flat(x, 1.2, 0.72, 0.85))
        masonry(
          k,
          [
            [0, foot],
            [w, foot],
            [w, 2.95],
            [0, 3.95],
          ],
          small.map(ring),
          blue
        )
        for (const o of small) sash(k, o, navy, blue)
      })
      face(k, [end, 0], [end, -5.8], (w) => k.box(w / 2, (2.95 + foot) / 2, -0.1, w, 2.95 - foot, 0.2, gault))
      slope(
        k,
        [
          [end + 0.15, 2.95, 0.12],
          [end + 0.15, 2.95, -5.9],
          [long, 3.98, -5.9],
          [long, 3.98, 0.12],
        ],
        slate
      )
      // Back wall, and the part of it above the roof of the next house.
      face(k, [long, -deep], [0, -deep], (w) =>
        masonry(
          k,
          [
            [0, foot],
            [w, foot],
            [w, 6.2],
            [w - 4, 8.75],
            [w - 6.7, 8.75],
            [w - house, 6.1],
            [w - house, eaves],
            [0, eaves],
          ],
          [],
          gault
        )
      )
      const half = -deep / 2
      slope(
        k,
        [
          [house, eaves - 0.1, 0.2],
          [long + 0.1, eaves - 0.1, 0.2],
          [long + 0.1, ridge, half],
          [8.1, ridge, half],
        ],
        slate
      )
      slope(
        k,
        [
          [long + 0.1, eaves - 0.1, -deep - 0.2],
          [8.1, eaves - 0.1, -deep - 0.2],
          [8.1, ridge, half],
          [long + 0.1, ridge, half],
        ],
        slate
      )
      const [n, s] = [-0.02, -deep]
      slope(
        k,
        [
          [-0.2, 6.08, s],
          [-0.2, 6.08, n],
          [4, 8.75, n],
          [4, 8.75, s],
        ],
        slate
      )
      slope(
        k,
        [
          [4, 8.75, s],
          [4, 8.75, n],
          [6.7, 8.75, n],
          [6.7, 8.75, s],
        ],
        'matte:#6d6f6e'
      )
      slope(
        k,
        [
          [house + 0.1, 6, n],
          [house + 0.1, 6, s],
          [6.7, 8.75, s],
          [6.7, 8.75, n],
        ],
        slate
      )
      // Broad stack on the wall to the next house.
      k.box(4.6, 9.1, -deep + 0.35, 1.5, 2, 0.6, gault)
      k.box(4.6, 9.95, -deep + 0.35, 1.62, 0.2, 0.72, gault)
      for (let i = 0; i < 8; i++)
        k.cyl(4.05 + (i % 4) * 0.37, 10.25, -deep + (i < 4 ? 0.2 : 0.5), 0.09, 0.11, 0.42, '#c8b58a', 7)
    })
    return true
  },
}
export default model
