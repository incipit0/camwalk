import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, type P3 } from './placeParts'
import { corners, pairs, turn } from './places/plans/stationVillas'
import {
  bay,
  chimney,
  corbels,
  course,
  creeper,
  dark,
  face,
  flight,
  gable,
  gault,
  iron,
  lid,
  pierced,
  pipe,
  rake,
  red,
  roof,
  rows,
  slate,
  stone,
  teeth,
  tile,
  upward,
  weathered,
  white,
  type Opening,
} from './stationVillaParts'

type Home = (k: Kit, site: Feature) => void
/** Paint a building in its own frame: u along its front and v towards the road. */
export const villa =
  (id: keyof typeof corners, paint: (k: Kit) => void, brick = gault): Home =>
  (k) =>
    weathered(brick, () => k.at(corners[id][0], 0, corners[id][1], turn, () => paint(k)))

/** Toothed brick quoins at one end of the current wall. */
function quoins(k: Kit, x: number, side: number, top: number, tint = red) {
  for (let y = 0.1, i = 0; y < top - 0.1; y += 0.3, i++) {
    const w = i % 2 ? 0.24 : 0.38
    tile(k, x + (side * w) / 2, y + 0.15, 0.014, w, 0.3, tint)
  }
}
/** Red and cream zigzag brickwork on the current wall. */
function zigzag(k: Kit, x: number, y: number, w: number, lines: number) {
  const n = 8,
    each = w / n,
    h = 0.13
  for (let j = 0; j < lines; j++)
    for (let i = 0; i < n; i++) {
      const l = x - w / 2 + i * each,
        [a, b] = i % 2 ? [h, 0] : [0, h],
        at = y + j * 0.26
      const bar: P3[] = [
        [l, at + a, 0.026],
        [l + each, at + b, 0.026],
        [l + each, at + b + 0.12, 0.026],
        [l, at + a + 0.12, 0.026],
      ]
      sheet(k, bar, red)
    }
}

// Nos 9 and 11: a pair with white stucco bays and red quoins.
function nine(k: Kit) {
  const eaves = 8.3,
    top = 11.35,
    back = -8.6,
    set = -0.3
  const bands: [number, number][] = [
    [4.45, 0.15],
    [7.35, 0.15],
  ]
  const main = (y: number) => Math.min(0, -(y - eaves) / 0.744)
  for (const u of [0, 8.7]) {
    const attic: Opening = { x: 2.15, y: 8.05, w: 0.95, h: 1.42, lintel: stone }
    face(
      k,
      [u, 0],
      [u + 4.3, 0],
      {
        top: gable(4.3, eaves, top),
        holes: [attic],
      },
      () => {
        quoins(k, 0, 1, 7.8)
        quoins(k, 4.3, -1, 7.8)
        const line: P3 = [-0.06, 2.15, 4.36]
        rake(k, line, [eaves, top], [0, 0.16], 0.17, stone)
        rake(k, line, [eaves, top], [0.16, 0.42], 0.12, red)
        corbels(k, [0.2, 2.15, 4.1], [eaves + 0.25, top], 0.42, red, { step: 0.4, size: [0.13, 0.12, 0.08] })
        for (const x of [0.26, 4.04]) k.box(x, 7.98, 0.06, 0.52, 0.42, 0.14, red)
      }
    )
    const arched = (x: number, y: number, w: number, h: number): Opening => ({
      x,
      y,
      w,
      h,
      head: 'segment',
      rise: 0.13,
      sill: '#e4dfd2',
    })
    const c = u + 2.15
    const line = bay(k, c, 0, 2.7, 0.65, {
      top: 7.9,
      finish: white,
      front: [arched(0, 1.35, 1.02, 2.05), arched(0, 5, 1.02, 1.95)],
      side: [arched(0, 1.35, 0.48, 2.05), arched(0, 5, 0.48, 1.95)],
      strings: [
        [1.02, 0.1, 0.09],
        [3.75, 0.12, 0.06],
        [4.7, 0.12, 0.08],
        [7.15, 0.13, 0.1],
        [7.82, 0.12, 0.09],
      ],
    })
    pierced(k, line, 7.32, 0.44, 'rings')
    lid(k, line, 7.92, 0, 'matte:#8b8e8e', 0.02)
    roof(k, {
      axis: 'v',
      across: [u, u + 4.3],
      eaves,
      ridge: top,
      ends: [main, 0.2],
      out: u ? [0.12, 0.02] : [0.02, 0.12],
      gutter: [false, false],
    })
  }
  // The returns beside the set-back middle.
  face(k, [4.3, 0], [4.3, set], { top: eaves })
  face(k, [8.7, set], [8.7, 0], { top: eaves })
  const door = (x: number): Opening => ({
    x,
    y: 0.9,
    w: 1.05,
    h: 2.75,
    head: 'shoulder',
    door: '#1f3f8f',
    lintel: stone,
  })
  const arch = (x: number): Opening => ({
    x,
    y: 5.05,
    w: 0.86,
    h: 2.05,
    head: 'round',
    sill: white,
    arch: [0.3, red, 'brick:#a87764'],
  })
  face(
    k,
    [4.3, set],
    [8.7, set],
    { top: eaves, holes: [door(1.25), door(3.15), arch(1.25), arch(3.15)], bands: [[6.3, 0.14, stone]] },
    () => {
      teeth(k, 0, 4.4, 7.86, 0.27, [0.13, 0.14, 0.1], red)
      k.box(2.2, 8.06, 0.06, 4.4, 0.12, 0.12, red)
      pipe(k, 2.2, 8)
    }
  )
  flight(k, 5.55, set, 1.35, 0.88, 5, { rail: true })
  flight(k, 7.45, set, 1.35, 0.88, 5, { rail: true })
  const side = rows(
    [1.7, 6.8],
    [
      [1.4, 2],
      [5.1, 1.8],
    ],
    0.9,
    { head: 'segment', arch: [0.24, red] }
  )
  const flank: Vec2[] = gable(8.6, eaves, 11.5)
  face(k, [13, 0], [13, back], { top: flank, holes: side, bands })
  face(k, [0, back], [0, 0], { top: flank, holes: side, bands })
  const doors = [3.4, 9.6].map((x): Opening => ({ x, y: 0.3, w: 1, h: 2.5, door: '#39434b' }))
  face(
    k,
    [13, back],
    [0, back],
    {
      top: eaves,
      bands,
      holes: [
        ...rows([1.5, 11.5], [[1.4, 1.9]], 0.95),
        ...rows([1.5, 4.6, 8.4, 11.5], [[5.1, 1.7]], 0.95),
        ...doors,
      ],
    },
    () => pipe(k, 6.5, 8)
  )
  const over = 0.17
  roof(k, {
    axis: 'u',
    across: [back, 0],
    eaves,
    ridge: 11.5,
    ends: [-over, 13 + over],
    out: [0.3, 0],
    gutter: [true, false],
  })
  roof(k, {
    axis: 'u',
    across: [-0.6, set],
    peak: -0.6,
    eaves: [8.75, eaves],
    ridge: 8.52,
    ends: [4.3, 8.7],
    out: [0, 0.22],
    gutter: [false, true],
    crest: '',
  })
  for (const u of [0.15, 12.85]) chimney(k, u, -4.3, [0.7, 1.4], -0.4, 13.6, { shoulder: 6.2, pots: 4 })
  // Two rooflights over the doors.
  for (const u of [5.7, 7.5]) glassy(k, u, 0.75, -1.5, 9.42, 0.744)
}
/** A rooflight on a slope that rises to the north. */
function glassy(k: Kit, u: number, w: number, v: number, y: number, slope: number, finish = 'glass:#5c6a74') {
  for (const [m, up, tint] of [
    [0.08, 0.05, '#4c5154'],
    [0, 0.07, finish],
  ] as const) {
    const [l, r, a, b] = [u - w / 2 - m, u + w / 2 + m, v + m, v - 0.75 - m]
    const at = (u: number, v2: number): P3 => [u, y + (v - v2) * slope + up, v2]
    upward(k, [at(l, a), at(r, a), at(r, b), at(l, b)], tint)
  }
}

// Nos 13 and 15: the tallest pair, with zigzag brick in pointed panels.
function thirteen(k: Kit) {
  const eaves = 8.3,
    front = 4.35,
    back = -7.8,
    top = 11.1
  const slope = 5.1 / 3.9
  const main = (y: number) => Math.min(0, -(y - eaves) / slope)
  const strings: [number, number][] = [
    [5, 0.12],
    [7.45, 0.1],
  ]
  const holes = [2.5, 7.55].flatMap((x): Opening[] => [
    ...[-0.42, 0.42].map((d): Opening => ({ x: x + d, y: 8.42, w: 0.66, h: 1.45, sill: false })),
    ...[-0.5, 0.5].map((d): Opening => ({ x: x + d, y: 5.35, w: 0.76, h: 1.8, lights: 1 })),
  ])
  face(
    k,
    [2.05, front],
    [12.1, front],
    {
      top: [
        [0, eaves],
        [2.51, top],
        [5.03, eaves],
        [7.54, top],
        [10.05, eaves],
      ],
      holes,
    },
    () => {
      for (const x of [2.5, 7.55]) {
        zigzag(k, x, 7.62, 1.84, 3)
        zigzag(k, x, 9.98, 1.1, 2)
        // Stone edges of the pointed panel.
        for (const s of [-1, 1]) {
          k.box(x + s * 0.98, 8.65, 0.015, 0.13, 2.3, 0.07, stone)
          k.rod(x + s * 0.98, 9.75, 0.02, x + s * 0.72, 10.35, 0.02, 0.065, stone, 5)
          k.rod(x + s * 0.72, 10.35, 0.02, x, 10.78, 0.02, 0.065, stone, 5)
        }
        k.box(x, 8.38, 0.03, 1.95, 0.12, 0.12, stone)
        k.box(x, 9.93, 0.02, 1.85, 0.12, 0.06, stone)
        k.box(x, 7.3, 0.02, 2.2, 0.3, 0.06, stone)
      }
      for (const x of [0, 5.03])
        for (const s of [0, 1]) {
          // Dark bargeboards stand clear of the wall.
          const [a, b]: Vec2[] = s
            ? [
                [x + 2.51, top],
                [x + 5.03 + (x ? 0.3 : 0), eaves - (x ? 0.33 : 0)],
              ]
            : [
                [x - (x ? 0 : 0.3), eaves - (x ? 0 : 0.33)],
                [x + 2.51, top],
              ]
          sheet(
            k,
            [
              [a[0], a[1] - 0.34, 0.34],
              [b[0], b[1] - 0.34, 0.34],
              [b[0], b[1], 0.34],
              [a[0], a[1], 0.34],
            ],
            '#3a3f42'
          )
          const under: P3[] = [
            [a[0], a[1] - 0.05, 0],
            [b[0], b[1] - 0.05, 0],
            [b[0], b[1] - 0.05, 0.34],
            [a[0], a[1] - 0.05, 0.34],
          ]
          sheet(k, under, '#77705f')
        }
      pipe(k, 5.03, 8.1)
    }
  )
  const wrap = (a: number, y: number, h: number) =>
    course(
      k,
      [
        [2.05, 0],
        [2.05, front],
        [12.1, front],
        [12.1, a],
      ],
      y,
      h,
      0.09,
      'stone:#a99a7d'
    )
  for (const [y, h] of strings) wrap(0.35, y, h)
  for (const u of [2.05 + 2.5, 2.05 + 7.55]) {
    const line = bay(k, u, front, 2.9, 0.7, {
      top: 4.75,
      finish: white,
      front: [-0.4, 0.4].map((x) => ({ x, y: 1.95, w: 0.66, h: 1.95, lights: 2, sill: '#e4dfd2' })),
      side: [{ x: 0, y: 1.95, w: 0.6, h: 1.95, sill: '#e4dfd2' }],
      strings: [
        [1.55, 0.1, 0.08],
        [4.05, 0.12, 0.09],
        [4.68, 0.12, 0.09],
      ],
    })
    pierced(k, line, 4.2, 0.42, 'discs')
    lid(k, line, 4.78, 0, 'matte:#8b8e8e', 0.02)
    // Semi-basement lights below the bay.
    k.at(u, 0, front + 0.7, 0, () => {
      for (const x of [-0.4, 0.4]) tile(k, x, 0.5, 0.014, 0.66, 0.62, 'glass:#2a3138')
    })
  }
  for (const u of [2.05, 7.08])
    roof(k, {
      axis: 'v',
      across: [u, u + 5.03],
      eaves,
      ridge: top,
      ends: [main, front + 0.36],
      out: u < 3 ? [0.28, 0] : [0, 0.28],
      gutter: u < 3 ? [[0.1, front + 0.2], false] : [false, [0.1, front + 0.2]],
    })
  // Set-back wings with the doors.
  for (const [u, v, w] of [
    [0, 0, 2.05],
    [12.1, 0.35, 2.55],
  ]) {
    const west = !u
    const x = w / 2
    face(
      k,
      [u, v],
      [u + w, v],
      {
        top: eaves,
        bands: [
          [4.35, 0.1, stone],
          [5.3, 0.1, stone],
        ],
        holes: [
          {
            x,
            y: 1.05,
            w: 1,
            h: 2.65,
            head: 'pointed',
            rise: 0.85,
            door: '#20336b',
            arch: [0.36, red, 'brick:#a87764'],
          },
          { x, y: 5.45, w: 0.66, h: 1.3, lights: 1, lintel: stone },
        ],
      },
      () => {
        // A round stone hood over the upper window.
        const hood = Array.from(
          { length: 6 },
          (_, i): Vec2 => [x - 0.62 * Math.cos((i * Math.PI) / 5), 6.98 + 0.42 * Math.sin((i * Math.PI) / 5)]
        )
        hood
          .slice(1)
          .forEach((b, i) => k.rod(hood[i][0], hood[i][1], 0.05, b[0], b[1], 0.05, 0.075, '#a9966f', 5))
      }
    )
    flight(k, u + x, v, 1.35, 1.03, 6, { cheek: gault, going: 0.27 })
    if (west) face(k, [2.05, 0], [2.05, front], { top: eaves })
    else face(k, [12.1, front], [12.1, v], { top: eaves })
  }
  const side = rows(
    [1.4, 6.6],
    [
      [1.7, 2],
      [5.3, 1.7],
    ],
    0.9,
    { lintel: stone }
  )
  const bands: [number, number][] = [
    [4.6, 0.15],
    [7.4, 0.15],
  ]
  const flank: Vec2[] = gable(7.8, eaves, 13.4)
  face(k, [0, back], [0, 0], {
    top: flank,
    holes: [...side, { x: 3.9, y: 8.7, w: 0.75, h: 1.3, plain: true }],
    bands,
  })
  face(k, [14.65, 0], [14.65, back], {
    top: flank,
    holes: [...side, { x: 3.9, y: 8.7, w: 0.75, h: 1.3, plain: true }],
    bands,
  })
  sheet(
    k,
    [
      [14.65, -0.4, 0.35],
      [14.65, -0.4, 0],
      [14.65, eaves, 0],
      [14.65, eaves, 0.35],
    ],
    gault
  )
  face(k, [14.65, back], [0, back], {
    top: eaves,
    bands,
    holes: rows([1.4, 5.2, 9.4, 13.2], [[5.3, 1.7]], 0.9),
  })
  roof(k, {
    axis: 'u',
    across: [back, 0],
    eaves,
    ridge: 13.4,
    ends: [-0.2, 14.85],
    out: [0.25, 0.2],
    gutter: [true, false],
  })
  for (const [a, b] of [
    [-0.2, 2.05],
    [12.1, 14.85],
  ])
    k.box((a + b) / 2, 8.02, 0.24, b - a, 0.13, 0.12, iron)
  sheet(
    k,
    [
      [12.1, eaves, 0.35],
      [14.65, eaves, 0.35],
      [14.65, eaves + 0.02, 0],
      [12.1, eaves + 0.02, 0],
    ],
    slate
  )
  // Flat garden room across the rear.
  face(k, [3.3, -11], [3.3, back], { top: 2.8 })
  face(k, [11.1, back], [11.1, -11], { top: 2.8 })
  face(k, [11.1, -11], [3.3, -11], {
    top: 2.8,
    holes: [
      ...rows([1.4, 6.4], [[0.9, 1.4]], 1.5, { lights: 2 }),
      { x: 3.9, y: 0.15, w: 1.5, h: 2.2, door: '#e2ded2' },
    ],
  })
  upward(
    k,
    [
      [3.2, 2.82, -11.1],
      [11.2, 2.82, -11.1],
      [11.2, 2.86, back],
      [3.2, 2.86, back],
    ],
    'matte:#6f7170'
  )
  chimney(k, 7.07, 1.9, [1.5, 0.75], 8.2, 13.8, { pots: 4 })
  chimney(k, 8.1, -4.9, [1.6, 0.8], 11.8, 15.2, { pots: 5 })
}

// No. 17: broad and calm under a hipped roof, over a semi-basement.
function seventeen(k: Kit) {
  const eaves = 8.3,
    back = -9.85,
    rear = -12.35,
    w = 14.7,
    ridge = 11.89
  const cellar = (x: number): Opening => ({ x, y: 0.2, w: 0.62, h: 0.62, plain: true, sill: false, blind: 0 })
  const pair = (x: number, gap: number, wide: number): Opening[] =>
    [-1, 1].map((s) => ({ x: x + s * gap, y: 5.55, w: wide, h: 1.95, sill: false }))
  face(
    k,
    [0, 0],
    [w, 0],
    {
      top: eaves,
      holes: [
        ...pair(3.45, 0.54, 0.94),
        cellar(1),
        cellar(5.55),
        { x: 7.4, y: 5.55, w: 0.88, h: 1.95, lintel: '#8d7c5e' },
        ...pair(11.9, 0.42, 0.7),
        { x: 7.45, y: 1.12, w: 1.6, h: 2.5, door: '#2a559c' },
      ],
    },
    () => {
      for (const [x, gap] of [
        [3.45, 2.3],
        [11.9, 1.75],
      ]) {
        k.box(x, 5.47, 0.06, gap, 0.14, 0.2, stone)
        k.cyl(x, 6.45, 0.03, 0.06, 0.07, 1.75, stone, 8)
        k.box(x, 7.58, 0.02, gap - 0.1, 0.16, 0.1, '#8d7c5e')
      }
      // Colonnettes and a stone hood about the door.
      for (const s of [-1, 1]) {
        k.box(7.45 + s * 1.02, 1.32, 0.16, 0.34, 0.4, 0.34, stone)
        k.cyl(7.45 + s * 1.02, 2.4, 0.16, 0.09, 0.1, 1.8, stone, 10)
        k.box(7.45 + s * 1.02, 3.42, 0.16, 0.32, 0.26, 0.32, stone)
      }
      k.box(7.45, 3.82, 0.18, 2.7, 0.5, 0.42, stone)
      k.box(7.45, 4.12, 0.22, 2.95, 0.12, 0.54, stone)
      for (const x of [5.6, 9.7, 13.6]) pipe(k, x, 8)
    }
  )
  const across = [0.5, 2.7, 4.9, 7.1, 9.3, 11.5, 13.8]
  for (const u of across) for (const d of [-0.11, 0.11]) k.box(u + d, 7.92, 0.18, 0.08, 0.14, 0.38, '#d8d0bd')
  const lights = (n: number, wide: number, each: number): Opening[] =>
    Array.from({ length: n }, (_, i) => ({
      x: (i - (n - 1) / 2) * each,
      y: 1.95,
      w: wide,
      h: 2.2,
      head: 'shoulder',
    }))
  bay(k, 3.5, 0, 2.8, 0.75, { top: 1.62, finish: gault, front: [cellar(0)] })
  bay(k, 11.9, 0, 2.2, 0.45, { top: 1.62, finish: gault, cant: 0.12, front: [cellar(-0.5), cellar(0.5)] })
  const left = bay(k, 3.5, 0, 2.8, 0.75, {
    base: 1.6,
    top: 5.02,
    front: lights(1, 1.06, 0),
    side: [{ x: 0, y: 1.95, w: 0.6, h: 2.2, head: 'shoulder' }],
    strings: [
      [1.6, 0.16, 0.12],
      [4.32, 0.12, 0.09],
      [4.98, 0.1, 0.09],
    ],
  })
  const right = bay(k, 11.9, 0, 2.2, 0.45, {
    base: 1.6,
    top: 4.92,
    cant: 0.12,
    front: lights(2, 0.76, 0.98),
    strings: [
      [1.6, 0.16, 0.12],
      [4.26, 0.12, 0.09],
      [4.88, 0.1, 0.09],
    ],
  })
  for (const [line, y] of [
    [left, 4.46],
    [right, 4.4],
  ] as const) {
    pierced(k, line, y, 0.48, 'lattice')
    lid(k, line, y + 0.58, 0, 'matte:#8b8e8e', 0.02)
  }
  flight(k, 7.45, 0, 2.1, 1.1, 7, { cheek: gault, going: 0.27, land: 0.75, rail: false })
  // Black railings in front of the basement.
  for (let i = 0; i <= 36; i++) k.box(0.2 + (i * 5.9) / 36, 0.5, 1.3, 0.022, 1.15, 0.022, iron)
  for (const y of [0.12, 1]) k.box(3.15, y, 1.3, 5.9, 0.035, 0.035, iron)
  const bands: [number, number][] = [
    [4.6, 0.15],
    [7.7, 0.12],
  ]
  const side = rows(
    [2, 5, 8],
    [
      [1.7, 2],
      [5.4, 1.8],
    ],
    0.95,
    { lintel: stone }
  )
  face(k, [w, 0], [w, back], { top: eaves, holes: side, bands }, () => pipe(k, 6.4, 8))
  face(
    k,
    [0, rear],
    [0, 0],
    {
      top: eaves,
      holes: rows(
        [1.4, 4.4, 7.4, 10.3],
        [
          [1.7, 2],
          [5.4, 1.8],
        ],
        0.95,
        { lintel: stone }
      ),
      bands,
    },
    () => pipe(k, 5.9, 8)
  )
  face(k, [6.3, rear], [0, rear], {
    top: eaves,
    bands,
    holes: rows(
      [1.6, 4.6],
      [
        [1.7, 1.9],
        [5.4, 1.7],
      ],
      0.95
    ),
  })
  face(k, [6.3, back], [6.3, rear], { top: eaves })
  face(k, [w, back], [6.3, back], { top: eaves, base: 2.9, holes: rows([1.6, 4.2, 6.8], [[5.4, 1.7]], 0.95) })
  face(k, [w, back], [w, rear], { top: 3 })
  face(k, [w, rear], [6.3, rear], {
    top: 3,
    holes: [
      ...rows([1.5, 6.8], [[1.1, 1.4]], 1.3, { lights: 2 }),
      { x: 4.2, y: 0.25, w: 1, h: 2.4, door: '#39434b' },
    ],
  })
  upward(
    k,
    [
      [6.3, 2.95, rear - 0.2],
      [w + 0.1, 2.95, rear - 0.2],
      [w + 0.1, 3.5, back],
      [6.3, 3.5, back],
    ],
    slate
  )
  const pitch = (ridge - eaves) / 4.93,
    wing = eaves + 3.15 * pitch,
    hip = (y: number) => (y - eaves) / pitch
  roof(k, {
    axis: 'u',
    across: [back, 0],
    eaves,
    ridge,
    ends: [hip, (y) => w - hip(y)],
    out: [0.4, 0.45],
  })
  for (const s of [0, 1]) {
    const [e, r] = s ? [w + 0.4, w - 4.93] : [-0.4, 4.93]
    const low = eaves - 0.4 * pitch
    upward(
      k,
      [
        [e, low, back - 0.4],
        [e, low, 0.42],
        [r, ridge, back / 2],
      ],
      slate
    )
    k.box(e, low - 0.03, back / 2, 0.12, 0.13, -back + 0.8, iron)
  }
  // The rear wing runs into the main slope.
  roof(k, {
    axis: 'v',
    across: [0, 6.3],
    eaves,
    ridge: wing,
    ends: [(y) => rear + hip(y), (y) => Math.min(back + hip(y), back / 2)],
    out: [0.4, 0.4],
    gutter: [
      [rear - 0.3, back],
      [rear - 0.3, back],
    ],
  })
  upward(
    k,
    [
      [-0.4, eaves - 0.4 * pitch, rear - 0.4],
      [6.7, eaves - 0.4 * pitch, rear - 0.4],
      [3.15, wing, rear + 3.15],
    ],
    slate
  )
  k.box(3.15, 7.98, rear - 0.42, 7.1, 0.13, 0.12, iron)
  // White dormer in the front slope.
  k.at(6.3, 0, -2.3, 0, () => {
    const at = 9.98
    k.box(0, at + 0.42, -0.55, 1.15, 0.95, 1.3, white)
    tile(k, 0, at + 0.45, 0.112, 0.9, 0.66, 'glass:#3b4752')
    k.box(0, at + 0.45, 0.12, 0.05, 0.7, 0.03, white)
    k.box(0, at + 0.95, -0.5, 1.4, 0.1, 1.5, '#d9d5ca')
  })
  chimney(k, 7.1, -6.4, [2, 0.7], 10.6, 12.7, { pots: 6 })
  chimney(k, 13.3, -5.6, [0.75, 1.3], 8.8, 12.6, { pots: 3 })
}

// No. 19: an L with a stone oriel over creeper and an ironwork verandah.
function nineteen(k: Kit) {
  const eaves = 7.9,
    ridge = 11.1,
    w = 5.65,
    back = -12.42,
    set = -2.8,
    rear = -7.63
  const bands: [number, number][] = pairs([4.55, 0.14, 6.55, 0.1, 6.9, 0.14])
  const gabled: Vec2[] = gable(w, eaves, ridge)
  face(
    k,
    [0, 0],
    [w, 0],
    {
      top: gabled,
      bands,
      holes: [{ x: 2.82, y: 8.25, w: 0.9, h: 1.45, head: 'shoulder', lintel: stone, blind: 0.5 }],
    },
    () => {
      const line: P3 = [-0.05, w / 2, w + 0.05]
      rake(k, line, [eaves, ridge], [0, 0.12], 0.17, red)
      rake(k, line, [eaves, ridge], [0.12, 0.42], 0.12, gault)
      corbels(k, [0.35, w / 2, w - 0.35], [eaves + 0.38, ridge], 0.42, dark)
      for (const x of [0.16, w - 0.16]) k.box(x, 7.52, 0.05, 0.36, 0.5, 0.16, red)
    }
  )
  // Brick below, stone at first floor.
  const wide = 2.9
  bay(k, 2.9, 0, wide, 0.75, {
    top: 4.6,
    finish: gault,
    front: [{ x: 0, y: 1.25, w: 1.1, h: 2.2 }],
    side: [{ x: 0, y: 1.25, w: 0.6, h: 2.2 }],
  })
  const line = bay(k, 2.9, 0, wide, 0.75, {
    base: 4.6,
    top: 7.2,
    front: [{ x: 0, y: 4.95, w: 1.12, h: 1.9, head: 'shoulder', blind: 0 }],
    side: [{ x: 0, y: 4.95, w: 0.62, h: 1.9, head: 'shoulder' }],
    strings: [
      [4.55, 0.16, 0.1],
      [7.02, 0.14, 0.08, dark],
    ],
  })
  lid(k, line, 7.25, 0.55, slate, 0.2)
  const verge: [End, End] = [back - 0.15, 0.2]
  roof(k, { axis: 'v', across: [0, w], eaves, ridge, ends: verge, gutter: [true, [set - 0.2, 0.1]] })
  roof(k, {
    axis: 'u',
    across: [rear, set],
    eaves: 7.5,
    ridge: 11,
    ends: [(y) => Math.min(w, w - (y - eaves) / 1.133), 14.8],
    gutter: [true, true],
  })
  const pointed = (x: number): Opening => ({ x, y: 5.05, w: 0.84, h: 1.75, head: 'shoulder', lintel: stone })
  const side = {
    holes: rows(
      [3.4, 9],
      [
        [1.5, 2],
        [5, 1.8],
      ],
      0.95,
      { lintel: stone }
    ),
    bands,
  }
  face(
    k,
    [w, set],
    [14.65, set],
    {
      top: 7.5,
      bands,
      holes: [
        { x: 0.62, y: 5.05, w: 0.6, h: 1.6 },
        pointed(3.85),
        pointed(5.25),
        { x: 0.85, y: 0.6, w: 1.05, h: 2.6, door: '#1f3f8f' },
        { x: 4.6, y: 0.75, w: 1.1, h: 2.5, sill: false },
        { x: 7, y: 0.75, w: 1.1, h: 2.5, sill: false },
      ],
    },
    () => {
      teeth(k, 0, 9, 7.12, 0.45, [0.2, 0.16, 0.1], dark)
      k.box(0.75, 6.95, 0.12, 1.6, 0.14, 0.3, red)
    }
  )
  // Gabled half dormer over the pair of sashes.
  dormer(k, {
    u: 10.2,
    v: set,
    w: 1.35,
    base: 7.3,
    eaves: 8.7,
    ridge: 9.75,
    slope: (y) => set - (y - 7.5) * 0.69,
    hole: { x: 0.675, y: 7.72, w: 0.66, h: 1.15, head: 'shoulder', sill: stone },
  })
  verandah(k, set)
  k.box(6.5, 0.28, set + 0.5, 1.5, 0.56, 1, stone)
  face(k, [w, 0], [w, set], { top: eaves, bands })
  face(k, [0, back], [0, 0], { top: eaves, ...side }, () =>
    teeth(k, 0.2, 12.2, 7.5, 0.6, [0.22, 0.2, 0.1], dark)
  )
  face(k, [14.65, set], [14.65, rear], {
    top: pairs([0, 7.5, 2.415, 11, 4.83, 7.5]),
    bands,
    holes: rows(
      [1.1],
      [
        [1.5, 2],
        [5, 1.7],
      ],
      0.85
    ),
  })
  face(k, [14.65, rear], [6.1, rear], {
    top: 7.5,
    bands,
    holes: [
      ...rows([1.6, 4.4], [[5, 1.7]], 0.9),
      ...rows([1.6], [[1.5, 1.9]], 0.9),
      { x: 4.4, y: 0.3, w: 1, h: 2.5, door: '#39434b' },
    ],
  })
  face(k, [6.1, rear], [6.1, back], {
    top: eaves,
    bands,
    holes: rows(
      [2.4],
      [
        [1.5, 1.9],
        [5, 1.7],
      ],
      0.9
    ),
  })
  face(k, [6.1, back], [0, back], {
    top: gable(6.1, eaves, ridge, 6.1 - w / 2),
    bands,
    holes: rows(
      [1.7, 4.2],
      [
        [1.5, 1.9],
        [5, 1.7],
      ],
      0.9
    ),
  })
  chimney(k, 0.2, -4.2, [0.75, 1.3], -0.4, 13.2, { shoulder: 6, pots: 3 })
  chimney(k, 0.2, -9.4, [0.75, 1.1], -0.4, 12.8, { shoulder: 6, pots: 2 })
  chimney(k, 13.2, -5.4, [0.8, 1.4], 9.6, 13.4, { pots: 3 })
  // Virginia creeper, cut round the windows.
  const green = '#6b7a3a',
    turning = '#a2603c'
  const climb = (u: number, v: number, yaw: number, patches: Vec2[][], colour = green, other?: string) =>
    k.at(u, 0, v, yaw, () => creeper(k, patches, colour, other))
  climb(
    0,
    0,
    0,
    [
      pairs([0, -0.1, 1.5, -0.1, 1.5, 4.5, 0.7, 4.35, 0, 3.9]),
      pairs([4.35, -0.1, 5.7, -0.1, 5.7, 4.1, 4.35, 4.6]),
    ],
    green,
    turning
  )
  climb(
    2.2,
    0.75,
    0,
    [
      pairs([-0.02, 3.5, 1.42, 3.5, 1.42, 4.9, 0.7, 5, -0.02, 4.8]),
      pairs([-0.02, -0.1, 1.42, -0.1, 1.42, 1.1, -0.02, 1.1]),
    ],
    green,
    turning
  )
  const foot = pairs([0, -0.1, 1.08, -0.1, 1.08, 1.15, 0, 1.15])
  climb(1.45, 0, -Math.PI / 4, [pairs([0, 3.5, 1.08, 3.5, 1.08, 4.8, 0, 4.6]), foot], green, turning)
  climb(3.6, 0.75, Math.PI / 4, [pairs([-0.02, 3.5, 1.05, 3.5, 1.05, 4.7, -0.02, 4.9]), foot], green, turning)
  climb(5.65, 0, Math.PI / 2, [pairs([-0.05, -0.1, 2.8, -0.1, 2.8, 4.1, 1.4, 4.3, -0.05, 4.1])])
  climb(5.65, set, 0, [pairs([1.5, -0.1, 3.1, -0.1, 3.3, 3.2, 2.6, 4.2, 0.1, 4.3, 0.1, 3.5, 1.5, 3.4])])
  climb(0, back, -Math.PI / 2, [pairs([9.8, -0.1, 12.47, -0.1, 12.47, 3.9, 11, 4.1, 9.8, 3.1])], turning, green)
}
type End = number | ((y: number) => number)

/** A gabled dormer whose front stands on the wall below. `slope` is where the main roof reaches each height. */
export function dormer(
  k: Kit,
  {
    u,
    v,
    w,
    base,
    eaves,
    ridge,
    slope,
    hole,
    finish = gault,
    verge = stone,
  }: {
    u: number
    v: number
    w: number
    base: number
    eaves: number
    ridge: number
    slope: (y: number) => number
    hole: Opening
    finish?: string
    verge?: string
  }
) {
  face(
    k,
    [u - w / 2, v + 0.02],
    [u + w / 2, v + 0.02],
    {
      finish,
      base,
      top: gable(w, eaves, ridge),
      holes: [hole],
    },
    () => rake(k, [-0.12, w / 2, w + 0.12], [eaves - 0.1, ridge + 0.02], [0, 0.16], 0.1, verge)
  )
  for (const s of [-1, 1])
    k.at(u + (s * w) / 2, 0, v, (s * Math.PI) / 2, () => {
      // Each cheek is a triangle between the front and the main slope.
      const far = s * (slope(eaves) - v)
      const low = Math.max(base, 0)
      const cheek: P3[] = [
        [-s * 0.02, low, 0],
        [-far, eaves, 0],
        [-s * 0.02, eaves, 0],
      ]
      sheet(k, s > 0 ? cheek : [cheek[0], cheek[2], cheek[1]], finish)
    })
  roof(k, {
    axis: 'v',
    across: [u - w / 2, u + w / 2],
    eaves,
    ridge,
    ends: [slope, v + 0.14],
    out: [0.12, 0.12],
    gutter: [false, false],
  })
}

/** Curved metal roof on black trellis posts, in front of the wall at v. */
function verandah(k: Kit, v: number) {
  const from = 9.35,
    to = 14.75,
    depth = 1.55
  const curve: Vec2[] = [
    [0, 4.15],
    [0.5, 3.62],
    [1.05, 3.32],
    [depth + 0.12, 3.18],
  ]
  curve.slice(1).forEach(([d, y], i) => {
    const [D, Y] = curve[i]
    upward(
      k,
      [
        [from, y, v + d],
        [to, y, v + d],
        [to, Y, v + D],
        [from, Y, v + D],
      ],
      'metal:#6d6f6c'
    )
    upward(
      k,
      [
        [from, y - 0.02, v + d],
        [to, y - 0.02, v + d],
        [to, Y - 0.02, v + D],
        [from, Y - 0.02, v + D],
      ],
      '#5a5b57',
      -1
    )
  })
  for (let u = from; u <= to + 0.01; u += (to - from) / 12)
    curve
      .slice(1)
      .forEach(([d, y], i) =>
        k.rod(u, curve[i][1] + 0.015, v + curve[i][0], u, y + 0.015, v + d, 0.018, 'metal:#6d6f6c', 4)
      )
  const front = v + depth
  k.box((from + to) / 2, 3.12, front, to - from, 0.08, 0.06, iron)
  k.box((from + to) / 2, 2.86, front, to - from, 0.03, 0.03, iron)
  const posts = [from + 0.05, 11.15, 12.95, to - 0.05]
  for (const u of posts) {
    for (const d of [-0.11, 0.11]) k.box(u + d, 1.55, front, 0.03, 3.15, 0.03, iron)
    for (let i = 0; i < 7; i++)
      k.rod(u - 0.11, 0.1 + i * 0.42, front, u + 0.11, 0.52 + i * 0.42, front, 0.01, iron, 4)
    // Curling brackets under the beam.
    for (const s of [-1, 1]) {
      const x = u + s * 0.13
      if (x + s * 0.6 < from || x + s * 0.6 > to) continue
      k.rod(x, 2.35, front, x + s * 0.22, 2.78, front, 0.014, iron, 4)
      k.rod(x + s * 0.22, 2.78, front, x + s * 0.62, 3.06, front, 0.014, iron, 4)
      k.rod(x, 2.8, front, x + s * 0.32, 3.06, front, 0.012, iron, 4)
    }
  }
  for (let i = 0; i + 1 < posts.length; i++) {
    if (i === 1) continue
    const [a, b] = [posts[i] + 0.11, posts[i + 1] - 0.11]
    k.box((a + b) / 2, 0.85, front, b - a, 0.03, 0.03, iron)
    k.box((a + b) / 2, 0.15, front, b - a, 0.03, 0.03, iron)
    for (let j = 0; j < 6; j++) {
      const l = a + (j * (b - a)) / 6
      k.rod(l, 0.15, front, l + (b - a) / 6, 0.85, front, 0.009, iron, 4)
      k.rod(l + (b - a) / 6, 0.15, front, l, 0.85, front, 0.009, iron, 4)
    }
  }
}

// The two-storey range behind No. 7. No photograph was found.
function mews(k: Kit) {
  const w = 5.55,
    l = 19.1,
    eaves = 5.7,
    ridge = 7.5
  const gabled: Vec2[] = gable(w, eaves, ridge)
  const bands: [number, number][] = [[2.95, 0.12]]
  face(k, [0, 0], [w, 0], { top: gabled, bands, holes: rows([w / 2], [[3.6, 1.4]], 0.9, { lintel: stone }) })
  face(k, [w, -l], [0, -l], { top: gabled, bands, holes: rows([w / 2], [[3.6, 1.4]], 0.9, { lintel: stone }) })
  const units = [0, 1, 2, 3].map((i) => (i + 0.5) * (l / 4))
  face(
    k,
    [w, 0],
    [w, -l],
    {
      top: eaves,
      bands,
      holes: units.flatMap((x, i): Opening[] => {
        const s = i % 2 ? 1 : -1
        return [
          { x: x - s * 1.25, y: 0.12, w: 1, h: 2.35, door: '#e9e6dc', lintel: stone },
          { x: x + s * 0.7, y: 0.95, w: 1.15, h: 1.4, lights: 2, lintel: stone },
          ...[-1.25, 0.95].map((d): Opening => ({ x: x + s * d, y: 3.6, w: 0.9, h: 1.35, lights: 2 })),
        ]
      }),
    },
    () => {
      for (const x of [4.78, 9.55, 14.33]) pipe(k, x, 5.5)
      teeth(k, 0, l, 5.42, 0.6, [0.2, 0.12, 0.07], red)
    }
  )
  face(k, [0, -l], [0, 0], { top: eaves, bands, holes: rows([3, 7.4, 12, 16.4], [[3.7, 1.1]], 0.8) }, () =>
    pipe(k, 9.55, 5.5)
  )
  roof(k, { axis: 'v', across: [0, w], eaves, ridge, ends: [-l - 0.12, 0.12] })
  for (const v of [-4.8, -14.3]) chimney(k, w / 2, v, [0.6, 1.1], ridge - 0.4, 8.9, { pots: 4 })
}

export const westVillas: Record<string, Home> = {
  w134809477: villa('w134809477', mews, 'stock:#d8d4bc'),
  w134809479: villa('w134809479', nine, 'stock:#e2dfcb'),
  w134809483: villa('w134809483', thirteen, 'stock:#d9d6c0'),
  w134809482: villa('w134809482', seventeen, 'stock:#c9c9b9'),
  w134809485: villa('w134809485', nineteen, 'stock:#dcdac5'),
}
