import type { Feature } from '../../geo'
import type { Kit } from '../kit'
import {
  along,
  both,
  chimney,
  door,
  downpipe,
  front,
  gutter,
  hood,
  leanTo,
  paned,
  pitched,
  plain,
  plinth,
  reveal,
  roofAt,
  setback,
  sheet,
  tiled,
  type Hole,
  type P2,
  type Section,
  type V3,
} from '../regional/castleEndTimber'
import type { BuildingDetail } from './types'

// One surveyed outline holds three buildings around the bend: the turquoise
// terrace, a taller lavender house and an early 19th-century brick house.
// List entry 1084322 covers the plastered range, lower brick and upper timber,
// with board hoods and central stacks. Paint follows the latest photographs
// found. The terrace was blue in 2010 and 2020 and turquoise in 2021 and 2023.
// https://britishlistedbuildings.co.uk/101084322-7-18-northampton-street-cambridge-castle-ward
// https://www.geograph.org.uk/photo/7513298 (3 April 2023)
// https://www.geograph.org.uk/photo/6828559 (2 May 2021)
// https://www.geograph.org.uk/photo/5874210 (15 August 2018, brick house)
// https://www.geograph.org.uk/photo/5224681 (18 June 2016)
const turquoise = '#a6c9c3',
  turquoiseBrick = 'paintedStock:#a6c9c3',
  teal = '#5f8a90',
  tile = 'slate:#bba28c',
  lavender = '#b4bcc6',
  ink = '#3b3f49',
  stock = 'stock:#fbf0d4',
  slate = 'slate:#a9afb4',
  road = ['w3792618']

// Both lengths of the terrace share one datum, roof section and eaves line.
const datum = -0.12,
  eaves = 4.45,
  brow: Section = [
    [0.22, eaves - 0.12],
    [-2.75, 8.75],
    [-5.62, 4.55],
  ]
const bend = 0.055,
  corner = 0.172

function pane(k: Kit, x: number, y: number, w: number, h: number, split: boolean, drape?: 'net' | 'sides') {
  paned(k, x, y, w, h, { lights: split ? 2 : 1, cols: split ? 2 : 4, rows: 3, frame: teal, drape })
}
function boards(k: Kit, x: number, foot: number, w: number, z = 0) {
  // Painted surround and the plain board between a door head and its hood.
  k.box(x, (foot + 2.2) / 2, z + 0.004, w, 2.2 - foot, 0.03, teal)
}
function stackAt(k: Kit, x: number, pots: [number, number]) {
  chimney(k, { x, z: -2.35, w: 1.12, d: 0.8, foot: 7.1, top: 9.85, pots, pot: '#a9553c', tall: 0.46 })
}

function terrace(k: Kit, site: Feature) {
  front(k, site, 6, datum, (f) => {
    const { w, base, grade } = f
    plain(k, 0, w, base, 2.36, 0, turquoiseBrick)
    plain(k, 0, w, 2.36, eaves, 0, turquoise)
    k.box(w / 2, 2.37, 0.004, w, 0.018, 0.014, '#8fb3ad')
    plinth(k, f, 0, w, 0, 0.24, [
      [0.12, 1],
      [6.28, 8.18],
      [13.7, 15.6],
    ])
    for (const [x, uw, split, up, down] of [
      [2.38, 1.18, false, undefined, 'net'],
      [4.98, 1.18, false, undefined, 'net'],
      [9.58, 1.2, true, 'net', 'net'],
      [12.3, 1.24, true, 'sides', 'net'],
      [16.9, 1.2, false, undefined, undefined],
    ] as const) {
      pane(k, x, 3.12, uw, 1.14, split, up)
      pane(k, x, 0.86, uw + 0.08, 1.26, split, down)
    }
    const first = grade(0.56)
    boards(k, 0.56, first, 0.92)
    door(k, 0.56, first, 0.76, 1.9, teal, { z: 0.015, kind: 'plank', knob: -1 })
    hood(k, 0.6, 2.3, 1.12, 0.36, '#6f7f84')
    for (const x of [7.23, 14.65]) {
      const foot = grade(x)
      boards(k, x, foot, 1.94)
      for (const s of both)
        door(k, x + s * 0.46, grade(x + s * 0.46), 0.76, 1.9, teal, {
          z: 0.015,
          kind: x < 9 && s < 0 ? 'plank' : 'panel',
          knob: s,
        })
      hood(k, x, 2.3, 2.2, 0.38, '#6f7f84')
    }
    pitched(k, brow, {
      x0: 0,
      x1: w,
      skew1: -bend,
      tint: tile,
      sag: 0.1,
      left: { tint: '#d9d5c9', base },
    })
    gutter(k, 0, w, eaves - 0.17, 0.27)
    downpipe(k, 10.95, eaves - 0.2, base + 0.55, 0.01, 0.27)
    stackAt(k, 3.8, [3, 1])
    stackAt(k, 11, [2, 2])
    along(k, [w + 0.31, -5.5], [0, -5.5], (v) => {
      plain(k, 0, v, base - 0.5, 4.66, 0, '#d9d5c9')
      for (const x of [2, 4.6, 8.4, 11, 15.4]) {
        paned(k, x, 2.9, 1, 1.15, { lights: 2, cols: 1, rows: 3 })
        if (x !== 4.6 && x !== 11) paned(k, x, 0.75, 1, 1.2, { lights: 2, cols: 1, rows: 3 })
        else door(k, x, grade(v - x, -5.75), 0.82, 1.95, '#59706f', { kind: 'half' })
      }
    })
    setback(k, f, road, 0, w)
  })
  front(k, site, 7, datum, (f) => {
    const { w, base, grade } = f
    plain(k, 0, w, base, 2.36, 0, turquoiseBrick)
    plain(k, 0, w, 2.36, eaves, 0, turquoise)
    k.box(w / 2, 2.37, 0.004, w, 0.018, 0.014, '#8fb3ad')
    plinth(k, f, 0, w, 0, 0.24, [[3.08, 5.2]])
    pane(k, 1.7, 3.12, 1.24, 1.14, false)
    pane(k, 1.78, 0.86, 1.3, 1.26, true)
    // Wide pair of carriage doors at the west end.
    const foot = grade(4.15)
    boards(k, 4.15, foot, 2.12)
    for (const s of both) {
      door(k, 4.15 + s * 0.51, foot, 0.94, 1.98, teal, { z: 0.015, kind: 'plank', knob: -s })
      for (const y of [0.34, 1.05, 1.76]) k.box(4.15 + s * 0.51, foot + y, 0.05, 0.92, 0.09, 0.02, teal)
    }
    hood(k, 4.12, 2.3, 2.24, 0.34, '#6f7f84')
    pitched(k, brow, { x0: 0, x1: w, skew0: bend, skew1: -corner, tint: tile, sag: 0.05 })
    gutter(k, 0, w - 0.05, eaves - 0.17, 0.27)
    stackAt(k, 1.85, [3, 1])
    along(k, [w + 0.95, -5.5], [-0.3, -5.5], (v) => plain(k, 0, v, base - 0.5, 4.66, 0, '#d9d5c9'))
    setback(k, f, road, 0, w)
  })
}

// Smooth plastered house with a taller roof that turns with the street.
function lavenderHouse(k: Kit, site: Feature) {
  front(k, site, 8, 0.25, (f) => {
    const { w, base, grade } = f,
      top = 5.5
    plain(k, 0, w, base, top, 0, lavender)
    plinth(k, f, 0, w, 0, 0.16, [[9.4, 10.4]])
    const frames: [number, number, number, number, number, number, number, ('net' | 'sides' | number)?][] = [
      [1.45, 3.72, 1.24, 1.32, 1, 4, 3, 'sides'],
      [5.1, 3.66, 1.16, 1.24, 1, 4, 4],
      [8.55, 3.22, 0.92, 1.26, 1, 3, 4],
      [11.1, 3.56, 1.1, 0.8, 2, 2, 2, 'net'],
      [1.45, 0.78, 1.62, 1.62, 1, 4, 4, 0.45],
      [5.1, 0.82, 1.3, 1.44, 1, 4, 4, 'net'],
      [8.5, 0.72, 0.92, 1.42, 1, 3, 4, 'net'],
      [11.75, 0.92, 0.92, 1.2, 1, 3, 4],
    ]
    for (const [x, y, uw, h, lights, cols, rows, drape] of frames)
      paned(k, x, y, uw, h, { lights, cols, rows, sash: rows === 4, frame: ink, f: 0.065, drape })
    // Moulded black surround on the large window by the terrace.
    k.box(1.45, 2.47, 0.06, 1.86, 0.08, 0.16, ink)
    door(k, 9.9, grade(9.9), 0.92, 2.02, ink, { kind: 'plank', knob: 1 })
    const roof: Section = [
      [0.22, top - 0.12],
      [-2.75, 8.95],
      [-5.9, 5.1],
    ]
    pitched(k, roof, {
      x0: 0,
      x1: w,
      skew0: corner,
      skew1: 0.098,
      tint: tile,
      sag: 0.12,
      left: { tint: lavender, base: base - 0.4 },
      right: { tint: lavender, base: base - 0.4 },
      ridge: 'slate:#8f7566',
    })
    gutter(k, 0.05, w, top - 0.17, 0.27)
    downpipe(k, 0.1, top - 0.2, base, 0.01, 0.27)
    chimney(k, {
      x: 2.3,
      z: -2.7,
      w: 1.5,
      d: 0.92,
      foot: 7.6,
      top: 10.5,
      pots: [3, 2],
      pot: '#8f4f3f',
      tall: 0.46,
    })
    const pitch = Math.atan2(8.95 - (top - 0.12), 2.97)
    for (const x of [3.9, 8.85])
      for (const [size, lift, tint] of [
        [0.72, 0.05, 'metal:#74787a'],
        [0.6, 0.075, 'glass:#5b6a72'],
      ] as const)
        k.box(x, roofAt(roof, -1.2) + lift, -1.2 + lift * 0.6, size * 0.82, 0.05, size * 1.25, tint, pitch)
    along(k, [w - 0.4, -5.72], [-1, -5.72], (v) => {
      plain(k, 0, v, base - 0.4, 5.25, 0, '#cfd0d6')
      for (const x of [2.4, 6.2, 10])
        for (const y of [0.9, 3.4]) paned(k, x, y, 1, 1.3, { lights: 2, cols: 1, rows: 3 })
    })
    leanTo(
      k,
      [
        [-0.72, -5.7],
        [5.2, -5.7],
        [5.2, -6.5],
        [-0.81, -6.76],
      ],
      3.1,
      2.5,
      base - 0.4,
      stock,
      tile
    )
    setback(k, f, road, 0, w)
  })
}

// Dark stock-brick house of four bays, hipped where it meets the open yard.
function brickHouse(k: Kit, site: Feature) {
  front(k, site, 9, 0.58, (f) => {
    const { base, grade } = f,
      end = 10.4,
      top = 4.98,
      ridge = 6.62
    const upper = [1.24, 3.72, 6.3, 8.6],
      lower = [1.24, 3.72, 8.6]
    const holes: Hole[] = [
      ...upper.map((x) => ({ x, y: 3.3, w: 0.98, h: 1.5 })),
      ...lower.map((x) => ({ x, y: 0.52, w: 0.98, h: 1.72 })),
    ]
    const foot = grade(6.3),
      entry: Hole = { x: 6.3, y: foot, w: 0.86, h: 1.98 - foot }
    plain(k, 0, end, base, top, 0, stock, [...holes, entry])
    for (const o of holes) {
      reveal(k, o, 0, 0.12, stock)
      paned(k, o.x, o.y, o.w, o.h, {
        cols: 3,
        rows: 4,
        sash: true,
        set: 0.11,
        f: 0.045,
        sill: false,
        drape: o.x < 5 ? 'net' : 'sides',
      })
      k.box(o.x, o.y - 0.05, 0.04, o.w + 0.22, 0.1, 0.16, 'stone:#c5bca8')
      k.box(o.x, o.y + o.h + 0.12, 0.004, o.w + 0.26, 0.24, 0.02, 'stock:#fff6e0')
    }
    // Round-headed door under a stone hood mould.
    reveal(k, entry, 0, 0.16, stock)
    door(k, 6.3, foot, 0.72, 1.92, '#41486c', { z: -0.13, frame: '#41486c' })
    for (let i = 0; i <= 12; i++) {
      const t = (i / 12) * Math.PI,
        c = Math.cos(t),
        s = Math.sin(t)
      if (i < 12) {
        const u = ((i + 1) / 12) * Math.PI
        k.tri(
          [6.3, 1.98, 0.006],
          [6.3 + 0.43 * c, 1.98 + 0.43 * s, 0.006],
          [6.3 + 0.43 * Math.cos(u), 1.98 + 0.43 * Math.sin(u), 0.006],
          '#38405f'
        )
      }
      k.box(6.3 + 0.53 * c, 1.98 + 0.53 * s, 0.04, 0.17, 0.16, 0.1, 'stone:#cfc4ad', 0, 0, t)
    }
    for (const s of both) k.box(6.3 + s * 0.58, 1.95, 0.05, 0.26, 0.09, 0.13, 'stone:#cfc4ad')
    k.box(end / 2, top - 0.03, 0.05, end, 0.1, 0.12, '#4b4a48')
    gutter(k, 0, end + 0.1, top + 0.02, 0.18)
    downpipe(k, end - 0.14, top, base, 0.01, 0.18)
    downpipe(k, 0.12, top, base, 0.01, 0.18)
    // Low slate roof, closed against the lavender gable and hipped at the yard.
    const e = 0.16,
      deep = 5.35
    const A: V3 = [0, top, e],
      B: V3 = [end + e, top, e],
      C: V3 = [end + e, top, -deep - e],
      D: V3 = [0.5, top, -deep - e],
      L: V3 = [0.26, ridge, -2.7],
      R: V3 = [end - 2.7, ridge, -2.7]
    tiled(k, [A, B, R, L], slate, { open: [0] })
    tiled(k, [B, C, R], slate, { open: [0] })
    tiled(k, [C, D, L, R], slate, { open: [0] })
    k.rod(...L, ...R, 0.08, 'slate:#8d9398', 6)
    for (const p of [B, C]) k.rod(...p, ...R, 0.07, 'slate:#8d9398', 6)
    along(k, [end, 0], [end, -deep], (v) => {
      plain(k, 0, v, base, top, 0, stock)
      paned(k, 2.6, 3.3, 0.9, 1.4, { cols: 3, rows: 4, sash: true })
    })
    along(k, [end, -deep], [0.5, -deep], (v) => plain(k, 0, v, base - 0.3, top, 0, stock))
    chimney(k, {
      x: 1.85,
      z: -2.55,
      w: 0.98,
      d: 0.78,
      foot: 5.6,
      top: 7.95,
      pots: [3, 1],
      tint: 'stock:#e6d8b8',
    })
    chimney(k, { x: 5.55, z: -5.1, w: 0.62, d: 0.6, foot: 4, top: 7.55, pots: [2, 1], tint: 'stock:#e6d8b8' })
    chimney(k, { x: 6.85, z: -5.05, w: 0.98, d: 0.7, foot: 4, top: 7.95, pots: [2, 1], tint: 'stock:#e6d8b8' })
    // The rear room follows the oblique boundary with 19 Northampton Street.
    const back: P2[] = [
      [10.3, -deep],
      [10.3, -6.38],
      [6.96, -9.31],
      [3.02, -5.35],
    ]
    for (let i = 0; i < 3; i++)
      along(k, back[i], back[i + 1], (v) => {
        plain(k, 0, v, base - 0.3, 4.4, 0, stock)
        if (i) for (const y of [0.7, 2.75]) paned(k, v / 2, y, 0.95, 1.35, { cols: 3, rows: 4, sash: true })
      })
    tiled(
      k,
      [
        [10.3, 4.95, -deep],
        [10.4, 4.42, -6.42],
        [6.96, 4.38, -9.42],
        [2.9, 4.95, -deep],
      ],
      slate,
      { open: [0, 1, 2] }
    )
    // Low yard wall and clipped hedge beyond the house.
    for (const [a, b] of [
      [
        [end, 0],
        [13.2, 0],
      ],
      [
        [13.2, 0],
        [14.05, -3.11],
      ],
      [
        [14.05, -3.11],
        [10.35, -6.34],
      ],
    ] as [P2, P2][])
      along(k, a, b, (v) => {
        k.box(v / 2, (0.95 + base - 0.2) / 2, -0.11, v, 1.15 - base, 0.22, stock)
        k.box(v / 2, 0.98, -0.11, v, 0.08, 0.3, 'stone:#aaa08a')
      })
    sheet(
      k,
      [
        [end, base],
        [end + 0.01, base],
        [end + 0.01, 1],
        [end, 1],
      ],
      0,
      stock
    )
    k.box(end + 1.5, 0.95, -0.7, 2.5, 1.7, 0.72, '#33442c')
    for (let i = 0; i < 90; i++) {
      // Leaves break the clipped faces without changing the outline.
      const u = (i * 0.618) % 1,
        v = (i * 0.755) % 1,
        crown = i % 3 === 0
      k.ball(
        end + 0.3 + 2.4 * u,
        crown ? 1.78 : 0.95 + 0.85 * v,
        crown ? -0.4 - 0.6 * v : -0.35,
        0.15,
        0.1,
        0.1,
        ['#42563a', '#4d6342', '#3b4f33'][i % 3]
      )
    }
    setback(k, f, road, 0, f.w)
  })
}

const model: BuildingDetail = {
  id: 'w137983075',
  name: '7 to 18 Northampton Street',
  aliases: ['7-18 Northampton Street'],
  view: [-219.8, -741.6, -223, -721.6, 3.4],
  mass(k, site) {
    terrace(k, site)
    lavenderHouse(k, site)
    brickHouse(k, site)
    return true
  },
}
export default model
