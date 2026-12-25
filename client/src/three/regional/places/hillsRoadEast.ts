import type { Feature, Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import {
  arched,
  bar,
  black,
  chamfered,
  chimney,
  deck,
  flat,
  gravel,
  gutter,
  hipped,
  iron,
  onSite,
  opening,
  pier,
  pipe,
  plan as rectangle,
  plate,
  railings,
  rect,
  sash,
  shutters,
  sides,
  wall,
  white,
  type Opening,
} from '../hillsVillas'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import {
  boardFence,
  cycleStand,
  gardenWall,
  hedge,
  pave,
  pitched,
  sheet,
  shrub,
  walls,
  type P3,
} from '../placeParts'
import { length, yawOf } from '../../streetPlan'
import {
  cars,
  face,
  felbrigge,
  beechwood,
  frame,
  glisson,
  hills,
  lanes,
  mouth,
  yard,
} from './plans/hillsRoadEast'

// East side of Hills Road from Glisson Road to Highsett. Photographs on Geograph:
// 4293405, December 2014 (No. 35), 7836280, July 2023 (2 Glisson Road), 7967580,
// January 2025 (No. 37), 974280, September 2008 (No. 39), 6430607, 2018, and
// 3769438 and 5032581 (No. 41). Roof heights: Environment Agency 1 m lidar, 2022.
// No. 41 has two window bays and no door towards the road in all three views.
// Estimated: rear and side windows, everything behind the houses, floor levels,
// planting, the cars and the exact positions of gates, bins and signs.
const kerb = 'stone:#b9b5ab',
  yellow = 'stock:#ffe79a',
  blue = 'stock:#7d8796',
  old = 'stock:#f2ead6'

/** Two finishes over a mouth of the road: a dashed or solid line in map coordinates. */
function line(k: Kit, a: Vec2, b: Vec2, w: number, dash = Infinity, gap = 0, tint = 'marking:#e6e4dc') {
  const d = length(a, b)
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    for (let s = 0; s < d - 0.05; s += dash + gap) {
      const run = Math.min(dash, d - s)
      k.box(s + run / 2, 0.003, 0, run, 0.006, w, tint)
    }
  })
}

// No. 35. Red-brown brick with maroon windows in bands, cut at their corners.
const maroon = '#7d2b38',
  russet = 'brick:#adbfda'
const strip = (l: number, r: number, y: number, h: number, cuts = [0, 0, 0, 0]): Opening => ({
  ring: chamfered((l + r) / 2, y, r - l, h, cuts),
  cols: Array.from(
    { length: Math.max(1, Math.round((r - l) / 0.72)) - 1 },
    (_, i) => (i + 1) / Math.max(1, Math.round((r - l) / 0.72))
  ),
  frame: maroon,
  glass: 'glass:#5d6f78',
  bar: 0.06,
  rim: 0.07,
  deep: 0.14,
  sill: '#4d3b38',
})
function number35(k: Kit, site: Feature) {
  const eaves = 10.5,
    levels = [0.95, 4.7, 8.35]
  walls(k, site, eaves, ({ w }, base, i) =>
    k.at(-w / 2, 0, 0, 0, () => {
      const at = [
        // Yard and car park sides: single windows.
        () => levels.flatMap((y) => [2.4, 6.2, 10.4, 14.6].map((x) => strip(x - 0.6, x + 0.6, y, 1.5))),
        () => levels.slice(1).flatMap((y) => [3, 8, 12.6].map((x) => strip(x - 0.6, x + 0.6, y, 1.5))),
        // Glisson Road, from the car park to the corner.
        () => [
          strip(0.15, 1.3, levels[0], 1.55),
          strip(2, 6.2, levels[0], 1.55),
          strip(8, 9.3, levels[0], 1.55),
          strip(10.8, 16.1, levels[0], 1.55, [0.8, 0, 0, 0]),
          ...[0.7, 2.5, 4.15, 5.75, 11.2, 12.6, 13.9].map((x) => strip(x - 0.45, x + 0.45, levels[1], 1.6)),
          strip(8, 9.3, levels[1], 1.6),
          strip(15.1, 16.1, levels[1], 1.6),
          strip(0.15, 2.4, levels[2], 1.6, [0, 0.8, 0, 0]),
          strip(3.4, 4.8, levels[2], 1.6),
          strip(5.7, 11.2, levels[2], 1.6, [0.8, 0.8, 0, 0]),
          strip(12.1, 13.3, levels[2], 1.6),
          strip(14, 16.1, levels[2], 1.6, [0.8, 0, 0, 0]),
        ],
        // The splayed corner is glass on every floor.
        () => levels.slice(1).map((y) => strip(0.1, w - 0.1, y, 1.6)),
        () => [
          strip(0.1, 3.6, levels[0], 1.55, [0, 0.8, 0, 0]),
          strip(5.6, 6.7, levels[0], 1.55),
          strip(7.9, 12.2, levels[0], 1.55),
          strip(0.1, 1, levels[1], 1.6),
          ...[2.2, 3.45, 4.7, 5.95, 8.6, 9.85, 11.1].map((x) => strip(x - 0.45, x + 0.45, levels[1], 1.6)),
          strip(0.1, 1.5, levels[2], 1.6, [0, 0.8, 0, 0]),
          strip(2.9, 4.1, levels[2], 1.6),
          strip(5.2, 9.2, levels[2], 1.6, [0.8, 0.8, 0, 0]),
          strip(10.3, 11.5, levels[2], 1.6),
        ],
      ][i]
      const openings = at()
      if (i === 3) {
        openings.push({
          ...strip(0.12, w - 0.12, base + 0.12, 2.5 - base),
          cols: [0.2, 0.5, 0.8],
          rows: [0.8],
          deep: 0.7,
        })
      }
      wall(k, [0, w, base, eaves], russet, openings)
      for (const y of [3.35, 7]) k.box(w / 2, y, 0.02, w, 0.12, 0.05, 'brick:#8796a8')
      if (i === 2) for (const x of [6.95, 10]) pipe(k, x, base, eaves - 0.3)
      if (i === 4) for (const x of [4.9, 7.4]) pipe(k, x, base, eaves - 0.3)
      if (i === 3) {
        k.box(w / 2, 2.78, 0.35, w + 0.1, 0.22, 0.7, black)
        k.sign(w / 2, 3.95, 0.03, 1.5, 0.8, '35', '#6b4a40', '#f1eee6', 0, {
          border: false,
          height: 0.72,
          weight: 500,
          font: 'Arial,sans-serif',
        })
      }
      // Small brick gables break the eaves.
      for (const x of i === 4 ? [3.5, 10.9] : i === 2 ? [12.7] : []) gablet(k, x, eaves)
    })
  )
  hipped(k, site.points, {
    eaves,
    top: 12.7,
    run: 3.9,
    over: 0.6,
    finish: 'slate:#9b9494',
    trim: '#3f3532',
    lead: 'metal:#6d6866',
  })
}
function gablet(k: Kit, x: number, eaves: number) {
  const w = 1.05,
    peak = eaves + 1.35,
    front = 0.72,
    back = -2.6
  k.at(0, 0, front - 0.06, 0, () =>
    plate(
      k,
      [
        [x - w, eaves - 0.35],
        [x + w, eaves - 0.35],
        [x + w, eaves],
        [x, peak - 0.06],
        [x - w, eaves],
      ],
      [],
      0,
      russet
    )
  )
  for (const s of [-1, 1]) {
    const edge = x + s * (w + 0.12),
      low = eaves - 0.12
    const p: P3[] = [
      [edge, low, front + 0.08],
      [x, peak + 0.05, front + 0.08],
      [x, peak + 0.05, back],
      [edge, low, -0.3],
    ]
    sheet(k, s > 0 ? p.reverse() : p, 'slate:#9b9494')
    k.rod(edge, low - 0.05, front + 0.06, x, peak, front + 0.06, 0.06, maroon, 4)
  }
}

// 2 Glisson Road. Only the strip beside its neighbour is built. The rest of the
// mapped outline is a car park.
const cream = 'paintedStock:#ead9b8',
  steel = '#7d8387',
  slate = 'slate:#d2d4d4'
function cornerShop(k: Kit, site: Feature) {
  const [, , c, d] = site.points
  onSite(k, c, d, () => {
    const deep = 9.6,
      far = 17.6
    k.at(0, 0, -0.15, 0, () => {
      wall(
        k,
        [
          [0, -0.4],
          [6, -0.4],
          [6, 6.8],
          [3.05, 9.55],
          [0, 6.8],
        ],
        cream,
        [
          {
            ring: rect(3.3, 0.25, 4, 2.35),
            frame: steel,
            glass: 'glass:#42525b',
            cols: [0.26, 0.52, 0.78],
            rows: [0.34, 0.67],
            bar: 0.07,
            deep: 0.16,
            lining: steel,
          },
          { ring: rect(0.7, 0, 0.9, 2.15), frame: steel, glass: '#8d9396', deep: 0.14 },
          { ...sash(0.7, 3.9, 0.75, 1.75), ring: arched(0.7, 3.9, 0.75, 1.75), cols: [], rows: [0.5] },
          ...[2.7, 3.4].map((x): Opening => ({ ring: arched(x, 6.9, 0.52, 1.15), cols: [], rows: [0.5] })),
        ]
      )
      k.box(3.3, 2.88, 0.09, 4.3, 0.5, 0.18, 'enamel:#8a9094')
      oriel(k, 3.1, 3.35)
      // Dog-tooth courses climb both slopes of the gable.
      for (const s of [-1, 1])
        for (let i = 0; i < 10; i++) {
          const t = (i + 0.4) / 10.4
          k.box(3.05 + s * 2.95 * (1 - t), 6.62 + 2.75 * t, 0.05, 0.13, 0.16, 0.12, cream)
        }
      pipe(k, 1.18, -0.2, 6.7)
    })
    // Main roof, then the lower range behind it. Both ridges run back from the street.
    k.at(3, 0, -(0.15 + deep / 2), Math.PI / 2, () => {
      const half = (deep - 0.3) / 2
      slopes(k, half, 3, 6.8, 9.6, 0.32)
      sheet(
        k,
        [
          [-half, 6.8, 3],
          [-half, 6.8, -3],
          [-half, 9.6, 0],
        ].reverse() as P3[],
        cream
      )
    })
    k.at(2.75, 0, -(deep + far) / 2, Math.PI / 2, () => slopes(k, (far - deep) / 2, 2.75, 5.5, 8.3, 0.2))
    const rear = (far - deep) / 2
    k.at(6, 0, -(0.15 + deep) / 2, Math.PI / 2, () => {
      const half = (deep - 0.15) / 2
      wall(k, [-half, half, -0.4, 6.8], cream, [{ ...sash(-3, 3.9, 0.9, 1.7), cols: [], rows: [0.5] }])
      for (const x of [-1.2, 1.9, 4.2]) pipe(k, x, -0.2, 6.4)
      k.box(-1.6, 3.1, 0.16, 0.3, 0.4, 0.28, '#ded8c9')
    })
    k.at(5.5, 0, -(deep + far) / 2, Math.PI / 2, () =>
      wall(k, [-rear, rear, -0.4, 5.5], cream, [
        ...[-0.9, 0.9, 2.7].map((x) => ({ ...sash(x, 3.2, 0.8, 1.1), cols: [0.5], rows: [] })),
        { ring: rect(-2.7, 2.95, 0.85, 2), frame: steel, glass: '#8d9396' },
        ...[-0.6, 1.8].map((x) => ({ ...sash(x, 0.95, 1, 1.2), cols: [0.5], rows: [] })),
      ])
    )
    // Rear gable, and the blank side one metre from the neighbour.
    k.at(2.75, 0, -far, Math.PI, () =>
      wall(
        k,
        [
          [-2.75, -0.4],
          [2.75, -0.4],
          [2.75, 5.5],
          [0, 8.3],
          [-2.75, 5.5],
        ],
        cream
      )
    )
    k.at(0, 0, -(0.15 + deep) / 2, -Math.PI / 2, () =>
      flat(k, -(deep - 0.15) / 2, (deep - 0.15) / 2, -0.4, 6.8, 0, cream)
    )
    k.at(0, 0, -(deep + far) / 2, -Math.PI / 2, () => flat(k, -rear, rear, -0.4, 5.5, 0, cream))
    spiral(k, 6.9, -deep - 0.7, 2.95)
  })
}
/** Two roof slopes with their ridge along X, without gables. */
function slopes(k: Kit, w: number, d: number, eaves: number, ridge: number, over: number) {
  const drop = eaves - ((ridge - eaves) / d) * over
  for (const s of [-1, 1]) {
    const p: P3[] = [
      [-w - 0.12, drop, s * (d + over)],
      [w + 0.12, drop, s * (d + over)],
      [w + 0.12, ridge, 0],
      [-w - 0.12, ridge, 0],
    ]
    sheet(k, s > 0 ? p : [p[1], p[0], p[3], p[2]], slate)
    k.box(0, drop - 0.02, s * (d + over), 2 * w + 0.24, 0.1, 0.12, gutter)
  }
  k.rod(-w - 0.12, ridge + 0.02, 0, w + 0.12, ridge + 0.02, 0, 0.08, slate, 6)
}
/** Canted oriel in white timber under a lead roof. */
function oriel(k: Kit, x: number, y: number) {
  const line: Vec2[] = [
    [x - 1.15, 0],
    [x - 0.75, 0.6],
    [x + 0.75, 0.6],
    [x + 1.15, 0],
  ]
  const lights = [1, 3, 1]
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      w = length(a, b)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      flat(k, -w / 2, w / 2, y - 0.35, y + 2.05, 0, white)
      const n = lights[i],
        step = (w - 0.1) / n
      for (let j = 0; j < n; j++) {
        const u = -w / 2 + 0.05 + (j + 0.5) * step
        for (const [b, t] of [
          [0.12, 0.98],
          [1.04, 1.9],
        ])
          flat(k, u - step / 2 + 0.05, u + step / 2 - 0.05, y + b, y + t, 0.012, 'glass:#3d4a54')
      }
    })
  })
  // Lead roof, hipped back to the wall.
  const eave: P3[] = [
      [x - 1.27, y + 2.05, 0],
      [x - 0.8, y + 2.05, 0.7],
      [x + 0.8, y + 2.05, 0.7],
      [x + 1.27, y + 2.05, 0],
    ],
    head: P3[] = [
      [x - 0.6, y + 2.62, 0],
      [x + 0.6, y + 2.62, 0],
    ],
    lead = 'metal:#6a6f74'
  sheet(k, [eave[0], eave[1], head[0]], lead)
  sheet(k, [eave[1], eave[2], head[1], head[0]], lead)
  sheet(k, [eave[2], eave[3], head[1]], lead)
  deck(
    k,
    [
      [x - 1.15, 0],
      [x - 0.75, 0.6],
      [x + 0.75, 0.6],
      [x + 1.15, 0],
    ],
    y - 0.35,
    white,
    true
  )
}
/** Outside spiral stair in black steel up to a landing. */
function spiral(k: Kit, x: number, z: number, height: number) {
  k.cyl(x, height / 2 + 0.4, z, 0.06, 0.06, height + 1, iron, 8)
  const n = 14
  for (let i = 0; i < n; i++) {
    const a = 1.2 + (i * Math.PI * 1.7) / n,
      y = ((i + 1) * height) / n
    k.box(x + Math.sin(a) * 0.42, y - 0.02, z + Math.cos(a) * 0.42, 0.24, 0.04, 0.8, iron, 0, a)
    k.rod(
      x + Math.sin(a) * 0.8,
      y,
      z + Math.cos(a) * 0.8,
      x + Math.sin(a) * 0.8,
      y + 0.95,
      z + Math.cos(a) * 0.8,
      0.013,
      iron,
      3
    )
  }
  k.box(x - 0.85, height - 0.03, z - 0.7, 1.3, 0.06, 1.1, iron)
}

// No. 37. Painted brick under dark slates: a cross wing at the yard, then a long range.
const painted = 'paintedStock:#69727b',
  dark = '#3c4247',
  charcoal = 'slate:#a29f9e'
const office = (x: number, y: number, w = 1.2, h = 1.3, glass?: string): Opening => ({
  ring: rect(x, y, w, h),
  cols: w > 1 ? [0.5] : [],
  frame: dark,
  bar: 0.05,
  deep: 0.13,
  sill: 'stone:#8a8f92',
  ...(glass && { glass }),
})
function number37(k: Kit, site: Feature) {
  const [a, b] = site.points,
    eaves = 9.2,
    deep = 12.65,
    long = 36.8
  const storeys = [1, 4.2, 7.2]
  const row = (from: number, to: number, levels = storeys) => {
    const n = Math.round((to - from) / 3.1)
    return levels.flatMap((y) =>
      Array.from({ length: n }, (_, i) => office(from + ((i + 0.5) * (to - from)) / n, y))
    )
  }
  onSite(k, a, b, () => {
    sides(k, [0, long], [-deep, 0], (w, side) =>
      k.at(-w / 2, 0, 0, 0, () => {
        if (side === 'front') {
          wall(k, [0, 19.5, -0.4, eaves], painted, row(1, 19))
          wall(k, [27.5, w, -0.4, eaves], painted, row(28, 36.2))
        }
        if (side === 'right') wall(k, [0, w, -0.4, eaves], painted, row(1.5, w - 1.5, storeys.slice(1)))
        if (side === 'back') wall(k, [0, w, -0.4, eaves], painted, row(1, w - 1))
        if (side === 'left') yardFront(k, w, eaves)
      })
    )
    // A single storey fills the notch on the south side.
    k.at(23.5, 0, -3.5, 0, () =>
      wall(
        k,
        [-4, 4, 3.2, 10.75],
        painted,
        [-2.4, 0, 2.4].flatMap((x) => [office(x, 4.2), office(x, 7.4)])
      )
    )
    for (const [x, turn] of [
      [19.5, 1],
      [27.5, -1],
    ])
      k.at(x, 0, -1.75, (turn * Math.PI) / 2, () =>
        plate(
          k,
          turn > 0
            ? [
                [-1.75, 3.2],
                [1.75, 3.2],
                [1.75, 10.75],
                [-1.75, eaves],
              ]
            : [
                [-1.75, 3.2],
                [1.75, 3.2],
                [1.75, eaves],
                [-1.75, 10.75],
              ],
          [],
          0,
          painted
        )
      )
    k.at(23.5, 0, -0.6, 0, () =>
      wall(
        k,
        [-4, 4, -0.4, 3.35],
        painted,
        [-2.4, 0, 2.4].map((x) => office(x, 0.9, 1.8, 1.6))
      )
    )
    k.box(23.5, 3.3, -2.05, 8, 0.16, 3.1, 'matte:#7d7f7e')
    hipped(k, rectangle([0, 8], [-deep, 0]), {
      eaves,
      top: 11.4,
      run: 3.95,
      over: 0.3,
      finish: charcoal,
      trim: dark,
    })
    longRoof(k, 8.3, long, deep, eaves, 12.1)
  })
}
/** Hipped roof of the long range, cut back above the notch. */
function longRoof(k: Kit, l: number, r: number, d: number, eaves: number, ridge: number) {
  const run = d / 2,
    slope = (ridge - eaves) / run,
    over = 0.3,
    low = eaves - slope * over
  const north = -d - over,
    mid = -d / 2
  sheet(
    k,
    [
      [r + over, low, north],
      [l, low, north],
      [l + run, ridge, mid],
      [r - run, ridge, mid],
    ],
    charcoal
  )
  sheet(
    k,
    [
      [r + over, low, over],
      [r + over, low, north],
      [r - run, ridge, mid],
    ],
    charcoal
  )
  sheet(
    k,
    [
      [l, low, north],
      [l, low, over],
      [l + run, ridge, mid],
    ],
    charcoal
  )
  const cut = -3.5 + over,
    at = eaves + slope * -cut
  sheet(
    k,
    [
      [l, low, over],
      [19.6, low, over],
      [19.6, at, cut],
      [l + (at - low) / slope, at, cut],
    ],
    charcoal
  )
  sheet(
    k,
    [
      [27.4, low, over],
      [r + over, low, over],
      [r + over - (at - low) / slope, at, cut],
      [27.4, at, cut],
    ],
    charcoal
  )
  sheet(
    k,
    [
      [l + (at - low) / slope, at, cut],
      [r + over - (at - low) / slope, at, cut],
      [r - run, ridge, mid],
      [l + run, ridge, mid],
    ],
    charcoal
  )
  for (const [a, b, z, y] of [
    [8.6, 19.6, over, low],
    [27.4, r + over, over, low],
    [19.5, 27.5, cut, at],
    [8.6, r + over, north, low],
  ])
    k.box((a + b) / 2, y - 0.03, z, b - a, 0.12, 0.12, gutter)
  k.box(r + over, low - 0.03, mid, 0.12, 0.12, d + 2 * over, gutter)
  k.rod(l + run, ridge + 0.02, mid, r - run, ridge + 0.02, mid, 0.08, charcoal, 6)
}
/** The west end, which closes the view up the yard. */
function yardFront(k: Kit, w: number, eaves: number) {
  const lit = 'glass:#a99a72',
    xs = [2.6, 5.35, 7.45, 10.2],
    slits = [0.75, w - 0.75]
  wall(k, [0, w, -0.4, eaves], painted, [
    ...xs.map((x) => office(x, 7.1, 1.15, 1.25)),
    ...xs.map((x) => office(x, 4.1, 1.15, 1.2, lit)),
    ...slits.flatMap((x) => [office(x, 7.1, 0.3, 1.25), office(x, 4.1, 0.3, 1.2)]),
    office(2.3, 0.8, 1.2, 1.5, lit),
    office(10.6, 0.8, 1.2, 1.5),
  ])
  // Timber panel round a pair of glass doors.
  const [l, r] = [3.4, 9.4]
  k.box((l + r) / 2, 1.42, 0.09, r - l, 2.9, 0.18, 'matte:#6a4a38')
  for (let i = 1; i < 13; i++) flat(k, l + 0.03, r - 0.03, i * 0.215, i * 0.215 + 0.018, 0.186, 'matte:#43302a')
  k.box((l + r) / 2, 2.9, 0.12, r - l + 0.1, 0.1, 0.3, dark)
  flat(k, 5.55, 7.25, 0, 2.4, 0.19, dark)
  for (const x of [5.98, 6.82]) flat(k, x - 0.37, x + 0.37, 0.06, 2.32, 0.2, 'glass:#c2b58c')
  k.sign(8.35, 1.85, 0.195, 1.1, 0.75, '37', '#6a4a38', '#f4f1ea', 0, {
    border: false,
    height: 0.84,
    weight: 400,
    font: 'Arial,sans-serif',
  })
}

// Nos 39 and 41, two early Victorian villas in pale gault.
const gault = 'stock:#fbf5e2',
  honey = 'stock:#fff0c6',
  welsh = 'slate:#dfe3e8',
  putty = 'plaster:#e6ddc9',
  umber = 'matte:#4a413c'
const broad = (x: number, y: number, h = 2, more: Partial<Opening> = {}) => sash(x, y, 1.12, h, more)
function number39(k: Kit, site: Feature) {
  const [a, b] = site.points,
    w = 9.35,
    main = 9.5,
    long = 24.8
  onSite(k, a, b, () => {
    k.at(0, 0, -w / 2, -Math.PI / 2, () => {
      const bays = [-3, 3],
        recess = arched(0, 0.7, 1.75, 10.2),
        deep = 0.14
      const windows = bays.flatMap((x): Opening[] => [
        broad(x, 2.2, 2.05, { blind: x > 0 ? 0.3 : 0 }),
        broad(x, 5.4, 2, { blind: x < 0 ? 0.35 : 0 }),
        broad(x, 8.8, 1.75),
        { ring: rect(x, 0.15, 1, 0.6), cols: [0.5], sill: 'stone:#cfc6b0' },
      ])
      plate(k, rect(0, -0.4, w, 12), [...windows.map((o) => o.ring), recess], 0, gault)
      for (const o of windows) opening(k, o, gault)
      // The middle bay stands back in a tall arch.
      recess.forEach((p, i) => {
        const q = recess[(i + 1) % recess.length]
        sheet(
          k,
          [
            [...p, 0],
            [...q, 0],
            [...q, -deep],
            [...p, -deep],
          ],
          gault
        )
      })
      k.at(0, 0, -deep, 0, () => {
        wall(k, recess, gault, [
          broad(0, 5.4, 2),
          { ring: arched(0, 8.75, 1.05, 1.65), cols: [1 / 3, 2 / 3], rows: [0.3, 0.62], sill: 'stone:#dcd5c4' },
          { ring: rect(0, 0.92, 1.05, 2.5), glass: '#e4e2da', rows: [0.82], deep: 0.16 },
        ])
        flat(k, -0.28, 0.28, 1.95, 2.85, -0.15, 'glass:#5d6a70')
      })
      for (const x of bays) for (const y of [2.2, 5.4]) shutters(k, x, y, 1.12, 2)
      k.box(0, 4.95, 0.03, w, 0.1, 0.06, gault)
      pipe(k, -w / 2 + 0.35, 0, 11.3)
      pipe(k, w / 2 - 0.35, 0, 11.3)
      doorstep(k)
    })
    // Side walls of the front block, and what shows of it over the rear part.
    k.at(0, 0, 0, 0, () => {
      wall(k, [0, main, -0.4, 11.6], gault)
      pipe(k, 5.6, -0.2, 11.2)
      k.box(main - 0.4, 6, 0.05, 0.5, 0.5, 0.1, '#d8d4c8')
    })
    k.at(main, 0, -w, Math.PI, () =>
      wall(k, [0, main, -0.4, 11.6], gault, [broad(6.6, 8.6, 1.7), broad(6.6, 5.4, 2)])
    )
    k.at(main, 0, -w / 2, Math.PI / 2, () => flat(k, -w / 2, w / 2, 7.6, 11.6, 0, gault))
    hipped(k, rectangle([0, main], [-w, 0]), {
      eaves: 11.6,
      top: 12.85,
      run: 3,
      over: 0.45,
      finish: welsh,
      trim: '#dcd6c6',
    })
    for (const z of [-0.6, -w + 0.6]) chimney(k, [4.6, z], [1.9, 0.75], [11.4, 14.6], gault, { pots: 4 })

    // Rear part: cream render, with a dark top floor of the 2000s set back under a wide roof.
    sides(k, [main, long], [-w + 0.1, -0.1], (d, side) => {
      if (side === 'left') return
      const n = side === 'right' ? 2 : 4
      wall(
        k,
        [-d / 2, d / 2, -0.4, 7.7],
        putty,
        [1.1, 4.4].flatMap((y) =>
          Array.from({ length: n }, (_, i) => ({
            ring: rect(((i + 0.5) / n - 0.5) * d, y, i % 2 ? 1.2 : 1.7, 1.5),
            cols: i % 2 ? [0.5] : [0.33, 0.67],
            frame: '#3a3432',
            bar: 0.05,
          }))
        )
      )
      for (let i = 0; i < n; i += 2)
        for (const y of [1.1, 4.4])
          k.box(((i + 0.5) / n - 0.5) * d + 1.2, y + 0.75, 0.04, 0.6, 1.5, 0.06, umber)
      k.box(0, 7.75, 0, d + 0.1, 0.14, 0.24, '#ded6c4')
      k.at(0, 0, side === 'right' ? -0.8 : -0.7, 0, () => {
        const half = d / 2 - (side === 'right' ? 0.7 : 0)
        wall(
          k,
          [-half, half - (side === 'front' ? 0.8 : 0), 7.7, 10.5],
          umber,
          Array.from({ length: n }, (_, i) => ({
            ring: rect(((i + 0.5) / n - 0.5) * (d - 2), 8.5, 1, 1.2),
            cols: [0.5],
          }))
        )
      })
    })
    k.box((main + long) / 2 + 0.1, 10.62, -w / 2, long - main + 0.4, 0.24, w + 0.5, '#4f4640')
    k.box((main + long) / 2 + 0.1, 10.76, -w / 2, long - main + 0.2, 0.05, w + 0.3, 'matte:#7a7b79')
  })
}
/** Five steps, black rails and the curved metal canopy of No. 39. */
function doorstep(k: Kit) {
  for (let i = 0; i < 5; i++)
    k.box(
      0,
      (0.9 - i * 0.18) / 2 - 0.1,
      0.45 + i * 0.3,
      1.5,
      0.9 - i * 0.18 + 0.2,
      i ? 0.32 : 0.9,
      'stone:#c6bfae'
    )
  for (const s of [-1, 1]) {
    k.rod(s * 0.72, 1.8, 0.1, s * 0.72, 1.8, 0.85, 0.025, iron, 5)
    k.rod(s * 0.72, 1.8, 0.85, s * 0.72, 1, 1.95, 0.025, iron, 5)
    for (let i = 0; i < 7; i++) {
      const z = 0.2 + i * 0.28,
        foot = z < 0.9 ? 0.9 : 0.9 - 0.18 * Math.ceil((z - 0.9) / 0.3)
      bar(k, s * 0.72, foot, foot + 0.86, z, iron, 0.01)
    }
    k.cyl(s * 0.85, 1.8, 1.25, 0.045, 0.05, 3.7, iron, 8)
    k.box(s * 0.85, 3.6, 0.65, 0.06, 0.1, 1.3, iron)
  }
  // Barrel hood on thin ribs.
  const n = 7,
    p = Array.from({ length: n + 1 }, (_, i): Vec2 => {
      const a = Math.PI * (1 - i / n)
      return [Math.cos(a) * 0.95, 3.62 + Math.sin(a) * 0.78]
    })
  p.slice(1).forEach((b, i) => {
    const a = p[i]
    sheet(
      k,
      [
        [...a, 1.4],
        [...b, 1.4],
        [...b, 0.03],
        [...a, 0.03],
      ],
      'metal:#3a3633'
    )
    sheet(
      k,
      [
        [...b, 1.4],
        [...a, 1.4],
        [...a, 0.03],
        [...b, 0.03],
      ].map(([x, y, z]): P3 => [x, y - 0.03, z]),
      'metal:#4a4541'
    )
    k.rod(...a, 1.4, ...b, 1.4, 0.03, iron, 4)
  })
  k.rod(-0.95, 3.62, 1.4, 0.95, 3.62, 1.4, 0.03, iron, 4)
}

function number41(k: Kit, site: Feature) {
  const [a, b] = site.points,
    w = 10.15,
    long = 13.6,
    eaves = 8.2
  const lintel = (o: Opening[]) => {
    for (const { ring } of o)
      k.box((ring[0][0] + ring[1][0]) / 2, ring[2][1] + 0.12, 0.012, 1.5, 0.24, 0.03, 'stock:#ffe8b4')
  }
  onSite(k, a, b, () => {
    sides(k, [0, long], [-w, 0], (d, side) => {
      if (side === 'left') {
        const bays = [-2.45, 2.45],
          windows = bays.flatMap((x) => [
            broad(x, 1.6, 2.1, { blind: x < 0 ? 0.4 : 0.55 }),
            broad(x, 5, 1.8, { blind: x < 0 ? 0 : 0.3 }),
          ])
        wall(k, [-d / 2, d / 2, -0.4, eaves], honey, [
          ...windows,
          ...bays.map((x) => ({ ring: rect(x, 0.05, 1.1, 0.75), cols: [0.5], sill: 'stone:#dcd5c4' })),
        ])
        lintel(windows)
        for (const x of bays)
          for (const [y, h] of [
            [1.6, 2.1],
            [5, 1.8],
          ])
            shutters(k, x, y, 1.12, h)
        for (const x of [-d / 2 + 0.2, 0, d / 2 - 0.2]) k.box(x, 3.9, 0.03, x ? 0.4 : 0.3, 8.3, 0.08, honey)
        k.box(0, 4.45, 0.025, d, 0.09, 0.05, honey)
        return
      }
      const windows = side === 'back' ? [] : [broad(-3.6, 5, 1.8), broad(1.6, 5, 1.8), broad(1.6, 1.5, 2.05)]
      if (side === 'back') windows.push(broad(2.2, 5, 1.8), broad(-3.4, 5, 1.6), broad(-3.4, 1.7, 1.8))
      wall(k, [-d / 2, d / 2, -0.4, eaves], side === 'right' ? honey : 'stock:#e2d6b8', [
        ...windows,
        // The entrance is beside the drive.
        ...(side === 'back'
          ? [{ ring: rect(3.6, 0.1, 1.05, 2.6), glass: '#dedbd1', rows: [0.8], deep: 0.2 }]
          : []),
      ])
      pipe(k, 0, -0.2, eaves - 0.3)
      if (side === 'back') k.box(3.6, 2.95, 0.3, 1.7, 0.12, 0.6, white)
    })
    hipped(k, rectangle([0, long], [-w, 0]), {
      eaves,
      top: 10,
      run: 4.9,
      over: 0.4,
      finish: welsh,
      trim: '#e2dccb',
    })
    for (const x of [3.4, 10.6])
      for (const z of [-0.5, -w + 0.5])
        if (x < 5 || z < -5) chimney(k, [x, z], [1.3, 0.7], [7.9, 12.4], honey, { pots: 3 })
  })
}

function backRoom(k: Kit, site: Feature) {
  const [a, b] = site.points,
    w = 4.75,
    d = 10.7,
    buff = 'stock:#fbefd2'
  onSite(k, a, b, () => {
    k.at(w / 2, 0, -d / 2, 0, () =>
      sides(k, [-w / 2, w / 2], [-d / 2, d / 2], (n, side) =>
        wall(
          k,
          [-n / 2, n / 2, -0.4, 3.3],
          buff,
          side === 'front'
            ? [{ ring: rect(0, 0.1, 2.4, 2.3), cols: [0.33, 0.67], frame: '#4b5054', deep: 0.14 }]
            : side === 'left'
              ? [
                  { ring: rect(-0.6, 0.05, 0.95, 2.1), glass: '#3c5a53', deep: 0.14 },
                  { ...sash(-3, 0.9, 1.1, 1.3), cols: [0.5], rows: [0.5] },
                  { ...sash(2.6, 0.9, 1.1, 1.3), cols: [0.5], rows: [0.5] },
                ]
              : []
        )
      )
    )
    k.at(w / 2, 0, -d / 2, Math.PI / 2, () => {
      pitched(k, { w: d / 2, d: w / 2, eaves: 3.3, ridge: 5.75, finish: slate, wall: buff, over: 0.25 })
      const pitch = Math.atan2(2.45, w / 2)
      for (const x of [-2.6, 0, 2.6]) k.box(x, 4.55, -w / 4 - 0.02, 0.8, 0.06, 1.05, 'glass:#54636b', -pitch)
    })
  })
}

// Ground and boundaries.
function* gardens(k: Kit) {
  const at = (...p: [(s: number, o: number) => Vec2, number, number][]) => p.map(([f, s, o]) => f(s, o))
  pave(
    k,
    [
      ...at(
        [hills, 4, -7.2],
        [yard, 0.2, 0.05],
        [yard, 18.2, 0.05],
        [yard, 18.6, -0.6],
        [yard, 31.8, -0.6],
        [yard, 31.95, 13.3],
        [yard, 33.4, 16.5]
      ),
      felbrigge(0, 0),
      hills(22.4, -7.35),
      hills(16, -7.2),
    ],
    -0.003,
    'herringbone:#f4ece8'
  )
  yield
  terrain(k, () => {
    for (let i = 0; i <= 8; i++) line(k, yard(8.3 + i * 2.4, 0.4), yard(8.3 + i * 2.4, 5), 0.09)
  })
  // Fronts of Nos 39 and 41 and the drive between them.
  pave(
    k,
    [
      hills(22.5, -7.35),
      felbrigge(0, 0),
      felbrigge(9.26, 0),
      beechwood(0, 0),
      beechwood(10.1, 0),
      mouth(16.4, -5),
      mouth(7.2, -4.7),
      hills(42.3, -7.2),
      hills(29, -7.2),
    ],
    -0.003,
    gravel
  )
  yield
  pave(
    k,
    [
      [878.6, 854.7],
      [899.6, 841.4],
      [904, 843.2],
      [924, 832],
      [926.4, 836.2],
      [904, 848.7],
      [897.4, 850.2],
      [892.1, 849.4],
      [880.6, 856.8],
    ],
    -0.003,
    gravel
  )
  // Beds under the shrubs, and lawn behind.
  pave(
    k,
    [mouth(7.3, -4.5), mouth(16.2, -4.5), mouth(16.2, -5.6), mouth(7.3, -5.6)],
    0.006,
    'aggregate:#76604d'
  )
  pave(
    k,
    [hills(34.5, -7.5), hills(42, -7.5), hills(42, -10.6), hills(37, -10.4), hills(34.5, -9.3)],
    0.003,
    'aggregate:#76604d'
  )
  pave(
    k,
    [hills(23, -7.5), hills(28.6, -7.5), hills(28.2, -9.6), hills(23.4, -9.7)],
    0.003,
    'aggregate:#76604d'
  )
  yield

  // Yellow brick at the yard sweeps up from a railed wall to full height.
  for (const [a, b] of [
    [4.7, 9],
    [16.1, 20.6],
  ]) {
    gardenWall(k, [hills(a, face), hills(b, face)], 1.02, yellow, blue, 0.24)
    railings(k, hills(a, face), hills(b, face), 0.62, { from: 1.1, posts: 1.5 })
    yield
  }
  const yaw = yawOf(hills(0, 0), hills(10, 0))
  sweep(k, hills(20.6, face), yaw)
  gardenWall(k, [hills(21.3, face), hills(22.6, face)], 1.66, yellow, blue, 0.24)
  gardenWall(k, [hills(22.6, face), hills(28.6, face)], 1.25, old, 'stock:#d8d0bc', 0.26)
  gardenWall(k, [hills(34.4, face), hills(41.8, face)], 1.2, old, 'stock:#d8d0bc', 0.26)
  yield
  for (const s of [9.1, 16]) pier(k, hills(s, face), yaw, 0.42, 1.2, yellow, blue)
  for (const s of [22.5, 28.9, 34, 42.1]) pier(k, hills(s, face), yaw, 0.46, 1.55, old, 'stone:#cfc6b2')
  gardenWall(k, [hills(22.6, face - 0.3), felbrigge(0, 0.1)], 1.65, 'paintedStock:#e9e6dd', 'stone:#b9b3a5')
  gardenWall(
    k,
    [
      [884.6, 820.7],
      [886.6, 817.8],
    ],
    1.8,
    painted,
    'stone:#8a8f92'
  )
  boardFence(k, [yard(32.3, 13.4), yard(32.9, 16.6)], 1.8, '#6d5644')
  yield* entrance(k, yaw)

  // Railings and privet before No. 39, laurels behind the walls.
  railings(k, felbrigge(0.2, 1.2), felbrigge(3.75, 1.2), 0.95)
  railings(k, felbrigge(5.55, 1.2), felbrigge(9.1, 1.2), 0.95)
  hedge(k, [felbrigge(0.6, 1.9), felbrigge(3.6, 1.9)], 0.8, 0.7, '#6c8046')
  yield
  for (const [s, o, size] of [
    [24.2, -8.8, 1.9],
    [26.1, -8.7, 1.6],
    [35.4, -8.6, 1.5],
    [36.9, -8.8, 1.9],
    [38.3, -8.7, 1.5],
  ])
    shrub(k, ...hills(s, o), size, '#46643a')
  yield
  for (const [s, size, tint] of [
    [8.4, 1.2, '#7c7a3c'],
    [9.8, 1.5, '#4a6a3c'],
    [11.5, 1.8, '#40603a'],
    [13.4, 1.7, '#4a6a3c'],
    [15.1, 1.4, '#5d7f45'],
  ] as [number, number, string][])
    shrub(k, ...mouth(s, -5), size, tint)
  yield
  hedge(k, lanes.hedge, 1.6, 0.8, '#4c6e3a')
  yield
  // Cream board of No. 41 on two posts, blank.
  stand(k, hills(36.2, -7.85), yaw, () => {
    for (const s of [-0.6, 0.6]) k.box(s, 0.9, 0, 0.08, 1.8, 0.08, iron)
    k.box(0, 1.95, 0.02, 1.6, 0.8, 0.06, '#e8dfc2')
    k.box(0, 1.95, 0.055, 1.48, 0.68, 0.01, '#f0e9d2')
  })
}
/** An upright object on the ground, facing local +Z. */
function stand(k: Kit, [x, z]: Vec2, yaw: number, paint: () => void) {
  rigid(k, k.ground(x, z), () => k.at(x, 0, z, yaw, paint))
}
/** The end of the low wall curves up to the tall one. */
function sweep(k: Kit, [x, z]: Vec2, yaw: number) {
  const low = 1.02,
    rise = 0.64,
    wide = 0.72
  const top = Array.from({ length: 7 }, (_, i): Vec2 => {
    const a = (i / 6) * (Math.PI / 2)
    return [wide * Math.sin(a), low + rise * (1 - Math.cos(a))]
  })
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      const front: Vec2[] = [[0, -0.15], [wide, -0.15], ...[...top].reverse()]
      plate(k, front, [], 0.12, yellow)
      k.at(wide / 2, 0, 0, Math.PI, () =>
        plate(k, front.map(([u, y]): Vec2 => [wide / 2 - u, y]).reverse(), [], 0.12, yellow)
      )
      top.slice(1).forEach(([u, y], i) => {
        const [U, Y] = top[i]
        k.box(
          (u + U) / 2,
          (y + Y) / 2 + 0.03,
          0,
          Math.hypot(u - U, y - Y) + 0.03,
          0.07,
          0.3,
          blue,
          0,
          0,
          Math.atan2(y - Y, u - U)
        )
      })
    })
  )
}
/** Barrier, bins, cycle shelter and cars in the yard. */
function* entrance(k: Kit, yaw: number) {
  const red = 'metal:#b5382d'
  stand(k, yard(2.17, 6.17), yaw, () => {
    k.box(0, 0.55, 0, 0.32, 1.1, 0.32, red)
    for (let i = 0; i < 9; i++) k.box(0.06, 1.1 + i * 0.5, 0.2, 0.1, 0.5, 0.05, i % 2 ? red : '#efece4')
  })
  stand(k, hills(15.5, face - 0.1), yaw, () => k.box(0, 0.5, 0, 0.13, 1, 0.13, red))
  for (const s of [17.4, 19.1, 20.8])
    stand(k, hills(s, -8.65), yaw, () => {
      k.box(0, 0.62, 0, 1.35, 0.95, 0.95, 'matte:#2f5a43')
      k.box(0, 1.14, -0.03, 1.42, 0.1, 1.02, 'matte:#6f9440')
      for (const u of [-0.5, 0.5]) k.box(u, 0.08, 0, 0.12, 0.16, 0.7, black)
    })
  yield
  const oak = 'matte:#9a7350'
  stand(k, yard(23.6, 14.9), yawOf(yard(0, 0), yard(1, 0)), () => {
    // Open to the yard on the north, slatted behind.
    for (const u of [-3, -1, 1, 3])
      for (const v of [-1.05, 1.05]) k.box(u, v > 0 ? 1.05 : 1.2, v, 0.1, v > 0 ? 2.1 : 2.4, 0.1, oak)
    for (let i = 0; i < 11; i++) k.box(0, 0.2 + i * 0.18, 1.08, 6, 0.1, 0.03, oak)
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.box(s * 3, 0.25 + i * 0.36, 0, 0.03, 0.12, 2, oak)
    k.box(0, 2.3, 0, 6.5, 0.05, 2.7, 'glass:#8fa3a6', 0.14)
    for (const v of [-1.3, 1.3]) k.box(0, 2.26 - v * 0.14, v, 6.5, 0.1, 0.07, oak)
    for (let i = 0; i < 6; i++) cycleStand(k, -2.4 + i * 0.95, 0.1)
  })
  yield
  for (const [centre, turn, paint] of cars) {
    parkedCar(k, { way: 'w1516951361', segment: 0, centre, yaw: turn, paint, scale: 0.96, height: 1 })
    yield
  }
}

/** Car park of 2 Glisson Road, inside its mapped outline. */
function* carPark(k: Kit) {
  const g = glisson
  // From under the edge of the footway back, and up to the side wall of No. 35
  pave(
    k,
    [[864.2, 814.6], g(-0.2, -0.3), g(9.5, -0.3), g(9.7, 9.8), g(10.2, 17.94), g(-1.2, 16.34), [872.6, 827.7]],
    -0.006,
    'asphalt:#a19f9b'
  )
  pave(k, [g(9.5, -0.3), g(15.6, -0.3), g(15.6, 0.5), g(9.5, 0.5)], -0.003, 'flags:#b7b1a5')
  terrain(k, () => {
    for (let i = 0; i < 6; i++) line(k, g(0.4, 3.2 + i * 2.5), g(4.8, 3.3 + i * 2.5), 0.09)
  })
  yield
  gardenWall(k, [g(9.3, 0.25), g(7.2, 0.25)], 1.35, 'brick:#dfcacf', 'brick:#c4b2b6')
  gardenWall(k, [g(9.4, 0.4), g(9.4, 2.6)], 1.35, 'brick:#dfcacf', 'brick:#c4b2b6')
  boardFence(k, [g(9.4, 2.7), g(9.6, 9)], 1.9, '#4e4039')
  boardFence(k, [g(-1, 16.5), g(10, 17.9)], 1.7, '#6d5a47')
  yield
  stand(k, g(8.2, 0), yawOf(g(1, 0), g(0, 0)), () => {
    k.box(0, 0.6, 0.02, 1, 1.25, 0.4, '#a9aba6')
    k.box(0, 1.24, 0.02, 1.06, 0.06, 0.46, '#9a9c97')
  })
  // Posts and a slack chain close the front.
  const posts = [6.8, 5.1, 3.4, 1.7, 0.2]
  terrain(k, () => {
    posts.forEach((s, i) => {
      const [x, z] = g(s, 0.12)
      k.cyl(x, 0.42, z, 0.045, 0.045, 0.95, 'metal:#c9c6bd', 8)
      if (!i) return
      const [X, Z] = g(posts[i - 1], 0.12)
      const mid: Vec2 = [(x + X) / 2, (z + Z) / 2]
      k.rod(x, 0.78, z, mid[0], 0.56, mid[1], 0.014, iron, 4)
      k.rod(mid[0], 0.56, mid[1], X, 0.78, Z, 0.014, iron, 4)
    })
  })
  for (const [s, o, tint] of [
    [8.6, 1.2, '#7b2f55'],
    [8.5, 2.4, '#3a6b9a'],
  ] as [number, number, string][]) {
    stand(k, g(s, o), yawOf(g(0, 0), g(0, 1)), () => k.box(0, 0.62, 0, 0.95, 1.2, 0.85, 'matte:' + tint))
  }
  yield
  const centre = g(2.7, 9.6)
  parkedCar(k, {
    way: 'w4235450',
    segment: 0,
    centre,
    yaw: yawOf(g(0, 0), g(1, 0)) + Math.PI / 2,
    paint: 3,
    scale: 0.94,
    height: 1,
  })
}

/** Island, signs and paint where Glisson Road meets Hills Road. */
function* junction(k: Kit) {
  // Along the mapped centre line towards Hills Road, then to its north side.
  const g = frame([857.7, 811.8], [842.7, 823.3])
  const island = [g(11.6, 2.95), g(13.9, 3), g(13.6, 3.8), g(11.6, 4.35)]
  pave(k, island, 0.02, 'flags:#b7b1a5')
  terrain(k, () => {
    island.forEach((a, i) => {
      const b = island[(i + 1) % 4]
      if (i < 3)
        k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
          k.box(0, 0, 0, length(a, b) + 0.1, 0.06, 0.13, kerb)
        )
    })
    for (const row of [14.05, 14.45]) line(k, g(row, -2.8), g(row, 2.8), 0.2, 0.6, 0.3)
    for (const s of [2.55, 2.68])
      for (const side of [-1, 1])
        line(k, g(5, side * s), g(13.8, side * s), 0.06, Infinity, 0, 'marking:#d9b73c')
    // Give-way triangle, point towards the traffic that reaches it.
    const [a, b, c] = [g(8.2, 0), g(11.4, 0.75), g(11.4, -0.75)]
    line(k, a, b, 0.16)
    line(k, b, c, 0.22)
    line(k, c, a, 0.16)
  })
  yield
  const facing = yawOf([0, 0], [0.4766, 0.8796])
  disc(k, g(12.6, 3.55), facing, 'no')
  disc(k, g(12.2, -3.3), facing, 'no')
  disc(k, g(10.4, 4.5), facing, 'cycle')
  stand(k, g(13.1, 3.4), facing, () => {
    k.box(0, 0.55, 0, 0.3, 1.05, 0.16, 'enamel:#e2b52a')
    k.box(0, 0.75, 0.09, 0.22, 0.28, 0.02, '#f2efe6')
  })
}
function disc(k: Kit, at: Vec2, yaw: number, kind: 'no' | 'cycle') {
  stand(k, at, yaw, () => {
    k.cyl(0, 1.35, 0, 0.038, 0.038, 2.8, 'metal:#9a9d9c', 8)
    k.cyl(0, 2.45, 0.05, 0.3, 0.3, 0.02, '#efece4', 20, Math.PI / 2)
    k.cyl(
      0,
      2.45,
      0.062,
      0.275,
      0.275,
      0.02,
      kind === 'no' ? 'enamel:#bf2a2a' : 'enamel:#2a62a8',
      20,
      Math.PI / 2
    )
    if (kind === 'no') return k.box(0, 2.45, 0.075, 0.4, 0.09, 0.012, '#f4f1ea')
    for (const s of [-0.11, 0.11]) k.cyl(s, 2.41, 0.075, 0.07, 0.07, 0.012, '#f4f1ea', 10, Math.PI / 2)
    k.box(0, 2.5, 0.078, 0.2, 0.03, 0.012, '#f4f1ea', 0, 0, 0.3)
  })
}

const place: Place = {
  *paint(k) {
    yield* junction(k)
    yield* carPark(k)
    yield* gardens(k)
  },
  homes: {
    w134806821: number35,
    w134799585: cornerShop,
    w134806809: number37,
    w134806819: number39,
    w134806811: number41,
    w134806826: backRoom,
  },
}
export default place
