import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  arc,
  coping,
  downpipe,
  fan,
  finial,
  flat,
  inCollege,
  panel,
  ribbedStack,
  roof,
  sash,
  strip,
  tints,
  wall,
} from '../regional/hughesHall'
import type { P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Hughes Hall's first building, by W. M. Fawcett, 1894-5. Grade II, list entry 1126027.
// https://historicengland.org.uk/listing/the-list/list-entry/1126027
// Front and west side: Cambridge 2000, photograph of 11 August 2000.
// https://www.cambridge2000.com/cambridge2000/html/0008/P8112038.html
// Roofs, stacks, north block and later east part: aerial photograph, historic views
// from the cricket ground and the rear lawn, Feilden Fowles, Hughes Hall.
// https://www.feildenfowles.co.uk/projects/hughes-hall/
// Heights: Environment Agency 1 m lidar on the mapped outline. The plan is in metres
// from the west gable: u along the front and v behind it.
// Estimated: the rear and north openings, the four bays of the later part, stack
// details and the porch doors.
const { brick, arch, soot, terracotta, white, iron, lead } = tints
const dark = 'slate:#77584c',
  tile = 'slate:#cc8f76',
  buff = 'slate:#a08c7b',
  felt = 'matte:#5b5d5e',
  sooty = 'brick:#9a8a78'
const foot = -0.4,
  first = 4.1,
  second = 7.3,
  gutter = 8.72,
  parapet = 9.75
const front = { lights: 3, rows: 6, head: arch }

/** Half of a shaped gable from its foot to its crown, as offsets from the centre. */
type Shape = Vec2[]
const mirror = (x: number, half: Shape): Vec2[] => [
  ...half.map(([u, y]): Vec2 => [x + u, y]),
  ...half
    .slice(0, half.at(-1)![0] ? undefined : -1)
    .reverse()
    .map(([u, y]): Vec2 => [x - u, y]),
]
/** Brick face, moulded coping and closing top of a shaped gable that stands on the wall. */
function gable(k: Kit, x: number, base: number, half: Shape, depth: number, back = false, tint = brick) {
  const line = mirror(x, half),
    face = (c: number): Vec2[] => [
      [c, base],
      [c + half[0][0], base],
      ...mirror(c, half),
      [c - half[0][0], base],
    ]
  fan(k, face(x), 0.004, tint)
  if (back) k.at(x, 0, -depth, Math.PI, () => fan(k, face(0), 0, tint))
  coping(k, line, depth, terracotta, 0.12, back)
}

// The west gable has a rounded ear at each corner, a pier with a ball and a round head.
const westGable: Shape = [
  [3.1, 9.95],
  [3.02, 10.3],
  [2.78, 10.62],
  [2.45, 10.82],
  [2.15, 10.88],
  [2.15, 11.2],
  [1.86, 11.22],
  [1.52, 11.4],
  [1.26, 11.75],
  [1.14, 12.2],
  [0.98, 12.72],
  [0.6, 13.16],
  [0, 13.32],
]
const dormerGable: Shape = [
  [0.8, 9.8],
  [0.8, 9.92],
  [0.6, 10.02],
  [0.42, 10.3],
  [0.34, 10.6],
  [0.2, 10.78],
  [0, 10.84],
]
const towerGable: Shape = [
  [2.02, 13.72],
  [1.7, 13.78],
  [1.25, 14.05],
  [0.95, 14.5],
  [0.78, 14.95],
  [0.45, 15.28],
  [0, 15.38],
]
/** Round-headed gable over one of the two roofs at the end of the first building. */
const endGable = (w: number, y: number): Shape => [
  [w, y - 1.6],
  [w - 0.1, y - 1.25],
  [w - 0.5, y - 1.05],
  [w - 0.62, y - 0.85],
  [w * 0.5, y - 0.4],
  [w * 0.28, y - 0.08],
  [0, y],
]

/** Moulded string along a wall. */
const string = (k: Kit, x: number, X: number, y: number, tint = soot, h = 0.12, out = 0.08) =>
  k.box((x + X) / 2, y, out / 2, X - x, h, out, tint)

/** Terracotta balusters between a plinth and a rail. They are open to the front only. */
function balustrade(k: Kit, x: number, X: number, y: number, Y: number, z = -0.06) {
  k.box((x + X) / 2, y + 0.07, z, X - x, 0.14, 0.24, terracotta)
  k.box((x + X) / 2, Y - 0.07, z, X - x, 0.14, 0.26, terracotta)
  const n = Math.round((X - x) / 0.21),
    low = y + 0.14,
    high = Y - 0.14,
    belly = low + (high - low) * 0.36
  for (let i = 0; i < n; i++) {
    const c = x + ((i + 0.5) * (X - x)) / n
    const ring = (h: number, r: number): P3[] => [
      [c - r, h, z],
      [c, h, z + r],
      [c + r, h, z],
    ]
    const rings = [ring(low, 0.05), ring(belly, 0.088), ring(high, 0.04)]
    for (let j = 1; j < 3; j++) strip(k, rings[j - 1], rings[j], terracotta)
  }
}

/** Second-floor sash that rises through the gutter under its own small gable. */
function dormer(k: Kit, x: number) {
  gable(k, x, gutter - 0.3, dormerGable, 0.3)
  finial(k, x, 10.82, -0.12, 0.12)
  // Tiled roof and brick cheeks behind the gable, back to the main slope.
  for (const s of [-1, 1]) {
    const side: P3[] = [
        [x + s * 0.8, gutter + 0.1, 0],
        [x + s * 0.8, gutter + 0.1, -0.35],
        [x + s * 0.8, 9.8, -0.95],
        [x + s * 0.8, 9.8, 0],
      ],
      slope: P3[] = [
        [x + s * 0.8, 9.8, -0.28],
        [x + s * 0.8, 9.8, -0.95],
        [x, 10.6, -1.6],
        [x, 10.6, -0.28],
      ]
    const uv = side.map(([, y, z]): Vec2 => [-z, y])
    for (const [face, tint, map] of [
      [side, brick, uv],
      [slope, tile, slope.map(([, y, z]): Vec2 => [-z, y])],
    ] as const)
      for (const [b, c] of [
        [1, 2],
        [2, 3],
      ]) {
        const [p, q] = s > 0 ? [b, c] : [c, b]
        k.tri(face[0], face[p], face[q], tint, [map[0], map[p], map[q]])
      }
  }
}

/** Three-storey front between two ends, with a dormer over each bay. */
function range(k: Kit, w: number, bays: number[], ground: number[], pipes: [x: number, foot: number][]) {
  panel(k, 0, w, foot, gutter + 0.1, 0, brick)
  for (const x of ground) sash(k, x, 0.95, 1, 2.2, front)
  const stops = [0.02, ...bays.flatMap((x) => [x - 0.8, x + 0.8]), w - 0.02]
  for (const x of bays) {
    sash(k, x, first, 1, 2.2, front)
    k.at(0, 0, 0.004, 0, () => sash(k, x, second, 1, 2.2, front))
    dormer(k, x)
  }
  for (let i = 0; i < stops.length; i += 2) {
    const [a, b] = [stops[i], stops[i + 1]]
    if (b - a < 0.3) continue
    k.box((a + b) / 2, gutter, 0.12, b - a, 0.2, 0.26, '#3a3431')
    k.box((a + b) / 2, gutter - 0.2, 0.05, b - a, 0.2, 0.1, soot)
    balustrade(k, a, b, gutter + 0.1, parapet)
  }
  for (const [x, y] of pipes) downpipe(k, x, gutter - 0.2, y)
}

/** Single-storey canted bay with its terracotta-coped parapet. Points are in college metres. */
function bay(k: Kit, plan: Vec2[]) {
  plan.slice(1).forEach((b, i) => {
    const middle = i === 1
    wall(k, plan[i], b, (w) => {
      const c = w / 2
      panel(k, 0, w, foot, 3.42, 0, brick)
      // French window in front and tall sashes on the splays.
      const span = middle ? 2.2 : 1,
        n = middle ? 4 : 2
      k.box(c, 1.42, 0.03, span, 2.76, 0.06, white)
      for (let j = 0; j < n; j++) {
        const s = (span - 0.12) / n,
          x = c + (j - (n - 1) / 2) * s
        panel(k, x - s / 2 + 0.05, x + s / 2 - 0.05, 0.3, 1.95, 0.065, 'glass:#46525c')
        panel(k, x - s / 2 + 0.05, x + s / 2 - 0.05, 2.05, 2.7, 0.065, 'glass:#46525c')
      }
      if (!middle) k.box(c, 0.02, 0.05, span + 0.1, 0.1, 0.14, 'stone:#cfc5b4')
      string(k, -0.03, w + 0.03, 3.3, '#3a3431', 0.16, 0.16)
      string(k, 0, w, 3.12, soot, 0.2, 0.07)
      const peak = middle ? 0.75 : 0.5,
        line: Vec2[] = [
          [w, 3.95],
          [c + peak, 3.98],
          [c, 4.62],
          [c - peak, 3.98],
          [0, 3.95],
        ]
      const face: Vec2[] = [[c, 3.4], [w, 3.4], ...line, [0, 3.4]]
      fan(k, face, 0.006, sooty)
      // The gablets are symmetrical, so the same outline serves the back.
      k.at(w, 0, -0.22, Math.PI, () => fan(k, face, 0, sooty))
      coping(k, line, 0.24, terracotta, 0.17, true)
    })
  })
  roof(
    k,
    plan.map(([u, v]): P3 => [u, 3.6, v]),
    lead
  )
}

/** The hall wing, whose west side and gable face the forecourt. */
function westWing(k: Kit) {
  wall(k, [0, 0], [6.21, 0], (w) => {
    const c = 3.1
    panel(k, 0, w, foot, 9.91, 0, brick)
    gable(k, c, 9.9, westGable, 0.4)
    for (const s of [-1, 1]) {
      const x = c + s * 0.72
      sash(k, x, 6.08, 0.98, 4.05, { ...front, rows: 8 })
      sash(k, x, 1.76, 0.98, 2.75, front)
      finial(k, c + s * 2, 11.2, -0.15, 0.2)
      // Shallow corner piers.
      k.box(c + s * 2.76, 4.6, 0.03, 0.62, 8.4, 0.06, brick)
      k.box(c + s * 2.76, 8.9, 0.07, 0.74, 0.24, 0.14, soot)
    }
    finial(k, c, 13.32, -0.15, 0.2)
    string(k, 0.95, w - 0.95, 10.55, '#4b3a33', 0.2, 0.14)
    string(k, 0.62, w - 0.62, 6, soot, 0.12, 0.09)
    string(k, 0.62, w - 0.62, 1.68, arch, 0.1, 0.07)
    k.box(c, 11.75, 0.012, 0.24, 1, 0.02, '#2c2623')
    // Slate sundial between the two pairs of windows.
    k.box(c + 0.18, 5.42, 0.025, 0.46, 0.92, 0.05, '#4c5a72')
    for (const a of [-0.9, -0.55, -0.2, 0.2, 0.55, 0.9])
      k.box(
        c + 0.18 + 0.2 * Math.sin(a),
        5.72 - 0.36 * Math.cos(a),
        0.053,
        0.012,
        0.36,
        0.006,
        '#c9b98a',
        0,
        0,
        a
      )
    k.rod(c + 0.18, 5.76, 0.05, c + 0.18, 5.5, 0.26, 0.012, '#d9d4c6', 5)
    // Lantern at the west corner.
    k.box(0.36, 5.05, 0.18, 0.05, 0.05, 0.34, iron)
    k.box(0.36, 4.82, 0.3, 0.24, 0.36, 0.24, 'glass:#a9b3b0')
    k.box(0.36, 5.03, 0.3, 0.3, 0.06, 0.3, iron)
    k.box(0.36, 4.62, 0.3, 0.26, 0.05, 0.26, iron)
  })
  wall(k, [6.21, 0], [6.21, 1.9], (w) => {
    panel(k, 0, w, foot, 9.91, 0, brick)
    k.box(w / 2, 8.9, 0.07, w, 0.24, 0.14, soot)
    string(k, 0, w, 6)
    downpipe(k, 1.72, 9, 0)
  })
  // The west side runs from the north porch to the gable corner.
  wall(k, [0, 13.45], [0, 0], (w) => {
    panel(k, 0, w, foot, 9.05, 0, brick)
    const pairs: [x: number, up: number, tall: number][] = [
      [w - 3.05, 6.08, 2.2],
      [w - 6.95, 6.08, 2.2],
      [w - 11.7, first + 0.6, 2.05],
    ]
    for (const [x, up, tall] of pairs)
      for (const s of [-0.62, 0.62]) {
        sash(k, x + s, 1.76, 0.98, 2.75, front)
        sash(k, x + s, up, 0.98, tall, front)
      }
    string(k, 3.2, w - 0.62, 6, soot, 0.12, 0.09)
    string(k, 0.1, w - 0.62, 1.68, arch, 0.1, 0.07)
    k.box(w - 0.31, 4.6, 0.03, 0.62, 8.4, 0.06, brick)
    for (const x of [w - 1.15, w - 5, w - 9.1]) downpipe(k, x, 8.75, 0)
    // Lead gutter over a dark cornice, then balusters between brick piers.
    const top = w - 11.7
    const [a, b] = [top + 0.8, w + 0.16]
    k.box((a + b) / 2, 8.82, 0.12, b - a, 0.2, 0.24, '#3a3431')
    k.box((a + b) / 2, 8.96, 0.16, b - a, 0.06, 0.36, 'metal:#a9b4b6')
    const open = [w - 6.95, w - 3.05]
    for (const x of open) balustrade(k, x - 1.15, x + 1.15, 9.05, 10, -0.1)
    for (const [a, b] of [
      [0, top - 0.8],
      [top + 0.8, open[0] - 1.15],
      [open[0] + 1.15, open[1] - 1.15],
      [open[1] + 1.15, w],
    ]) {
      k.box((a + b) / 2, 9.5, -0.15, b - a, 1.02, 0.3, brick)
      k.box((a + b) / 2, 10.03, -0.15, b - a + 0.02, 0.1, 0.38, terracotta)
    }
    dormer(k, top)
    sash(k, top, second + 0.2, 1, 2, front)
  })
  // Gable wall and its stack above the level north roof.
  wall(k, [6.2, 14.7], [0.4, 14.7], (w) =>
    fan(
      k,
      [
        [0, 10],
        [w, 10],
        [3.1, 12.62],
      ],
      0,
      brick
    )
  )
  roof(
    k,
    [
      [0.3, 14.8, 9.1],
      [0.3, 0.3, 9.1],
      [3.1, 0.3, 12.6],
      [3.1, 14.8, 12.6],
    ].map(([u, v, y]): P3 => [u, y, v]),
    dark
  )
  roof(
    k,
    [
      [6.3, 0.3, 9.85],
      [6.3, 14.8, 9.85],
      [3.1, 14.8, 12.6],
      [3.1, 0.3, 12.6],
    ].map(([u, v, y]): P3 => [u, y, v]),
    dark
  )
  k.rod(3.1, 12.62, -0.3, 3.1, 12.62, -14.8, 0.1, terracotta, 6)
  ribbedStack(k, 4.7, 15.2, [2.2, 0.9], [10, 14.5], 5)
}

/** Level-roofed north block with the gabled roof behind the wing. */
function northBlock(k: Kit) {
  const top = 10.42,
    plain = { lights: 2, rows: 4 }
  const cap = (w: number) => k.box(w / 2, top, -0.12, w + 0.06, 0.12, 0.36, terracotta)
  wall(k, [12.6, 8.5], [12.7, 21.95], (w) => {
    panel(k, 0, w, foot, 9.9, 0, brick)
    fan(
      k,
      [
        [0, 9.9],
        [6.1, 9.9],
        [3.05, 12.42],
      ],
      0,
      brick
    )
    panel(k, 6.1, w, 9.9, top, 0, brick)
    k.at(6.1, 0, 0, 0, () => cap(w - 6.1))
    string(k, 0, w, 6.9)
    for (const x of [1.6, 4.5, 8, 11.4])
      for (const y of [0.95, first, second]) sash(k, x, y, 1, y === second ? 1.9 : 2.1, plain)
    downpipe(k, 6.3, 9.9, 0)
  })
  wall(k, [12.75, 21.93], [0.35, 21.99], (w) => {
    panel(k, 0, w, foot, top, 0, brick)
    cap(w)
    string(k, 0, w, 6.9)
    for (const x of [2.4, 7.2, 10.2]) for (const y of [first, second]) sash(k, x, y, 1, 1.9, plain)
    for (const x of [2.4, 10.2]) sash(k, x, 0.95, 1, 2, plain)
  })
  wall(k, [0.35, 21.99], [0.35, 15.9], (w) => {
    panel(k, 0, w, foot, top, 0, brick)
    cap(w)
    string(k, 0, w, 6.9)
    for (const x of [1.5, 2.75, 5.1]) sash(k, x, second, 0.95, 1.95, plain)
    for (const x of [2.1, 5.1]) sash(k, x, first, 0.95, 2, plain)
    sash(k, 1.6, 0.95, 0.95, 2, plain)
    door(k, 4.4, '#33473f')
    downpipe(k, 3.7, 9.8, 0)
  })
  wall(k, [0.35, 15.9], [0.3, 13.45], (w) => {
    panel(k, 0, w, 6.8, top, 0, brick)
    cap(w)
  })
  // Two-storey north porch with a lead roof.
  const box = 7.1
  wall(k, [0.35, 15.9], [-1.7, 15.9], (w) => panel(k, 0, w, foot, box, 0, brick))
  wall(k, [-1.7, 15.9], [-1.7, 13.42], (w) => {
    panel(k, 0, w, foot, box, 0, brick)
    sash(k, w / 2, 1.1, 1, 2.1, plain)
    sash(k, w / 2, first, 1, 2.1, plain)
    string(k, 0, w, 3.6)
  })
  wall(k, [-1.7, 13.42], [0.05, 13.42], (w) => {
    panel(k, 0, w, foot, box, 0, brick)
    door(k, w / 2, '#e9e5da')
    sash(k, w / 2, first, 0.75, 2, plain)
  })
  k.box(-0.68, box + 0.06, -14.66, 2.26, 0.16, 2.7, lead)
  flat(k, 0.3, 12.7, 14.6, 22, 10.12, felt)
  for (const [a, b, y] of [
    [8.5, 11.55, 1],
    [14.6, 11.55, -1],
  ]) {
    const eave: P3[] = [
        [3.2, 9.85, a - y * 0.1],
        [12.72, 9.85, a - y * 0.1],
      ],
      ridge: P3[] = [
        [12.72, 12.45, b],
        [3.2, 12.45, b],
      ]
    roof(k, y > 0 ? [...eave, ...ridge] : [eave[1], eave[0], ridge[1], ridge[0]], tile)
  }
  k.rod(3.2, 12.46, -11.55, 12.74, 12.46, -11.55, 0.09, terracotta, 6)
}

/** Boarded door with a light over it. */
function door(k: Kit, x: number, paint: string, w = 1.05) {
  k.box(x, 1.3, 0.03, w + 0.2, 2.66, 0.06, white)
  k.box(x, 1.08, 0.055, w, 2.1, 0.05, paint)
  k.box(x, 2.38, 0.06, w, 0.32, 0.02, 'glass:#46525c')
  k.box(x, 0.55, 0.086, w - 0.3, 0.66, 0.012, paint)
  k.box(x, 1.5, 0.084, w - 0.3, 0.88, 0.01, 'glass:#5b666c')
  k.box(x, 1.5, 0.092, 0.03, 0.88, 0.012, paint)
}

/** Four-storey entrance tower and its terracotta porch. */
function tower(k: Kit) {
  const [a, b, near, far] = [28.95, 33.02, 0.4, 11.82],
    top = 13.62
  wall(k, [a, near], [b, near], (w) => {
    const c = w / 2
    panel(k, 0, w, foot, 13.21, 0, brick)
    gable(k, c, 13.2, towerGable, 0.35, true)
    finial(k, c, 15.38, -0.14, 0.2)
    for (const s of [-1, 1]) finial(k, c + s * 1.86, 13.74, -0.14, 0.13)
    sash(k, c, 4.45, 1, 2, front)
    sash(k, c, second, 1, 2.2, front)
    sash(k, c, 10.75, 0.9, 1.9, front)
    for (const [y, h] of [
      [6.95, 0.14],
      [10.25, 0.2],
      [12.95, 0.24],
    ])
      string(k, -0.12, w + 0.12, y, '#59443b', h, 0.14)
  })
  // The sides stand clear of the roofs from the third storey up.
  for (const [p, q] of [
    [
      [a, far],
      [a, near],
    ],
    [
      [b, near],
      [b, far],
    ],
  ] as [Vec2, Vec2][])
    wall(k, p, q, (w) => {
      const edge = p[0] === a ? w - 1.5 : 0
      panel(k, edge, edge + 1.5, foot, 8.6, 0, brick)
      panel(k, 0, w, 8.6, top, 0, brick)
      k.box(w / 2, top, -0.14, w, 0.14, 0.4, terracotta)
      string(k, 0, w, 12.95, '#59443b', 0.24, 0.14)
      string(k, 0, w, 10.25, '#59443b', 0.2, 0.14)
      string(k, edge, edge + 1.5, 6.95, '#59443b', 0.14, 0.14)
    })
  wall(k, [b, far], [a, far], (w) => {
    panel(k, 0, w, foot, top, 0, brick)
    k.box(w / 2, top, -0.14, w + 0.4, 0.14, 0.4, terracotta)
    // The stair windows stand between the floors.
    for (const s of [-0.66, 0.66]) {
      sash(k, 2.05 + s, 3.35, 0.9, 1.95, { lights: 2, rows: 4 })
      sash(k, 2.05 + s, 6.95, 0.9, 2.55, { lights: 2, rows: 4 })
    }
    string(k, 0, w, 10.25)
    door(k, 0.9, '#d9d6cc', 0.95)
  })
  flat(k, a, b, near, far, 13.15, felt)
  // Broad ribbed stacks stand on both side walls.
  ribbedStack(k, a - 0.1, 4.1, [1, 2.9], [9, 15.7], 8)
  ribbedStack(k, a - 0.1, 8.3, [1, 2.2], [9, 15.5], 6)
  ribbedStack(k, b + 0.1, 4.4, [1, 2.2], [9, 15.5], 6)
  ribbedStack(k, b + 0.1, 8, [1, 2.2], [9, 15.5], 6)

  // Open porch with an arch in front and the doors on the tower wall.
  const [l, r, out] = [29.15, 32.85, -1],
    clay = 'brick:#c0917a',
    top2 = 3.42
  wall(k, [l, out], [r, out], (w) => {
    const c = w / 2,
      half = 0.8,
      spring = 1.85
    const opening = arc(c, spring, half, half, 8)
    panel(k, 0, c - half, foot, top2, 0, clay)
    panel(k, c + half, w, foot, top2, 0, clay)
    strip(
      k,
      opening.map(([x]): P3 => [x, top2, 0]),
      opening.map(([x, y]): P3 => [x, y, 0]),
      clay
    )
    const ring: Vec2[] = [[c + half, foot], ...opening, [c - half, foot]]
    strip(
      k,
      ring.map(([x, y]): P3 => [x, y, 0]),
      ring.map(([x, y]): P3 => [x, y, -0.35]),
      terracotta
    )
    // Moulded arch and side piers under a dark cornice.
    const outer = arc(c, spring, half + 0.2, half + 0.2, 8)
    strip(
      k,
      outer.map(([x, y]): P3 => [x, y, 0.03]),
      opening.map(([x, y]): P3 => [x, y, 0.03]),
      terracotta
    )
    for (const s of [-1, 1]) {
      k.box(c + s * (w / 2 - 0.27), 1.55, 0.05, 0.46, 3.7, 0.1, clay)
      k.box(c + s * (half + 0.14), spring, 0.05, 0.3, 0.12, 0.1, terracotta)
      finial(k, c + s * (w / 2 - 0.25), 4.35, -0.12, 0.14)
      k.box(c + s * (w / 2 - 0.25), 3.98, -0.12, 0.5, 0.74, 0.34, clay)
    }
    balustrade(k, 0.5, w - 0.5, 3.62, 4.2, -0.1)
    k.box(c, 3.52, 0.02, w + 0.24, 0.2, 0.32, '#59443b')
    k.box(c, 0.06, -0.7, 1.6, 0.16, 1.4, 'stone:#bdb3a2')
  })
  for (const [p, q] of [
    [
      [l, near],
      [l, out],
    ],
    [
      [r, out],
      [r, near],
    ],
  ] as [Vec2, Vec2][]) {
    wall(k, p, q, (w) => {
      panel(k, 0, w, foot, 4.2, 0, clay)
      k.box(w / 2, 3.52, 0.05, w, 0.2, 0.14, '#59443b')
      k.box(w / 2, 4.22, -0.1, w, 0.1, 0.3, terracotta)
    })
    wall(k, q, p, (w) => panel(k, 0, w, foot, top2, 0.35, soot))
  }
  flat(k, l, r, out, near, 3.62, lead)
  wall(k, [l + 0.3, near], [r - 0.3, near], (w) => {
    k.box(w / 2, 1.35, 0.03, 1.9, 2.6, 0.06, '#3b2c22')
    for (const s of [-1, 1]) {
      k.box(w / 2 + s * 0.46, 1.2, 0.08, 0.86, 2.1, 0.05, '#4d3727')
      k.box(w / 2 + s * 0.46, 1.72, 0.108, 0.56, 0.72, 0.01, 'glass:#5b666c')
      k.box(w / 2 + s * 0.46, 0.75, 0.11, 0.56, 0.7, 0.014, '#5b4230')
      k.box(w / 2 + s * 0.09, 1.2, 0.13, 0.05, 0.22, 0.05, 'metal:#b79f63')
    }
  })
}

/** Rear wall of a double roof with dormers in its eaves. X runs from the east. */
function rear(k: Kit, w: number, bays: number[]) {
  panel(k, 0, w, foot, 8.75, 0, brick)
  string(k, 0, w, 6.9)
  const plain = { lights: 2, rows: 4 }
  for (const x of bays) {
    sash(k, x, 0.9, 1.05, 2.2, plain)
    sash(k, x, first, 1.05, 2.2, plain)
    // White dormers with level lead tops break the eaves.
    sash(k, x, second, 1.05, 1.95, plain)
    k.box(x, 9.02, -0.66, 1.34, 0.7, 1.3, white)
    k.box(x, 9.42, -0.6, 1.62, 0.1, 1.6, lead)
  }
  for (let i = 0; i <= bays.length; i++) {
    const a = i ? bays[i - 1] + 0.7 : 0,
      b = i < bays.length ? bays[i] - 0.7 : w
    k.box((a + b) / 2, 8.68, 0.2, b - a, 0.12, 0.14, iron)
  }
  downpipe(k, (bays[0] + bays[1]) / 2, 8.6, 0)
}

/** The two parallel roofs between two ends, with a lead valley. */
function doubleRoof(k: Kit, u: number, U: number, back: number) {
  const left = Math.min(u, back)
  roof(
    k,
    [
      [u, 8.9, 2.15],
      [U, 8.9, 2.15],
      [U, 11.5, 4],
      [u, 11.5, 4],
    ],
    tile
  )
  roof(
    k,
    [
      [U, 9.85, 5.35],
      [u, 9.85, 5.35],
      [u, 11.5, 4],
      [U, 11.5, 4],
    ],
    tile
  )
  roof(
    k,
    [
      [back, 9.85, 6.7],
      [U, 9.85, 6.7],
      [U, 11.5, 8.8],
      [back, 11.5, 8.8],
    ],
    tile
  )
  roof(
    k,
    [
      [U, 8.62, 12.1],
      [back, 8.62, 12.1],
      [back, 11.5, 8.8],
      [U, 11.5, 8.8],
    ],
    tile
  )
  flat(k, left, U, 5.3, 8.6, 9.88, lead)
  k.rod(u, 11.51, -4, U, 11.51, -4, 0.09, terracotta, 6)
  k.rod(back, 11.51, -8.8, U, 11.51, -8.8, 0.09, terracotta, 6)
}

/** Plainer east part behind a flat parapet, with a recessed joint to the first building. */
function eastPart(k: Kit) {
  const top = 10.35,
    later = { lights: 2, rows: 6, head: arch },
    red = 'brick:#bba38c'
  wall(k, [41.6, 1.8], [41.6, 2.5], (w) => panel(k, 0, w, foot, 9.9, 0, brick))
  wall(k, [41.6, 2.5], [45.2, 2.5], (w) => {
    panel(k, 0, w, foot, 10, 0, brick)
    k.box(w / 2, 9.96, 0.06, w, 0.14, 0.2, '#3a3431')
    for (const y of [1.2, first, second]) sash(k, 1.9, y, 0.95, 2.1, front)
    downpipe(k, 0.5, 9.8, 0.2)
  })
  wall(k, [45.2, 2.5], [45.2, 1.79], (w) => panel(k, 0, w, foot, top, 0, red))
  wall(k, [45.2, 1.79], [63.2, 1.79], (w) => {
    panel(k, 0, w, foot, top, 0, red)
    k.box(w / 2, top, -0.12, w + 0.06, 0.12, 0.36, 'stone:#c0b19c')
    const bays = [2.5, 6.7, 10.9, 15.1]
    bays.forEach((x, i) => {
      if (i < 3) sash(k, x, 1.3, 1, 2.1, later)
      sash(k, x, first + 0.1, 1, 2.1, later)
      sash(k, x, second, 1, 2.1, later)
      // A low gablet over each bay breaks the parapet.
      const line: Vec2[] = [
        [x + 0.7, top + 0.03],
        [x, top + 0.55],
        [x - 0.7, top + 0.03],
      ]
      fan(k, line, 0.004, red)
      coping(k, line, 0.24, terracotta, 0.09, true)
    })
    for (const x of [0.4, 4.6, 8.8, 13]) downpipe(k, x, 9.8, i0(x))
  })
  // East end above the seminar rooms, with the end of the front roof.
  wall(k, [63.2, 1.79], [63.2, 9.8], (w) => {
    panel(k, 0, w, 2.6, 10, 0, red)
    fan(
      k,
      [
        [0, 10],
        [4.1, 10],
        [2.2, 11.62],
        [0, 10.35],
      ],
      0,
      red
    )
    const line: Vec2[] = [
      [4.2, 9.98],
      [2.2, 11.66],
      [0, 10.3],
    ]
    coping(k, line, 0.12, '#e6e0d2', 0.16)
    for (const x of [2, 5.8]) {
      sash(k, x, first + 0.1, 1, 2.1, { rows: 4 })
      sash(k, x, second, 1, 2.1, { rows: 4 })
    }
  })
  const plain = { rows: 4 }
  wall(k, [63.2, 9.8], [51.5, 9.8], (w) => {
    panel(k, 0, w, 3.9, 10, 0, red)
    for (const x of [2, 5.8, 9.6]) for (const y of [first + 0.35, second]) sash(k, x, y, 1.05, 1.9, plain)
  })
  wall(k, [51.5, 9.8], [51.5, 12.45], (w) => panel(k, 0, w, 3.9, 10, 0, red))
  // Single-storey strip with a wide white window.
  wall(k, [63.34, 12.48], [51.5, 12.45], (w) => {
    panel(k, 0, w, foot, 4.1, 0, red)
    k.box(w / 2, 4.12, -0.1, w + 0.06, 0.12, 0.36, 'stone:#c0b19c')
    k.box(4.4, 2.4, 0.02, 4.6, 1.75, 0.05, white)
    for (let i = 0; i < 7; i++) {
      const x = 4.4 + (i - 3) * 0.645
      panel(k, x - 0.28, x + 0.28, 1.6, 2.6, 0.05, 'glass:#46525c')
      panel(k, x - 0.28, x + 0.28, 2.68, 3.2, 0.05, 'glass:#46525c')
    }
    k.box(4.4, 1.48, 0.05, 4.7, 0.09, 0.14, 'stone:#cfc5b4')
    sash(k, 9.4, 1.5, 0.9, 1.7, plain)
  })
  wall(k, [63.3, 9.75], [63.34, 12.48], (w) => panel(k, 0, w, 2.6, 4.1, 0, red))
  flat(k, 51.5, 63.3, 9.8, 12.48, 4.02, felt)
  wall(k, [51.5, 12.45], [48.05, 12.44], (w) => {
    panel(k, 0, w, foot, 10, 0, red)
    for (const y of [1.4, first + 0.35, second]) sash(k, w / 2, y, 1.05, 2, plain)
  })
  wall(k, [48.05, 12.44], [48.05, 11.22], (w) => panel(k, 0, w, foot, 10, 0, red))
  wall(k, [48.05, 11.22], [45.2, 11.22], (w) => {
    panel(k, 0, w, foot, 10, 0, red)
    for (const y of [1.4, first + 0.35, second]) sash(k, w / 2, y, 0.8, 1.9, plain)
  })
  wall(k, [45.2, 11.22], [45.2, 8.64], (w) => panel(k, 0, w, foot, 10, 0, red))
  // Glazed garden door in the rear recess.
  wall(k, [45.2, 8.64], [41.55, 8.62], (w) => {
    panel(k, 0, w, foot, 10, 0, brick)
    for (const y of [first + 0.35, second]) sash(k, w / 2, y, 1.05, 2, plain)
    k.box(w / 2, 1.72, 0.03, 1.7, 2.5, 0.06, white)
    for (const s of [-1, 1]) {
      panel(k, w / 2 + s * 0.4 - 0.31, w / 2 + s * 0.4 + 0.31, 0.68, 2.4, 0.065, 'glass:#4d5a62')
      k.box(w / 2 + s * 0.09, 1.55, 0.09, 0.03, 0.3, 0.05, 'metal:#a9adad')
    }
    panel(k, w / 2 - 0.71, w / 2 + 0.71, 2.52, 2.87, 0.065, 'glass:#4d5a62')
  })
  for (const [u, U, V] of [
    [41.6, 45.2, 8.64],
    [45.2, 48.05, 11.22],
    [48.05, 51.5, 12.45],
    [51.5, 63.2, 9.8],
  ])
    flat(k, u, U, 2, V, 9.94, felt)
  for (const [y, v, y2, v2, s] of [
    [9.9, 2, 11.5, 4, 1],
    [9.9, 5.8, 11.5, 4, -1],
  ]) {
    const eave: P3[] = [
        [41.6, y, v],
        [63.2, y, v],
      ],
      ridge: P3[] = [
        [63.2, y2, v2],
        [41.6, y2, v2],
      ]
    roof(k, s > 0 ? [...eave, ...ridge] : [eave[1], eave[0], ridge[1], ridge[0]], buff)
  }
  k.rod(41.6, 11.51, -4, 63.2, 11.51, -4, 0.09, 'stone:#a08d78', 6)
}
/** Foot of a pipe on the rising ground of the later part. */
const i0 = (x: number) => 0.15 + 0.02 * x

const model: BuildingDetail = {
  id: 'w135921496',
  name: 'Margaret Wileman Building, Hughes Hall',
  aliases: ['Hughes Hall'],
  view: [1053, 371, 1066, 361, 5],
  wall: brick,
  roof: tile,
  eaves: gutter,
  roofRise: 0,
  mass(k: Kit, site: Feature) {
    if (site.points.length !== 32) return false
    inCollege(k, () => {
      westWing(k)
      northBlock(k)
      wall(k, [6.21, 1.85], [28.95, 1.85], (w) =>
        range(
          k,
          w,
          [1.4, 5.2, 9, 12.8, 16.6, 20.4].map((x) => x + 0.05),
          [1.45, 11.7, 20.7],
          [
            [3.35, 0],
            [7.1, 3.9],
            [10.95, 0],
            [14.75, 3.9],
            [18.35, 3.9],
          ]
        )
      )
      bay(k, [
        [11.02, 1.85],
        [11.94, 0.15],
        [14.94, 0.2],
        [16.32, 1.85],
      ])
      bay(k, [
        [19.51, 1.85],
        [20.24, 0.2],
        [23.79, 0.18],
        [24.89, 1.85],
      ])
      tower(k)
      wall(k, [33.02, 1.8], [41.6, 1.8], (w) =>
        range(
          k,
          w,
          [1.5, 4.3, 7.1],
          [1.5, 4.3, 7.1],
          [
            [2.9, 0.1],
            [5.7, 0.1],
          ]
        )
      )
      doubleRoof(k, 4.4, 28.95, 17.5)
      doubleRoof(k, 33.02, 41.5, 33.02)
      wall(k, [41.6, 11.84], [33.02, 11.84], (w) => rear(k, w, [1.5, 4.4, 7.2]))
      wall(k, [28.95, 11.82], [17.5, 11.81], (w) => rear(k, w, [1.5, 4.4, 7.3, 10]))
      wall(k, [17.5, 11.81], [17.5, 6.6], (w) => {
        panel(k, 0, 3.3, foot, 8.7, 0, brick)
        fan(
          k,
          [
            [0, 8.7],
            [3.3, 8.7],
            [w, 9.8],
            [3, 11.46],
          ],
          0,
          brick
        )
      })
      wall(k, [17.54, 8.52], [12.55, 8.48], (w) => {
        panel(k, 0, w, foot, 10, 0, brick)
        k.box(w / 2, 10, -0.05, w, 0.12, 0.3, terracotta)
        for (const x of [1.3, 3.6])
          for (const y of [0.9, first, second]) sash(k, x, y, 0.9, 2, { lights: 2, rows: 4 })
        string(k, 0, w, 6.9)
      })
      // Shaped gables end both roofs of the first building.
      wall(k, [41.6, 1.85], [41.6, 11.84], () => {
        gable(k, 2.15, 9.7, endGable(2.1, 12.5), 0.35, true)
        gable(k, 6.95, 9.7, endGable(2.9, 12.6), 0.35, true)
      })
      wall(k, [41.55, 8.62], [41.6, 11.84], (w) => panel(k, 0, w, foot, 11, 0, brick))
      eastPart(k)
      // Stacks on the roofs west and east of the tower.
      ribbedStack(k, 7, 4.5, [0.95, 2.2], [9.4, 13.6], 5)
      ribbedStack(k, 13.6, 6.2, [0.95, 1.8], [9.4, 13.4], 4)
      ribbedStack(k, 21.2, 6.2, [0.95, 1.8], [9.4, 13.5], 4)
      ribbedStack(k, 40.6, 5.9, [0.95, 1.7], [9.4, 13.4], 4)
    })
    return true
  },
}
export default model
