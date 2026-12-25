import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  arched,
  deck,
  flat,
  offset,
  onSite,
  plate,
  rect,
  sash,
  wall,
  type Opening,
} from '../regional/hillsVillas'
import { pitched, sheet, stack, walls } from '../regional/placeParts'
import type { BuildingDetail } from './types'
import { band } from './w40964578'

// The Emperor, 21 Hills Road. A mid Victorian corner pub, painted black by 2020.
// Seen in Geograph 7061629 (5 June 2021), 6800131 (7 April 2021), 6911142 (26 July 2021)
// and, in an older livery that shows the plaster shapes, 3769417 (5 October 2013).
// https://www.geograph.org.uk/photo/7061629
// https://www.geograph.org.uk/photo/6800131
// Heights: Environment Agency 1 m lidar. The map leaves out the rear wing, which was
// measured there. Its windows, the rear wall and the drawings on the panels are estimates.
const black = 'paintedStock:#343437',
  gloss = 'enamel:#26272b',
  white = '#efeee8',
  ink = '#2a2a2c',
  glass = 'glass:#3a4348',
  gault = 'stock:#fff4dc',
  slate = 'slate:#ced4dc',
  gilt = '#a89150'
const top = 7.6

/** A raised plaster band with its inner and outer edges. */
function relief(k: Kit, outer: Vec2[], inner: Vec2[], z: number, finish: string) {
  band(k, outer, inner, z, finish)
  for (const [line, s] of [
    [outer, 1],
    [inner, -1],
  ] as const)
    line.slice(1).forEach((b, i) => {
      const [p, q] = s > 0 ? [line[i], b] : [b, line[i]]
      sheet(
        k,
        [
          [...p, z],
          [...p, 0],
          [...q, 0],
          [...q, z],
        ],
        finish
      )
    })
}
/** Pen strokes on a panel. */
function strokes(k: Kit, x: number, y: number, z: number, lines: Vec2[][], width = 0.018, finish = ink) {
  for (const line of lines)
    line.slice(1).forEach(([u, v], i) => {
      const [p, q] = line[i],
        d = Math.hypot(u - p, v - q)
      k.at(x + (p + u) / 2, 0, z, 0, () =>
        k.box(0, y + (q + v) / 2, 0, d + width, width, 0.004, finish, 0, 0, Math.atan2(v - q, u - p))
      )
    })
}
const ring = (x: number, y: number, r: number, n = 8): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => [
    x + r * Math.cos((i / n) * 2 * Math.PI),
    y + r * Math.sin((i / n) * 2 * Math.PI),
  ])
const drawings: Vec2[][][] = [
  [
    ring(-0.13, 0.86, 0.06),
    [
      [-0.13, 0.8],
      [-0.13, 0.55],
      [-0.22, 0.36],
    ],
    [
      [-0.13, 0.55],
      [-0.02, 0.36],
    ],
    ring(0.14, 0.7, 0.06),
    [
      [0.14, 0.64],
      [0.14, 0.4],
      [0.24, 0.24],
    ],
    [
      [-0.25, 0.7],
      [0, 0.66],
      [0.25, 0.54],
    ],
  ],
  [
    [
      [-0.2, 0.3],
      [-0.2, 0.7],
      [0, 0.95],
      [0.2, 0.7],
      [0.2, 0.3],
      [-0.2, 0.3],
    ],
    ring(0, 0.62, 0.09),
    [
      [-0.12, 0.42],
      [0.12, 0.42],
    ],
  ],
  [
    ring(-0.15, 0.42, 0.12),
    ring(0.16, 0.42, 0.12),
    [
      [-0.15, 0.42],
      [0, 0.66],
      [0.16, 0.42],
    ],
    [
      [-0.02, 0.66],
      [-0.02, 0.86],
      [0.14, 0.72],
    ],
  ],
  [
    [
      [-0.27, 0.42],
      [0, 0.88],
      [0.27, 0.42],
      [-0.27, 0.42],
    ],
    [
      [-0.09, 0.73],
      [0, 0.66],
      [0.09, 0.73],
    ],
    [
      [-0.24, 0.32],
      [-0.08, 0.36],
      [0.08, 0.3],
      [0.24, 0.34],
    ],
  ],
  [
    ring(-0.12, 0.78, 0.1),
    [
      [-0.26, 0.5],
      [0, 0.6],
      [0.26, 0.46],
    ],
    [
      [-0.2, 0.3],
      [0.05, 0.4],
      [0.22, 0.28],
    ],
    ring(0.15, 0.7, 0.05),
  ],
]
/** White panel with a scalloped head and foot. */
function panel(k: Kit, x: number, i: number) {
  const y = 4.2,
    half: Vec2[] = [
      [0.1, 0],
      [0.3, 0],
      [0.31, 0.08],
      [0.375, 0.1],
      [0.375, 1.31],
      [0.31, 1.33],
      [0.3, 1.4],
      [0.13, 1.4],
      [0.08, 1.33],
    ]
  const outline: Vec2[] = [[0, 0.09], ...half, [0, 1.3], ...half.map(([u, v]): Vec2 => [-u, v]).reverse()]
  k.at(x, 0, 0, 0, () => {
    plate(
      k,
      outline.map(([u, v]): Vec2 => [u, y + v]),
      [],
      0.03,
      white
    )
    // A black heart hangs from the head.
    plate(
      k,
      [
        [0, y + 1.02],
        [0.13, y + 1.18],
        [0.12, y + 1.26],
        [0.04, y + 1.27],
        [0, y + 1.22],
        [-0.04, y + 1.27],
        [-0.12, y + 1.26],
        [-0.13, y + 1.18],
      ],
      [],
      0.042,
      ink
    )
  })
  strokes(k, x, y, 0.036, drawings[i])
}
/** Cornice round the front, the corner and the flank. X runs from 0. */
function cornice(k: Kit, w: number) {
  k.box(w / 2, 7.02, 0.04, w + 0.06, 0.06, 0.1, white)
  for (let i = 0, n = Math.round(w / 0.24); i < n; i++) {
    const x = ((i + 0.5) * w) / n
    flat(k, x - 0.06, x + 0.06, 7.14, 7.22, 0.012, '#8f9090')
  }
  k.box(w / 2, 7.36, 0.1, w + 0.14, 0.12, 0.24, white)
  k.box(w / 2, 7.5, 0.02, w + 0.14, 0.16, 0.5, gloss)
}
const light = (l: number, r: number): Opening => ({
  ring: rect((l + r) / 2, 0.95, r - l, 1.8),
  frame: white,
  rim: 0.05,
  deep: 0.12,
  lining: white,
  glass,
})
/** White boards round the windows of one group. */
const trim = (k: Kit, l: number, r: number, b = 0.95, t = 2.75) => {
  k.box((l + r) / 2, t + 0.04, 0.03, r - l + 0.16, 0.08, 0.08, white)
  k.box((l + r) / 2, b - 0.04, 0.05, r - l + 0.18, 0.08, 0.13, white)
  for (const x of [l - 0.04, r + 0.04]) k.box(x, (b + t) / 2, 0.03, 0.08, t - b, 0.08, white)
}
/** Black panelled door in a white frame with a light over it. */
function doorway(k: Kit, x: number, step: number, t: number) {
  const h = t - step
  k.box(x, step - 0.04, 0.12, 1.2, 0.12, 0.36, 'stone:#d8d4ca')
  for (const s of [-1, 1]) k.box(x + s * 0.54, step + h / 2, 0.03, 0.09, h, 0.1, white)
  for (const y of [t, step + 2.08]) k.box(x, y, 0.03, 1.17, 0.08, 0.1, white)
  for (const s of [-1, 1])
    for (const [b, d] of [
      [0.2, 0.62],
      [1, 0.86],
    ])
      k.box(x + s * 0.21, step + b + d / 2, -0.1, 0.32, d, 0.03, 'enamel:#3a3b40')
  k.box(x + 0.38, step + 1, -0.06, 0.05, 0.14, 0.06, 'metal:#b9a566')
  return {
    ring: rect(x, step, 1, h),
    rows: [2.08 / h],
    deep: 0.12,
    frame: gloss,
    glass: gloss,
    lining: white,
    bar: 0.06,
  }
}
const globe = (k: Kit, x: number) => {
  k.box(x, 2.92, 0.1, 0.05, 0.05, 0.2, ink)
  k.ball(x, 2.9, 0.26, 0.17, 0.17, 0.17, '#f4f2ea')
}

function front(k: Kit, w: number, base: number, step: number) {
  const groups: Vec2[][] = [
    [
      [0.6, 1.3],
      [1.42, 3.2],
      [3.32, 4],
    ],
    [[4.6, 6.6]],
    [
      [8.65, 11.25],
      [11.37, 12],
    ],
  ]
  const sashes = [2.55, 5.2, 7.85, 10.5]
  wall(k, [0, w, base, top], black, [
    ...groups.flat().map(([l, r]) => light(l, r)),
    doorway(k, 7.6, step, 2.75),
    ...sashes.map((x) => ({
      ...sash(x, 4, 1.1, 2, { panes: [1, 2] }),
      rim: 0.09,
      frame: white,
      lining: white,
      sill: white,
      glass: 'glass:#4a4f55',
    })),
  ])
  for (const group of groups) trim(k, group[0][0], group.at(-1)![1])
  k.box(w / 2, 3.4, 0.05, w, 0.8, 0.1, gloss)
  for (const y of [2.98, 3.84]) k.box(w / 2, y, 0.09, w + 0.04, 0.09, 0.2, gloss)
  k.sign(6.7, 3.4, 0.112, 3.6, 0.62, 'The Emperor', 'transparent', gilt, 0, {
    border: false,
    height: 0.8,
    font: '"Times New Roman",Georgia,serif',
    raised: true,
  })
  for (const x of [0.3, 6.88, 8.32, 12.05]) globe(k, x)
  for (const x of sashes) {
    relief(k, arched(x, 6, 1.7, 0.85).slice(2), arched(x, 6, 1.26, 0.63).slice(2), 0.08, white)
    band(k, arched(x, 6.06, 0.74, 0.37).slice(2), arched(x, 6.06, 0.64, 0.32).slice(2), 0.015, white)
    k.box(x, 6.08, 0.03, 0.74, 0.04, 0.03, white)
    k.box(x, 6.75, 0.07, 0.2, 0.36, 0.14, white)
  }
  const ends = [-0.85, ...sashes, w + 0.85]
  for (let i = 1; i < ends.length; i++) {
    const [l, r] = [ends[i - 1] + 0.83, ends[i] - 0.83]
    k.box((l + r) / 2, 6.03, 0.05, r - l, 0.1, 0.1, white)
  }
  ;[1.2, 3.88, 6.53, 9.18, 11.75].forEach((x, i) => panel(k, x, i))
  cornice(k, w)
  // Hanging sign on a scrolled bracket
  const x = 6.95
  k.rod(x, 6.3, 0, x, 6.3, 1.2, 0.025, ink, 6)
  k.rod(x, 5, 0.06, x, 6.75, 0.06, 0.025, ink, 6)
  k.at(x, 0, 0, Math.PI / 2, () => {
    const curl = Array.from({ length: 9 }, (_, i): Vec2 => {
      const a = (i / 8) * Math.PI
      return [-0.62 + 0.42 * Math.cos(a), 6.36 + 0.24 * Math.sin(a)]
    })
    strokes(k, 0, 0, 0, [curl], 0.03, gloss)
    k.box(-0.65, 5.55, 0, 0.9, 1.25, 0.06, gloss)
    for (const s of [-1, 1])
      k.at(-0.65, 0, s * 0.033, s > 0 ? 0 : Math.PI, () => {
        k.sign(0, 5.98, 0.002, 0.8, 0.2, 'The Emperor', '#1f2023', '#f0eee6', 0, { border: false, height: 0.7 })
        strokes(k, 0, 5.02, 0.004, drawings[2], 0.024, '#e9e7df')
      })
  })
}
/** Splayed corner with a door and a tall painted panel. */
function corner(k: Kit, w: number, base: number, step: number) {
  const x = w / 2,
    tall = (cut: number, d: number): Vec2[] => [
      [x - 0.55 + d + cut, 3.95 + d],
      [x + 0.55 - d - cut, 3.95 + d],
      [x + 0.55 - d, 3.95 + d + cut],
      [x + 0.55 - d, 6.65 - d - cut],
      [x + 0.55 - d - cut, 6.65 - d],
      [x - 0.55 + d + cut, 6.65 - d],
      [x - 0.55 + d, 6.65 - d - cut],
      [x - 0.55 + d, 3.95 + d + cut],
    ]
  wall(k, [0, w, base, top], black, [doorway(k, x, step, 2.75)])
  k.box(x, 3.4, 0.05, w, 0.8, 0.1, gloss)
  for (const y of [2.98, 3.84]) k.box(x, y, 0.09, w + 0.1, 0.09, 0.2, gloss)
  plate(k, tall(0.16, 0), [], 0.03, white)
  const [a, b] = [tall(0.14, 0.06), tall(0.13, 0.09)]
  band(k, [...a, a[0]], [...b, b[0]], 0.042, ink)
  plate(k, tall(0.13, 0.13), [], 0.042, '#c9cbce')
  // Gold points above and below a rider
  for (const s of [-1, 1])
    for (let i = -2; i < 3; i++) {
      const u = x + i * 0.17,
        y = 5.3 + s * (0.62 - Math.abs(i) * 0.08)
      const p: Vec2[] = [
        [u - 0.07, y],
        [u, y - 0.12],
        [u + 0.07, y],
        [u, y + 0.12],
      ]
      plate(k, p, [], 0.054, '#a98d3a')
    }
  strokes(k, x, 4.72, 0.056, drawings[2], 0.024)
  for (const y of [4.35, 6.2])
    strokes(
      k,
      x,
      y - 0.6,
      0.056,
      [
        ring(0, 0.6, 0.12),
        [
          [-0.3, 0.6],
          [0.3, 0.6],
        ],
      ],
      0.026
    )
  cornice(k, w)
}

const model: BuildingDetail = {
  id: 'w134805845',
  name: 'The Emperor',
  view: [801.9, 764, 816.5, 766.6, 3.6],
  wall: black,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 5) return false
    const level = foundationLevel(site)
    const step = (x: number) => (k.scope === 'building' ? 0 : k.ground(x, 0.4) - level + 0.04)
    walls(k, site, top, ({ w }, base, i) =>
      k.at(-w / 2, 0, 0, 0, () => {
        if (i === 4) return front(k, w, base, step(7.6))
        if (i === 3) return corner(k, w, base, step(w / 2))
        if (i === 0) return wall(k, [0, w, base, top], black)
        if (i === 1)
          return wall(k, [0, w, base, top - 0.3], black, [
            { ...sash(10.4, 4.1, 1, 1.7, { panes: [2, 2] }), frame: white },
            { ring: rect(9, step(9), 1, 2.1), glass: gloss, frame: ink, deep: 0.1 },
          ])
        // Flank along the lane
        wall(k, [0, w, base, top], black, [light(5.3, 6), light(6.12, 7.3)])
        trim(k, 5.3, 7.3)
        k.box(w - 1.4, 3.4, 0.05, 2.8, 0.8, 0.1, gloss)
        for (const y of [2.98, 3.84]) k.box(w - 1.4, y, 0.09, 2.84, 0.09, 0.2, gloss)
        k.box(2.2, 3.7, 0.06, 0.09, 7.2, 0.09, ink)
        cornice(k, w)
      })
    )
    deck(k, offset(site.points, -0.1), 6.95, 'matte:#5d5f60')
    // Rear wing along the pub garden
    onSite(k, [833.1, 753.6], [822.3, 762], () => {
      const w = 13.4,
        d = 5.84,
        foot = -0.5,
        eaves = 5.5
      const pane = { frame: white, sill: 'stone:#d5cbb9' }
      const y = step(9.6)
      wall(k, [0, w, foot, eaves], gault, [
        { ...sash(3.1, 3.4, 1, 1.5, { panes: [2, 2] }), ...pane },
        { ...sash(8.2, 3.4, 1, 1.5, { panes: [2, 2] }), ...pane },
        { ...sash(4, 0.9, 1.1, 1.5, { panes: [2, 2] }), ...pane },
        { ring: rect(9.6, y, 1, 2.1), glass: 'matte:#3c4348', frame: white, deep: 0.1 },
      ])
      k.at(0, 0, -d / 2, -Math.PI / 2, () => wall(k, [-d / 2, d / 2, foot, eaves], gault))
      k.at(w / 2, 0, -d, Math.PI, () => wall(k, [-w / 2, w / 2, foot, eaves], gault))
      k.at(w / 2, 0, -d / 2, 0, () => {
        pitched(k, { w: w / 2, d: d / 2, eaves, ridge: 6.6, finish: slate, wall: gault, over: 0.2 })
        stack(k, 2, 0.1, 6.2, 7.9, gault)
      })
    })
    return true
  },
}
export default model
