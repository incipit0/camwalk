import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { panel } from '../wallPanel'
import { sheet, type P3 } from './placeParts'
import { cutFace } from './stEdmundsChapelStone'

// Walls, sashes, doorways, bays and roofs of Kingston Street and its corner with
// Mill Road. A long row has one outline and one budget, so each piece draws only
// the faces that can be seen. In a wall X runs from its left end as seen from
// outdoors, Y up from the building floor and Z towards the viewer.

export const joinery = '#ebe8df',
  dressed = '#eae7de',
  iron = 'metal:#2b2d2f',
  slate = 'slate:#7d848b',
  dark = 'glass:#35404a'
/** Curtains or blinds behind the panes. */
export const drawn = 'glass:#a3a59f'

/** A stated colour, lighter or darker. */
const tone = (hex: string, by: number) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * by))
        .toString(16)
        .padStart(2, '0')
    )
    .join('')

/** Paint one wall from its left end, with the foot of its masonry below the ground. */
export function wall(k: Kit, site: Feature, a: Vec2, b: Vec2, paint: (w: number, foot: number) => void) {
  const foot = k.scope === 'building' ? -0.12 : wallProfile(a, b, foundationLevel(site), -0.12).base
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b), foot))
}
/** Ground just outside the current wall, above the building floor. */
export const grade = (k: Kit, site: Feature, x: number) =>
  k.scope === 'building' ? 0 : k.ground(x, 0.3) - foundationLevel(site)
export const box4 = ([l, r]: Vec2, [b, t]: Vec2): Vec2[] => [
  [l, b],
  [r, b],
  [r, t],
  [l, t],
]

/** A raised strip: its front, then the listed sides of l, r, t and b. */
export function bar(k: Kit, [l, r]: Vec2, [b, t]: Vec2, [back, front]: Vec2, finish: string, sides = '') {
  panel(k, (l + r) / 2, (b + t) / 2, front, r - l, t - b, finish)
  const face = (...p: [P3, P3, P3, P3]) => sheet(k, p, finish)
  if (sides.includes('l')) face([l, b, back], [l, b, front], [l, t, front], [l, t, back])
  if (sides.includes('r')) face([r, b, front], [r, b, back], [r, t, back], [r, t, front])
  if (sides.includes('t')) face([l, t, front], [r, t, front], [r, t, back], [l, t, back])
  if (sides.includes('b')) face([l, b, back], [r, b, back], [r, b, front], [l, b, front])
}

/** Sliding sash on a recessed face, centred above its sill. */
export function sash(k: Kit, w: number, h: number, frame: string, cols: number, [low, high]: [string, string]) {
  const s = 0.06,
    r = w / 2 - s
  panel(k, 0, h * 0.26, 0.012, w - s, h * 0.52, low)
  panel(k, 0, h * 0.75, 0.034, w - s, h * 0.5, high)
  bar(k, [-w / 2, -r], [0, h], [0, 0.064], frame, 'r')
  bar(k, [r, w / 2], [0, h], [0, 0.064], frame, 'l')
  bar(k, [-r, r], [0, 0.09], [0, 0.052], frame, 't')
  bar(k, [-r, r], [h - 0.06, h], [0, 0.066], frame, 'b')
  bar(k, [-r, r], [h / 2 - 0.026, h / 2 + 0.026], [0, 0.06], frame, 'tb')
  for (let i = 1; i < cols; i++) {
    const x = (i / cols - 0.5) * 2 * r
    bar(k, [x - 0.014, x + 0.014], [0.09, h - 0.06], [0, 0.05], frame, 'lr')
  }
}

/** Fixed or hinged lights divided by posts, with an optional transom. */
export function lights(k: Kit, w: number, h: number, frame: string, cols: number, glass: string, transom = 0) {
  panel(k, 0, h / 2, 0.014, w, h, glass)
  const s = 0.065
  bar(k, [-w / 2, s - w / 2], [0, h], [0, 0.06], frame, 'r')
  bar(k, [w / 2 - s, w / 2], [0, h], [0, 0.06], frame, 'l')
  bar(k, [s - w / 2, w / 2 - s], [0, s], [0, 0.058], frame, 't')
  bar(k, [s - w / 2, w / 2 - s], [h - s, h], [0, 0.058], frame, 'b')
  for (let i = 1; i < cols; i++)
    bar(k, [(i / cols - 0.5) * w - 0.03, (i / cols - 0.5) * w + 0.03], [s, h - s], [0, 0.054], frame, 'lr')
  if (transom) bar(k, [s - w / 2, w / 2 - s], [transom - 0.025, transom + 0.025], [0, 0.05], frame, 'tb')
}

/** A window drawn on a wall that is seen from afar. */
export function pane(k: Kit, x: number, y: number, w: number, h: number, frame = joinery) {
  panel(k, x, y + h / 2, 0.012, w, h, frame)
  for (const t of [0.27, 0.74]) panel(k, x, y + h * t, 0.026, w - 0.13, h * 0.41, dark)
  bar(k, [x - w / 2 - 0.07, x + w / 2 + 0.07], [y - 0.07, y], [0, 0.07], 'stone:#cfc8b8', 't')
}

export type Leaf = 'panel' | 'lights' | 'half' | 'boards' | 'open'
function leaf(k: Kit, w: number, h: number, paint: string, look: Leaf) {
  const edge = tone(paint, 0.6)
  panel(k, 0, h / 2, 0.018, w, h, paint)
  if (look === 'boards') {
    for (let i = 1; i < 5; i++) panel(k, (i / 5 - 0.5) * w, h / 2, 0.03, 0.016, h, edge)
    return
  }
  const inset = (x: number, y: number, wide: number, high: number, face = paint) => {
    panel(k, x, y, 0.029, wide, high, edge)
    panel(k, x, y, 0.04, wide - 0.036, high - 0.036, face)
  }
  if (look === 'half') {
    inset(0, h * 0.7, w * 0.66, h * 0.42, 'glass:#46505a')
    inset(0, h * 0.24, w * 0.66, h * 0.28)
  } else
    for (const s of [-1, 1]) {
      inset(s * w * 0.22, h * 0.69, w * 0.3, h * 0.44, look === 'lights' ? 'glass:#46505a' : paint)
      inset(s * w * 0.22, h * 0.24, w * 0.3, h * 0.28)
    }
  panel(k, 0, h * 0.44, 0.036, 0.24, 0.05, 'metal:#a68f58')
  bar(k, [w * 0.4, w * 0.45], [h * 0.48, h * 0.52], [0, 0.07], 'metal:#a68f58', 'lt')
}

export type Opening = {
  /** Centre, sill, width and height. An arched opening is measured to its springing. */
  x: number
  y: number
  w: number
  h: number
  /** A round arch, or the rise of a flatter one. */
  arch?: true | number
  depth?: number
  kind?: 'sash' | 'lights' | 'door' | 'open' | 'blind'
  cols?: number
  transom?: number
  /** Lower and upper panes. */
  glass?: [string, string]
  frame?: string
  sill?: string
  /** Lintel or arch band, with its shape. */
  head?: string
  shape?: 'splay' | 'flat'
  paint?: string
  look?: Leaf
  /** Height of the door leaf, under a light or an open top. */
  leaf?: number
}
const steps = 8

/** Wall of any outline, cut round its openings, which are lined and glazed. */
export function facade(k: Kit, outline: Vec2[], finish: string, openings: Opening[] = []) {
  const curve = ({ x, y, w, h, arch }: Opening, i: number, out = 0): Vec2 => {
    const rise = typeof arch === 'number' ? arch : w / 2,
      radius = (w * w) / (8 * rise) + rise / 2,
      half = Math.asin(Math.min(1, w / 2 / radius))
    const t = Math.PI / 2 + half * (1 - (2 * i) / steps)
    return [x + (radius + out) * Math.cos(t), y + h + rise - radius + (radius + out) * Math.sin(t)]
  }
  const fan = (k: Kit, o: Opening, finish: string) => {
    const p = { ...o, x: 0, y: 0 }
    for (let i = 1; i < steps; i++)
      k.tri([-o.w / 2, o.h, 0.034], [...curve(p, i + 1), 0.034], [...curve(p, i), 0.034], finish)
  }
  cutFace(
    k,
    outline,
    openings.map((o) => {
      const [l, r]: Vec2 = [o.x - o.w / 2, o.x + o.w / 2]
      if (!o.arch) return box4([l, r], [o.y, o.y + o.h])
      return [[l, o.y], [r, o.y], ...Array.from({ length: steps + 1 }, (_, i) => curve(o, steps - i))] as Vec2[]
    }),
    finish
  )
  for (const o of openings) {
    const { x, y, w, h, arch, depth: d = 0.1, kind = 'sash', frame = joinery, head, sill, shape = 'splay' } = o
    const l = x - w / 2,
      r = x + w / 2,
      top = y + h
    sheet(
      k,
      [
        [l, y, 0],
        [l, y, -d],
        [l, top, -d],
        [l, top, 0],
      ],
      finish
    )
    sheet(
      k,
      [
        [r, y, -d],
        [r, y, 0],
        [r, top, 0],
        [r, top, -d],
      ],
      finish
    )
    if (arch) {
      const band = head ?? finish,
        z = head ? 0.022 : 0
      for (let i = 0; i < steps; i++) {
        const [a, b] = [curve(o, i), curve(o, i + 1)]
        sheet(
          k,
          [
            [...a, -d],
            [...b, -d],
            [...b, z],
            [...a, z],
          ],
          band
        )
        if (head) {
          const [p, q] = [curve(o, i, 0.2), curve(o, i + 1, 0.2)]
          sheet(
            k,
            [
              [...a, z],
              [...b, z],
              [...q, z],
              [...p, z],
            ],
            band
          )
        }
      }
      if (head && arch === true) {
        // Square ends at the springing and a keystone.
        panel(k, l - 0.24, top + 0.075, z, 0.12, 0.15, band)
        panel(k, r + 0.24, top + 0.075, z, 0.12, 0.15, band)
        const crown = top + w / 2
        bar(k, [x - 0.085, x + 0.085], [crown - 0.02, crown + 0.27], [0, 0.055], band, 'lrb')
      }
    } else {
      sheet(
        k,
        [
          [l, top, -d],
          [r, top, -d],
          [r, top, 0],
          [l, top, 0],
        ],
        finish
      )
      if (head) {
        const lean = shape === 'splay' ? 0.13 : 0
        const [a, b] = [w / 2 + 0.06, w / 2 + 0.06 + lean]
        sheet(
          k,
          [
            [x - a, top, 0.02],
            [x + a, top, 0.02],
            [x + b, top + 0.27, 0.02],
            [x - b, top + 0.27, 0.02],
          ],
          head
        )
        bar(k, [x - a, x + a], [top, top + 0.012], [0, 0.02], head, 'b')
      }
    }
    if (sill) bar(k, [l - 0.09, r + 0.09], [y - 0.085, y + 0.004], [-d, 0.075], sill, 'lrtb')
    if (kind === 'open') continue
    k.at(x, y, -d, 0, () => {
      if (kind === 'blind') return panel(k, 0, h / 2, 0.02, w, h, o.paint ?? finish)
      if (kind === 'lights') return lights(k, w, h, frame, o.cols ?? 2, o.glass?.[0] ?? dark, o.transom)
      if (kind === 'sash') {
        if (arch) fan(k, o, o.glass?.[1] ?? dark)
        return sash(k, w, h, frame, o.cols ?? 1, o.glass ?? [dark, dark])
      }
      const s = 0.055,
        high = o.leaf ?? h
      bar(k, [-w / 2, s - w / 2], [0, h], [0, 0.06], frame, 'r')
      bar(k, [w / 2 - s, w / 2], [0, h], [0, 0.06], frame, 'l')
      if (o.look !== 'open') leaf(k, w - 2 * s, high, o.paint!, o.look ?? 'panel')
      if (arch) {
        bar(k, [s - w / 2, w / 2 - s], [h - 0.055, h + 0.01], [0, 0.066], frame, 'tb')
        fan(k, o, o.look === 'open' || o.look === 'boards' ? '#1c1d1e' : dark)
      } else if (h - high > 0.1) {
        panel(k, 0, (h + high) / 2, 0.02, w, h - high, dark)
        bar(k, [s - w / 2, w / 2 - s], [high - 0.02, high + 0.045], [0, 0.066], frame, 'tb')
        bar(k, [s - w / 2, w / 2 - s], [h - 0.05, h], [0, 0.06], frame, 'b')
      }
    })
  }
}

/** Dark passage behind an opening without a door. */
function passage(k: Kit, x: number, y: number, w: number) {
  const z = -1.6
  const [l, r, t] = [x - w / 2, x + w / 2, y + 2.52]
  const face = (finish: string, ...p: [P3, P3, P3, P3]) => sheet(k, p, finish)
  face('#26241f', [l, y, z], [r, y, z], [r, t, z], [l, t, z])
  face('stock:#8f8a80', [l, y, -0.1], [l, y, z], [l, t, z], [l, t, -0.1])
  face('stock:#8f8a80', [r, y, z], [r, y, -0.1], [r, t, -0.1], [r, t, z])
  face('flags:#8f8a80', [l, y, -0.1], [r, y, -0.1], [r, y, z], [l, y, z])
}

const plan: Vec2[] = [
  [-1.1, 0],
  [-0.61, 0.64],
  [0.61, 0.64],
  [1.1, 0],
]
/** The bay outline moved outwards, with mitred corners. */
const grown = (by: number): Vec2[] => {
  const half = Math.tan((Math.PI / 2 - Math.atan2(0.49, 0.64)) / 2)
  return plan.map(([x, z], i): Vec2 => {
    const s = Math.sign(x)
    return i % 3 ? [x + s * by * half, z + by] : [x + s * by * 1.26, 0]
  })
}
export type Bay = { x: number; paint: string; roof?: string; frame?: string; cols?: number; glass?: string }
/** Three-sided bay with a brick foot, painted front and moulded cornice. */
export function canted(k: Kit, foot: number, brick: string, bay: Bay) {
  const { paint, roof } = bay
  const ring = (by: number, low: number, high: number, finish: string, lids = '') => {
    const p = grown(by)
    for (let i = 1; i < 4; i++) {
      const [[a, b], [c, d]] = [p[i - 1], p[i]],
        [[e, f], [g, h]] = [plan[i - 1], plan[i]]
      sheet(
        k,
        [
          [a, low, b],
          [c, low, d],
          [c, high, d],
          [a, high, b],
        ],
        finish
      )
      if (lids.includes('t'))
        sheet(
          k,
          [
            [a, high, b],
            [c, high, d],
            [g, high, h],
            [e, high, f],
          ],
          finish
        )
      if (lids.includes('b'))
        sheet(
          k,
          [
            [e, low, f],
            [g, low, h],
            [c, low, d],
            [a, low, b],
          ],
          finish
        )
    }
  }
  k.at(bay.x, 0, 0, 0, () => {
    ring(0, foot, 0.62, brick)
    ring(0.055, 0.6, 0.71, paint, 'tb')
    for (let i = 1; i < 4; i++) {
      const [a, b] = [plan[i - 1], plan[i]],
        w = length(a, b)
      k.at(a[0], 0, a[1], yawOf(a, b), () =>
        facade(k, box4([0, w], [0.7, 2.46]), paint, [
          {
            x: w / 2,
            y: 0.8,
            w: i === 2 ? 0.96 : 0.44,
            h: 1.5,
            depth: 0.06,
            cols: i === 2 ? (bay.cols ?? 2) : 1,
            frame: bay.frame,
            glass: [bay.glass ?? dark, bay.glass ?? dark],
          },
        ])
      )
    }
    ring(0.035, 2.4, 2.53, paint, 'b')
    ring(0.1, 2.53, 2.75, paint, 'b')
    const p = grown(roof ? 0.14 : 0.1),
      rise = roof ? 0.3 : 0.03,
      top = roof ? 2.79 : 2.75
    if (roof) ring(0.14, 2.74, 2.79, iron, 'b')
    const back: P3[] = [
      [-0.62, top + rise, 0],
      [0.62, top + rise, 0],
    ]
    const at = (i: number): P3 => [p[i][0], top, p[i][1]]
    const lid = roof ?? 'matte:#b9b6ab'
    sheet(k, [at(0), at(1), back[0]], lid)
    sheet(k, [at(1), at(2), back[1], back[0]], lid)
    sheet(k, [at(2), at(3), back[1]], lid)
  })
}

export type Door = {
  x: number
  paint: string
  look?: Leaf
  /** A round arch unless a square head is given. */
  head?: 'arch' | 'flat' | 'splay' | 'brick'
  trim?: string
  frame?: string
  /** Width, then the height of a gate that stops short of the arch. */
  w?: number
  gate?: number
}
export type Home = {
  wall: string
  /** Lintels, sills and arch bands. */
  trim?: string
  frame?: string
  doors: Door[]
  /** Centres of the upper sashes and of the ground floor one. */
  up: number[]
  low?: number
  bay?: Bay
  cols?: number
  glass?: [string, string]
  /** Shape of the lintels, or brick arches. */
  lintel?: 'splay' | 'flat' | 'brick'
  /** Height and finish of a ground storey in another brick. */
  base?: [height: number, finish: string]
  plinth?: string
  /** Lines of a stone tablet between the upper windows. */
  plaque?: string[]
  roofLights?: number[]
  /** Stacks along the ridge, each with its number of pots. */
  stacks?: Vec2[]
  bracketed?: string
  gutter?: string
  pipe?: number
  /** Extra openings in the front, such as a shop window. */
  more?: (lift: number) => Opening[]
}
type End = 'open' | 'party' | undefined
export type Shell = {
  /** Front left, front right, rear right and rear left corners of the main range. */
  corners: Vec2[]
  eaves: number
  ridge: number
  /** Rear eaves, then the share of the depth in front of the ridge. */
  back?: number
  crest?: number
  ends?: [End, End]
  /** Finish of the left and right ends if not that of the front. */
  flanks?: [string?, string?]
  /** Lower rear ranges: left and right, length, and height at each end. */
  wings?: [l: number, r: number, run: number, from: number, to: number][]
  /** Upper and ground floor windows in the rear wall. */
  rear?: number[]
  dormer?: [l: number, r: number, top: number]
}

/** Point between two others. */
const mix = (p: P3, q: P3, t: number): P3 => p.map((n, i) => n + (q[i] - n) * t) as P3

/** Chimney on the ridge, with clay pots. */
export function chimney(k: Kit, x: number, z: number, ridge: number, pots: number, brick: string, high = 1.15) {
  const w = 0.42 + 0.12 * pots
  k.box(x, ridge + high / 2 - 0.3, z, w, high + 0.6, 0.86, brick)
  k.box(x, ridge + high - 0.13, z, w + 0.1, 0.15, 0.96, brick)
  for (let i = 0; i < pots; i++)
    k.cyl(
      x + ((i % 2) - (pots > 1 ? 0.5 : 0)) * 0.3,
      ridge + high + 0.19,
      z + (i - (pots - 1) / 2) * 0.28,
      0.1,
      0.125,
      0.4,
      '#c79a63',
      8
    )
}

/** One house of a row: front, roof, chimneys, exposed ends and rear. */
export function house(k: Kit, site: Feature, shell: Shell, home: Home) {
  const [a, b, c, d] = shell.corners
  const { eaves, ridge, back = eaves, crest = 0.5, ends = [], wings = [], rear = [] } = shell
  const { trim = dressed, lintel = 'splay', gutter = iron } = home
  wall(k, site, a, b, (w, foot) => {
    const yaw = yawOf(a, b)
    const local = ([x, z]: Vec2): Vec2 => [
      (x - a[0]) * Math.cos(yaw) - (z - a[1]) * Math.sin(yaw),
      (x - a[0]) * Math.sin(yaw) + (z - a[1]) * Math.cos(yaw),
    ]
    const C = local(c),
      D = local(d)
    const lift = grade(k, site, home.doors[0]?.x ?? w / 2)
    const head = lintel === 'brick' ? 'stock:#cccdc8' : trim
    const shape = lintel === 'flat' ? 'flat' : 'splay'
    const low = (x: number, y: number, wide: number, high: number): Opening => ({
      x,
      y,
      w: wide,
      h: high,
      frame: home.frame,
      cols: home.cols,
      glass: home.glass,
      sill: trim,
      head,
      shape,
    })
    const openings: Opening[] = [
      ...home.up.map((x) => low(x, eaves - 1.92, 0.95, 1.5)),
      ...(home.low ? [low(home.low, lift + 0.86, 1.12, 1.68)] : []),
      ...home.doors.map((o): Opening => {
        const arch = !o.head || o.head === 'arch'
        return {
          x: o.x,
          y: lift + 0.12,
          w: o.w ?? 0.92,
          h: arch ? 2 : 2.42,
          arch: arch || undefined,
          kind: 'door',
          leaf: o.gate ?? (arch ? 1.95 : 2),
          depth: 0.12,
          paint: o.paint,
          look: o.look,
          frame: o.frame ?? home.frame,
          head: o.head === 'brick' ? 'stock:#cccdc8' : (o.trim ?? trim),
          shape: o.head === 'flat' ? 'flat' : 'splay',
        }
      }),
      ...(home.more?.(lift) ?? []),
    ]
    const [split, finish] = home.base ?? [foot, home.wall]
    if (home.base)
      facade(
        k,
        box4([0, w], [foot, split]),
        finish,
        openings.filter(({ y }) => y < split)
      )
    facade(
      k,
      box4([0, w], [split, eaves]),
      home.wall,
      openings.filter(({ y }) => y > split)
    )
    for (const { x, w: wide = 0.92, look, gate } of home.doors) {
      bar(
        k,
        [x - wide / 2 - 0.1, x + wide / 2 + 0.1],
        [foot, lift + 0.12],
        [-0.12, 0.2],
        'stone:#b9b2a4',
        'lrt'
      )
      if (look === 'open' || gate) passage(k, x, lift + 0.12, wide)
    }
    if (home.plinth) {
      const gaps = home.doors.map(({ x, w: wide = 0.92 }) => [x - wide / 2 - 0.02, x + wide / 2 + 0.02])
      const stops = [0, ...gaps.sort((p, q) => p[0] - q[0]).flat(), w]
      for (let i = 0; i < stops.length; i += 2)
        if (stops[i + 1] - stops[i] > 0.05)
          bar(k, [stops[i], stops[i + 1]], [foot, lift + 0.4], [0, 0.014], home.plinth, 't')
    }
    if (home.bay) k.at(0, lift, 0, 0, () => canted(k, foot - lift, home.wall, home.bay!))
    if (home.plaque) {
      const x = (home.up[0] + (home.up[1] ?? w - 1)) / 2,
        y = eaves - 1.12
      bar(k, [x - 0.29, x + 0.29], [y - 0.14, y + 0.14], [0, 0.03], trim, 'lrtb')
      const n = home.plaque.length
      home.plaque.forEach((text, i) =>
        k.sign(x, y + ((n - 1) / 2 - i) * 0.08, 0.043, 0.5, 0.075, text, '#e6e1d3', '#a39d8c', 0, {
          height: 0.75,
          weight: 600,
          border: false,
        })
      )
    }

    // Roof slopes run up to both party lines and a little past an open gable.
    const out = [ends[0] === 'open' ? 0.06 : 0, ends[1] === 'open' ? 0.06 : 0]
    const over = home.bracketed ? 0.3 : 0.08,
      fall = (over * (ridge - eaves)) / (crest * Math.abs(D[1]))
    const left = (t: number, y: number): P3 => [D[0] * t - out[0], y, D[1] * t],
      right = (t: number, y: number): P3 => [w + (C[0] - w) * t + out[1], y, C[1] * t]
    const [l, r] = [left(crest, ridge), right(crest, ridge)]
    const lip: [P3, P3] = [
      [-out[0], eaves - fall, over],
      [w + out[1], eaves - fall, over],
    ]
    const tail = 0.1 / Math.abs(D[1])
    const feet: [P3, P3] = [right(1 + tail, back - 0.06), left(1 + tail, back - 0.06)]
    sheet(k, [...lip, r, l], slate)
    sheet(k, [...feet, l, r], slate)
    k.rod(...l, ...r, 0.075, 'matte:#4f5357', 6)
    ;[l, r].forEach((top, i) => {
      if (ends[i] !== 'open') return
      for (const foot of [lip[i], feet[1 - i]]) {
        const under = (p: P3): P3 => [p[0], p[1] - 0.09, p[2]]
        const face: [P3, P3, P3, P3] = [under(foot), foot, top, under(top)]
        sheet(k, (foot === lip[i]) === (i === 0) ? face : (face.reverse() as typeof face), 'matte:#5b5c5c')
      }
    })
    if (home.bracketed) {
      bar(k, [0, w], [eaves - 0.19, eaves - 0.05], [0, over - 0.02], home.bracketed, 'b')
      for (let x = 0.3; x < w; x += (w - 0.6) / 5)
        bar(k, [x - 0.05, x + 0.05], [eaves - 0.36, eaves - 0.19], [0, over - 0.1], home.bracketed, 'lrb')
    }
    bar(k, [0, w], [eaves - fall - 0.1, eaves - fall + 0.005], [over - 0.06, over + 0.07], gutter, 'tblr')
    if (home.pipe !== undefined) k.rod(home.pipe, foot, 0.07, home.pipe, eaves - 0.12, 0.07, 0.042, gutter, 6)
    for (const x of home.roofLights ?? []) {
      const on = (u: number, v: number, up: number): P3 => {
        const p = mix(mix(lip[0], lip[1], u / w), mix(l, r, u / w), v)
        return [p[0], p[1] + up, p[2] + up * 0.6]
      }
      sheet(
        k,
        [on(x - 0.4, 0.5, 0.05), on(x + 0.4, 0.5, 0.05), on(x + 0.4, 0.76, 0.05), on(x - 0.4, 0.76, 0.05)],
        'matte:#3b3d3f'
      )
      sheet(
        k,
        [
          on(x - 0.32, 0.53, 0.065),
          on(x + 0.32, 0.53, 0.065),
          on(x + 0.32, 0.73, 0.065),
          on(x - 0.32, 0.73, 0.065),
        ],
        'glass:#6d7b85'
      )
    }
    for (const [x, pots] of home.stacks ?? []) {
      const p = mix(l, r, Math.min(1, Math.max(0, x / w)))
      chimney(k, Math.abs(x) < 0.01 ? p[0] : x, p[2], ridge, pots, 'stock:#d7d6ce')
    }

    // Exposed ends. A party wall shows only a strip under a higher roof.
    const end = (i: 0 | 1, p: Vec2, q: Vec2) => {
      if (!ends[i]) return
      const n = length(p, q),
        // The front is on the right of a left end.
        at = (depth: number, y: number): Vec2 => [i ? depth * n : (1 - depth) * n, y]
      const profile = i
        ? [at(1, back), at(crest, ridge), at(0, eaves)]
        : [at(0, eaves), at(crest, ridge), at(1, back)]
      const base =
        ends[i] === 'open'
          ? [
              [0, foot],
              [n, foot],
            ]
          : profile.map(([x, y]) => [x, y - 0.9]).reverse()
      k.at(p[0], 0, p[1], yawOf(p, q), () =>
        cutFace(k, [...base, ...profile] as Vec2[], [], shell.flanks?.[i] ?? home.wall)
      )
    }
    end(0, D, [0, 0])
    end(1, [w, 0], C)

    k.at(C[0], 0, C[1], yawOf(C, D), () => {
      const n = length(C, D)
      cutFace(k, box4([0, n], [foot, back]), [], home.wall)
      bar(k, [0, n], [back - 0.14, back - 0.04], [0.06, 0.17], iron, 'tb')
      for (const x of rear) pane(k, n - x, back - 1.95, 0.85, 1.4, home.frame)
      if (!wings.length)
        for (const [x, y, h] of [
          [w * 0.3, lift + 1, 1.3],
          [w * 0.72, lift + 0.05, 2.1],
        ])
          pane(k, n - x, y, 0.9, h, home.frame)
    })
    if (shell.dormer) {
      const [p, q, top] = shell.dormer,
        z = l[2] - 0.15,
        run = 0.86 * (Math.abs(D[1]) - Math.abs(z))
      k.box((p + q) / 2, (top + back) / 2, z - run / 2, q - p, top - back, run, 'matte:#6f7376')
      k.at((p + q) / 2, 0, z - run, Math.PI, () => pane(k, 0, back + 0.9, 1.5, 1, joinery))
    }
    for (const [p, q, run, from, to] of wings) {
      const z = D[1] + ((C[1] - D[1]) * (p + q)) / 2 / w,
        y = z - run
      const side = (x: number, u: Vec2, v: Vec2, tops: Vec2) =>
        k.at(u[0], 0, u[1], yawOf(u, v), () =>
          cutFace(
            k,
            [
              [0, foot],
              [run, foot],
              [run, tops[1]],
              [0, tops[0]],
            ],
            [],
            home.wall
          )
        )
      side(p, [p, y], [p, z], [to, from])
      side(q, [q, z], [q, y], [from, to])
      k.at(q, 0, y, Math.PI, () => {
        const n = q - p
        cutFace(k, box4([0, n], [foot, to]), [], home.wall)
        if (to > 4) pane(k, n / 2, to - 1.75, 0.8, 1.25, home.frame)
        pane(k, n / 2, lift + 0.95, 0.8, Math.min(1.25, to - lift - 1.2), home.frame)
      })
      const drop = (0.12 * (from - to)) / run
      sheet(
        k,
        [
          [q + 0.05, to - drop, y - 0.12],
          [p - 0.05, to - drop, y - 0.12],
          [p - 0.05, from, z],
          [q + 0.05, from, z],
        ],
        slate
      )
    }
  })
}
