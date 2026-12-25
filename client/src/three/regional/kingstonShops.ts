import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'

import { panel } from '../wallPanel'
import {
  bar,
  box4,
  chimney,
  facade,
  grade,
  iron,
  joinery,
  lights,
  pane,
  slate,
  wall,
  type Opening,
} from './kingstonTerraces'
import { sheet, type P3 } from './placeParts'
import { at } from './places/plans/kingstonStreet'

// Nos 111 to 117 Mill Road, one slate range with lower rear wings. Each unit
// draws its own front, roof and yard walls. Heights are above the shop floor.
const eaves = 6.2,
  crest = 201.6,
  rearLine = 197,
  head = 3,
  board = 0.55
const plate = 'plateGlass:#a1b7be',
  render = '#e6e3d9',
  olive = '#a09f88',
  timber = '#3a332c',
  felt = 'matte:#6d6d6b'

const up = ([x, z]: Vec2, y: number): P3 => [x, y, z]
const roof = (k: Kit, finish: string, ...points: [Vec2, number][]) =>
  sheet(
    k,
    points.map(([p, y]) => up(p, y)),
    finish
  )

type Unit = { span: Vec2; kind: 'glass' | 'door' | 'grille' | 'solid'; lights?: number; paint?: string }
type Shopfront = {
  span: Vec2
  floor: number
  frame: string
  fascia: string
  units: Unit[]
  /** Wall behind the display. */
  back?: string
  sign?: string
  tables?: boolean
  boardHeight?: number
}
/** Timber shopfront between two stations, with a lit room behind the glass. */
export function shopfront(k: Kit, foot: number, spec: Shopfront) {
  const { span, floor, frame, fascia, units, back = '#8d7c66', boardHeight = board } = spec
  const [l, r] = span,
    sill = floor + 0.52
  bar(k, span, [head, head + boardHeight], [0, 0.13], fascia, 'lrb')
  bar(k, [l - 0.03, r + 0.03], [head + boardHeight, head + boardHeight + 0.07], [0, 0.2], frame, 'lrtb')
  for (const {
    span: [a, b],
    kind,
    lights: n = 1,
    paint,
  } of units) {
    const mid = (a + b) / 2,
      w = b - a
    if (kind === 'solid') {
      panel(k, mid, (foot + head) / 2, 0, w, head - foot, paint ?? frame)
      continue
    }
    if (kind === 'door') {
      bar(k, [a, b], [foot, floor + 0.03], [-0.3, 0.02], 'stone:#a8a297', 't')
      k.at(mid, floor + 0.03, -0.3, 0, () => {
        lights(k, w, head - floor - 0.03, frame, 1, 'glass:#4a4b48', 2.15)
        bar(k, [-w / 2 + 0.06, w / 2 - 0.06], [0.05, 0.42], [0, 0.04], frame, 't')
        k.rod(w * 0.32, 0.85, 0.09, w * 0.32, 1.25, 0.09, 0.014, 'metal:#b9b4a6', 6)
      })
      for (const [x, s] of [
        [a, 1],
        [b, -1],
      ])
        k.at(x, 0, s > 0 ? 0 : -0.3, (s * Math.PI) / 2, () =>
          panel(k, 0.15, (floor + head) / 2, 0, 0.3, head - floor, frame)
        )
      continue
    }
    bar(k, [a, b], [foot, sill], [0, 0.02], frame)
    panel(k, mid, (floor + sill) / 2 + 0.03, 0.032, w - 0.24, sill - floor - 0.16, paint ?? '#463e35')
    bar(k, [a, b], [sill, sill + 0.06], [-0.06, 0.08], frame, 't')
    const z = -0.95,
      p = a + 0.45,
      q = b - 0.45,
      y = sill + 0.02
    // The room narrows, so that rooms either side of a corner stay apart.
    sheet(
      k,
      [
        [p, y, z],
        [q, y, z],
        [q, head, z],
        [p, head, z],
      ],
      back
    )
    sheet(
      k,
      [
        [a, y, -0.06],
        [p, y, z],
        [p, head, z],
        [a, head, -0.06],
      ],
      back
    )
    sheet(
      k,
      [
        [q, y, z],
        [b, y, -0.06],
        [b, head, -0.06],
        [q, head, z],
      ],
      back
    )
    sheet(
      k,
      [
        [a, y, -0.06],
        [b, y, -0.06],
        [q, y, z],
        [p, y, z],
      ],
      '#7a6045'
    )
    sheet(
      k,
      [
        [p, head, z],
        [q, head, z],
        [b, head, -0.06],
        [a, head, -0.06],
      ],
      '#b7b0a0'
    )
    if (spec.tables)
      for (let i = 0; i < Math.round(w / 1.5); i++) {
        const x = a + ((i + 0.5) * w) / Math.round(w / 1.5)
        k.box(x, sill + 0.24, -0.45, 0.8, 0.05, 0.5, '#b98d5b')
        k.cyl(x, 2.42, -0.45, 0.04, 0.15, 0.16, 'metal:#d4d0c4', 8)
        panel(k, x, 2.32, -0.6, 0.16, 0.05, '!#ffdca0')
      }
    panel(k, mid, (sill + head) / 2, -0.02, w, head - sill, plate)
    for (let i = 0; i <= n; i++) {
      const x = a + (w * i) / n,
        s = i % n ? 0.035 : 0.055
      const c = Math.min(b - s, Math.max(a + s, x))
      bar(k, [c - s, c + s], [sill + 0.06, head], [-0.03, 0.04], frame, 'lr')
    }
    bar(k, [a, b], [2.42, 2.49], [-0.03, 0.03], frame, 'tb')
    if (kind === 'grille')
      for (let x = a + 0.12; x < b - 0.05; x += 0.13)
        bar(k, [x - 0.008, x + 0.008], [sill + 0.06, 2.42], [0, 0.03], 'metal:#8c8f90', 'lr')
  }
  if (spec.sign)
    k.sign((l + r) / 2, head + boardHeight / 2, 0.145, 2.6, 0.36, spec.sign, spec.fascia, '#d8b45e', 0, {
      font: 'Arial,sans-serif',
      weight: 600,
      height: 0.62,
      tracking: 0.08,
      border: false,
    })
}

const gutter = (k: Kit, w: number) =>
  bar(k, [-0.02, w + 0.02], [eaves - 0.08, eaves + 0.03], [0, 0.12], iron, 'lrtb')
const window = (x: number, y: number, w: number, h: number, rest: Partial<Opening> = {}): Opening => ({
  x,
  y,
  w,
  h,
  sill: '#dcd8cd',
  ...rest,
})
/** A yard wall from a to b, with windows seen from afar. */
function yard(
  k: Kit,
  site: Feature,
  a: Vec2,
  b: Vec2,
  [low, high]: [number | undefined, number],
  finish: string,
  panes: [x: number, y: number, w: number, h: number][] = []
) {
  wall(k, site, a, b, (w, foot) => {
    facade(k, box4([0, w], [low ?? foot, high]), finish)
    bar(k, [0, w], [high - 0.02, high + 0.06], [-0.1, 0.05], 'stone:#b9b3a5', 'tb')
    for (const [x, y, wide, tall] of panes) pane(k, x, y, wide, tall)
  })
}

const raised = '#39372f'
const scotts = { frame: timber, fascia: timber, back: 'stock:#8f8068', tables: true }

const surround = (k: Kit, x: number) => {
  for (const s of [-0.59, 0.59]) bar(k, [x + s - 0.1, x + s + 0.1], [4.05, 5.4], [0, 0.022], raised, 'lr')
}

/** No. 111, on the corner of Kingston Street. */
function no111(k: Kit, site: Feature) {
  const [p0, p1, p2, p3, p4] = site.points
  const arched = (x: number): Opening =>
    window(x, 4.05, 0.98, 1.35, { arch: 0.16, head: raised, sill: raised, depth: 0.12 })
  wall(k, site, p0, p1, (w, foot) => {
    const floor = grade(k, site, w / 2)
    facade(k, box4([0, w], [head, eaves]), olive, [arched(1.15), arched(3.05)])
    for (const x of [1.15, 3.05]) surround(k, x)
    shopfront(k, foot, {
      ...scotts,
      span: [0, w],
      floor,
      units: [
        { span: [0, w - 0.2], kind: 'glass', lights: 3 },
        { span: [w - 0.2, w], kind: 'solid' },
      ],
      sign: "SCOTT'S ALL DAY",
    })
    gutter(k, w)
    k.rod(w - 0.1, 3.7, 0.08, w - 0.1, eaves, 0.08, 0.045, iron, 6)
  })
  wall(k, site, p4, p0, (w, foot) => {
    const floor = grade(k, site, w / 2)
    facade(k, box4([0, w], [head, eaves]), olive, [arched(w / 2)])
    surround(k, w / 2)
    shopfront(k, foot, {
      ...scotts,
      span: [0, w],
      floor,
      units: [
        { span: [0, 0.72], kind: 'glass' },
        { span: [0.72, w - 0.72], kind: 'door' },
        { span: [w - 0.72, w], kind: 'glass' },
      ],
    })
    gutter(k, w)
  })
  const ridge = 8.5,
    wing = 6.9
  wall(k, site, p3, p4, (w, foot) => {
    const floor = grade(k, site, w - 2.5),
      shop = w - 4.1
    const apex = crest - 190.01
    facade(
      k,
      [
        [0, foot],
        [shop, foot],
        [shop, head],
        [w, head],
        [w, eaves],
        [apex, ridge],
        [8.45, wing],
        [0, wing],
      ],
      olive,
      [
        window(3, 4, 0.95, 1.4),
        window(7.2, 4, 0.95, 1.4),
        window(6.6, floor + 1, 0.95, 1.3),
        {
          x: 1.2,
          y: grade(k, site, 1.2) + 0.06,
          w: 0.95,
          h: 2.1,
          kind: 'door',
          leaf: 2.1,
          look: 'boards',
          paint: '#34332e',
          frame: timber,
        },
      ]
    )
    shopfront(k, foot, {
      ...scotts,
      span: [shop, w],
      floor,
      units: [
        { span: [shop, shop + 0.25], kind: 'solid' },
        { span: [shop + 0.25, w], kind: 'glass', lights: 3 },
      ],
    })
    bar(k, [0, 8.4], [wing - 0.02, wing + 0.07], [-0.12, 0.06], 'stone:#b9b3a5', 'tb')
    k.rod(9.2, foot, 0.08, 9.2, 6.6, 0.08, 0.045, iron, 6)
  })
  yard(k, site, p2, p3, [undefined, wing], olive, [[2.1, 4, 0.9, 1.3]])
  yard(k, site, at(198.5, -8.84), p2, [2.8, wing], olive)
  roof(
    k,
    felt,
    [p2, wing - 0.1],
    [p3, wing - 0.1],
    [at(198.6, -2.97), wing - 0.1],
    [at(198.6, -8.84), wing - 0.1]
  )
  const [l, r] = [at(crest, -2.86), at(crest, -8.79)]
  roof(k, slate, [p0, eaves], [p1, eaves], [r, ridge], [l, ridge])
  roof(k, slate, [p4, eaves], [p0, eaves], [l, ridge])
  roof(k, slate, [at(rearLine, -8.85), eaves], [at(rearLine, -3.03), eaves], [l, ridge], [r, ridge])
  k.at(...middle(r, ridge), () => chimney(k, 0, 0, 0, 2, 'stock:#d7d6ce', 1.1))
}
/** Position and turn for a stack that stands on the ridge along Mill Road. */
const middle = ([x, z]: Vec2, y: number): [number, number, number, number] => [x, y, z, -0.271]

/** No. 113, with flat panels above the same shopfront. */
function no113(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points
  const high = 8.6,
    back = rearLine + 0.3
  wall(k, site, p3, p0, (w, foot) => {
    const floor = grade(k, site, w / 2)
    const wide = (x: number): Opening => window(x, 4.1, 1.75, 1.35, { kind: 'lights', cols: 3, depth: 0.05 })
    facade(k, box4([0, w], [head, eaves]), '#ebeae4', [wide(1.3), wide(w - 1.3)])
    for (const x of [0.12, w / 2 - 0.36, w / 2 + 0.36, w - 0.12])
      bar(k, [x - 0.03, x + 0.03], [head + 0.65, eaves - 0.1], [0, 0.02], '#d8d6cd', 'lr')
    panel(k, w / 2, 4.78, 0.012, 0.6, 1.75, '#4b4a40')
    shopfront(k, foot, {
      ...scotts,
      span: [0, w],
      floor,
      units: [
        { span: [0, 0.2], kind: 'solid' },
        { span: [0.2, w - 0.2], kind: 'glass', lights: 4 },
        { span: [w - 0.2, w], kind: 'solid' },
      ],
      sign: "SCOTT'S ALL DAY",
    })
    gutter(k, w)
  })
  const [l, r] = [at(201.8, -8.79), at(201.8, -14.4)],
    [q, s] = [at(back, -8.84), at(back, -14.53)]
  roof(k, slate, [p3, eaves], [p0, eaves], [r, high], [l, high])
  roof(k, felt, [l, high], [r, high], [s, high], [q, high])
  yard(k, site, s, q, [2.8, high], 'matte:#8b8d8b', [
    [1.5, 6.3, 1.3, 1.2],
    [4.2, 6.3, 1.3, 1.2],
  ])
  yard(k, site, q, l, [5.8, high], 'matte:#8b8d8b')
  yard(k, site, r, s, [5.8, high], 'matte:#8b8d8b')
  const [m, n] = [at(back, -11.5), at(190.07, -11.5)]
  yard(k, site, p1, n, [undefined, 5.5], render, [[1.6, 3.5, 0.9, 1.2]])
  yard(k, site, n, m, [undefined, 5.5], render, [[2.4, 3.5, 0.9, 1.2]])
  yard(k, site, n, p2, [undefined, 3], render, [[1.3, 1, 1, 1.1]])
  roof(k, felt, [p1, 5.42], [n, 5.42], [m, 5.42], [s, 5.42])
  roof(k, felt, [n, 2.92], [p2, 2.92], [q, 2.92], [m, 2.92])
}

/** No. 115, with a central shop door. */
function no115(k: Kit, site: Feature) {
  const [p0, , p2, p3, p4, p5] = site.points
  const black = '#232322',
    ridge = 8.45
  wall(k, site, p5, p0, (w, foot) => {
    const floor = grade(k, site, w / 2),
      mid = w / 2
    facade(
      k,
      box4([0, w], [head, eaves]),
      render,
      [1.05, 2.05, w - 2.05, w - 1.05].map((x) => window(x, 4.2, 0.68, 1.25))
    )
    shopfront(k, foot, {
      frame: black,
      fascia: black,
      back: '#b9b4a8',
      span: [0, w],
      floor,
      units: [
        { span: [0, 0.2], kind: 'solid' },
        { span: [0.2, mid - 0.52], kind: 'glass', lights: 2 },
        { span: [mid - 0.52, mid + 0.52], kind: 'door' },
        { span: [mid + 0.52, w - 0.2], kind: 'glass', lights: 2 },
        { span: [w - 0.2, w], kind: 'solid' },
      ],
    })
    // Short awning on two arms.
    const canvas = 'matte:#4c4a48'
    sheet(
      k,
      [
        [0.5, 2.72, 0.85],
        [w - 0.5, 2.72, 0.85],
        [w - 0.5, 3.12, 0.13],
        [0.5, 3.12, 0.13],
      ],
      canvas
    )
    bar(k, [0.5, w - 0.5], [2.56, 2.73], [0.84, 0.85], canvas)
    for (const x of [0.52, w - 0.52]) k.rod(x, 2.5, 0.05, x, 2.72, 0.84, 0.014, iron, 6)
    // Barber's pole beside the door.
    k.rod(w - 0.1, 1.6, 0.16, w - 0.1, 2.3, 0.16, 0.055, '#efece4', 8)
    for (const y of [1.75, 1.95, 2.15]) k.rod(w - 0.1, y, 0.16, w - 0.1, y + 0.07, 0.16, 0.058, '#b3282a', 8)
    gutter(k, w)
  })
  const [l, r] = [at(crest, -14.4), at(crest, -20.1)],
    [q, s] = [at(rearLine, -14.53), at(rearLine, -20.24)]
  roof(k, slate, [p5, eaves], [p0, eaves], [r, ridge], [l, ridge])
  roof(k, slate, [s, eaves], [q, eaves], [l, ridge], [r, ridge])
  yard(k, site, s, q, [5.3, eaves], render)
  yard(k, site, p3, p4, [undefined, 5.5], render, [
    [1.4, 3.6, 0.85, 1.2],
    [3.7, 3.6, 0.85, 1.2],
    [2.6, 0.9, 1, 1.2],
  ])
  yard(k, site, p2, p3, [2.8, 5.5], render)
  roof(k, felt, [p3, 5.42], [p4, 5.42], [q, 5.42], [s, 5.42])

  k.at(...middle(l, ridge), () => chimney(k, 0, 0, 0, 2, 'stock:#d7d6ce', 1))
}

/** No. 117, on the corner of Headly Street. */
function no117(k: Kit, site: Feature) {
  const [p0, p1, p2, p3, , , p6] = site.points
  const black = '#1d1b1a',
    ridge = 8.4,
    white = '#e8e6de'
  const front = { frame: black, fascia: black, back: '#a9a59b', boardHeight: 0.8 }
  wall(k, site, p6, p0, (w, foot) => {
    const floor = grade(k, site, w / 2)
    facade(k, box4([0, w], [head, eaves]), white, [window(w * 0.56, 4.25, 1.05, 1.45)])
    shopfront(k, foot, {
      ...front,
      span: [0, w],
      floor,
      units: [
        { span: [0, 0.35], kind: 'solid' },
        { span: [0.35, 1.35], kind: 'door' },
        { span: [1.35, 3.3], kind: 'grille' },
        { span: [3.3, w], kind: 'solid' },
      ],
    })
    gutter(k, w)
  })
  wall(k, site, p0, p1, (w, foot) => {
    facade(k, box4([0, w], [head, eaves]), white, [window(w / 2, 4.25, 1.05, 1.45)])
    shopfront(k, foot, {
      ...front,
      span: [0, w],
      floor: grade(k, site, w / 2),
      units: [{ span: [0, w], kind: 'solid', paint: '#d9d5ca' }],
    })
    gutter(k, w)
  })
  wall(k, site, p1, p2, (w, foot) => {
    const apex = 204.52 - crest,
      back = 204.52 - rearLine
    const door = grade(k, site, back + 1.2) + 0.08
    // Brick shows above the render at the top of the gable.
    facade(
      k,
      [
        [0, foot],
        [w, foot],
        [w, 3],
        [back + 3, 3],
        [back + 3, 5.5],
        [back, 5.5],
        [back, eaves],
        [0, eaves],
      ],
      white,
      [
        { x: back + 1.2, y: door, w: 0.9, h: 2.05, kind: 'door', leaf: 2.05, paint: '#d9d6cc', depth: 0.08 },
        window(back + 1.6, 3.7, 0.8, 1.2),
      ]
    )
    facade(
      k,
      [
        [0, eaves],
        [back, eaves],
        [apex, ridge],
      ],
      'stock:#e9e5d9'
    )
    bar(k, [0.25, 5.45], [3.4, 6], [0, 0.16], 'matte:#8f9294', 'lrtb')
    const trim = '#d6d4cc'
    for (const [p, q] of [
      [3.4, 3.5],
      [5.9, 6],
    ])
      bar(k, [0.25, 5.45], [p, q], [0.16, 0.19], trim, 'tb')
    for (const x of [0.25, 5.35]) bar(k, [x, x + 0.1], [3.5, 5.9], [0.16, 0.19], trim, 'lr')

    k.box(apex, ridge + 0.35, -0.36, 1.4, 2.1, 0.7, 'stock:#e0ddd1')
    k.box(apex, ridge + 1.36, -0.36, 1.5, 0.14, 0.8, 'stock:#d7d6ce')
    for (const x of [-0.4, 0, 0.4]) k.cyl(apex + x, ridge + 1.6, -0.36, 0.1, 0.125, 0.4, '#c79a63', 8)
    k.rod(7.2, foot, 0.08, 7.2, eaves, 0.08, 0.045, iron, 6)
  })
  const [l, r] = [at(crest, -20.1), at(crest, -26.32)],
    [q, s] = [at(rearLine, -20.24), at(rearLine, -26.31)],
    [m, n] = [at(194, -20.07), at(194, -26.31)]
  roof(k, slate, [p6, eaves], [p0, eaves], [r, ridge], [l, ridge])
  roof(k, slate, [p0, eaves], [p1, eaves], [r, ridge])
  roof(k, slate, [s, eaves], [q, eaves], [l, ridge], [r, ridge])
  yard(k, site, s, q, [5.3, eaves], white)
  yard(k, site, n, m, [2.8, 5.5], white, [[3, 3.6, 0.85, 1.2]])
  yard(k, site, p2, p3, [undefined, 3], white, [[2, 1, 0.9, 1.1]])
  roof(k, felt, [n, 5.42], [m, 5.42], [q, 5.42], [s, 5.42])
  roof(k, felt, [p2, 2.92], [p3, 2.92], [m, 2.92], [n, 2.92])
}

export const shops: Record<string, (k: Kit, site: Feature) => void> = {
  w134949670: no111,
  w1183801536: no113,
  w135009400: no115,
  w328949522: no117,
}
