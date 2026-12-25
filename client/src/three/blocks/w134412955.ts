import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { face, gable, masonry, roundel, slope, strip } from '../regional/barnabasChurch'
import { threshold, type P3 } from '../regional/placeParts'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The Bath House, opened in February 1927 by the Borough Surveyor G. W. Teasdale.
// History, materials, 40 ft chimney, arms, vents, windows and photographs of
// 5 September 2015: Mill Road History Project building report.
// https://capturingcambridge.org/wp-content/uploads/2014/05/Bath_House_1st_edn_2015-10-14.pdf
// Street front in 2009: https://www.geograph.org.uk/photo/1261074
// Heights: Environment Agency 1 m lidar on the mapped outline.
// Estimated: chimney and vent positions to a metre, north door and shield detail.
const brick = 'brick:#ffdfc6',
  plinth = 'brick:#5a5f6b',
  stone = 'portland:#f8f1e0',
  tile = 'slate:#cb937c',
  copper = 'metal:#7fae98',
  lead = 'metal:#9da2a3',
  stock = 'stock:#e6dcc4',
  red = 'enamel:#a3262b',
  black = '#1c1e20',
  white = '#ebe8df'
const eaves = 3.4,
  ridge = 5.75,
  flat = 3.12
// Metres south along the Gwydir Street front, then west of it.
const crest = -5.57
const small = { from: 0, to: 4.6 },
  large = { from: 9.75, to: 16 }

/** White casements with small panes in a toothed stone frame, recessed into the wall. */
function mullioned(k: Kit, x: number, y: number, w: number, h: number, lights: number) {
  const side = 0.17,
    back = -0.12
  k.box(x, y + h / 2, back, w, h, 0.02, 'glass:#46525a')
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 + side / 2), y + h / 2, -0.045, side, h + 0.4, 0.17, stone)
    for (const v of [0.02, 0.62])
      k.box(x + s * (w / 2 + side + 0.06), y + h * v + 0.2, 0.008, 0.14, 0.26, 0.06, stone)
  }
  k.box(x, y + h + 0.1, -0.045, w, 0.2, 0.17, stone)
  k.box(x, y - 0.09, -0.03, w + 0.4, 0.18, 0.24, stone)
  for (let i = 1; i < lights; i++) k.box(x + (i / lights - 0.5) * w, y + h / 2, -0.05, 0.1, h, 0.14, stone)
  for (let i = 0; i < lights; i++) {
    const u = x + ((i + 0.5) / lights - 0.5) * w,
      wide = w / lights - 0.1
    for (const s of [-1, 1]) k.box(u + s * (wide / 2 - 0.025), y + h / 2, back + 0.025, 0.05, h, 0.04, white)
    k.box(u, y + h / 2, back + 0.022, 0.025, h, 0.024, white)
  }
  for (let j = 0; j <= 4; j++)
    k.box(x, y + (j / 4) * (h - 0.04) + 0.02, back + 0.022, w, j % 4 ? 0.025 : 0.05, 0.026, white)
}
const hole = (x: number, y: number, w: number, h: number): Vec2[] => [
  [x - w / 2 - 0.1, y - 0.1],
  [x + w / 2 + 0.1, y - 0.1],
  [x + w / 2 + 0.1, y + h + 0.1],
  [x - w / 2 - 0.1, y + h + 0.1],
]
type Window = [x: number, y: number, w: number, h: number, lights: number]

function wall(k: Kit, a: Vec2, b: Vec2, outline: Vec2[], windows: Window[] = [], finish = brick) {
  face(k, a, b, (w) => {
    masonry(
      k,
      outline,
      windows.map(([x, y, w, h]) => hole(x, y, w, h)),
      finish
    )
    for (const o of windows) mullioned(k, ...o)
    if (finish !== brick) return
    k.box(w / 2, 0.1, 0.03, w + 0.1, 0.9, 0.1, plinth)
  })
}
const rect = (w: number, top: number): Vec2[] => [
  [0, -0.4],
  [w, -0.4],
  [w, top],
  [0, top],
]
const pointed = (w: number): Vec2[] => [
  [0, -0.4],
  [w, -0.4],
  [w, eaves],
  [w / 2, ridge],
  [0, eaves],
]
/** Stone frieze below the tiles. */
const frieze = (k: Kit, from: number, to: number) =>
  k.box((from + to) / 2, eaves - 0.17, 0.02, to - from, 0.3, 0.1, stone)
const ends = (k: Kit, from: number, to: number) =>
  gable(
    k,
    [
      [from, eaves],
      [(from + to) / 2, ridge],
      [to, eaves],
    ],
    { finish: stone }
  )

/** Stone entrance with the city arms under a round pediment. */
function entrance(k: Kit, step: number) {
  const x = 6.95,
    wide = 2.7,
    top = 3.75
  for (const s of [-1, 1]) {
    k.box(x + s * 1.02, 1.7, 0.1, 0.66, 4.1, 0.24, stone)
    k.box(x + s * 1.12, 0.2, 0.12, 0.5, 0.9, 0.28, 'portland:#cfc5ae')
  }
  k.box(x, 3.3, 0.1, wide, 0.9, 0.24, stone)
  k.box(x, top + 0.05, 0.14, wide + 0.16, 0.14, 0.34, stone)
  // Half round above the cornice, with a moulded rim.
  const r = 0.95,
    rim = Array.from({ length: 11 }, (_, i): Vec2 => {
      const a = (i / 10) * Math.PI
      return [x + r * Math.cos(a), top + 0.1 + r * Math.sin(a)]
    })
  for (let i = 1; i < rim.length; i++)
    for (const [z, a, b] of [
      [0.16, i - 1, i],
      [-0.1, i, i - 1],
    ])
      k.tri([x, top + 0.1, z], [...rim[a], z], [...rim[b], z], stone)
  strip(k, rim, 0.1, -0.1, 0.36, stone)
  // City arms: red helm and mantling, the gold bridge and three ships.
  const y = top + 0.12
  k.box(x, y + 0.36, 0.18, 0.4, 0.42, 0.05, '#a94a45')
  k.box(x, y + 0.27, 0.21, 0.36, 0.12, 0.03, '#d8b65a')
  k.box(x, y + 0.17, 0.21, 0.28, 0.09, 0.03, '#d9dcdc')
  k.box(x, y + 0.65, 0.19, 0.18, 0.16, 0.06, '#d9d7cc')
  for (const s of [-1, 1]) {
    k.box(x + s * 0.3, y + 0.31, 0.18, 0.14, 0.4, 0.05, '#b8574f', 0, 0, s * 0.3)
    k.box(x + s * 0.34, y + 0.12, 0.18, 0.18, 0.14, 0.05, '#7f9a8c')
  }
  k.box(x, 3.18, 0.235, 1.9, 0.36, 0.04, black)
  k.sign(x, 3.18, 0.258, 1.8, 0.28, 'THE BATH HOUSE', black, '#e9e4d3', 0, {
    border: false,
    height: 0.6,
    weight: 600,
  })
  // Doors stand back behind the piers under a glazed light.
  const w = 1.38,
    from = step + 0.12
  k.box(x, 1.4, -0.32, w, 3, 0.04, '#2b2420')
  for (const s of [-1, 1]) {
    k.box(x + (s * w) / 2, 1.42, -0.15, 0.05, 2.9, 0.36, stone)
    k.box(x + s * 0.34, from + 1.08, -0.27, 0.66, 2.16, 0.06, red)
    k.box(x + s * 0.34, from + 1.45, -0.235, 0.4, 1.1, 0.02, 'glass:#3a3634')
    k.rod(x + s * 0.09, from + 0.85, -0.2, x + s * 0.09, from + 1.35, -0.2, 0.018, 'metal:#c9b26a', 6)
  }
  k.box(x, from + 2.42, -0.27, w, 0.4, 0.05, 'glass:#56605f')
  k.box(x, from + 2.2, -0.26, w, 0.07, 0.08, red)
  k.box(x, step + 0.02, 0.02, 1.5, 0.2, 0.78, 'stone:#bdb5a6')
}

function streetFront(k: Kit, step: number) {
  face(k, [0, 0], [16, 0], (w) => {
    const [a, b] = [(small.from + small.to) / 2, (large.from + large.to) / 2]
    const windows: Window[] = [
      [a, 1.25, 2.3, 1.45, 4],
      [b, 1.2, 3.5, 1.6, 6],
    ]
    masonry(
      k,
      [
        [0, -0.4],
        [6.26, -0.4],
        [6.26, 2.85],
        [7.64, 2.85],
        [7.64, -0.4],
        [w, -0.4],
        [w, eaves],
        [b, ridge],
        [large.from, eaves],
        [small.to, eaves],
        [a, ridge],
        [0, eaves],
      ],
      windows.map(([x, y, w, h]) => hole(x, y, w, h)),
      brick
    )
    for (const o of windows) mullioned(k, ...o)
    roundel(k, a, 4.42, 0.32, 'bars', stone)
    roundel(k, b, 4.5, 0.36, 'bars', stone)
    for (const [from, to] of [
      [-0.05, 5.6],
      [8.3, w + 0.05],
    ])
      k.box((from + to) / 2, 0.1, 0.03, to - from, 0.9, 0.1, plinth)
    // Parapet over the two short walls beside the door.
    for (const [from, to] of [
      [small.to + 0.1, 5.6],
      [8.3, large.from - 0.1],
    ]) {
      k.box((from + to) / 2, 3.33, -0.06, to - from, 0.62, 0.22, stone)
      k.box((from + to) / 2, 3.67, -0.06, to - from, 0.1, 0.32, stone)
    }
    ends(k, small.from, small.to)
    ends(k, large.from, large.to)
    entrance(k, step)
    k.sign(large.to - 1.3, 3.62, 0.03, 1.5, 0.2, 'GWYDIR STREET', '#e9e8e0', '#22262a', 0, {
      height: 0.62,
      weight: 600,
    })
    // Notice case and rainwater pipes.
    k.box(9.1, 1.6, 0.05, 0.72, 0.95, 0.1, 'enamel:#7e2327')
    k.box(9.1, 1.6, 0.105, 0.6, 0.83, 0.012, '#dfe3e2')
    for (const x of [4.95, 8.55]) {
      k.cyl(x, 1.5, 0.12, 0.05, 0.05, 3.1, black, 8)
      k.box(x, 3.02, 0.13, 0.2, 0.22, 0.18, black)
    }
  })
}

function roofs(k: Kit, west: (u: number) => number, back: (u: number) => number) {
  const [north, south] = [-3.6, 19.87]
  const a = (small.from + small.to) / 2,
    b = (large.from + large.to) / 2
  const tiles = (...points: P3[]) => slope(k, points, tile)
  const foot = (u: number): P3 => [u, eaves, west(u)],
    crown = (u: number): P3 => [u, ridge, crest]
  tiles(foot(north), foot(small.from), crown(a), crown(north))
  tiles(foot(small.to), foot(large.from), crown(b), crown(a))
  tiles(foot(large.to), foot(south), crown(south), crown(b))
  for (const [from, to, top] of [
    [small.from, small.to, a],
    [large.from, large.to, b],
  ])
    for (const u of [from, to]) tiles([u, eaves, 0], foot(u), crown(top), [top, ridge, 0])
  tiles([north, eaves, back(north)], [south, eaves, back(south)], crown(south), crown(north))
  k.rod(north, ridge + 0.02, crest, south, ridge + 0.02, crest, 0.1, 'matte:#94573f', 6)
  for (const u of [a, b]) k.rod(u, ridge + 0.02, crest, u, ridge + 0.02, -0.1, 0.1, 'matte:#94573f', 6)
  // Tiles run past the exposed walls into gutters.
  const drip = (from: number, to: number, line: (u: number) => number, s: number, finish = black) => {
    const [p, q] = [line(from), line(to)]
    tiles(
      [from, eaves - 0.13, p + s * 0.18],
      [to, eaves - 0.13, q + s * 0.18],
      [to, eaves, q],
      [from, eaves, p]
    )
    k.box((from + to) / 2, eaves - 0.17, (p + q) / 2 + s * 0.22, to - from, 0.1, 0.11, finish)
  }
  drip(north, small.from, west, 1)
  drip(large.to, south, west, 1)
  drip(north, south, back, -1, white)
  for (const [u, s] of [
    [small.from, -1],
    [large.to, 1],
  ]) {
    tiles([u + s * 0.16, eaves - 0.12, 0], [u + s * 0.16, eaves - 0.12, west(u)], foot(u), [u, eaves, 0])
    k.box(u + s * 0.2, eaves - 0.16, west(u) / 2, 0.11, 0.1, -west(u), black)
  }
  // Leadwork behind the entrance, and the flat roof along the east side.
  slope(
    k,
    [
      [small.to, 3.3, 0],
      [large.from, 3.3, 0],
      [large.from, 3.3, -2.6],
      [small.to, 3.3, -2.6],
    ],
    lead
  )
  slope(
    k,
    [
      [1.17, flat, -8.1],
      [15.86, flat, -8.1],
      [15.82, flat, -13.24],
      [1.17, flat, -13.3],
    ],
    '#6f6c67'
  )

  // Paired rooflights lie on the east slope, as photographed in 2015.
  const pitch = Math.atan2(ridge - eaves, crest - back(8)),
    rise = (eaves + ridge) / 2 + 0.1
  for (const u of [2, 5.6, 9.2, 12.8]) {
    const z = (crest + back(u)) / 2
    k.box(u, rise + 0.02, z, 1.7, 0.1, 1.25, lead, -pitch)
    for (const s of [-1, 1])
      k.box(u + s * 0.41, rise + 0.075, z - 0.03, 0.72, 0.03, 1.1, 'glass:#8296a0', -pitch)
  }
  for (const u of [5.2, 15.4]) vent(k, u)
}

/** Copper vent on a leaded base over the ridge. */
function vent(k: Kit, u: number) {
  k.at(u, ridge, crest, Math.PI / 4, () => {
    k.cyl(0, 0.05, 0, 0.4, 0.72, 0.9, 'metal:#b9bdbb', 4)
    k.cyl(0, 0.98, 0, 0.5, 0.5, 0.06, copper, 8)
    k.cyl(0, 0.72, 0, 0.24, 0.24, 0.5, '#343a38', 8)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      k.box(0.3 * Math.cos(a), 0.72, 0.3 * Math.sin(a), 0.07, 0.5, 0.07, copper, 0, -a)
    }
    k.cyl(0, 1.09, 0, 0.3, 0.44, 0.17, copper, 12)
    k.cyl(0, 1.25, 0, 0.08, 0.3, 0.16, copper, 12)
    k.rod(0, 1.3, 0, 0, 1.75, 0, 0.022, copper, 6)
  })
}

function chimney(k: Kit) {
  k.at(9.4, 0, -12.55, 0, () => {
    // The shaft narrows from 1.12 to 0.84 m under an iron cap.
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        const [a, b, c, d]: P3[] = [
          [-0.56, 1, 0.56],
          [0.56, 1, 0.56],
          [0.42, 11.2, 0.42],
          [-0.42, 11.2, 0.42],
        ]
        k.tri(a, b, c, 'brick:#f0c8ac')
        k.tri(a, c, d, 'brick:#f0c8ac')
      })
    const root = Math.SQRT1_2
    k.at(0, 0, 0, Math.PI / 4, () => {
      k.cyl(0, 11.3, 0, 1.24 * root, 0.86 * root, 0.24, '#26272a', 4)
      k.cyl(0, 11.5, 0, 1.2 * root, 1.24 * root, 0.18, '#26272a', 4)
      k.cyl(0, 11.9, 0, 0.92 * root, 0.98 * root, 0.62, '#2c2d30', 4)
    })
  })
}

const model: BuildingDetail = {
  id: 'w134412955',
  name: 'Gwydir Street Bath House',
  aliases: ['Mill Road Bath House'],
  view: [1424.5, 480.5, 1435.6, 475.6, 3],
  wall: brick,
  roof: tile,
  eaves,
  mass(k, site) {
    const p = site.points
    if (p.length !== 12) return false
    const [a, b] = [p[10], p[11]],
      yaw = yawOf(a, b)
    const local = ([x, z]: Vec2): Vec2 => {
      const dx = x - a[0],
        dz = z - a[1]
      return [dx * Math.cos(yaw) - dz * Math.sin(yaw), dx * Math.sin(yaw) + dz * Math.cos(yaw)]
    }
    const q = p.map(local)
    const line =
      ([u, v]: Vec2, [U, V]: Vec2) =>
      (x: number) =>
        v + ((V - v) * (x - u)) / (U - u)
    const step = threshold(
      k,
      site,
      { a, b, w: length(a, b), h: eaves, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, yaw },
      6.95 - length(a, b) / 2
    )
    k.at(a[0], 0, a[1], yaw, () => {
      const edge = (i: number, top: number, windows?: Window[], finish?: string) =>
        wall(k, q[i], q[(i + 1) % 12], rect(length(q[i], q[(i + 1) % 12]), top), windows, finish)
      streetFront(k, step)
      // The notch beside Mill Road, then the two ends of the long range.
      edge(11, eaves, [
        [0.95, 1.3, 0.62, 1.25, 1],
        [2.2, 1.3, 0.62, 1.25, 1],
      ])
      edge(0, eaves, [[2, 1.3, 1.9, 1.25, 4]])
      for (const [i, x, w, lights] of [
        [1, 2.35, 1.2, 2],
        [7, 3.7, 1.1, 2],
      ]) {
        const wide = length(q[i], q[i + 1])
        wall(k, q[i], q[i + 1], pointed(wide), [[x, 1.2, w, 1.45, lights]])
        face(k, q[i], q[i + 1], () => {
          roundel(k, wide / 2, 4.35, 0.32, 'louvres', stone)
          ends(k, 0, wide)
        })
      }
      edge(2, eaves, [
        [1, 1.5, 0.7, 1.2, 1],
        [2.7, 1.5, 1.2, 1.2, 2],
      ])
      edge(3, 3.3, [[3.2, 1.5, 1.2, 1.2, 2]])
      edge(4, 3.3, [], stock)
      edge(5, 3.3, [[2.2, 1.5, 1.2, 1.2, 2]])
      edge(6, eaves, [[2.4, 1.5, 1.2, 1.2, 2]])
      edge(8, eaves, [[1.7, 1.3, 1.1, 1.25, 2]])
      edge(9, eaves)
      for (const [i, from, to] of [
        [11, 0, 2.85],
        [0, 0.05, 3.7],
        [8, 0.1, 3.5],
      ])
        face(k, q[i], q[(i + 1) % 12], () => frieze(k, from, to))
      face(k, q[4], q[5], (w) => k.box(w / 2, 3.35, -0.08, w, 0.1, 0.34, '#8d877b'))
      for (const i of [3, 5]) face(k, q[i], q[i + 1], (w) => k.box(w / 2, 3.35, -0.05, w, 0.12, 0.3, white))
      roofs(k, line(q[8], q[0]), line(q[7], q[2]))
      chimney(k)
    })
    return true
  },
}
export default model
