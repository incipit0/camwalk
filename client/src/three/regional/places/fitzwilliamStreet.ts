import type { Feature, Vec2 } from '../../../geo'
import { foundationLevel } from '../../foundations'
import { bicycle } from '../../furniture'
import { rigid, terrain, type Kit } from '../../kit'
import {
  chimney,
  climber,
  course,
  dormer,
  flat,
  flight,
  front,
  fronted,
  glass,
  iron,
  lead,
  pipe,
  railings,
  returnRail,
  roof,
  slate,
  steps,
  white,
  type Door,
  type Frame,
  type Light,
} from '../fitzStreetParts'
import { arrow, cycle } from '../madingleyFurniture'
import type { Place } from '../placePainters'
import { gardenWall, lampColumn, pave, sheet, type P3 } from '../placeParts'
import { disc, noEntry } from '../regentRoad'
import { between, cut, jambs, quad, rect, type V2 } from '../stoneYardParts'
import {
  benches,
  bicycles,
  court,
  gardenLine,
  gate,
  lamps,
  lowRail,
  signs,
  st,
} from './plans/fitzwilliamStreet'

// Fitzwilliam Street: Nos 3 to 12, 15 and 16 to 24, and the court beside the
// Henry Wellcome Building.
// Doors, balconettes, ironwork, painted lintels, hoods, pipes and paving:
// Smb1001, 19 March 2022, https://commons.wikimedia.org/wiki/File:16-24_Fitzwilliam_Street,_Cambridge.jpg
// Colin Smith, 6 June 2021, https://www.geograph.org.uk/photo/6887685 and /6887677 (the plaque)
// Christopher Hilton, 30 April 2017, https://www.geograph.org.uk/photo/5824437
// John Sutton, 24 March 2017, https://www.geograph.org.uk/photo/5322458
// Derek Harper, 15 November 2007, /616014, and Bob Jones, 29 April 2008, /783023
// No 11 stands mirrored beside No 12 in both views of the south side.
// Gate, court and benches: 27 February 2006, https://www.cambridge2000.com/cambridge2000/html/2006/P22717445.html.
// The gate is scaled from the 4.97 m gap on the map.
// Dates, storeys and stone dressings: British Listed Buildings 101111821, 101111823
// and 101331858. Heights: Environment Agency 1 m lidar.
// Estimated: window sizes and sills, door colours other than Nos 6, 8, 22 and 23,
// all rear elevations, the door and bays of No 15, the height of its garden wall
// and the wall's return beside Tennis Court Road.

type Unit = {
  from: number
  to: number
  door: Door
  lights: Light[]
  /** Distances of the small windows by the pavement. */
  cellar: number[]
}

// ---- North side, Nos 16 to 24 ----

const northLevel = 5.2,
  northTop = 10.4
/** One house of the north terrace: door on the left, two bays above. */
function northern(
  from: number,
  to: number,
  paint: string,
  { stone = false, planted = [] as number[] } = {}
): Unit {
  const w = to - from,
    at = (t: number) => from + t * w
  return {
    from,
    to,
    door: { x: at(0.22), y: 0.55, kind: stone ? 'stone' : 'fan', paint },
    cellar: [at(0.72)],
    lights: [
      { x: at(0.72), y: 1.4, w: 1.05, h: 1.95, head: 'gauged', curtain: true },
      ...[0.25, 0.74].flatMap((t, i): Light[] => [
        {
          x: at(t),
          y: 4,
          w: 1.05,
          h: 1.95,
          head: 'gauged',
          ironwork: planted.includes(i) ? 'planted' : 'belly',
          curtain: (i + Math.round(w * 10)) % 3 > 0,
        },
        { x: at(t), y: 7.1, w: 1, h: 1.35, head: 'gauged' },
      ]),
    ],
  }
}

type North = {
  brick: string
  ridge: number
  units: (w: number) => Unit[]
  dormers?: number[]
  /** Stack on the right party wall, by its length from front to back. */
  stack?: number
  pipe?: boolean
  /** Part behind the main roof. It keeps to one side of the plot. */
  annex?: { side: 'left' | 'right'; h: number }
  /** Free flanks go down to the ground. */
  free?: 'left' | 'right'
  extra?: (k: Kit, f: Frame) => void
}
const north: Record<string, North> = {
  // No. 24. Its door stands in a narrow bay that is set back.
  w151554020: {
    brick: 'stock:#d4d6c1',
    ridge: 13.3,
    dormers: [3.9, 6.6],
    stack: 1.4,
    pipe: true,
    free: 'left',
    units: (w) => {
      const { door, lights } = northern(2.4, w, '#39425a')
      const [low, a, b, c, d] = lights
      return [
        {
          from: 0,
          to: 2.4,
          cellar: [],
          door: { ...door, x: 1.25 },
          lights: [
            { ...a, x: 1.25, w: 0.95 },
            { ...b, x: 1.25, w: 0.95 },
          ],
        },
        { from: 2.4, to: w, door, cellar: [a.x, low.x], lights: [{ ...low, x: a.x }, low, a, b, c, d] },
      ]
    },
    extra: (k, { pavement }) =>
      k.at(0, 0, -0.3, 0, () => climber(k, [-0.2, 1.3], [pavement(0.4, 0.3), 5.4], 24)),
  },
  // No. 23
  w151554018: {
    brick: 'stock:#dcdfcb',
    ridge: 13,
    dormers: [1.7, 4.4],
    stack: 1.3,
    pipe: true,
    units: (w) => [northern(0, w, '#1f2f5c', { planted: [0] })],
  },
  // No. 22, with the stone doorway and the plaque.
  w151554025: {
    brick: 'stock:#d6d8c4',
    ridge: 12.2,
    stack: 1.4,
    annex: { side: 'left', h: 4.2 },
    units: (w) => [northern(0, w, '#1f2f5c', { stone: true })],
    extra(k, { w }) {
      const x = w * 0.475
      k.box(x, 3.32, 0.012, 0.66, 0.34, 0.03, '#d3cab8')
      for (const [i, text] of ['CHARLES DARWIN', 'LIVED HERE', '1836–7'].entries())
        k.sign(x, 3.41 - i * 0.092, 0.03, [0.56, 0.38, 0.26][i], 0.085, text, '#d3cab8', '#5b4334', 0, {
          font: 'Georgia,serif',
          weight: 400,
          height: 0.86,
          border: false,
          pixelsPerMetre: 700,
        })
    },
  },
  // Nos. 21 and 20
  w151554015: {
    brick: 'stock:#cdcfb7',
    ridge: 11.7,
    dormers: [7.6, 10.4],
    stack: 1.7,
    pipe: true,
    units: (w) => [
      northern(0, w / 2, '#23272c', { planted: [1] }),
      northern(w / 2, w, '#1f2f5c', { planted: [0] }),
    ],
    extra: (k, { w, pavement }) => pipe(k, w / 2, pavement(w / 2, 0.8), 9.4),
  },
  // No. 19
  w151554021: {
    brick: 'stock:#d1d4c1',
    ridge: 13.2,
    dormers: [1.9, 4.8],
    pipe: true,
    annex: { side: 'right', h: 8.4 },
    units: (w) => [northern(0, w, '#39425a')],
  },
  // No. 18
  w151554014: {
    brick: 'stock:#d7dac9',
    ridge: 12.5,
    stack: 1.4,
    units: (w) => [northern(0, w, '#1f2f5c')],
  },
  // No. 17
  w151554016: {
    brick: 'stock:#cacdb9',
    ridge: 12.3,
    units: (w) => [northern(0, w, '#1f2f5c')],
  },
  // No. 16
  w151554013: {
    brick: 'stock:#d4d7c5',
    ridge: 12.1,
    stack: 1.2,
    free: 'right',
    units: (w) => [northern(0, w, '#23272c')],
  },
}

/** Point along a side of the plot at a distance behind the front. */
const behind = ([x, z]: Vec2, [X, Z]: Vec2, d: number): Vec2 => {
  const t = d / Math.hypot(X - x, Z - z)
  return [x + (X - x) * t, z + (Z - z) * t]
}

/** Dark well with a low light in a painted wall, behind the railings. */
function area(k: Kit, from: number, to: number, out: number, cellar: number[], { pavement }: Frame, band = 0) {
  const [a, b] = [pavement(from + 0.1, out + 0.1) + 0.02, pavement(to - 0.1, out + 0.1) + 0.02]
  sheet(
    k,
    [
      [from, a, out],
      [to, b, out],
      [to, b, 0],
      [from, a, 0],
    ],
    'stone:#77705f'
  )
  const low = Math.max(a, b)
  if (band) quad(k, from, a - 0.05, to, band, 0.012, '#dedbd2')
  for (const x of cellar) {
    if (!band) quad(k, x - 0.68, low - 0.06, x + 0.68, low + 0.52, 0.012, '#dedbd2')
    quad(k, x - 0.46, low, x + 0.46, low + 0.38, 0.024, glass)
    for (const u of [-0.46, 0, 0.46]) quad(k, x + u - 0.02, low, x + u + 0.02, low + 0.38, 0.034, white)
  }
}

/** Steps to a door, its handrails and the railings on both sides. */
function forecourt(k: Kit, { from, to, door, cellar }: Unit, out: number, f: Frame, ends: Vec2, band = 0) {
  area(k, from, to, out, cellar, f, band)
  const [l, r] = [door.x - 0.62, door.x + 0.62],
    foot = f.pavement(door.x, out + 0.15)
  flight(k, door.x, 1.24, foot, door.y, out + 0.04)
  for (const x of [l, r]) if (x > from + 0.1 && x < to - 0.1) returnRail(k, x, door.y, foot, out)
  const run = (a: number, b: number, posts: [boolean, boolean]) => {
    if (b - a > 0.25) railings(k, a, b, f.pavement((a + b) / 2, out + 0.15), out, posts)
  }
  run(from + ends[0], l, [false, true])
  run(r, to - ends[1], [true, false])
}

/** Plain back wall with a sash a floor in each bay. */
function rear(k: Kit, a: Vec2, b: Vec2, [foot, top]: Vec2, brick: string, bays: number[], floors: Vec2[]) {
  between(k, a, b, (w) => {
    quad(k, 0, foot, w, top, 0, brick)
    for (const t of bays) for (const [y, h] of floors) if (y + h < top) flat(k, w * t, y, 0.95, h)
  })
}
/** Lower part behind a house, between three outer walls and the main back wall. */
function annex(k: Kit, ring: Vec2[], [foot, top]: Vec2, brick: string) {
  for (let i = 0; i < 3; i++)
    rear(k, ring[i], ring[i + 1], [foot, top], brick, i === 1 ? [0.5] : [], [
      [1.2, 1.5],
      [4.2, 1.6],
    ])
  sheet(
    k,
    ring.map(([x, z]): P3 => [x, top, z]),
    lead
  )
}

function northHouse(k: Kit, site: Feature, h: North) {
  fronted(k, site, 0, northLevel, (f) => {
    const { w, ring, foot } = f,
      { brick, ridge } = h,
      n = ring.length,
      deep = Math.min(Math.hypot(...ring[n - 1]), Math.hypot(ring[2][0] - w, ring[2][1])),
      eaves = 8.4,
      out = 0.62,
      units = h.units(w)
    const left = h.annex?.side === 'left' ? behind(ring[0], ring[n - 1], deep > 9 ? 8.83 : deep) : ring[n - 1],
      right = h.annex?.side === 'right' ? behind(ring[1], ring[2], 8.61) : ring[2],
      depth = -(left[1] + right[1]) / 2
    // Only No 24 has a front in two planes.
    const planes = units.map((unit, i) => (n === 6 && units.length === 2 && !h.annex && i === 0 ? -0.3 : 0))
    units.forEach((unit, i) => {
      const { from, to, lights } = unit,
        single = planes[0] < 0 && i === 1
      k.at(0, 0, planes[i], 0, () => {
        front(k, { from, to, foot, top: northTop, brick, lights, door: single ? undefined : unit.door })
        course(k, from, to, 9.6, brick)
      })
      if (single) {
        k.at(from, 0, 0, -Math.PI / 2, () => quad(k, planes[0], foot, 0, northTop, 0, brick))
        area(k, from, to, out, unit.cellar, f)
        railings(k, from, to - 0.02, f.pavement((from + to) / 2, out + 0.15), out, [false, false])
      } else {
        // The set back bay keeps the line of the railings.
        if (planes[i])
          k.box(unit.door.x, (unit.door.y + foot) / 2, -0.14, 1.24, unit.door.y - foot, 0.32, steps)
        forecourt(k, unit, out, f, [0.02, 0.02])
      }
    })
    const pitch = (ridge - 9.6) / 3.68
    roof(k, w, left, right, {
      profile: [
        [0.32, 9.6],
        [4, ridge],
        [depth, eaves],
      ],
      parapet: northTop,
      brick,
      coping: 'stone:#b3a88f',
      sides: [h.free === 'left' ? foot : 7.4, h.free === 'right' ? foot : 7.4],
      fronts: units.map(({ from, to }, i) => [from, to, planes[i]]),
    })
    for (const x of h.dormers ?? []) dormer(k, x, 9.6 + 0.45 * pitch, -0.77, 0.95, 1.25, pitch)
    if (h.stack)
      chimney(k, w, 4.1, [Math.min(ridge, 11.6) - 0.6, ridge + 1.1], brick, { deep: h.stack, pots: 2 })
    if (h.pipe) pipe(k, w - 0.03, f.pavement(w, 0.8), 9.4)
    const floors: Vec2[] = [
      [1.2, 1.7],
      [4.1, 1.75],
      [6.9, 1.2],
    ]
    if (h.annex?.side !== 'right')
      rear(k, right, left, [foot, eaves], brick, h.annex ? [0.2] : [0.28, 0.74], floors)
    else rear(k, right, left, [foot, eaves], brick, [0.87], floors)
    if (h.annex)
      annex(
        k,
        h.annex.side === 'left' ? [...ring.slice(3), left] : [right, ...ring.slice(2, 5)],
        [foot, h.annex.h],
        brick
      )
    h.extra?.(k, f)
  })
}

// ---- South side, Nos 3 to 12 ----

type South = {
  brick: string
  level: number
  /** Parapet, then the roof behind it from the gutter to the rear eaves. */
  parapet: number
  profile: V2[]
  units: (w: number) => Unit[]
  rebuilt?: string
  /** Distance of the railings, or none. */
  out?: number
  dormers?: { at: number[]; y: number; z: number; w: number; h: number; pitch: number }
  strings: number[]
  blind?: boolean
  stack?: Vec2
  pipe?: boolean
  sides?: Vec2
}
/** One house of the south terrace. Seen from the street its door is on the right, unless mirrored. */
function southern(
  from: number,
  to: number,
  kind: Door['kind'],
  paint: string,
  o: Partial<Record<'mirrored' | 'tall', boolean>> & { panes?: Vec2 } = {}
): Unit {
  const at = (t: number) => (o.mirrored ? to - t * (to - from) : from + t * (to - from)),
    stucco = kind === 'stucco',
    { panes } = o
  return {
    from,
    to,
    cellar: [at(0.33)],
    door: { x: at(stucco ? 0.79 : 0.8), y: stucco ? 0.2 : 0.5, kind, paint },
    lights: [
      {
        x: at(0.33),
        y: stucco ? 1.2 : 1.3,
        w: stucco ? 1.15 : 1.05,
        h: stucco ? 1.75 : 1.9,
        head: 'painted',
        panes,
        curtain: !!o.tall,
      },
      ...[0.27, 0.76].flatMap((t): Light[] => [
        {
          x: at(t),
          y: 4.3,
          w: 1,
          h: 1.75,
          head: 'painted',
          panes,
          ironwork: o.tall && !stucco ? 'guard' : undefined,
        },
        ...(o.tall ? [{ x: at(t), y: 7.3, w: 1, h: 1.35, head: 'painted', panes } as const] : []),
      ]),
    ],
  }
}
const low: Pick<South, 'level' | 'parapet' | 'out' | 'strings' | 'dormers' | 'profile'> = {
  level: 5.33,
  parapet: 7.6,
  out: 0.55,
  strings: [3.75, 6.7],
  profile: [
    [0.32, 6.9],
    [4.1, 9.3],
    [8.5, 6.5],
  ],
  dormers: { at: [0.5], y: 7.5, z: -1.25, w: 0.9, h: 0.95, pitch: 0.635 },
}
const mansard = (gutter: number, top: number, deep: number): V2[] => [
  [0.32, gutter],
  [1.5, top - 0.35],
  [deep / 2, top],
  [deep - 1.3, top - 0.35],
  [deep, gutter - 0.1],
]
const south: Record<string, South> = {
  // No. 12, beside the gate
  w134022588: {
    ...low,
    brick: 'stock:#babbb3',
    out: 0.42,
    blind: true,
    pipe: true,
    sides: [-1, 6],
    stack: [1, 10.1],
    units: (w) => [southern(0, w, 'hood', '#23272c')],
  },
  // No. 11
  w134022594: {
    ...low,
    brick: 'stock:#b5b5ad',
    out: 0.42,
    blind: true,
    units: (w) => [southern(0, w, 'tympanum', '#39425a', { mirrored: true })],
  },
  // No. 10
  w134022589: {
    ...low,
    brick: 'stock:#c4c4bb',
    stack: [1, 10.2],
    units: (w) => [southern(0, w, 'hood', '#e4e0d5')],
  },
  // No. 9
  w134022595: {
    ...low,
    brick: 'stock:#bcbcb4',
    pipe: true,
    units: (w) => [southern(0, w, 'hood', '#e4e0d5')],
  },
  // No. 8
  w134022593: {
    ...low,
    brick: 'stock:#b3b3ab',
    blind: true,
    units: (w) => [southern(0, w, 'tympanum', '#1f2f5c')],
  },
  // No. 7, one floor taller than its neighbours
  w134022599: {
    brick: 'stock:#b7b6ad',
    level: 5.29,
    parapet: 10,
    out: 0.55,
    strings: [3.75, 6.75, 9.3],
    pipe: true,
    sides: [5, 0],
    stack: [0, 12.4],
    profile: [
      [0.32, 9.3],
      [4.4, 11.1],
      [8.9, 9],
    ],
    units: (w) => [southern(0, w, 'tympanum', '#e4e0d5', { tall: true })],
  },
  // No. 6
  w134022581: {
    brick: 'stock:#adaea7',
    level: 5.24,
    parapet: 7.6,
    rebuilt: 'stock:#d4d6ce',
    strings: [3.75],
    profile: mansard(6.9, 10, 8),
    dormers: { at: [0.27, 0.76], y: 7.25, z: -0.48, w: 1.6, h: 1.6, pitch: 2.3 },
    units: (w) => [southern(0, w, 'stucco', '#1f2f5c')],
  },
  // No. 5
  w134022586: {
    brick: 'stock:#babbb3',
    level: 5.2,
    parapet: 10.2,
    strings: [],
    sides: [5, 5],
    stack: [1, 12.1],
    profile: [
      [0.32, 9.5],
      [4, 11],
      [8, 9.2],
    ],
    units: (w) => [southern(0, w, 'stucco', '#23272c', { tall: true, panes: [2, 1] })],
  },
  // Nos. 4 and 3
  w134022582: {
    brick: 'stock:#bfbfb7',
    level: 5.11,
    parapet: 7.4,
    strings: [3.75],
    profile: mansard(6.7, 9.4, 7.9),
    dormers: { at: [0.25, 0.74], y: 7.05, z: -0.48, w: 1.5, h: 1.4, pitch: 2 },
    stack: [1, 10.4],
    units: (w) => [southern(0, w / 2, 'stucco', '#39425a'), southern(w / 2, w, 'stucco', '#1f2f5c')],
  },
}

function southHouse(k: Kit, site: Feature, h: South) {
  fronted(k, site, 2, h.level, (f) => {
    const { w, ring, foot } = f,
      { brick, parapet, profile, dormers } = h,
      [, , right, left] = ring,
      eaves = profile[profile.length - 1][1],
      units = h.units(w)
    units.forEach((unit, i) => {
      const { from, to, lights, door, cellar } = unit
      if (h.out) {
        front(k, { from, to, foot, top: parapet, brick, lights, door })
        // A free end needs no gap for the next house.
        forecourt(k, unit, h.out, f, [0.02, 0.02], 0.62)
      } else {
        const paving = f.pavement(door.x, 1)
        front(k, {
          from,
          to,
          foot: paving - 0.12,
          top: parapet,
          brick,
          lights,
          door: { ...door, y: paving + 0.2 },
        })
        for (const x of cellar) {
          quad(k, x - 0.55, paving - 0.05, x + 0.55, paving + 0.33, 0.012, '#24282b')
          for (const u of [-0.55, -0.28, 0, 0.28, 0.52])
            quad(k, x + u, paving, x + u + 0.03, paving + 0.33, 0.024, '#77766f')
          sheet(
            k,
            [
              [x + 0.58, paving + 0.33, 0.014],
              [x + 0.68, paving + 0.56, 0.014],
              [x - 0.68, paving + 0.56, 0.014],
              [x - 0.58, paving + 0.33, 0.014],
            ],
            'stock:#9d9d97'
          )
        }
        if (i) pipe(k, from, paving, 6.6)
      }
    })
    if (h.rebuilt) quad(k, 0, 6.75, w, parapet, 0.012, h.rebuilt)
    for (const y of h.strings) course(k, 0, w, y, brick, 0.06)
    if (h.blind)
      for (const t of [0.27, 0.73]) quad(k, w * t - 0.32, 6.95, w * t + 0.32, 7.3, 0.012, 'stock:#7c7b73')
    roof(k, w, left, right, {
      profile,
      parapet,
      brick,
      coping: 'stone:#8f8674',
      sides: [h.sides?.[0] === -1 ? foot : (h.sides?.[0] ?? 5.5), h.sides?.[1] ?? 5.5],
    })
    for (const t of dormers?.at ?? []) {
      const { y, z, w: wide, h: high, pitch } = dormers!
      dormer(k, w * t, y, z, wide, high, pitch, wide > 1.2 ? 3 : 2)
    }
    if (h.stack) {
      const [t, top] = h.stack
      chimney(k, w * t, profile[1][0] < 2 ? 3.6 : 4.1, [eaves + 0.6, top], brick, {
        deep: 1.05,
        pots: 3,
        clay: t ? '#b9724f' : '#c9a57c',
      })
    }
    if (h.pipe) pipe(k, w - 0.03, f.pavement(w, 0.7), 6.9)
    rear(k, right, left, [foot, eaves], brick, units.length > 1 ? [0.14, 0.37, 0.63, 0.86] : [0.28, 0.74], [
      [1.2, 1.7],
      [4.2, 1.7],
      [7.1, 1.3],
    ])
  })
}

// ---- No 15 ----

const fifteen = { brick: 'stock:#bcc0b2', stone: 'stone:#d9cdb4', split: 4.8, eaves: 9.2 }
/** Doric surround: two pilasters under an entablature, around an opening from y to Y. */
function doric(k: Kit, x: number, y: number, Y: number, w: number) {
  const { stone } = fifteen
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 + 0.16), (y + Y) / 2, 0.05, 0.28, Y - y, 0.1, stone)
    k.box(x + s * (w / 2 + 0.16), Y - 0.06, 0.07, 0.36, 0.1, 0.14, stone)
    k.box(x + s * (w / 2 + 0.16), y + 0.1, 0.07, 0.36, 0.2, 0.14, stone)
  }
  k.box(x, Y + 0.17, 0.06, w + 0.72, 0.34, 0.12, stone)
  k.box(x, Y + 0.38, 0.11, w + 0.9, 0.09, 0.22, stone)
}
function fifteenth(k: Kit, site: Feature) {
  const { brick, stone, split, eaves } = fifteen
  fronted(k, site, 0, foundationLevel(site) + 0.05, (f) => {
    const { w, ring, foot } = f,
      [, , back] = ring,
      deep = -back[1],
      low = 7.6,
      door = { x: split + 2.1, w: 1.1, y: 0.42, head: 3.05 },
      bays = [door.x, split + 5.95, split + 9.85]
    const upper = (xs: number[]): Light[] =>
      xs.map((x, i) => ({ x, y: 5.05, w: 1.2, h: 1.9, head: 'gauged', curtain: i === 1 }))
    const ground = (xs: number[], y = 1.1, h = 2.1): Light[] =>
      xs.map((x) => ({ x, y, w: 1.25, h, head: 'gauged', curtain: true }))
    const bands = (from: number, to: number) => {
      course(k, from, to, 4.375, stone, 0.35, 0.05)
      course(k, from, to, 4.96, stone, 0.1, 0.07)
    }

    // Street front of the main part, with the door in the bay by the wing.
    const hole = rect(door.x - door.w / 2, door.y - 0.02, door.x + door.w / 2, door.head)
    front(k, {
      from: split,
      to: w,
      foot,
      top: eaves,
      brick,
      lights: [...ground(bays.slice(1)), ...upper(bays)],
      holes: [hole],
    })
    bands(split, w)
    jambs(k, hole, 0, -0.25, stone)
    quad(k, hole[0][0], door.y, hole[1][0], door.head, -0.25, white)
    quad(k, door.x - 0.45, door.y + 2.28, door.x + 0.45, door.head - 0.08, -0.235, glass)
    k.box(door.x, door.y + 1.08, -0.22, 1, 2.16, 0.05, '#23272c')
    for (const s of [-1, 1])
      for (const [v, h] of [
        [0.42, 0.5],
        [1.15, 0.7],
        [1.82, 0.4],
      ])
        k.box(door.x + s * 0.23, door.y + v, -0.19, 0.33, h, 0.014, '#23272c')
    k.box(door.x + 0.4, door.y + 1.02, -0.17, 0.05, 0.05, 0.05, 'metal:#c2a765')
    doric(k, door.x, door.y, door.head, door.w)
    flight(k, door.x, 1.8, f.pavement(door.x, 0.8), door.y, 0.66, 2)

    // Lower wing towards the passage.
    front(k, {
      from: 0,
      to: split,
      foot,
      top: low,
      brick,
      lights: [
        { x: 2.5, y: 1.3, w: 1.05, h: 1.9, head: 'gauged' },
        { x: 2.5, y: 4.6, w: 1.05, h: 1.7, head: 'gauged' },
      ],
    })
    k.box(split / 2, low + 0.03, -0.12, split, 0.08, 0.4, stone)
    k.at(split, 0, 0, -Math.PI / 2, () => quad(k, -deep, low - 0.4, 0, eaves, 0, brick))
    between(k, ring[5], ring[0], (d) => {
      quad(k, 0, foot, d, low, 0, brick)
      for (const [x, y] of [
        [d * 0.35, 1.3],
        [d * 0.35, 4.5],
        [d * 0.72, 4.5],
      ])
        flat(k, x, y, 0.95, 1.6)
      k.box(d / 2, low + 0.03, -0.12, d, 0.08, 0.4, stone)
    })
    rear(
      k,
      ring[4],
      ring[5],
      [foot, low],
      brick,
      [0.5],
      [
        [1.3, 1.6],
        [4.5, 1.6],
      ]
    )
    sheet(
      k,
      [
        [0, low - 0.25, 0],
        [split, low - 0.25, 0],
        [split, low - 0.25, ring[4][1]],
        [ring[5][0], low - 0.25, ring[5][1]],
      ],
      lead
    )

    // Garden front, with tall windows between Doric pilasters.
    between(k, ring[1], back, (d) => {
      const xs = [d * 0.3, d * 0.7]
      front(k, { from: 0, to: d, foot, top: eaves, brick, lights: [...ground(xs, 0.6, 2.6), ...upper(xs)] })
      for (const x of xs) doric(k, x, 0.45, 3.3, 1.25)
      bands(0, d)
    })
    rear(
      k,
      back,
      ring[3],
      [foot, eaves],
      brick,
      [0.2, 0.5, 0.8],
      [
        [1.2, 1.9],
        [5.05, 1.8],
      ]
    )
    rear(k, ring[3], ring[4], [foot, eaves], brick, [], [])

    // Wide pale eaves under a low hipped roof with a lead flat.
    const [o, i, top] = [0.42, 3.1, 10.5],
      outer: Vec2[] = [
        [split - o, o],
        [w + o, o],
        [w + o, -deep - o],
        [split - o, -deep - o],
      ],
      inner: Vec2[] = [
        [split + i, -i],
        [w - i, -i],
        [w - i, i - deep],
        [split + i, i - deep],
      ]
    outer.forEach(([x, z], j) => {
      const n = (j + 1) % 4,
        [X, Z] = outer[n]
      sheet(
        k,
        [
          [x, eaves + 0.09, z],
          [X, eaves + 0.09, Z],
          [inner[n][0], top, inner[n][1]],
          [inner[j][0], top, inner[j][1]],
        ],
        slate
      )
      between(k, [x, z], [X, Z], (d) => {
        k.box(d / 2, eaves, -0.24, d, 0.16, 0.48, stone)
        k.box(d / 2, eaves + 0.1, 0.03, d + 0.1, 0.1, 0.1, iron)
      })
    })
    sheet(
      k,
      inner.map(([x, z]): P3 => [x, top, z]),
      lead
    )
    chimney(k, split + 0.5, 6, [8.8, 12], brick, { pots: 4 })
    chimney(k, w - 0.5, 6, [8.8, 12], brick, { pots: 4 })
  })
}

// ---- Street ----

const yellow = 'marking:#d7b653'
const strip = (k: Kit, [s, S]: Vec2, [o, O]: Vec2, y: number, finish: string) =>
  k.convexGround([st(s, o), st(s, O), st(S, O), st(S, o)], y, finish)
const reach = 123.96 // Length of the mapped street

/** Flags from the back of the raised footway to a wall that stands further off. */
function apron(k: Kit, line: Vec2[]) {
  const back = 4.43
  terrain(k, () => {
    for (const [i, [S, O]] of line.slice(1).entries()) {
      const [s, o] = line[i],
        side = Math.sign(o)
      const at = (s: number, o: number): P3 => {
        const [x, z] = st(s, o * side)
        // Fall to the level of the feet, which leave the raised footway here.
        return [x, o > back + 0.01 ? 0.018 : 0.064, z]
      }
      // The two courses of the footway carry on.
      const uv = (s: number, o: number): Vec2 => [reach - s + (side > 0 ? 0.86 : 0), 1.139 + (o - back) * 0.886]
      const corners: Vec2[] = [
        [s, back - 0.01],
        [s, Math.abs(o)],
        [S, Math.abs(O)],
        [S, back - 0.01],
      ]
      if (side < 0) corners.reverse()
      const [a, b, c, d] = corners
      k.tri(at(...a), at(...b), at(...c), 'pavement:#cbc5b9', [uv(...a), uv(...b), uv(...c)])
      k.tri(at(...a), at(...c), at(...d), 'pavement:#cbc5b9', [uv(...a), uv(...c), uv(...d)])
    }
  })
}

/** Upright iron bars from x to X in a frame on the ground. */
function bars(k: Kit, x: number, X: number, y: number, Y: number, pitch: number, r = 0.012) {
  const n = Math.max(1, Math.round((X - x) / pitch))
  for (let i = 0; i <= n; i++) {
    const u = x + ((X - x) * i) / n
    quad(k, u - r, y, u + r, Y, 0, iron)
    k.at(u, 0, 0, Math.PI / 2, () => quad(k, -r, y, r, Y, 0, iron))
  }
  for (const v of [y + 0.02, Y - 0.02]) k.box((x + X) / 2, v, 0, X - x, 0.04, 0.03, iron)
}
/** Gate leaf of stepped bars with brass tips, along local +X. */
function gateLeaf(k: Kit, w: number, h: number) {
  bars(k, 0, w, 0.08, h, 0.125)
  for (let i = 1; i < 11; i++) {
    const x = (w * i) / 11,
      y = 0.5 + ((i * 7) % 11) * 0.27
    k.box(x + 0.04, y, 0, 0.1, 0.02, 0.024, iron)
    k.box(x, y + 0.05, 0.004, 0.026, 0.07, 0.03, 'metal:#c29a4e')
  }
}
function gateway(k: Kit) {
  const brushed = 'metal:#b9bbba',
    [x, z] = gate(0, 0)
  rigid(k, k.ground(...gate(2.1, 0)), () =>
    k.at(x, 0, z, Math.atan2(-0.564, -0.8258), () => {
      for (const u of [0.69, 3.61]) k.box(u, 2.25, 0, 0.2, 4.7, 0.2, brushed)
      k.box(2.15, 4.47, 0, 2.72, 0.24, 0.2, brushed)
      bars(k, 0.03, 0.56, 0.06, 3.6, 0.105)
      bars(k, 3.74, 4.34, 0.06, 3.6, 0.1)
      k.box(4.66, 1.32, 0, 0.6, 2.86, 0.24, 'stock:#c6cab6')
      k.box(4.66, 2.78, 0, 0.68, 0.07, 0.32, 'stone:#9c9382')
      // Both leaves stand open against the sides.
      for (const u of [0.72, 3.58]) k.at(u, 0, -0.12, Math.PI / 2, () => gateLeaf(k, 1.4, 3.6))
    })
  )
}
/** Granite block with a slatted timber seat. */
function bench(k: Kit, [u, U]: Vec2) {
  const [x, z] = court((u + U) / 2, 0.39)
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, Math.atan2(-0.8896, -0.4567), () => {
      for (const s of [-1, 1]) k.box(s * ((U - u) / 2 - 0.3), 0.17, 0, 0.42, 0.42, 0.5, 'stone:#8b8d8e')
      for (let i = 0; i < 5; i++) k.box(0, 0.42, (i - 2) * 0.115, U - u, 0.07, 0.09, 'matte:#8a7258')
    })
  )
}

const place: Place = {
  *paint(k) {
    // Double yellow lines run the length of both kerbs.
    for (let s = 3.5; s < 117; s += 19) {
      const S = Math.min(117, s + 19)
      terrain(k, () => {
        for (const side of [-1, 1])
          for (const inset of [0.31, 0.445]) {
            const o = side * (2.95 - inset)
            strip(k, [s, S], [o - 0.025, o + 0.025], -0.003, yellow)
          }
      })
      yield
    }
    // Cycles may ride east against the traffic.
    const east = Math.atan2(-0.85593, 0.51711)
    terrain(k, () => {
      const symbol = (s: number, o: number) => cycle(k, ...st(s, o), east)
      symbol(4.4, -1.25)
      arrow(k, ...st(7.6, -1.25), east, 0)
      symbol(51, -1.3)
    })
    apron(k, [
      [6, 4.75],
      [14.8, 5.33],
      [25.9, 5.28],
      [31.8, 5.07],
      [37.3, 5.16],
    ])
    apron(k, [
      [78.3, -4.7],
      [94.9, -4.5],
    ])
    yield
    terrain(k, () => {
      for (const [s, wall] of [
        [16.7, 5.31],
        [22.3, 5.29],
        [29.9, 5.13],
        [35.5, 5.12],
      ])
        strip(k, [s - 0.65, s + 0.65], [wall - 0.6, wall - 0.05], 0.03, 'grate:#6b6a66')
    })
    for (const [s, o] of lamps) lampColumn(k, ...st(s, o), 0.5435, 6.6)
    signs.forEach((p) => disc(k, st(...p), east + 0.25, '#b3221d', noEntry, 'Except cycles'))
    yield
    for (const [i, [s, o]] of bicycles.entries()) {
      const [x, z] = st(s, o)
      rigid(k, k.ground(x, z) + 0.05, () =>
        k.at(x, 0, z, i % 2 ? east : east + Math.PI, () =>
          bicycle(k, ['#27415f', '#6d2b2b', '#2f3a34'][i], false)
        )
      )
      yield
    }

    gardenWall(k, gardenLine, 2.24, 'stock:#b7b9a6', 'stone:#b8ac95', 0.34)
    yield
    const end = gardenLine[gardenLine.length - 1]
    terrain(k, () =>
      k.at(...([end[0], 0, end[1]] as P3), -0.388, () => {
        k.box(0, 1.15, 0, 0.5, 2.6, 0.5, 'stock:#b7b9a6')
        k.box(0, 2.48, 0, 0.6, 0.09, 0.6, 'stone:#b8ac95')
      })
    )

    // Flags close the joint where the footway bends into the passage beside No 15.
    pave(k, [st(77.4, -4.7), st(77.4, -3.95), st(86, -3.95), st(86, -4.68)], 0.012, 'pavement:#cbc5b9')
    // Tarmac fills the passage on both sides of the way to the gardens.
    pave(
      k,
      [
        [246.93, 373.41],
        [250.53, 371.11],
        [244.8, 361],
        [241.7, 361.7],
        [242, 365.2],
      ],
      -0.034,
      'asphalt:#b5b1a8'
    )
    yield
    // Slabs of the court, then plain tarmac behind the south terrace.
    pave(
      k,
      [
        [252.2, 379.9],
        [256.4, 387.4],
        [251.6, 390.5],
        [250.2, 391.4],
        [248.6, 394.9],
        [250.95, 398.65],
        [264.1, 392.3],
        [256.3, 377.1],
      ],
      -0.012,
      'flags:#85888b'
    )
    yield
    pave(
      k,
      [
        [206.7, 420.2],
        [205.4, 418.9],
        [214.8, 413.2],
        [219.8, 410.2],
        [225.4, 407.9],
        [231.3, 404],
        [235.9, 400.6],
        [241.2, 397.1],
        [246.7, 393.5],
        [250.2, 391.4],
        [248.6, 394.9],
        [250.95, 398.65],
        [253.4, 403.6],
        [248.9, 405.9],
        [246.8, 402.1],
        [243, 403.9],
        [245.8, 409.7],
        [230.6, 417.3],
        [227, 419],
        [220.6, 416.1],
        [211.9, 421.9],
      ],
      -0.034,
      'asphalt:#b5b1a8'
    )
    yield
    gateway(k)
    for (const b of benches) bench(k, b)
    yield
    const [a, b] = lowRail.map((p) => st(...p))
    rigid(k, k.ground((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) + 0.04, () =>
      between(k, b, a, (w) => {
        bars(k, 0, w, 0.06, 1.05, 0.13, 0.016)
        for (let i = 0; i <= 5; i++) k.box((w * i) / 5, 0.5, 0, 0.05, 1.2, 0.05, iron)
      })
    )
  },
  homes: {
    ...Object.fromEntries(
      Object.entries(north).map(([id, h]) => [id, (k: Kit, site: Feature) => northHouse(k, site, h)])
    ),
    ...Object.fromEntries(
      Object.entries(south).map(([id, h]) => [id, (k: Kit, site: Feature) => southHouse(k, site, h)])
    ),
    w151554024: fifteenth,
  },
}
export default place
