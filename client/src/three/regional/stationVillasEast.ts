import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { hedge, sheet, type P3 } from './placeParts'
import { pairs } from './places/plans/stationVillas'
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
  grey,
  iron,
  lid,
  panel,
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
  voussoirs,
  white,
  type Opening,
} from './stationVillaParts'
import { dormer, villa } from './stationVillasWest'

type Bands = [y: number, h: number, finish?: string][]
/** Brick courses and stepped corbels under the slopes of a front gable of width w. */
function verge(k: Kit, w: number, eaves: number, top: number, peak = w / 2, tint = dark) {
  const line: P3 = [-0.05, peak, w + 0.05]
  rake(k, line, [eaves, top], [0, 0.12], 0.17, red)
  rake(k, line, [eaves, top], [0.12, 0.42], 0.12, gault)
  corbels(k, [0.35, peak, w - 0.35], [eaves + 0.38, top], 0.42, tint)
  for (const x of [0.16, w - 0.16]) k.box(x, eaves - 0.38, 0.05, 0.36, 0.5, 0.16, red)
}
const rear = (x: number): Opening => ({ x, y: 0.3, w: 1, h: 2.5, door: '#39434b' })

// No. 21: three storeys, the tallest eaves of the row.
function twentyOne(k: Kit) {
  const eaves = 10,
    front = 1.97,
    w = 5.7,
    from = 8.9
  const bands: Bands = pairs([2.95, 0.12, 4.3, 0.14, 6.15, 0.12, 7.6, 0.1])
  const floors: Vec2[] = pairs([1.35, 2, 4.9, 1.8, 8.05, 1.5])
  face(
    k,
    [0, 0],
    [from, 0],
    {
      top: eaves,
      bands,
      holes: [
        { x: 2.25, y: 8.05, w: 0.82, h: 1.6, lights: 2, lintel: stone },
        { x: 3.75, y: 8.05, w: 0.82, h: 1.6, lights: 2, lintel: stone },
        { x: 7.55, y: 8.05, w: 0.86, h: 1.5, lights: 2 },
        { x: 7.6, y: 4.75, w: 0.98, h: 2.35, head: 'round', lights: 2, arch: [0.36, red, grey, grey] },
        { x: 7.45, y: 0.35, w: 1.7, h: 2.7, door: '#33383b' },
      ],
    },
    () => {
      teeth(k, 0, from, 9.55, 0.6, [0.22, 0.2, 0.12], dark)
      k.box(from / 2, 9.8, 0.05, from, 0.1, 0.14, red)
      pipe(k, 1, 9.7)
      pipe(k, 5.7, 9.7)
    }
  )
  // Gablet with red zigzags over the pair of sashes.
  dormer(k, {
    u: 3,
    v: 0,
    w: 2.7,
    base: 9.9,
    eaves: 10.35,
    ridge: 12.05,
    slope: (y) => -(y - eaves) * 1.411,
    hole: { x: 1.35, y: 10.75, w: 0.2, h: 0.3, plain: true, sill: false, blind: 0 },
  })
  k.at(3, 0, 0.04, 0, () => {
    for (const [y, half] of pairs([10.15, 1.2, 10.55, 0.9, 11, 0.55]))
      for (const s of [-1, 1])
        for (const t of [0, 1]) {
          const [a, b] = [s * half * (0.35 + 0.33 * t), s * half * (0.68 + 0.33 * t)]
          const [l, r] = [Math.min(a, b), Math.max(a, b)]
          sheet(
            k,
            [
              [l, y + (t ? 0.16 : 0), 0.02],
              [r, y + (t ? 0 : 0.16), 0.02],
              [r, y + (t ? 0.12 : 0.28), 0.02],
              [l, y + (t ? 0.28 : 0.12), 0.02],
            ],
            red
          )
        }
  })
  const line = bay(k, 2.95, 0, 2.6, 0.75, {
    top: 7.2,
    front: [
      { x: 0, y: 1.35, w: 1.04, h: 2.1 },
      { x: 0, y: 4.85, w: 1.04, h: 1.95 },
    ],
    side: [
      { x: 0, y: 1.35, w: 0.6, h: 2.1 },
      { x: 0, y: 4.85, w: 0.6, h: 1.95 },
    ],
    strings: [
      [1.05, 0.12, 0.08],
      [3.72, 0.14, 0.09],
      [4.5, 0.14, 0.09],
      [6.98, 0.16, 0.08, dark],
    ],
  })
  lid(k, line, 7.22, 0.6, slate, 0.18)
  // Slate canopy over the entrance.
  k.at(7.45, 0, 0, 0, () => {
    const [l, r] = [-1.3, 1.4]
    upward(
      k,
      [
        [l, 3.45, 1.35],
        [r, 3.45, 1.35],
        [r, 4.35, 0],
        [l, 4.35, 0],
      ],
      slate
    )
    upward(
      k,
      [
        [l, 3.43, 1.35],
        [r, 3.43, 1.35],
        [r, 4.33, 0],
        [l, 4.33, 0],
      ],
      '#5d584f',
      -1
    )
    k.box(0.05, 3.4, 1.34, 2.7, 0.14, 0.08, iron)
    k.box(l + 0.06, 1.6, 1.25, 0.1, 3.6, 0.1, '#33383b')
    k.box(0, 0.12, 0.6, 1.9, 0.24, 1.1, stone)
  })
  face(k, [from, 0], [from, front], { top: eaves, bands })
  const wide: Opening = { x: 2.85, y: 7.14, w: 2.5, h: 0.75, head: 'segment', rise: 0.73 }
  face(
    k,
    [from, front],
    [from + w, front],
    {
      top: gable(w, eaves, 13.2),
      bands: pairs([4.3, 0.14, 7.35, 0.12, 10.25, 0.12, 10.7, 0.1]),
      holes: [
        { x: 2.85, y: 8.85, w: 0.96, h: 1.95, head: 'pointed', rise: 0.5, lights: 2, arch: [0.24, stone] },
        { x: 2.27, y: 5.15, w: 0.94, h: 1.75, blind: 0 },
        { x: 3.43, y: 5.15, w: 0.94, h: 1.75, blind: 0.47 },
        { x: 1.6, y: 1.3, w: 1.05, h: 2 },
        { x: 2.85, y: 1.3, w: 1.05, h: 2 },
        { x: 4.1, y: 1.3, w: 1.05, h: 2 },
      ],
    },
    () => {
      verge(k, w, eaves, 13.2)
      panel(k, wide, 0.02, '#a89a7c')
      voussoirs(k, wide, [0.42, red, grey, grey], 0.03)
      // Herringbone brick under the arch.
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 3 - Number(i < 2 || i > 5) - Number(!i || i > 6); j++)
          tilted(k, 1.8 + i * 0.3, 7.24 + j * 0.2, i % 2 ? 1 : -1)
      k.box(2.85, 7.02, 0.02, 2.7, 0.24, 0.1, stone)
      k.cyl(2.85, 6, 0.0, 0.055, 0.065, 1.7, stone, 8)
      // Ivy to the first floor, cut round the windows.
      creeper(
        k,
        [
          [
            [0, 3.5],
            [w, 3.5],
            [w, 4.9],
            [4, 5.1],
            [2.6, 4.75],
            [1, 4.9],
            [0, 4.3],
          ],
          pairs([0, -0.1, 1, -0.1, 1, 3.5, 0, 3.5]),
          [
            [4.65, -0.1],
            [w, -0.1],
            [w, 3.5],
            [4.65, 3.5],
          ],
          pairs([1, -0.1, 4.65, -0.1, 4.65, 1.15, 1, 1.15]),
        ],
        '#48602f',
        undefined,
        0.24
      )
    }
  )
  const side = rows([2.6, 7.6], floors, 0.9, { lintel: stone })
  face(k, [from + w, front], [from + w, -8], { top: eaves, holes: side, bands }, () => {
    teeth(k, 0, 9.9, 9.5, 0.6, [0.22, 0.2, 0.1], dark)
    pipe(k, 4.2, 9.6)
  })
  face(k, [from + w, -8], [7.4, -8], {
    top: [
      [0, eaves],
      [w / 2, 13.2],
      [w, eaves],
      [7.2, eaves],
    ],
    bands,
    holes: [...rows([1.7, 4.4], floors.slice(1), 0.9), ...rows([4.4], [floors[0]], 0.9), rear(1.7)],
  })
  face(k, [7.4, -7.62], [7.4, -11.84], { top: eaves, bands, holes: rows([2.1], floors, 0.85) })
  face(k, [7.4, -11.84], [1.1, -11.84], {
    top: gable(6.3, eaves, 12.7),
    bands,
    holes: [...rows([1.6, 4.7], floors.slice(1), 0.9), ...rows([4.7], [floors[0]], 0.9), rear(1.6)],
  })
  face(k, [1.1, -11.84], [1.1, -7.62], { top: eaves, bands, holes: rows([2.1], floors, 0.85) })
  face(k, [1.1, -7.62], [0, -7.62], { top: eaves, bands })
  face(k, [0, -7.62], [0, 0], {
    top: gable(7.62, eaves, 12.7),
    bands,
    holes: rows([1.3, 6.4], floors, 0.85, { lintel: stone }),
  })
  const step = (y: number) => (y - eaves) / 1.123
  roof(k, {
    axis: 'v',
    across: [from, from + w],
    eaves,
    ridge: 13.2,
    ends: [-8.15, front + 0.2],
    gutter: [[0, front + 0.1], true],
  })
  roof(k, {
    axis: 'u',
    across: [-7.62, 0],
    eaves,
    ridge: 12.7,
    ends: [-0.15, (y) => from + step(y)],
    gutter: [true, true],
  })
  roof(k, {
    axis: 'v',
    across: [1.1, 7.4],
    eaves,
    ridge: 12.7,
    ends: [-12, (y) => Math.min(-3.81, -7.62 + (y - eaves) * 1.411)],
    gutter: [
      [-12, -7.8],
      [-12, -7.8],
    ],
  })
  chimney(k, 0.15, -3.81, [0.8, 1.5], -0.4, 15, { shoulder: 7.4, pots: 4 })
  chimney(k, from + w - 0.1, -3.2, [0.8, 1.5], -0.4, 15, { shoulder: 7.4, pots: 4 })
}
function tilted(k: Kit, x: number, y: number, s: number) {
  k.at(x, 0, 0.03, 0, () => {
    const [a, b] = s > 0 ? [0, 0.16] : [0.16, 0]
    sheet(
      k,
      [
        [-0.15, y + a, 0],
        [0.15, y + b, 0],
        [0.15, y + b + 0.09, 0],
        [-0.15, y + a + 0.09, 0],
      ],
      red
    )
  })
}

// No. 23: a steep gable beside a low crested roof with a hipped bay.
function twentyThree(k: Kit) {
  const eaves = 8.6,
    low = 7.4,
    ridge = 11.5,
    peak = -6.5,
    back = -11.4,
    from = 6.05,
    w = 5.5,
    front = 2.08
  const pitch = (ridge - low) / -peak
  const bands: Bands = [
    [3.95, 0.3],
    [6.55, 0.14],
  ]
  const floors: Vec2[] = [
    [1.3, 2.1],
    [4.95, 1.8],
  ]
  face(
    k,
    [0, 0],
    [from, 0],
    {
      top: low,
      bands: [[3.95, 0.3]],
      holes: [
        { x: 5.05, y: 4.95, w: 0.88, h: 1.9, lintel: stone, blind: 0.3 },
        { x: 5.05, y: 0.75, w: 1.12, h: 2.95, head: 'round', door: '#1b1d1f', arch: [0.36, red, dark] },
      ],
    },
    () => {
      for (const s of [-1, 1]) {
        k.box(5.05 + s * 0.74, 3.05, 0.05, 0.3, 0.2, 0.16, stone)
        k.box(5.05 + s * 0.74, 1.35, 0.03, 0.26, 3.2, 0.1, dark)
      }
      teeth(k, 0, from, 7.0, 0.36, [0.14, 0.2, 0.1], stone)
      pipe(k, 4.1, 7.1)
    }
  )
  const line = bay(k, 2.55, 0, 3.1, 0.85, {
    top: low,
    bands: [[4.05, 0.26, dark]],
    front: [
      { x: -0.38, y: 1.2, w: 0.62, h: 2.25, blind: 0.47 },
      { x: 0.38, y: 1.2, w: 0.62, h: 2.25, blind: 0.47 },
      { x: 0, y: 5, w: 1.05, h: 2, blind: 0.47 },
    ],
    side: [
      { x: 0, y: 1.2, w: 0.66, h: 2.25 },
      { x: 0, y: 5, w: 0.66, h: 2 },
    ],
    strings: [
      [0.92, 0.14, 0.08],
      [3.7, 0.12, 0.07],
      [4.72, 0.16, 0.1],
      [7.1, 0.12, 0.1, dark],
    ],
  })
  // Its hipped cap runs back into the main slope.
  const eave = line.map(([u, v], i): P3 => [u + (i < 2 ? -0.2 : 0.2), 7.38, v ? v + 0.2 : 0]),
    apex: P3 = [2.55, 9.75, -0.45],
    join: P3 = [2.55, 9.75, -(9.75 - low) / pitch]
  for (const [a, b] of pairs([0, 1, 1, 2, 2, 3])) upward(k, [eave[a], eave[b], apex], slate)
  upward(k, [[eave[0][0], 7.38, 0.03], apex, join], slate)
  upward(k, [[eave[3][0], 7.38, 0.03], apex, join], slate)
  course(k, line, 7.24, 0.14, 0.24, iron)
  for (const i of [1, 2]) k.rod(...eave[i], ...apex, 0.05, 'metal:#9aa0a2', 5)
  face(k, [from, 0], [from, front], { top: eaves, bands }, () => {
    // Wrought iron lamp by the door.
    k.rod(1, 3.3, 0, 1, 3.5, 0.45, 0.02, iron, 5)
    k.cyl(1, 3.25, 0.45, 0.06, 0.16, 0.2, '#d8d6cc', 8)
  })
  face(
    k,
    [from, front],
    [from + w, front],
    {
      top: gable(w, eaves, 12.5),
      bands: [...bands, [9.95, 0.12]],
      holes: [
        { x: 2.75, y: 8.1, w: 0.9, h: 1.65, sill: stone, lintel: stone, blind: 0.5 },
        {
          x: 2.75,
          y: 11.1,
          w: 0.2,
          h: 0.55,
          head: 'pointed',
          rise: 0.2,
          plain: true,
          sill: false,
          blind: 0,
          arch: [0.12, red],
        },
      ],
    },
    () => {
      verge(k, w, eaves, 12.5)
      voussoirs(k, { x: 2.75, y: 9, w: 1.25, h: 1.4, head: 'segment', rise: 0.3 }, [0.3, red, 'brick:#a87764'])
      creeper(
        k,
        [
          [
            [4.45, -0.1],
            [w, -0.1],
            [w, 6.4],
            [5.1, 6.9],
            [4.6, 5.6],
          ],
        ],
        '#5c7a34',
        '#7b5a34',
        0.2
      )
    }
  )
  const second = bay(k, from + 2.6, front, 2.5, 0.7, {
    top: 7.05,
    bands: [[4.1, 0.26]],
    front: [
      { x: 0, y: 1.3, w: 0.9, h: 2.1, blind: 0.47 },
      { x: 0, y: 4.95, w: 0.9, h: 1.8, blind: 0.47 },
    ],
    side: [
      { x: 0, y: 1.3, w: 0.56, h: 2.1 },
      { x: 0, y: 4.95, w: 0.56, h: 1.8 },
    ],
    strings: [
      [1.05, 0.12, 0.08],
      [3.62, 0.12, 0.07],
      [4.7, 0.14, 0.09],
      [6.88, 0.12, 0.08, dark],
    ],
  })
  lid(k, second, 7.08, 0.55, slate, 0.18)
  flight(k, 5.05, 0, 1.4, 0.72, 4, { cheek: '#b3a98f', rail: false })
  const side = rows([3, 7.4, 11.6], floors, 0.9, { lintel: stone })
  face(k, [from + w, front], [from + w, back], { top: eaves, holes: side, bands }, () => {
    teeth(k, 0, 13.4, 8.15, 0.6, [0.22, 0.2, 0.1], dark)
    pipe(k, 5.3, 8.3)
  })
  face(k, [from + w, back], [from, back], {
    top: gable(w, eaves, 12.5),
    bands,
    holes: [...rows([1.5, 4], [floors[1]], 0.9), ...rows([1.5], [floors[0]], 0.9), rear(4)],
  })
  face(k, [from, back], [0, back], { top: low, bands: [[3.95, 0.3]], holes: rows([1.6, 4.4], floors, 0.9) })
  face(
    k,
    [0, back],
    [0, 0],
    {
      top: gable(-back, low, ridge, peak - back),
      bands,
      holes: rows([2, 7.6], floors, 0.9, { lintel: stone }),
    },
    () =>
      creeper(k, [pairs([8.6, -0.1, 11.4, -0.1, 11.4, 5.7, 10.4, 6.3, 9.3, 4.6])], '#48602f', undefined, 0.24)
  )
  creeperFront(k, pairs([0, -0.1, 1, -0.1, 1, 5.2, 0.6, 6.2, 0, 5.9]))
  roof(k, { axis: 'v', across: [from, from + w], eaves, ridge: 12.5, ends: [back - 0.15, front + 0.2] })
  roof(k, {
    axis: 'u',
    across: [back, 0],
    peak,
    eaves: low,
    ridge,
    ends: [-0.15, (y) => from + ((y - low) / (ridge - low)) * 2.04],
    gutter: [true, [-0.15, from]],
    crest: '#5b5f62',
  })
  for (let u = 0.2; u < 7.6; u += 0.34) k.box(u, ridge + 0.16, peak, 0.12, 0.2, 0.03, '#5b5f62')
  chimney(k, 8.1, -9.8, [1.5, 0.8], 10.8, 14.2, { pots: 4 })
  chimney(k, 0.15, peak, [0.8, 1.5], -0.4, 14.2, { shoulder: 6.6, pots: 4 })
}
const creeperFront = (k: Kit, patch: Vec2[]) =>
  k.at(0, 0, 0, 0, () => creeper(k, [patch], '#48602f', undefined, 0.24))

// No. 25: a tall gable, whose front was not seen, and a low crested range.
function twentyFive(k: Kit) {
  const eaves = 8.6,
    top = 12.1,
    low = 7.3,
    from = 5.55,
    to = 11.4,
    front = -0.1,
    back = -8.65,
    rearmost = -11.95,
    peak = 2.6
  const floors: Vec2[] = [
    [1.3, 2.1],
    [4.95, 1.8],
  ]
  const bands: Bands = pairs([3.4, 0.12, 3.95, 0.12, 4.75, 0.14, 6.95, 0.1])
  face(
    k,
    [0, 0],
    [from, 0],
    {
      top: gable(from, eaves, top, peak),
      bands: pairs([4.45, 0.14, 6.95, 0.14, 9.9, 0.12]),
      holes: [{ x: peak, y: 8.1, w: 0.9, h: 1.6, head: 'segment', arch: [0.28, red, 'brick:#a87764'] }],
    },
    () => verge(k, from, eaves, top, peak)
  )
  const line = bay(k, 2.6, 0, 2.5, 0.7, {
    top: 7.05,
    front: [
      { x: 0, y: 1.3, w: 0.9, h: 2.1 },
      { x: 0, y: 4.95, w: 0.9, h: 1.8 },
    ],
    side: [
      { x: 0, y: 1.3, w: 0.56, h: 2.1 },
      { x: 0, y: 4.95, w: 0.56, h: 1.8 },
    ],
    strings: [
      [1.05, 0.12, 0.08],
      [3.7, 0.12, 0.07],
      [4.7, 0.14, 0.09],
      [6.88, 0.12, 0.08, dark],
    ],
  })
  lid(k, line, 7.08, 0.55, slate, 0.18)
  const xs = [0.95, 2.75, 4.55]
  face(
    k,
    [from, front],
    [to, front],
    {
      top: low,
      bands,
      holes: xs.flatMap((x): Opening[] => [
        {
          x,
          y: 1.25,
          w: 1.02,
          h: 2.35,
          head: 'segment',
          rise: 0.2,
          arch: [0.36, red, 'brick:#a87764', dark, 'brick:#a87764', red],
          blind: 0.47,
        },
        { x, y: 5, w: 0.98, h: 1.9, head: 'shoulder', lintel: '#c79f5e' },
      ]),
    },
    () => k.box((to - from) / 2, 7.2, 0.03, to - from, 0.14, 0.08, dark)
  )
  k.at(0, 0, 0, 0, () =>
    clipped(k, [
      [from + 0.35, 0.75],
      [to - 0.2, 0.75],
    ])
  )
  face(k, [to, front], [to, back], {
    top: gable(-back + front, low, 10, 2.2),
    bands,
    holes: [
      ...rows([6.8], floors, 0.9, { lintel: stone }),
      ...rows([2.9], [floors[1]], 0.8, { lintel: stone }),
    ],
  })
  face(k, [to, back], [from, back], {
    top: low,
    bands,
    holes: [...rows([1.5, 4.3], [floors[1]], 0.9), ...rows([4.3], [floors[0]], 0.9), rear(1.5)],
  })
  face(k, [from, back], [from, rearmost], { top: eaves, bands, holes: rows([1.7], floors, 0.85) })
  face(k, [from, rearmost], [0, rearmost], {
    top: gable(from, eaves, top, from - peak),
    bands,
    holes: rows([1.4, 4.1], floors, 0.9),
  })
  face(
    k,
    [0, rearmost],
    [0, 0],
    { top: eaves, bands, holes: rows([2, 5.6, 9.6], floors, 0.9, { lintel: stone }) },
    () => {
      teeth(k, 0, 11.9, 8.15, 0.6, [0.22, 0.2, 0.1], dark)
      pipe(k, 7.6, 8.3)
    }
  )
  face(k, [from, front], [from, 0], { top: eaves })
  roof(k, {
    axis: 'v',
    across: [0, from],
    peak,
    eaves,
    ridge: top,
    ends: [rearmost - 0.15, 0.2],
    gutter: [true, [rearmost, back]],
  })
  roof(k, {
    axis: 'u',
    across: [back, front],
    peak: -2.3,
    eaves: low,
    ridge: 10,
    ends: [(y) => from - ((y - low) / 2.7) * 1.18, to + 0.12],
    crest: red,
  })
  for (let u = 4.8; u < to; u += 0.45) k.box(u, 10.11, -2.3, 0.2, 0.12, 0.14, red)
  // Porch at the side, with its arched door.
  const v = -2.6
  face(
    k,
    [to, v],
    [to + 1.95, v],
    {
      top: 3.75,
      bands: [
        [2.2, 0.12, stone],
        [3.2, 0.12],
      ],
      holes: [{ x: 0.95, y: 0.55, w: 1.05, h: 2.4, head: 'round', door: '#1b1d1f', arch: [0.3, red, dark] }],
    },
    () => k.box(0.98, 3.66, 0.04, 1.9, 0.12, 0.14, red)
  )
  face(k, [to + 1.95, v], [to + 1.95, v - 2.6], {
    top: pairs([0, 3.75, 1.3, 4.7, 2.6, 3.75]),
    bands: [[3.2, 0.12]],
  })
  face(k, [to + 1.95, v - 2.6], [to, v - 2.6], { top: 3.75 })
  roof(k, {
    axis: 'u',
    across: [v - 2.6, v],
    eaves: 3.75,
    ridge: 4.7,
    ends: [to, to + 2.05],
    out: [0.15, 0.2],
    crest: red,
  })
  flight(k, to + 0.95, v, 1.5, 0.52, 3, { cheek: '#b3a98f' })
  chimney(k, 10.95, -2.3, [0.75, 1.2], 8.6, 13, { pots: 3 })
  chimney(k, 3.4, -8.2, [0.8, 1.5], 10.8, 13.8, { pots: 4 })
}
/** The hedge follows the ground, which hedge() reads in map heights. */
const clipped = (k: Kit, line: Vec2[]) => hedge(k, line, 1.1, 0.75, '#45602f')

// No. 27: two corbelled gables with a dormer between, and stacks like organ pipes.
function twentySeven(k: Kit) {
  const eaves = 8.5,
    back = -9.75,
    rearmost = -11.6,
    wide = 4.73,
    top = 11.8,
    set = -1.32,
    from = 6.6,
    to = 11.6,
    out = -0.75,
    end = 13.46,
    ridge = 12.1
  const floors: Vec2[] = [
    [1.35, 2.1],
    [4.95, 1.85],
  ]
  const bands: Bands = [
    [3.95, 0.12],
    [4.7, 0.14],
    [7.25, 0.18, dark],
    [8.05, 0.1],
  ]
  const arch: Opening['arch'] = [0.3, red, grey, grey]
  const lit = (x: number, w: number): Opening[] =>
    floors.map(([y, h]) => ({ x, y, w, h, head: 'segment', rise: 0.16, arch, blind: 0.3 }))
  face(
    k,
    [0, 0],
    [wide, 0],
    {
      top: gable(wide, eaves, top),
      bands,
      holes: [
        ...lit(1.45, 0.95),
        ...lit(3.25, 0.95),
        { x: wide / 2, y: 8.55, w: 0.86, h: 1.25, head: 'segment', arch: [0.24, grey, grey, dark], lights: 2 },
      ],
    },
    () => verge(k, wide, eaves, top, wide / 2, red)
  )
  face(k, [wide, 0], [wide, set], { top: eaves, bands })
  // The entrance lies back between the gables.
  face(
    k,
    [wide, set],
    [from, set],
    {
      top: 7.9,
      bands: [
        [3.95, 0.12],
        [4.7, 0.14],
        [7.1, 0.14, dark],
      ],
      holes: [
        {
          x: 0.93,
          y: 0.72,
          w: 1.08,
          h: 2.6,
          head: 'segment',
          rise: 0.2,
          door: '#1b1d1f',
          arch: [0.38, red, grey, dark],
        },
        { x: 0.93, y: 5, w: 0.86, h: 1.8, head: 'segment', arch, blind: 0.5 },
      ],
    },
    () => {
      teeth(k, 0, from - wide, 7.4, 0.2, [0.1, 0.12, 0.1], red)
      k.box((from - wide) / 2, 7.62, 0.06, from - wide, 0.14, 0.16, dark)
      for (const s of [-1, 1]) k.box(0.93 + s * 0.68, 1.6, 0.02, 0.24, 3, 0.07, red)
      pipe(k, 1.76, 7.5)
    }
  )
  flight(k, wide + 0.93, set, 1.3, 0.7, 4, { going: 0.28, land: 0.55, cheek: '#8f8571', rail: false })
  // Black timber dormer.
  dormer(k, {
    u: wide + 0.93,
    v: set - 0.1,
    w: 1.3,
    base: 7.85,
    eaves: 9.35,
    ridge: 10.35,
    slope: (y) => set - (y - 7.9) * 1.19,
    hole: { x: 0.65, y: 8.12, w: 0.98, h: 1.1, lights: 2, sill: false, blind: 0 },
    finish: '#2d3235',
    verge: '#2d3235',
  })
  k.at(wide + 0.93, 0, set, 0, () => {
    k.rod(0, 9.4, 0.05, 0, 11, 0.05, 0.03, '#2d3235', 5)
    k.box(0, 9.42, 0.05, 1.5, 0.1, 0.1, '#2d3235')
    for (const s of [-1, 1]) k.rod(0, 9.5, 0.05, s * 0.36, 9.85, 0.05, 0.025, '#2d3235', 4)
  })
  // The right gable stands square over a canted bay.
  const c = (from + to) / 2,
    w = to - from
  const line = bay(k, c, set, w, out - set, {
    top: 7.25,
    finish: gault,
    cant: 0.62,
    front: [...lit(-0.95, 0.98), ...lit(0.95, 0.98)],
    side: lit(0, 0.5).map((o) => ({ ...o, plain: true })),
    bands: [
      [3.95, 0.12],
      [4.7, 0.14],
    ],
    strings: [[7.12, 0.16, 0.05, dark]],
  })
  for (const [a, b, u] of [
    [0, 1, from],
    [2, 3, to],
  ] as const)
    upward(
      k,
      [
        [line[a][0], 7.26, line[a][1]],
        [line[b][0], 7.26, line[b][1]],
        [u, 7.26, out],
      ],
      dark,
      -1
    )
  face(
    k,
    [from, out],
    [to, out],
    {
      base: 7.25,
      top: gable(w, eaves, ridge),
      bands: [
        [7.75, 0.1],
        [8.0, 0.08],
      ],
      holes: [{ x: w / 2, y: 8.3, w: 0.9, h: 1.5, head: 'segment', arch: [0.28, grey, grey, dark], lights: 2 }],
    },
    () => verge(k, w, eaves, ridge, w / 2, red)
  )
  face(k, [from, set], [from, out], { base: 7.25, top: eaves })
  face(k, [to, out], [to, set], { base: 7.25, top: eaves })
  // East wing under a gable with the great stacks.
  const side: Bands = [
    [3.95, 0.3],
    [7.25, 0.14],
  ]
  const wing = (set - 5.75) / 2
  face(k, [to, set], [end, set], { top: 8, bands: side, holes: lit(0.93, 0.6) }, () =>
    teeth(k, 0, end - to, 7.55, 0.36, [0.14, 0.18, 0.1], dark)
  )
  face(k, [end, set], [end, -5.75], {
    top: pairs([0, 8, 2.215, 10.7, 4.43, 8]),
    bands: side,
  })
  face(k, [end, -5.75], [to, -5.75], { top: 8, bands: side })
  roof(k, {
    axis: 'u',
    across: [-5.75, set],
    eaves: 8,
    ridge: 10.7,
    ends: [(y) => to - ((y - 8) / 2.7) * 1.52, end + 0.12],
    out: [0.2, 0.2],
  })
  face(k, [to, -5.75], [to, rearmost], {
    top: eaves,
    bands: side,
    holes: rows([3.9], floors, 0.9, { lintel: stone }),
  })
  face(k, [to, rearmost], [4.65, rearmost], {
    top: [
      [0, eaves],
      [w / 2, ridge],
      [w, eaves],
      [6.95, eaves],
    ],
    bands: side,
    holes: [...rows([1.5, 4.2], [floors[1]], 0.9), ...rows([1.5], [floors[0]], 0.9), rear(4.2)],
  })
  face(k, [4.65, rearmost], [4.65, back], { top: eaves, bands: side })
  face(k, [4.65, back], [0, back], {
    top: gable(4.65, eaves, top, wide / 2 - 0.08),
    bands: side,
    holes: rows([1.3, 3.4], floors, 0.85),
  })
  face(
    k,
    [0, back],
    [0, 0],
    { top: eaves, bands: side, holes: rows([2.4, 7.4], floors, 0.9, { lintel: stone }) },
    () => {
      teeth(k, 0, 9.7, 8.05, 0.6, [0.22, 0.2, 0.1], dark)
      pipe(k, 4.9, 8.2)
    }
  )
  roof(k, {
    axis: 'v',
    across: [0, wide],
    eaves,
    ridge: top,
    ends: [back - 0.15, 0.2],
    gutter: [true, [set, 0.1]],
  })
  roof(k, {
    axis: 'v',
    across: [from, to],
    eaves,
    ridge,
    ends: [rearmost - 0.15, out + 0.2],
    gutter: [
      [set, out + 0.1],
      [-11.6, -5.9],
    ],
  })
  roof(k, {
    axis: 'u',
    across: [-9.9, set],
    peak: -5,
    eaves: [8.3, 7.9],
    ridge: 11,
    ends: [(y) => wide - ((y - 7.9) / 3.1) * 1.78, (y) => from + ((y - 7.9) / 3.1) * 1.7],
    out: [0, 0.25],
    gutter: [false, [wide, from]],
  })
  // Lead over the rear corner between the two gables
  upward(
    k,
    [
      [4.65, 8.3, rearmost],
      [from + 0.1, 8.3, rearmost],
      [from + 0.1, 8.3, -9.8],
      [4.65, 8.3, -9.8],
    ],
    'metal:#77787a'
  )
  chimney(k, end + 0.02, wing, [0.95, 2.1], -0.4, 14.8, { shoulder: 7.4, ribs: 6, pots: 6 })
  chimney(k, to - 0.1, -8.6, [0.9, 1.7], -0.4, 14.6, { shoulder: 7.6, ribs: 5, pots: 5 })
}

// No. 29: the corner of Tenison Road, seen from three sides.
function twentyNine(k: Kit) {
  const eaves = 7.7,
    top = 10.8,
    low = 7.2,
    ridge = 10,
    from = 8.25,
    w = 5.55,
    to = from + w,
    front = 3.08,
    back = -8.35,
    near = 0.1,
    far = -6.2,
    mid = -3.05
  const floors: Vec2[] = [
    [1.55, 1.95],
    [4.85, 1.7],
  ]
  const bands: Bands = [
    [0.7, 0.24, dark],
    [3.7, 0.34],
    [4.55, 0.14],
    [6.6, 0.1],
    [7, 0.1],
  ]
  face(
    k,
    [from, front],
    [to, front],
    {
      top: gable(w, eaves, top),
      bands,
      holes: [{ x: w / 2, y: 7.7, w: 0.82, h: 1.35, head: 'shoulder', lintel: stone, lights: 2, blind: 0 }],
    },
    () => {
      verge(k, w, eaves, top)
      k.cyl(0.85, 3.15, 0.02, 0.25, 0.25, 0.03, '#3f86c4', 16, Math.PI / 2)
      for (const x of [2.35, 3.5]) tile(k, x, 0.32, 0.014, 0.6, 0.5, 'glass:#2a3138')
    }
  )
  const line = bay(k, from + 2.9, front, 2.5, 0.62, {
    top: 6.75,
    base: 0.95,
    front: [
      { x: 0, y: 1.6, w: 0.86, h: 1.75 },
      { x: 0, y: 4.85, w: 0.86, h: 1.65, head: 'shoulder' },
    ],
    side: [
      { x: 0, y: 1.6, w: 0.54, h: 1.75 },
      { x: 0, y: 4.85, w: 0.54, h: 1.65, head: 'shoulder' },
    ],
    strings: [
      [1.3, 0.14, 0.09, '#5a5148'],
      [4.4, 0.16, 0.1],
      [6.58, 0.12, 0.08, dark],
    ],
    trim: (x, i) => {
      // Pierced stone tympana under red arches.
      const w = i === 1 ? 0.86 : 0.54
      const head: Opening = { x, y: 3.42, w, h: w / 2, head: 'round' }
      panel(k, head, 0.012, '#e0cfa8')
      voussoirs(k, head, [0.2, red, 'brick:#a87764'], 0.02)
      for (const [a, b] of pairs([-0.24, 0.09, 0, 0.09, 0.24, 0.09, -0.12, 0.25, 0.12, 0.25]))
        tile(k, x + a * w, 3.42 + b * w, 0.02, 0.09 * w, 0.1 * w, '#6b4a3a')
    },
  })
  // Brick apron and basement lights carry the bay.
  bay(k, from + 2.9, front, 2.5, 0.62, { top: 0.97, finish: gault, front: [], bands: [[0.55, 0.2, dark]] })
  lid(k, line, 6.78, 0.55, slate, 0.18)
  face(k, [from, 1.9], [from, front], { top: eaves, bands }, () =>
    teeth(k, 0, front - 1.9, 7.2, 0.5, [0.24, 0.26, 0.12], dark)
  )
  face(k, [from, near], [from, 1.9], { base: 6.5, top: eaves })
  // Two-storey porch in the angle.
  const porch = 5.95
  face(
    k,
    [porch, 1.9],
    [from, 1.9],
    {
      top: 6.75,
      bands: [
        [4.5, 0.12],
        [6.3, 0.2],
      ],
      holes: [
        { x: 1.15, y: 1, w: 1.04, h: 2.5, head: 'round', door: '#1f2c4d', arch: [0.2, grey, grey, red] },
        { x: 1.15, y: 4.75, w: 0.72, h: 1.4, lights: 2, lintel: '#d9c39a' },
      ],
    },
    () => {
      voussoirs(k, { x: 1.15, y: 1, w: 1.44, h: 2.95, head: 'pointed', rise: 0.95 }, [0.22, grey, red], 0.034)
      for (const s of [-1, 1]) k.box(1.15 + s * 0.42, 4.5, 0.07, 0.12, 0.3, 0.16, '#5a5148')
    }
  )
  face(k, [porch, near], [porch, 1.9], {
    top: 6.75,
    bands: [
      [4.5, 0.12],
      [6.3, 0.2],
    ],
  })
  course(
    k,
    [
      [porch, near],
      [porch, 1.9],
      [from, 1.9],
    ],
    6.7,
    0.14,
    0.1,
    '#7d7463'
  )
  upward(
    k,
    [
      [porch, 6.8, 1.9],
      [from, 6.8, 1.9],
      [from, 6.8, near],
      [porch, 6.8, near],
    ],
    'matte:#6f7170'
  )
  flight(k, porch + 1.15, 1.9, 1.45, 0.98, 6, { going: 0.26, land: 0.5, cheek: '#d9d4c7', rail: false })
  // Left block behind its verandah.
  face(
    k,
    [0, near],
    [porch, near],
    {
      top: low,
      bands: [
        [4.55, 0.14],
        [6.7, 0.1],
      ],
      holes: [
        ...[2.6, 3.75].map(
          (x): Opening => ({
            x,
            y: 4.85,
            w: 0.84,
            h: 1.7,
            head: 'segment',
            rise: 0.2,
            arch: [0.24, red, grey, grey],
          })
        ),
        { x: 0.8, y: 4.85, w: 0.8, h: 1.7, head: 'segment', arch: [0.24, red, grey, grey] },
        { x: 1.7, y: 0.75, w: 1.1, h: 2.2, sill: false },
        { x: 4.2, y: 0.75, w: 1.1, h: 2.2, sill: false },
      ],
    },
    () => {
      teeth(k, 0, porch, 6.85, 0.45, [0.18, 0.16, 0.1], dark)
      upward(
        k,
        [
          [-0.05, 2.85, 1.55],
          [porch, 2.85, 1.55],
          [porch, 3.75, 0],
          [-0.05, 3.75, 0],
        ],
        slate
      )
      upward(
        k,
        [
          [-0.05, 2.83, 1.55],
          [porch, 2.83, 1.55],
          [porch, 3.73, 0],
          [-0.05, 3.73, 0],
        ],
        '#5d584f',
        -1
      )
      k.box(porch / 2, 2.8, 1.55, porch, 0.12, 0.08, iron)
      for (const x of [0.05, 1.5, 3.1, 4.7]) k.box(x, 1.3, 1.45, 0.09, 3.1, 0.09, '#3a3f3c')
      // The end bay is glazed.
      tile(k, 0.78, 1.75, 1.44, 1.4, 1.9, 'glass:#4a5760')
      k.box(0.78, 0.35, 1.44, 1.45, 0.95, 0.08, '#e5e1d6')
      for (const x of [0.4, 0.78, 1.16]) k.box(x, 1.75, 1.46, 0.05, 1.9, 0.05, white)
      k.at(0, 0, 1.5, 0, () =>
        creeper(k, [pairs([1.6, 1.5, 3, -0.1, 5.9, -0.1, 5.9, 2.9, 1.6, 3])], '#3f5a2c', undefined, 0.3)
      )
    }
  )
  k.at(0, 0, 0, 0, () =>
    sheet(
      k,
      [
        [-0.04, -0.3, near],
        [-0.04, -0.3, 1.5],
        [-0.04, 2.8, 1.5],
        [-0.04, 3.6, near],
      ],
      'glass:#4a5760'
    )
  )
  // The flank on Tenison Road, between and beyond two great stacks.
  const flank = (v: number) => front - v
  face(
    k,
    [to, front],
    [to, back],
    {
      top: eaves,
      bands,
      holes: [
        ...[1.15, flank(-2.05)].map(
          (x): Opening => ({ x, y: 4.85, w: 0.84, h: 1.65, lights: 2, lintel: stone })
        ),
        { x: flank(-2.05), y: 1.6, w: 0.9, h: 1.9, lintel: stone },
        { x: 9.7, y: 4.85, w: 0.84, h: 1.65, lintel: stone },
      ],
    },
    () => {
      teeth(k, 0, 11.4, 7.18, 0.5, [0.24, 0.26, 0.12], dark)
      for (const x of [4.05, 8.75]) pipe(k, x, 7.5)
    }
  )
  k.at(to, 0, -2.05, Math.PI / 2, () =>
    dormer(k, {
      u: 0,
      v: 0,
      w: 1.5,
      base: 7.6,
      eaves: 8.85,
      ridge: 9.95,
      slope: (y) => -(y - eaves) / 1.117,
      hole: { x: 0.75, y: 7.85, w: 0.76, h: 1.15, lights: 2, sill: stone },
    })
  )
  const stacks = { shoulder: 0.9, ribs: 3, pots: 3, clay: '#a5583e' }
  chimney(k, to + 0.12, 0.2, [1.05, 1.35], -0.4, 14.2, stacks)
  chimney(k, to + 0.12, -4.35, [1.05, 1.35], -0.4, 14.2, stacks)
  // Slate lean-to beside the rear.
  const [n, s, x] = [-8.2, -2.7, to + 1.75]
  face(k, [to, s], [x, s], {
    top: [
      [0, 2.7],
      [1.75, 2],
    ],
    holes: [{ x: 1.05, y: 0.1, w: 0.9, h: 1.85, door: '#26292b' }],
  })
  face(k, [x, s], [x, n], { top: 2 })
  face(k, [x, n], [to, n], {
    top: [
      [0, 2],
      [1.75, 2.7],
    ],
  })
  upward(
    k,
    [
      [x + 0.15, 1.95, n - 0.1],
      [x + 0.15, 1.95, s + 0.1],
      [to, 2.75, s + 0.1],
      [to, 2.75, n - 0.1],
    ],
    slate
  )
  k.box(x + 0.17, 1.92, (n + s) / 2, 0.1, 0.1, s - n + 0.2, iron)
  const side: Bands = [
    [3.7, 0.34],
    [6.6, 0.1],
  ]
  face(k, [to, back], [from, back], {
    top: gable(w, eaves, top),
    bands: side,
    holes: [...rows([1.5, 4], [floors[1]], 0.85), ...rows([1.5], [floors[0]], 0.85), rear(4)],
  })
  face(k, [from, back], [from, far], { top: eaves, bands: side })
  face(k, [from, far], [0, far], { top: low, bands: side, holes: rows([1.8, 4.2, 6.6], floors, 0.85) })
  face(k, [0, far], [0, near], {
    top: gable(near - far, low, ridge, mid - far),
    bands: side,
    holes: rows([1.6, 4.6], floors, 0.85, { lintel: stone }),
  })
  roof(k, {
    axis: 'v',
    across: [from, to],
    eaves,
    ridge: top,
    ends: [back - 0.15, front + 0.2],
    gutter: [[1.95, front + 0.1], true],
  })
  roof(k, {
    axis: 'u',
    across: [far, near],
    peak: mid,
    eaves: low,
    ridge,
    ends: [-0.15, (y) => from + ((y - low) / (ridge - low)) * 2.06],
    gutter: [
      [-0.15, from],
      [-0.15, porch],
    ],
  })
  chimney(k, 2.6, mid - 0.4, [1.3, 0.8], 9, 12.8, { pots: 4 })
  chimney(k, from + 0.4, mid - 1, [0.8, 1.2], 8.6, 12.6, { pots: 3 })
}

export const eastVillas = {
  w134809484: villa('w134809484', twentyOne, 'stock:#e4e2ce'),
  w134809480: villa('w134809480', twentyThree, 'stock:#d3d1bf'),
  w134809481: villa('w134809481', twentyFive, 'stock:#dfdcc6'),
  w134809476: villa('w134809476', twentySeven, 'stock:#cfccb8'),
  w134809478: villa('w134809478', twentyNine, 'stock:#dcdbc9'),
}
