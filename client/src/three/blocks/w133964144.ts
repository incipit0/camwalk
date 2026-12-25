import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { beam, plane } from '../regional/conduitShell'
import { black, gable, leanTo, patch } from '../regional/geldartParts'
import { along, sheet, walls, type P3 } from '../regional/placeParts'
import { pierced } from '../regional/stEdmundsHomes'
import type { BuildingDetail } from './types'

// The Earl of Beaconsfield, 133 Mill Road, at the corner of Great Eastern Street.
// Outline: OpenStreetMap. Eaves, ridge and slope: Environment Agency lidar, December 2019.
// Fronts, joinery and figure: photographs by N Chadwick, 3 March and 28 July 2023,
//   https://www.geograph.org.uk/photo/7639977 and /photo/7872628
// Roof, dormers and stacks: Keith Edkins, 28 February 2008, /photo/707413, and
//   JThomas, 15 October 2015, /photo/4701857
// Paint and boards in January 2025: Hugh Venables, /photo/7960366
// Use and name: Food Standards Agency rating, 11 May 2026.
// Estimated: heights of openings, stack tops, the lean-to, the yard and the rear.
const brick = 'brick:#8f8a90',
  burnt = 'brick:#756f75',
  white = 'paintedStock:#e6e5de',
  tar = 'matte:#232426',
  tiles = 'slate:#a8968d',
  hip = 'slate:#c7b6a8',
  timber = 'matte:#33291f',
  ivory = '#dedbcf',
  board = 'matte:#1c2529',
  gilt = '#d9bd79',
  lead = 'metal:#7c8080',
  pane = 'glass:#333c45'
const eaves = 6.35,
  slope = 1.11,
  over = 0.35,
  drop = eaves - slope * over,
  /** Where the brick begins. A fascia hides this joint towards the junction. */
  joint = 2.95

type Pane = { x: number; sill: number; w: number; h: number; lights: number; post: string }
/** Leaded casements side by side. */
function leaded(k: Kit, { x, sill, w, h, lights, post }: Pane, z = -0.1) {
  const y = sill + h / 2,
    bay = w / lights
  k.box(x, y, z, w, h, 0.02, pane)
  for (let i = 0; i <= lights; i++)
    k.box(x + i * bay - w / 2, y, z + 0.045, i % lights ? 0.1 : 0.05, h, 0.08, post)
  for (const s of [-1, 1]) k.box(x, y + s * (h / 2 - 0.025), z + 0.04, w, 0.05, 0.07, post)
  for (let i = 0; i < lights; i++) {
    const u = x + (i + 0.5) * bay - w / 2
    for (const v of [-1, 1]) k.box(u + v * bay * 0.15, y, z + 0.016, 0.014, h - 0.1, 0.012, lead)
    for (let j = 1; j < 5; j++) k.box(u, sill + (j * h) / 5, z + 0.016, bay - 0.1, 0.014, 0.012, lead)
  }
}
/** Part of a wall with its openings set back. */
function part(k: Kit, [l, r]: Vec2, [b, t]: Vec2, finish: string, holes: Pane[], deep = 0.12) {
  const mid = (l + r) / 2
  k.at(mid, 0, 0, 0, () =>
    pierced(
      k,
      r - l,
      b,
      () => t,
      holes.map((o) => ({ ...o, x: o.x - mid, y: o.sill + o.h / 2 })),
      finish,
      deep
    )
  )
  for (const hole of holes) if (hole.lights) leaded(k, hole, 0.02 - deep)
}
type Span = [x: number, sill: number, w: number]
/** Sills of the ground floor, then sills and upright bricks for the brick storey. */
function dress(k: Kit, ground: Span[], first: Span[]) {
  for (const [x, sill, w] of ground) k.box(x, sill - 0.05, 0.03, w + 0.16, 0.1, 0.18, ivory)
  for (const [x, sill, w] of first) {
    const [l, r, b, t] = [x - w / 2 - 0.05, x + w / 2 + 0.05, sill + 1.22, sill + 1.44]
    const [p, q]: Vec2[] = [
      [0, l],
      [0.22, r],
    ]
    k.tri([l, b, 0.006], [r, b, 0.006], [r, t, 0.006], burnt, [p, [0, r], q])
    k.tri([l, b, 0.006], [r, t, 0.006], [l, t, 0.006], burnt, [p, q, [0.22, l]])
    k.box(x, sill - 0.04, 0.02, w + 0.1, 0.08, 0.14, burnt)
  }
}
/** Black plinth between openings. */
function tarred(k: Kit, base: number, runs: Vec2[]) {
  for (const [l, r] of runs) k.box((l + r) / 2, (base + 0.62) / 2, 0.012, r - l, 0.62 - base, 0.05, tar)
}
const text = {
  font: 'Georgia,serif',
  weight: 600,
  height: 0.6,
  border: false,
  raised: true,
  pixelsPerMetre: 180,
}
/** Dark fascia with a thin gold line under its cornice. */
function fascia(k: Kit, l: number, r: number, words: string, wide: number) {
  const x = (l + r) / 2
  k.box(x, 3.22, 0.09, r - l, 0.66, 0.18, board)
  k.box(x, 3.6, 0.13, r - l + 0.06, 0.1, 0.3, black)
  for (const y of [2.95, 3.5]) k.box(x, y, 0.184, r - l - 0.1, 0.018, 0.008, gilt)
  k.sign(x, 3.22, 0.187, wide, 0.48, words, '#1c2529', gilt, 0, text)
}
/** Painted board on the wall, with its text left out. */
function notice(k: Kit, x: number, y: number, w: number, h: number, tint = '#2a3031') {
  k.box(x, y, 0.03, w, h, 0.05, black)
  k.box(x, y, 0.058, w - 0.08, h - 0.08, 0.008, tint)
}

/** Benjamin Disraeli, Earl of Beaconsfield, in painted wood above the corner. */
function disraeli(k: Kit) {
  const coat = '#2b4672',
    skin = '#c99a82',
    hair = '#1d1a19',
    hat = '#22352f'
  k.box(0, 3.84, 0.3, 1.05, 0.14, 0.56, '#232826')
  k.box(0, 3.98, 0.27, 0.86, 0.16, 0.44, '#232826')
  k.cyl(0, 4.38, 0.26, 0.31, 0.25, 0.78, coat, 9)
  k.ball(0, 4.74, 0.25, 0.44, 0.17, 0.22, coat)
  // Shirt front and collar between the lapels
  k.box(0.02, 4.62, 0.46, 0.17, 0.42, 0.08, '#e9e6dc', -0.22)
  k.box(0.02, 4.86, 0.36, 0.24, 0.1, 0.2, '#e9e6dc')
  for (const s of [-1, 1]) k.box(0.02 + s * 0.14, 4.6, 0.47, 0.1, 0.46, 0.06, '#223a61', -0.22, 0, s * 0.22)
  // One hand on the hip. The other elbow leans out over the papers.
  k.rod(-0.4, 4.72, 0.26, -0.56, 4.32, 0.34, 0.1, coat, 7)
  k.rod(-0.56, 4.32, 0.34, -0.3, 4.14, 0.5, 0.085, coat, 7)
  k.rod(0.4, 4.74, 0.26, 0.62, 4.44, 0.38, 0.1, coat, 7)
  k.rod(0.62, 4.44, 0.38, 0.24, 4.32, 0.56, 0.085, coat, 7)
  k.ball(-0.25, 4.12, 0.52, 0.09, 0.06, 0.07, skin)
  k.ball(0.18, 4.31, 0.58, 0.09, 0.06, 0.07, skin)
  for (let i = 0; i < 4; i++)
    k.box(0.12 + i * 0.05, 4.12 + i * 0.035, 0.56, 0.44, 0.02, 0.2, '#ece9e0', 0.3, 0, 0.18 + i * 0.16)
  k.ball(0.02, 5.08, 0.3, 0.13, 0.19, 0.16, skin)
  k.ball(0, 5.12, 0.24, 0.18, 0.18, 0.16, hair)
  k.box(0.02, 5.06, 0.47, 0.045, 0.11, 0.06, skin)
  k.cyl(0.01, 5.26, 0.28, 0.27, 0.27, 0.035, hat, 12)
  k.cyl(0.01, 5.43, 0.28, 0.175, 0.19, 0.32, hat, 12)
}

/** Painted portrait on a board, hung square to the front. */
function hangingSign(k: Kit, x: number) {
  k.rod(x, 5.62, 0, x, 5.62, 1.02, 0.025, black, 6)
  k.rod(x, 5.95, 0, x, 5.64, 0.75, 0.016, black, 5)
  for (const z of [0.34, 0.9]) k.rod(x, 5.62, z, x, 5.42, z, 0.012, black, 4)
  k.box(x, 4.95, 0.62, 0.06, 0.96, 0.7, black)
  for (const s of [-1, 1])
    k.at(x + s * 0.032, 4.95, 0.62, (s * Math.PI) / 2, () => {
      k.box(0, 0.05, 0, 0.58, 0.74, 0.008, '#3c2320')
      k.box(0, -0.2, 0.005, 0.4, 0.24, 0.008, '#17181b')
      k.cyl(0, 0.08, 0.006, 0.1, 0.1, 0.008, '#c79b80', 10, Math.PI / 2)
      k.box(0, 0.2, 0.01, 0.2, 0.09, 0.008, '#1b1717')
      k.box(0, -0.05, 0.01, 0.08, 0.08, 0.008, '#dcd8cc')
    })
}

/** Dormer on the slope over the current wall, with a hipped lid and deep eaves. */
function dormer(k: Kit) {
  const front = -0.66,
    low = 8.12,
    high = 8.72
  const depth = (y: number) => -(y - eaves) / slope
  k.box(0, 7.62, front - 0.05, 1.5, 1.06, 0.1, ivory)
  leaded(k, { x: 0, sill: 7.24, w: 1.24, h: 0.82, lights: 2, post: ivory }, front + 0.01)
  k.box(0, 7.16, front + 0.05, 1.6, 0.1, 0.2, ivory)
  for (const s of [-1, 1]) {
    const cheek: P3[] = [
      [s * 0.75, 7.02, front],
      [s * 0.75, low, depth(low)],
      [s * 0.75, low, front],
    ]
    sheet(k, s > 0 ? cheek : cheek.reverse(), tiles)
    const side: P3[] = [
      [s * 1.1, low - 0.04, depth(low)],
      [s * 1.1, low - 0.04, front + 0.36],
      [0, high, front - 0.44],
      [0, high, depth(high)],
    ]
    plane(k, side, tiles)
    k.rod(s * 1.1, low - 0.02, front + 0.36, 0, high + 0.02, front - 0.44, 0.06, hip, 5)
    k.box(s * 1.09, low - 0.09, (depth(low) + front + 0.36) / 2, 0.05, 0.1, front + 0.36 - depth(low), timber)
  }
  plane(
    k,
    [
      [-1.1, low - 0.04, front + 0.36],
      [1.1, low - 0.04, front + 0.36],
      [0, high, front - 0.44],
    ],
    tiles
  )
  k.box(0, low - 0.09, front + 0.35, 2.2, 0.1, 0.05, timber)
  plane(
    k,
    [
      [-1.1, low - 0.1, depth(low)],
      [1.1, low - 0.1, depth(low)],
      [1.1, low - 0.1, front + 0.36],
      [-1.1, low - 0.1, front + 0.36],
    ],
    timber,
    true
  )
  k.rod(0, high + 0.01, front - 0.44, 0, high + 0.01, depth(high), 0.07, hip, 5)
}

/** Stack with upright brick ribs under oversailing courses. */
function ribbed(k: Kit, w: number, d: number, from: number, top: number) {
  k.box(0, (from + top) / 2, 0, w, top - from, d, burnt)
  for (const [wide, turn, out] of [
    [w, 0, d],
    [d, Math.PI / 2, w],
  ]) {
    const n = Math.round(wide / 0.34)
    k.at(0, 0, 0, turn, () => {
      for (let i = 0; i < n; i++)
        k.box(
          ((i + 0.5) / n - 0.5) * wide,
          (from + top) / 2 - 0.12,
          0,
          0.13,
          top - from - 0.4,
          out + 0.12,
          brick
        )
    })
  }
  for (const [y, out] of [
    [0.3, 0.14],
    [0.18, 0.24],
    [0.06, 0.34],
  ])
    k.box(0, top - y, 0, w + out, 0.12, d + out, y === 0.18 ? burnt : brick)
}

/** Roof edge seen from below: boarding, gutter and soffit. X runs left to right from outdoors. */
function eave(k: Kit, a: Vec2, b: Vec2) {
  const w = length(a, b)
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    k.box(0, drop - 0.07, -0.03, w, 0.17, 0.05, timber)
    k.box(0, drop - 0.01, 0.05, w + 0.06, 0.1, 0.12, black)
    plane(
      k,
      [
        [-w / 2, drop - 0.1, 0],
        [w / 2, drop - 0.1, 0],
        [w / 2, drop - 0.1, -over - 0.05],
        [-w / 2, drop - 0.1, -over - 0.05],
      ],
      timber,
      true
    )
  })
}

/** Mill Road front, from the chamfer to No. 135. */
function millRoad(k: Kit, w: number, base: number) {
  const l = -w / 2,
    door = 1.85
  part(k, [l, 1.1], [base, joint], white, [{ x: -0.9, sill: 1.25, w: 2.2, h: 1.35, lights: 4, post: ivory }])
  part(
    k,
    [1.1, w / 2],
    [base, joint],
    white,
    [{ x: door, sill: 0.2, w: 1.15, h: 2.45, lights: 0, post: '' }],
    0.6
  )
  part(k, [l, w / 2], [joint, eaves], brick, [
    { x: -0.75, sill: 4.3, w: 1.7, h: 1.22, lights: 3, post: timber },
    { x: 1.75, sill: 4.3, w: 1.1, h: 1.22, lights: 2, post: timber },
  ])
  dress(
    k,
    [[-0.9, 1.25, 2.2]],
    [
      [-0.75, 4.3, 1.7],
      [1.75, 4.3, 1.1],
    ]
  )
  tarred(k, base, [
    [l, door - 0.6],
    [door + 0.6, w / 2],
  ])
  // Deep doorway with panelled leaves at the back
  k.box(door, 1.42, -0.58, 1.15, 2.46, 0.05, '#15171a')
  for (const s of [-1, 1]) {
    k.box(door + s * 0.27, 1.3, -0.54, 0.48, 2.2, 0.05, '#22262a')
    k.box(door + s * 0.27, 1.75, -0.51, 0.3, 0.8, 0.02, pane)
    k.box(door + s * 0.615, 1.42, 0.02, 0.09, 2.5, 0.12, tar)
  }
  k.box(door, 2.72, 0.02, 1.32, 0.14, 0.12, tar)
  k.box(door, 0.1, -0.2, 1.3, 0.22, 0.86, 'stone:#a9a297')
  fascia(k, l - 0.04, w / 2, 'EARL of BEACONSFIELD', 4.5)
  notice(k, -2.45, 1.9, 0.5, 0.72, '#ddd9cc')
  notice(k, 0.68, 1.85, 0.62, 1.3)
  hangingSign(k, 0.42)
  // Lantern beside the door
  k.box(2.68, 2.72, 0.16, 0.05, 0.05, 0.32, black)
  k.cyl(2.68, 2.46, 0.3, 0.13, 0.08, 0.34, '#d9d2b4', 6)
  k.cyl(2.68, 2.68, 0.3, 0.03, 0.16, 0.12, black, 6)
  // Satellite dishes at the corner
  for (const [y, r] of [
    [5.1, 0.36],
    [4.3, 0.3],
  ]) {
    k.box(l + 0.22, y - 0.05, 0.12, 0.05, 0.05, 0.24, '#5d6163')
    k.at(l + 0.22, y, 0.3, -0.35, () => k.cyl(0, 0, 0, r, r * 0.8, 0.07, 'matte:#4a4e51', 12, 1.35))
  }
}
/** The corner cut off at the junction, with the figure. */
function chamfer(k: Kit, w: number, base: number) {
  part(k, [-w / 2, w / 2], [base, joint], white, [
    { x: 0, sill: 1.25, w: 1.15, h: 1.35, lights: 2, post: ivory },
  ])
  part(k, [-w / 2, w / 2], [joint, eaves], brick, [])
  dress(k, [[0, 1.25, 1.15]], [])
  tarred(k, base, [[-w / 2, w / 2]])
  fascia(k, -w / 2 - 0.04, w / 2 + 0.04, 'No 133', 1.3)
  disraeli(k)
}
/** Great Eastern Street front, with the yard at its left end. */
function sideStreet(k: Kit, w: number, base: number) {
  const r = w / 2
  const first: Pane[] = [
    { x: -3.6, sill: 4.3, w: 1, h: 1.22, lights: 2, post: timber },
    { x: 2.2, sill: 4.3, w: 0.55, h: 1.22, lights: 1, post: timber },
    { x: 4.75, sill: 4.3, w: 1.1, h: 1.22, lights: 2, post: timber },
  ]
  part(k, [-r, r], [base, joint], white, [
    { x: -3.9, sill: 0.05, w: 0.95, h: 2.2, lights: 0, post: '' },
    { x: -2.5, sill: 0.05, w: 0.95, h: 2.2, lights: 0, post: '' },
    { x: -1.2, sill: 1.85, w: 0.5, h: 0.65, lights: 1, post: ivory },
    { x: 4.75, sill: 1.2, w: 1.1, h: 1.35, lights: 2, post: ivory },
  ])
  part(k, [-r, r], [joint, eaves], brick, first)
  dress(
    k,
    [
      [-1.2, 1.85, 0.5],
      [4.75, 1.2, 1.1],
    ],
    first.map(({ x, sill, w: wide }) => [x, sill, wide])
  )
  tarred(k, base, [
    [-r, -4.4],
    [-3.4, -3],
    [-2, r],
  ])
  for (const x of [-3.9, -2.5]) {
    k.box(x, 1.15, -0.09, 0.95, 2.2, 0.04, '#17191b')
    for (const y of [0.65, 1.65]) k.box(x, y, -0.06, 0.66, 0.75, 0.03, '#25292c')
    k.box(x, 0, 0.02, 1.05, 0.12, 0.3, 'stone:#a9a297')
  }
  fascia(k, r - 5.7, r + 0.04, 'EARL of BEACONSFIELD', 4.3)
  notice(k, 2.1, 1.8, 0.95, 1.6)
  k.box(3.45, 4.42, 0.02, 1.35, 0.22, 0.04, '#e7e4da')
  k.sign(3.45, 4.42, 0.046, 1.3, 0.18, 'GREAT EASTERN STREET', '#e7e4da', '#23262a', 0, {
    ...text,
    raised: false,
  })
  for (const [x, foot] of [
    [r - 0.2, 0.2],
    [-1.75, 0],
  ])
    k.box(x, (foot + drop) / 2, 0.07, 0.09, drop - foot, 0.09, black)
}

const model: BuildingDetail = {
  id: 'w133964144',
  name: 'The Earl of Beaconsfield',
  aliases: ['Earl of Beaconsfield', '133 Mill Road'],
  view: [1674, 634, 1690, 618, 4.5],
  wall: brick,
  roof: tiles,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 7) return false
    const [A, B, , , , F, G] = site.points
    walls(k, site, eaves, ({ w }, base, i) => {
      if (i === 0) return millRoad(k, w, base)
      if (i === 5) return sideStreet(k, w, base)
      if (i === 6) return chamfer(k, w, base)
      const rear: Pane[] = i === 3 ? [{ x: 0.6, sill: 4.3, w: 1.1, h: 1.22, lights: 2, post: timber }] : []
      part(k, [-w / 2, w / 2], [base, eaves], brick, rear)
      if (i !== 1) return
      // Open gable over No. 135 with a brick kerb up each rake
      const top = eaves + (slope * w) / 2
      gable(k, w / 2, eaves, top, brick)
      for (const s of [-1, 1]) {
        beam(k, [s * (w / 2 + 0.3), drop + 0.12, -0.13], [0, top + 0.12, -0.13], 0.24, 0.3, brick)
        k.box(s * (w / 2 + 0.16), drop - 0.02, -0.13, 0.34, 0.3, 0.3, brick)
      }
    })

    // S runs along Mill Road and T along Great Eastern Street, from the corner that the chamfer cuts off.
    const u: Vec2 = [(B[0] - A[0]) / length(A, B), (B[1] - A[1]) / length(A, B)],
      v: Vec2 = [(F[0] - G[0]) / length(F, G), (F[1] - G[1]) / length(F, G)]
    const cut = ((A[0] - G[0]) * v[1] - (A[1] - G[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0])
    const at = (s: number, t: number): Vec2 => [
      A[0] + (s - cut) * u[0] + t * v[0],
      A[1] + (s - cut) * u[1] + t * v[1],
    ]
    const roof = (corners: P3[], finish = tiles) =>
      plane(
        k,
        corners.map(([s, t, y]): P3 => {
          const [x, z] = at(s, t)
          return [x, y, z]
        }),
        finish
      )
    // Widths of the two ranges and their far ends
    const [S, M] = [6.2, 5.88],
      [T, R] = [13.9, 7.8],
      [s, m] = [S / 2, M / 2],
      ridge = eaves + slope * s,
      lower = eaves + slope * m,
      // The chamfer cuts both eaves. Its narrow slope climbs to the top of the hip.
      [p, q] = [1.96, 1.43]
    const top: P3 = [s, s, ridge],
      meet: P3 = [S - m, m, lower],
      far: P3 = [s, T - s, ridge],
      out = S + over
    roof([[p, -over, drop], [R, -over, drop], [R, m, lower], meet, top])
    roof([[-over, T + over, drop], [-over, q, drop], top, far])
    roof([[-over, q, drop], [p, -over, drop], top])
    roof([[out, T + over, drop], [-over, T + over, drop], far])
    roof([[out, M + over, drop], [out, T + over, drop], far, top, meet])
    roof([[R, M + over, drop], [out, M + over, drop], meet, [R, m, lower]])
    const roll = ([s, t, y]: P3, [S, T, Y]: P3, finish = hip) => {
      const [a, b] = [at(s, t), at(S, T)]
      k.rod(a[0], y + 0.03, a[1], b[0], Y + 0.03, b[1], 0.085, finish, 6)
    }
    roll([p, -over, drop], top)
    roll([-over, q, drop], top)
    roll([-over, T + over, drop], far)
    roll([out, T + over, drop], far)
    roll(top, far)
    roll(meet, [R, m, lower])
    for (const [a, b] of [
      [at(p, -over), at(R + 0.14, -over)],
      [at(-over, q), at(p, -over)],
      [at(-over, T + over), at(-over, q)],
      [at(out, T + over), at(-over, T + over)],
      [at(out, M + over), at(out, T + over)],
      [at(R + 0.14, M + over), at(out, M + over)],
    ])
      eave(k, a, b)
    const facing = (s: number, t: number, yaw: number, paint: () => void) => {
      const [x, z] = at(s, t)
      k.at(x, 0, z, yaw, paint)
    }
    facing(4.4, 0, yawOf(A, B), () => dormer(k))
    facing(0, 6.3, yawOf(F, G), () => dormer(k))
    facing(5.1, m + 0.75, yawOf(A, B), () => ribbed(k, 1.3, 0.95, 8.4, 11.3))
    facing(s, 7.3, yawOf(F, G), () => ribbed(k, 1.5, 0.85, 9.2, 11.35))

    if (k.scope !== 'district') return true
    // Tiled lean-to at the north end, then the yard wall with its gate.
    const [W, D] = [6.15, 2.2]
    facing(W / 2, 14 + D, yawOf(B, A), () => {
      leanTo(k, [-W / 2 - 0.12, W / 2 + 0.12], [-D, 0.2], [4.5, 3.5], 'slate:#c08a72', white)
      patch(k, [-W / 2, W / 2], [-0.4, 3.5], white)
    })
    for (const [x, turn] of [
      [0, yawOf(F, G)],
      [W, yawOf(G, F)],
    ])
      facing(x, 14 + D / 2, turn, () => {
        patch(k, [-D / 2, D / 2], [-0.4, 3.5], white)
        k.box(0, 0.12, 0.012, D, 1, 0.05, tar)
        // Triangle under the slope. Its high side is against the building.
        const h: P3[] = [
          [-D / 2, 3.5, 0],
          [D / 2, 3.5, 0],
          [x ? -D / 2 : D / 2, 4.5, 0],
        ]
        k.tri(h[0], h[1], h[2], white)
      })
    const gate = [17.3, 18.4]
    const line = (from: number, to: number): Vec2[] => [from, to].map((t) => at((-0.73 * (t - 16.2)) / 8.14, t))
    for (const [from, to] of [
      [16.2, gate[0]],
      [gate[1], 24.34],
    ])
      along(k, line(to, from), 2.6, (size) => {
        k.box(0, 1, 0, size + 0.01, 2.3, 0.24, white)
        k.box(0, 0.12, 0.012, size + 0.01, 0.7, 0.25, tar)
        k.box(0, 2.18, 0, size + 0.01, 0.08, 0.32, 'stone:#b9b1a3')
      })
    along(k, line(gate[1], gate[0]), 9, (size) => {
      for (const x of [-1, 0, 1]) k.box((x * (size - 0.06)) / 2, 1.05, 0, 0.05, 2, 0.05, black)
      for (const y of [0.15, 1, 1.95]) k.box(0, y, 0, size - 0.1, 0.05, 0.03, black)
      for (let i = 1; i < 10; i++) k.box((i / 10 - 0.5) * size, 1.05, 0, 0.02, 1.8, 0.02, black)
    })
    along(k, line(22.4, 19.6), 9, (size) => notice(k, 0, 1.4, size, 1.1))
    return true
  },
}
export default model
