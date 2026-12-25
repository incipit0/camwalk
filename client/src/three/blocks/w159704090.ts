import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  arcade,
  foot,
  grid,
  like,
  rear,
  roof,
  side,
  slates,
  stairs,
  yellow,
} from '../regional/pantonNorthParts'
import { sheet, type P3 } from '../regional/placeParts'
import {
  arc,
  band,
  black,
  chimney,
  downpipe,
  face,
  fronted,
  leaf,
  pipe,
  strip,
  wall,
  white,
} from '../regional/trumpingtonRowParts'
import type { BuildingDetail } from './types'

// The Lensfield Hotel, Nos 53 to 57 Lensfield Road. A cream house of three
// storeys and, west of it, a pair of the same design as Downing Terrace.
//
// Closed for the holidays in December 2026, to open again on 6 January 2027:
// https://www.lensfieldhotel.co.uk/
// Seen: geograph 7856994 of 28 July 2023 and 3922351 of 12 January 2014.
// Measured: eaves, ridges and the falling roofs behind, from the Environment
// Agency 1 m height survey flown on 11 December 2019.
// Estimated: the wing on Saxon Street, whose grey mansard and white walls show
// only from above and from the side, and every other rear window.
const cream = '#eee4c9',
  split = 9.15,
  high = 10,
  low = 7.3,
  back = -10.2

/** Black moulding which runs from arch to arch over the first-floor windows. */
function arches(k: Kit, xs: number[]) {
  const [y, half] = [7.2, 0.86]
  for (const x of xs) {
    strip(k, arc(x, y, half, 0.66, 0, 10), arc(x, y, half, 0.66, 0.17, 10), 0.05, black)
    strip(k, arc(x, y, half, 0.66, -0.12, 10), arc(x, y, half, 0.66, 0, 10), 0.03, white)
    k.box(x, y + 0.72, 0.05, 0.2, 0.36, 0.1, white)
  }
  const ends = [0.05, ...xs.flatMap((x) => [x - half, x + half]), split - 0.05]
  for (let i = 0; i < ends.length; i += 2) band(k, [ends[i], ends[i + 1]], [y - 0.09, y + 0.08], 0.07, black)
}

/** Black barrel canopy from the front door to the top of its steps, on two posts. */
function canopy(k: Kit, x: number, ground: number) {
  const [y, r, out] = [3.75, 0.92, 2.5],
    curve = arc(x, y, r, r * 0.99, 0, 10)
  curve.slice(1).forEach(([u, v], i) => {
    const [s, t] = curve[i]
    k.tri([s, t, 0], [s, t, out], [u, v, out], '#1f2123')
    k.tri([s, t, 0], [u, v, out], [u, v, 0], '#1f2123')
    k.tri([s, t - 0.03, out], [s, t - 0.03, 0], [u, v - 0.03, 0], '#33363a')
    k.tri([s, t - 0.03, out], [u, v - 0.03, 0], [u, v - 0.03, out], '#33363a')
  })
  strip(k, arc(x, y, r, r * 0.99, -0.24, 10), curve, out + 0.005, '#1f2123')
  for (const s of [-1, 1]) {
    k.box(x + s * r, y - 0.09, out / 2, 0.05, 0.2, out, '#1f2123')
    k.cyl(x + s * (r - 0.03), (y + ground) / 2, out - 0.06, 0.035, 0.035, y - ground, pipe, 8)
  }
}

function front(k: Kit, w: number, grade: (x: number, z?: number) => number) {
  const xs = [1.72, 4.55, 7.38],
    door = { x: xs[1], w: 1.24, sill: 1.12, head: 3.9, depth: 0.2 }
  side(
    k,
    [0, 0],
    [split, 0],
    [foot, high],
    cream,
    () => [
      ...grid([xs[0], xs[2]], 1.22, [[1.8, 4.1]]),
      ...grid(xs, 1.16, [
        [5.25, 6.95],
        [8.65, 9.65],
      ]),
      ...grid([xs[0], xs[2]], 1, [[0.05, 0.75]]),
    ],
    { sill: '#e7e0cc' },
    () => {
      arches(k, xs)
      for (const x of [xs[0], xs[2]])
        for (const s of [-1, 1]) band(k, [x + s * 0.72 - 0.09, x + s * 0.72 + 0.09], [1.72, 4.25], 0.05, white)
      band(k, [0, split], [0.86, 1.02], 0.06, '#ded4b8')
      band(k, [-0.12, split + 0.12], [high - 0.1, high + 0.06], 0.26, black)
      k.box(door.x, (door.sill + door.head) / 2, 0.01, door.w + 0.34, door.head - door.sill + 0.2, 0.06, white)
      leaf(k, door.x, door.sill, 0.06, door.w - 0.16, 2.2, '#191a1c', [0.34, 0.66], true)
      k.box(door.x, 3.62, 0.05, door.w - 0.12, 0.42, 0.04, 'glass:#3a4654')
    }
  )
  arcade(k, [split, w], low, yellow, like('gault:#c0ab7c'), [
    { x: split + 2.65, kind: 'window' },
    { x: split + 6.85, kind: 'doors' },
  ])
  band(k, [split + 0.1, w], [low - 0.14, low], 0.12, black)
  downpipe(k, split + 0.16, [0, high - 0.2], false)
  // Hanging board of the hotel
  k.box(0.35, 5.3, 0.7, 0.06, 0.06, 1.4, pipe)
  k.box(0.35, 4.6, 0.75, 0.07, 1.25, 0.95, '#191a1c')
  for (const s of [-1, 1])
    k.sign(0.35 + s * 0.04, 4.6, 0.75, 0.85, 0.3, 'LENSFIELD', 'transparent', '#d8b25a', (s * Math.PI) / 2, {
      border: false,
      height: 0.8,
    })
  if (k.scope !== 'district') return
  canopy(k, xs[1], grade(xs[1], 2.4))
  stairs(k, xs[1], 1.5, 1.12, grade(xs[1], 1.8), pipe)
  stairs(k, split + 6.85, 2.5, 1.12, grade(split + 6.85, 1.6), pipe)
}

/** White wing on Saxon Street under a steep grey mansard with a flat top. */
function wing(k: Kit, [a, b, c, d]: [Vec2, Vec2, Vec2, Vec2]) {
  const [eaves, top, within] = [5.1, 7.6, 1.15],
    grey = like('slate:#7f8387')
  side(
    k,
    a,
    b,
    [foot, eaves],
    '#ece9e0',
    (n) => [
      ...grid([1.8, 5.2, 8.6, 12, 15.4, 18.2], 1, [[3.35, 4.7]]),
      ...grid([1.8, 5.2, 12, 15.4], 1.1, [[0.95, 2.35]]),
      { x: n * 0.44, w: 1.1, sill: 0.02, head: 2.2, depth: 0.16 },
    ],
    { across: 2, up: 1 }
  )
  side(k, b, c, [foot, eaves], '#ece9e0', (n) => grid([n * 0.5], 1, [[3.35, 4.7]]), { across: 2, up: 1 })
  side(
    k,
    d,
    a,
    [foot, eaves],
    '#ece9e0',
    (n) =>
      grid([n * 0.62], 1, [
        [0.95, 2.35],
        [3.35, 4.7],
      ]),
    { across: 2, up: 1 }
  )
  const inside = ([x, z]: Vec2, u: number, v: number): Vec2 => [x + u * within, z + v * within],
    outer: Vec2[] = [a, b, c, d],
    inner = [inside(a, -1, 1), inside(b, 1, 1), inside(c, 1, 0), inside(d, -1, 0)]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    sheet(
      k,
      [
        [outer[i][0], eaves, outer[i][1]],
        [outer[j][0], eaves, outer[j][1]],
        [inner[j][0], top, inner[j][1]],
        [inner[i][0], top, inner[i][1]],
      ],
      grey
    )
  }
  sheet(
    k,
    inner.map(([x, z]): P3 => [x, top, z]),
    'matte:#6d7073'
  )
  face(k, a, b, (n) => {
    band(k, [-0.1, n + 0.1], [eaves - 0.08, eaves + 0.06], 0.22, pipe)
    for (const x of [2.4, 6.2, 10, 13.8, 17.4]) {
      k.box(x, 6.35, -0.62, 1.25, 1.5, 0.9, '#d9d7d0')
      k.box(x, 6.35, -0.16, 0.95, 1.1, 0.03, 'glass:#3a4654')
      k.box(x, 6.35, -0.14, 0.05, 1.1, 0.03, white)
      k.box(x, 7.12, -0.6, 1.45, 0.08, 1.05, 'metal:#8c9194')
    }
  })
}

const model: BuildingDetail = {
  id: 'w159704090',
  name: 'Lensfield Hotel',
  view: [409.5, 652.5, 409, 671, 4.6],
  wall: cream,
  roof: slates,
  eaves: high,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    fronted(k, site, 2, ([a, b, , r], grade) => {
      const w = r[0]
      front(k, w, grade)
      // The tall house, with open end walls over its neighbours
      side(k, [0, back], [0, 0], [foot, high], cream)
      side(k, [split, 0], [split, back], [low - 0.4, high], cream)
      rear(k, [split, back], [0, back], [foot, high], cream, 3, [
        [5.6, 1.6],
        [8.4, 1.1],
      ])
      roof(k, [0, split, back, 0], [high, 11.4], { wall: cream, over: 0.22 })
      for (const x of [0.5, split - 0.5])
        chimney(
          k,
          [x, back / 2],
          [0.6, 1.7],
          [9.8, 12.5],
          like('gault:#93866f'),
          ['#c9a566', '#c9a566', '#b8694c'],
          0.5
        )
      // The pair
      side(k, r, [w, -8.6], [foot, low], yellow)
      rear(k, [w, -8.6], [split, -8.6], [foot, low], yellow, 3, [[4.7, 1.4]])
      roof(k, [split, w, -8.6, 0], [low, 8.7], { wall: yellow, over: 0.3 })
      chimney(
        k,
        [split + 4.8, -4.6],
        [1.4, 0.6],
        [8, 10],
        yellow,
        ['#c9a566', '#b8694c', '#c9a566', '#c9a566'],
        0.5
      )
      // Lower rooms between the front and Saxon Street
      const join: Vec2[] = [
        [split, -13.6],
        [split, -8.6],
        [w - 0.05, -8.6],
        [w - 0.05, -13.6],
      ]
      face(k, [w - 0.05, -8.6], [w - 0.05, -13.7], (n) => wall(k, [0, n], [foot, 5.4], yellow))
      sheet(
        k,
        join.map(([x, z]): P3 => [x, 5.4, z]),
        'matte:#6d7073'
      )
      face(k, [0, -13.7], [0, back], (n) => wall(k, [0, n], [foot, 8.3], yellow))
      face(k, [split, back], [split, -13.7], (n) => wall(k, [0, n], [5.3, 8.3], yellow))
      sheet(
        k,
        (
          [
            [0, back],
            [split, back],
            [split, -13.7],
            [0, -13.7],
          ] as Vec2[]
        ).map(([x, z]): P3 => [x, 8.3, z]),
        'matte:#6d7073'
      )
      face(k, [split, -13.7], [0, -13.7], (n) => wall(k, [0, n], [5, 8.3], yellow))
      wing(k, [a, b, [0, -13.7], [w, -13.7]])
    })
    return true
  },
}
export default model
