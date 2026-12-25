import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { sheet, type P3 } from './placeParts'
import {
  bay,
  chimney,
  corbels,
  course,
  face,
  gable,
  lid,
  pipe,
  rake,
  roof,
  slate,
  teeth,
  tile,
  upward,
  voussoirs,
  weathered,
  white,
  type Opening,
} from './stationVillaParts'

// The villas of Glisson Road. Both sides share one front: a gable at one end,
// a door under a canopy in the middle and a bay at the other end. Plan positions
// are [u, v] in metres: u from the left corner of the mapped street edge and v
// towards the street. Heights start at the foundation.
export type Home = (k: Kit, site: Feature) => void
/** Paint a building from its street edge in its own shade of brick. `step` is the ground there. */
export const from =
  (
    edge: number,
    brick: string,
    paint: (k: Kit, step: (u: number, v: number) => number, brick: string) => void
  ): Home =>
  (k, site) => {
    const { points } = site,
      a = points[edge],
      b = points[(edge + 1) % points.length]
    weathered(brick, () =>
      k.at(a[0], 0, a[1], yawOf(a, b), () => paint(k, (u, v) => k.ground(u, v) - foundationLevel(site), brick))
    )
  }

export const cream = 'matte:#e4d6b4'
/** Weathered red and burnt trim. The scan of red brick is brighter than these houses are. */
export const red = 'brick:#a3aeb0'
const dark = 'brick:#82807c',
  clay = 'brick:#a3786c',
  // Alternate voussoirs keep the joints of a brick arch visible.
  arch = [red, 'brick:#929b9c']

type Side = 'front' | 'right' | 'back' | 'left'
type Shell = {
  u: Vec2
  v: Vec2
  /** Sides against another part of the house. */
  hidden?: Side[]
  holes?: Partial<Record<Side, Opening[]>>
  finish?: string
  slates?: string
}
const all: Side[] = ['front', 'right', 'back', 'left']
/** Corners of a side from left to right, as seen from outdoors. */
const ends = ({ u: [l, r], v: [b, f] }: Shell, side: Side): [Vec2, Vec2] => {
  const p: Vec2[] = [
      [l, f],
      [r, f],
      [r, b],
      [l, b],
    ],
    i = all.indexOf(side)
  return [p[i], p[(i + 1) % 4]]
}
/** A pitched wing. Its ridge runs along u or v, so two of its walls are gables. */
export function wing(
  k: Kit,
  shell: Shell & {
    along: 'u' | 'v'
    eaves: number
    ridge: number
    out?: number
    verge?: number
    crest?: boolean
  }
) {
  const { u, v, along, eaves, ridge, hidden = [], holes = {}, finish, slates, out = 0.2, verge = 0.12 } = shell
  for (const side of all) {
    if (hidden.includes(side)) continue
    const [a, b] = ends(shell, side),
      w = Math.hypot(b[0] - a[0], b[1] - a[1])
    const gabled = (side === 'front' || side === 'back') === (along === 'v')
    face(k, a, b, { finish, top: gabled ? gable(w, eaves, ridge) : eaves, holes: holes[side] })
  }
  const [across, run, first, last]: [Vec2, Vec2, Side, Side] =
    along === 'u' ? [v, u, 'left', 'right'] : [u, v, 'back', 'front']
  roof(k, {
    axis: along,
    across,
    eaves,
    ridge,
    ends: [
      run[0] - (hidden.includes(first) ? 0 : verge),
      // The front of a crested wing is painted apart, below the same verge.
      run[1] + (hidden.includes(last) && !shell.crest ? 0 : verge),
    ],
    out: [out, out],
    ...(slates && { finish: slates }),
    ...(!shell.crest && { crest: 'brick:#8f6a5c' }),
  })
}
/** A lean-to or flat block. Heights go round from the front left corner as seen from the street. */
export function lean(k: Kit, shell: Shell & { tops: [number, number, number, number] }) {
  const { u, v, tops, hidden = [], holes = {}, finish, slates = slate } = shell
  all.forEach((side, i) => {
    if (hidden.includes(side)) return
    const [a, b] = ends(shell, side),
      w = Math.hypot(b[0] - a[0], b[1] - a[1])
    face(k, a, b, {
      finish,
      top: [
        [0, tops[i]],
        [w, tops[(i + 1) % 4]],
      ],
      holes: holes[side],
    })
  })
  const e = 0.12
  const ring: P3[] = [
    [u[0] - e, tops[0] + 0.03, v[1] + e],
    [u[1] + e, tops[1] + 0.03, v[1] + e],
    [u[1] + e, tops[2] + 0.03, v[0] - e],
    [u[0] - e, tops[3] + 0.03, v[0] - e],
  ]
  upward(k, ring, slates)
  // The edge of the roof stands clear of the walls.
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4],
      low = ([x, y, z]: P3): P3 => [x, y - 0.12, z]
    sheet(k, [low(a), low(b), b, a], '#3a3b3b')
  })
}

/** Saw-toothed ridge tiles from one end of a ridge to the other. */
export function cresting(k: Kit, a: Vec2, b: Vec2, y: number) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = Math.round(d / 0.26),
    s = d / n
  k.at(a[0], y + 0.07, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    for (let i = 0; i < n; i++) {
      const [p, q, r]: P3[] = [
        [i * s, 0, 0],
        [(i + 1) * s, 0, 0],
        [(i + 0.5) * s, 0.15, 0],
      ]
      k.tri(p, q, r, clay)
      k.tri(q, p, r, clay)
    }
  })
}
export function finial(k: Kit, u: number, y: number, v: number) {
  k.cyl(u, y + 0.12, v, 0.05, 0.09, 0.3, clay, 6)
  k.cyl(u, y + 0.38, v, 0.02, 0.1, 0.24, clay, 6)
}
/** Toothed brick quoins beside a corner of the current wall. */
export function quoins(k: Kit, x: number, side: number, [low, top]: Vec2, wide = 0.36, tint = red) {
  const n = Math.round((top - low) / 0.3),
    h = (top - low) / n
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? wide * 0.62 : wide
    tile(k, x + (side * w) / 2, low + (i + 0.5) * h, 0.016, w, h, tint)
  }
}

/** One over one sash below a flat arch of rubbed brick. */
const sash = (x: number, y: number, w: number, h: number, more: Partial<Opening> = {}): Opening => ({
  x,
  y,
  w,
  h,
  arch: [0.22, ...arch],
  sill: '#e6e1d4',
  ...more,
})
const plain = (x: number, y: number, w: number, h: number, lights = 1): Opening => ({
  x,
  y,
  w,
  h,
  lights,
  plain: true,
})
export { plain }

/** Timber porch roof on a bracket, with turned spindles along its edge. It spans [l, r] in front of the wall at v. */
function canopy(k: Kit, [l, r]: Vec2, v: number, y: number, out: number, free: number) {
  const f = v + out,
    w = r - l
  sheet(
    k,
    [
      [l, y, f + 0.08],
      [r, y, f + 0.08],
      [r, y + 0.5, v],
      [l, y + 0.5, v],
    ],
    slate
  )
  const [x, s] = free > 0 ? [r, 1] : [l, -1]
  // A slate cheek closes the end that does not meet the gable.
  const cheek: P3[] = [
    [x, y, f + 0.08],
    [x, y, v],
    [x, y + 0.5, v],
  ]
  k.tri(cheek[s > 0 ? 0 : 1], cheek[s > 0 ? 1 : 0], cheek[2], slate, [
    [0, 0],
    [out, 0],
    [out, 0.5],
  ])
  k.box((l + r) / 2, y - 0.04, f, w, 0.1, 0.08, white)
  k.box((l + r) / 2, y - 0.36, f, w, 0.06, 0.06, white)
  k.box(x - s * 0.04, y - 0.2, v + out / 2, 0.06, 0.4, out, white)
  const n = Math.round(w / 0.13)
  for (let i = 0; i < n; i++) tile(k, l + ((i + 0.5) * w) / n, y - 0.21, f + 0.01, 0.055, 0.26, white)
  // Curved bracket under the free end
  const curve: Vec2[] = [
    [0.02, -1.15],
    [0.1, -0.8],
    [0.32, -0.52],
    [out - 0.06, -0.4],
  ]
  curve.slice(1).forEach(([d, h], i) => {
    const [p, q] = curve[i]
    k.rod(x - s * 0.05, y + q, v + p, x - s * 0.05, y + h, v + d, 0.035, white, 5)
  })
}

/** Gabled dormer with slated cheeks. The roof behind it has this pitch, and its height at the front is `foot`. */
export function dormer(
  k: Kit,
  u: number,
  v: number,
  d: {
    w: number
    base: number
    eaves: number
    ridge: number
    pitch: number
    foot: number
    finish: string
    window: Opening
  }
) {
  const { w, base, eaves, ridge, pitch, foot, finish } = d,
    half = w / 2,
    deep = (eaves - foot) / pitch
  k.at(u, 0, v, 0, () => {
    face(k, [-half, 0], [half, 0], { finish, base, top: gable(w, eaves, ridge), holes: [d.window] })
    roof(k, {
      axis: 'v',
      across: [-half, half],
      eaves,
      ridge,
      ends: [(y) => -(y - foot) / pitch, 0.15],
      out: [0.12, 0.12],
      gutter: [false, false],
    })
    rake(k, [-half - 0.08, 0, half + 0.08], [eaves - 0.05, ridge], [0, 0.14], 0.16, white)
    for (const s of [-1, 1])
      k.at(s * half, 0, 0, (s * Math.PI) / 2, () => {
        const a: P3 = [0, foot, 0],
          b: P3 = [0, eaves, 0],
          c: P3 = [s * deep, eaves, 0]
        if (s > 0) k.tri(a, c, b, slate)
        else k.tri(a, b, c, slate)
      })
  })
}

export type Front = {
  /** Outer corner of the gable, and the other end of the house. */
  gable: number
  end: number
  wide: number
  eaves: number
  ridge: number
  door: string
  brick: string
  stone?: string
  /** Bay of two storeys instead of one. */
  tall?: boolean
}
/** The street front of one house, between its gable and its far end. The range beside the gable stands back. */
export const set = -0.5
export function villa(k: Kit, f: Front, step: (u: number, v: number) => number) {
  const { gable: corner, end, wide, eaves, ridge, brick, stone = cream, tall } = f
  const dir = Math.sign(end - corner),
    long = Math.abs(end - corner),
    at = (d: number) => corner + dir * d
  const span = (a: number, b: number): Vec2 => (dir > 0 ? [at(a), at(b)] : [at(b), at(a)])
  const sill = tall ? 3.8 : 3.55,
    high = eaves - 0.62 - sill
  // The gable, with paired sashes over a square stone bay
  const [l, r] = span(0, wide),
    mid = wide / 2,
    top = sill + high
  face(
    k,
    [l, 0],
    [r, 0],
    {
      top: gable(wide, eaves, ridge),
      holes: [-0.53, 0.53].map((x) => sash(mid + x, sill, 0.82, high)),
      bands: [
        [sill - 0.32, 0.12],
        [eaves - 0.12, 0.1],
      ],
    },
    () => {
      quoins(k, 0, 1, [-0.3, eaves - 0.12])
      quoins(k, wide, -1, [-0.3, eaves - 0.12])
      const rise = Math.min(1.5, ridge - top - 1.05)
      voussoirs(k, { x: mid, y: top + 0.22, w: 2.36, h: rise, head: 'pointed', rise }, [0.25, ...arch])
      const line: P3 = [-0.1, mid, wide + 0.1]
      rake(k, line, [eaves - 0.05, ridge], [0, 0.14], 0.16, dark)
      rake(k, line, [eaves - 0.05, ridge], [0.14, 0.32], 0.1, red)
      corbels(k, [0.12, mid, wide - 0.12], [eaves + 0.1, ridge], 0.34, red, {
        step: 0.36,
        size: [0.11, 0.1, 0.07],
      })
      for (const x of [0.13, wide - 0.13]) k.box(x, eaves - 0.12, 0.06, 0.42, 0.26, 0.16, red)
    }
  )
  finial(k, l + mid, ridge, 0.1)
  const line = bay(k, l + mid, 0, 2.7, 0.34, {
    cant: 0,
    top: 2.98,
    finish: stone,
    front: [-0.6, 0.6].map((x): Opening => ({ x, y: 0.92, w: 0.98, h: 1.72 })),
    bands: [[-0.4, 0.95, brick]],
    strings: [
      [0.76, 0.1, 0.07],
      [2.88, 0.12, 0.1],
    ],
  })
  lid(k, line, 3.0, 0, stone, 0.1)
  // Return of the gable beside the porch
  const inner = at(wide)
  if (dir > 0) face(k, [inner, 0], [inner, set], { top: eaves }, () => quoins(k, 0, 1, [-0.3, eaves], 0.3))
  else face(k, [inner, set], [inner, 0], { top: eaves }, () => quoins(k, -set, -1, [-0.3, eaves], 0.3))

  // The range behind the porch and the canted bay
  const [a, b] = span(wide, long),
    hall = wide + 0.82,
    room = (wide + 1.75 + long) / 2 - (tall ? 0 : 0.1),
    x = (d: number) => at(d) - a
  const sillAt = step(at(hall), set + 0.5),
    ledge = Math.max(0.06, sillAt + 0.15)
  face(
    k,
    [a, set],
    [b, set],
    {
      top: eaves,
      holes: [
        { x: x(hall), y: ledge, w: 1.02, h: 2.42, door: f.door, sill: false },
        sash(x(hall), sill, 0.76, high),
        ...(tall ? [] : [-0.5, 0.5].map((d) => sash(x(room) + d, sill, 0.8, high))),
      ],
      bands: [
        [sill - 0.32, 0.12],
        [top + 0.24, 0.12],
      ],
    },
    () => {
      teeth(k, 0.05, b - a - 0.05, eaves - 0.24, 0.3, [0.12, 0.1, 0.07], red)
      pipe(k, x(wide + 1.62), eaves - 0.25)
    }
  )
  k.box(at(hall), ledge / 2 - 0.152, set + 0.22, 1.36, ledge + 0.316, 0.76, 'pavement:#c9c3b6')
  canopy(k, span(wide + 0.02, wide + 1.55), set, 2.86, 0.62, dir)
  const w = tall ? 2.9 : 2.3,
    d = tall ? 0.78 : 0.68,
    glazing = (y: number, h: number): Opening => ({ x: 0, y, w: w - 2 * d - 0.3, h }),
    flank = (y: number, h: number): Opening => ({ x: 0, y, w: d * 1.41 - 0.36, h, plain: true })
  const window = bay(k, at(room), set, w, d, {
    top: tall ? eaves + 0.02 : 2.78,
    finish: stone,
    front: [glazing(0.92, 1.72), ...(tall ? [glazing(sill, high - 0.05)] : [])],
    side: [flank(0.92, 1.72), ...(tall ? [flank(sill, high - 0.05)] : [])],
    bands: [[-0.4, 0.95, brick], ...(tall ? [[3.06, 0.52, brick] as [number, number, string]] : [])],
    strings: [
      [0.76, 0.1, 0.07],
      [2.72, 0.12, 0.09],
      ...(tall
        ? ([
            [2.94, 0.1, 0.12],
            [3.62, 0.12, 0.08],
            [eaves - 0.36, 0.12, 0.08],
          ] as [number, number, number][])
        : []),
    ],
  })
  if (tall) {
    lid(k, window, eaves + 0.04, 1.02, slate, 0.16, 1.1)
    finial(k, at(room), eaves + 1.02, set - 0.95)
  } else lid(k, window, 2.82, 0.5, slate, 0.14)
}

type House = Front & { back: number }
/** Roofs and plain walls behind one or two fronts. `rows` are the houses and `depth` the back of the main range. */
function behind(k: Kit, houses: House[], depth: number, sides: { left?: Opening[]; right?: Opening[] } = {}) {
  const { eaves, ridge } = houses[0]
  const lo = Math.min(...houses.flatMap((h) => [h.gable, h.end])),
    hi = Math.max(...houses.flatMap((h) => [h.gable, h.end]))
  const stop: { at: number; gabled: boolean }[] = [
    { at: lo, gabled: false },
    { at: hi, gabled: false },
  ]
  for (const h of houses) {
    const right = h.gable > h.end,
      [l, r] = right ? [h.gable - h.wide, h.gable] : [h.gable, h.gable + h.wide],
      c = (l + r) / 2
    stop[right ? 1 : 0] = { at: right ? l : r, gabled: true }
    // The gabled wing runs from the street to the back.
    const outer: Side = right ? 'right' : 'left',
      own = sides[outer as 'left' | 'right'] ?? []
    wing(k, {
      u: [l, r],
      v: [h.back, 0],
      along: 'v',
      eaves,
      ridge,
      crest: true,
      hidden: ['front', right ? 'left' : 'right'],
      holes: { [outer]: own, back: [plain((r - l) / 2, 3.6, 1, 1.5)] },
    })
    // Its inner side shows behind the main range.
    if (h.back < depth) {
      if (right) face(k, [l, h.back], [l, depth], { top: eaves })
      else face(k, [r, depth], [r, h.back], { top: eaves })
    }
    cresting(k, [c, h.back], [c, 0.1], ridge)
  }
  // Each end of the main roof is a gable, or runs into the slope of a wing.
  const pitch = (ridge - eaves) / (houses[0].wide / 2),
    end = (i: number) => {
      const { at, gabled } = stop[i],
        s = i ? 1 : -1
      return gabled ? (y: number) => at + (s * Math.max(0, y - eaves)) / pitch : at + s * 0.14
    }
  const top = ridge - 0.04
  roof(k, { axis: 'u', across: [depth, set], eaves, ridge: top, ends: [end(0), end(1)], out: [0.2, 0.26] })
  const [p, q] = stop.map((s, i) => (s.gabled ? s.at + ((i ? 1 : -1) * (ridge - eaves)) / pitch : s.at))
  cresting(k, [p, (depth + set) / 2], [q, (depth + set) / 2], top)
  const tall = gable(set - depth, eaves, top)
  if (!stop[0].gabled) face(k, [lo, depth], [lo, set], { top: tall, holes: sides.left })
  if (!stop[1].gabled) face(k, [hi, set], [hi, depth], { top: tall, holes: sides.right })
  face(k, [stop[1].at, depth], [stop[0].at, depth], {
    top: eaves,
    holes: [plain((stop[1].at - stop[0].at) / 2, 3.6, 1, 1.4)],
  })
}

const north = { wide: 4.4, eaves: 5.6, ridge: 7.65 }
const south = { wide: 4.2, eaves: 5.7, ridge: 8.15, tall: true }

/** Nos 15 and 17. */
export const fifteen = from(0, 'stock:#c3cad4', (k, step, brick) => {
  const houses: House[] = [
    { ...north, brick, gable: 0, end: 10.11, door: '#30466b', back: -8.5 },
    { ...north, brick, gable: 20.22, end: 10.11, door: '#234438', stone: '#e9e5da', back: -8.92 },
  ]
  for (const h of houses) villa(k, h, step)
  behind(k, houses, -5.5, {
    left: [plain(3, 3.7, 0.8, 1.4), plain(6.4, 0.9, 0.9, 1.5)],
    right: [plain(5, 3.7, 0.8, 1.4)],
  })
  chimney(k, 10.11, -3, [1.55, 0.75], 6.9, 9.7, { pots: 4, clay })
  wing(k, {
    u: [4.4, 6.88],
    v: [-12.42, -5.5],
    along: 'v',
    eaves: 5,
    ridge: 5.9,
    hidden: ['front', 'left'],
    holes: { right: [plain(3, 3.3, 0.8, 1.2), plain(5, 0.9, 0.9, 1.4)] },
  })
  lean(k, { u: [0, 4.4], v: [-12.42, -8.5], tops: [3.4, 3.4, 2.6, 2.6], hidden: ['front', 'right'] })
  lean(k, { u: [14.3, 15.82], v: [-8.92, -5.5], tops: [5.1, 5.5, 5.5, 5.1], hidden: ['front', 'right'] })
})
/** No. 19. */
export const nineteen = from(0, 'stock:#b9bfc8', (k, step, brick) => {
  const house: House = { ...north, brick, gable: 0, end: 9.86, door: '#8fb0c4', stone: '#e6e2d6', back: -8.03 }
  villa(k, house, step)
  behind(k, [house], -5.5, { left: [plain(4, 3.7, 0.8, 1.4)] })
  chimney(k, 9.4, -3, [0.72, 1.3], 6.4, 9.8, { pots: 3, clay })
  lean(k, { u: [4.4, 9.86], v: [-8.02, -5.5], tops: [3.8, 3.8, 2.7, 2.7], hidden: ['front', 'left'] })
})
/** Nos 21 and 23. */
export const twentyOne = from(0, 'stock:#bfc6d0', (k, step, brick) => {
  const houses: House[] = [
    { ...north, brick, gable: 0, end: 9.35, door: '#8d2f28', stone: 'matte:#dcc58f', back: -8.15 },
    { ...north, brick, gable: 18.7, end: 9.35, door: '#27453a', stone: '#e8e4d8', back: -8.06 },
  ]
  for (const h of houses) villa(k, h, step)
  behind(k, houses, -5.43, { left: [plain(4, 3.7, 0.8, 1.4)], right: [plain(5, 3.7, 0.8, 1.4)] })
  chimney(k, 9.35, -3, [1.55, 0.75], 6.9, 9.7, { pots: 4, clay })
  chimney(k, 18.3, -3.6, [0.72, 1.2], 5.9, 9.3, { pots: 2, clay })
  lean(k, { u: [4.4, 5.74], v: [-8.15, -5.43], tops: [5.5, 5.1, 5.1, 5.5], hidden: ['front', 'left'] })
  lean(k, { u: [12.52, 14.3], v: [-8.06, -5.43], tops: [5.1, 5.5, 5.5, 5.1], hidden: ['front', 'right'] })
})

/** One of Nos 4, 6 and 8, which face north. The mapped edge starts at its east end. */
const facingNorth = (brick: string, wide: number, back: number, look: Pick<Front, 'door' | 'stone'>) =>
  from(4, brick, (k, step) => {
    const house: House = { ...south, brick, gable: wide, end: 0, back, ...look }
    villa(k, house, step)
    behind(k, [house], -6.08, {
      right: [plain(3, 3.8, 0.8, 1.5), plain(7, 3.8, 0.8, 1.4), plain(6.4, 0.9, 1, 1.6)],
      left: [plain(4.4, 3.9, 0.8, 1.4)],
    })
    chimney(k, 0.42, -3.3, [0.75, 1.1], 6.4, 10.4, { pots: 2, clay })
    chimney(k, wide - 0.35, -4.2, [0.7, 1], 5.6, 10.3, { pots: 2, clay })
    const l = wide - south.wide
    lean(k, {
      u: [5.02, l],
      v: [back, -6.08],
      tops: [5.2, 5.65, 5.65, 5.2],
      hidden: ['front', 'right'],
      holes: { left: [plain(2, 3.5, 0.8, 1.2), plain(3, 0.9, 1, 1.4)] },
    })
  })
export const four = facingNorth('stock:#bcc4d0', 10.74, -10, { door: '#24272a', stone: '#e8e4d9' })
export const six = facingNorth('stock:#c1c8d3', 11.39, -11.57, { door: '#27365a', stone: '#e6e2d6' })
export const eight = facingNorth('stock:#c6cad0', 11.81, -11.02, { door: '#2c5140', stone: 'matte:#e2cf9a' })

/** Two-storey canted bay in stone, with brick between its floors. */
function tower(
  k: Kit,
  u: number,
  v: number,
  [w, d]: Vec2,
  {
    low,
    sill,
    high,
    top,
    stone,
    brick,
    columns,
  }: { low: number; sill: number; high: number; top: number; stone: string; brick: string; columns?: boolean }
) {
  const front = (y: number, h: number): Opening => ({ x: 0, y, w: w - 2 * d - 0.3, h }),
    side = (y: number, h: number): Opening => ({ x: 0, y, w: d * 1.41 - 0.42, h, plain: true })
  const line = bay(k, u, v, w, d, {
    top,
    finish: stone,
    front: [front(0.95, low), front(sill, high)],
    side: [side(0.95, low), side(sill, high)],
    bands: [
      [-0.4, 0.95, brick],
      [1.35 + low, 0.1, brick],
      [1.45 + low, 0.14, red],
      [1.59 + low, sill - low - 1.99, brick],
    ],
    strings: [
      [0.8, 0.12, 0.08],
      [1.05 + low, 0.12, 0.08],
      [1.22 + low, 0.12, 0.13],
      [sill - 0.18, 0.13, 0.08],
      [sill + high + 0.12, 0.12, 0.1],
    ],
  })
  if (columns)
    for (const [p, q] of line)
      for (const [y, h] of [
        [0.92, low + 0.1],
        [sill - 0.05, high + 0.15],
      ]) {
        const x = u + (p - u) * 0.99
        k.cyl(x, y + h / 2, q + 0.03, 0.06, 0.07, h, white, 6)
        k.box(x, y + h - 0.05, q + 0.03, 0.2, 0.12, 0.2, white)
      }
  return line
}

/** Nos 10 and 12: a taller pair with attics. */
export const ten = from(2, 'stock:#b7bec9', (k, step, brick) => {
  const w = 12.03,
    wide = 4.9,
    eaves = 6.4,
    ridge = 9.2,
    back = -8.5,
    pitch = (ridge - eaves) / (wide / 2)
  const half = wide / 2,
    houses = [0, w - wide]
  houses.forEach((l, i) => {
    face(
      k,
      [l, 0],
      [l + wide, 0],
      {
        top: gable(wide, eaves, ridge),
        holes: [sash(half, 6.55, 0.86, 1.35)],
        bands: [
          [3.3, 0.12],
          [5.95, 0.12],
        ],
      },
      () => {
        quoins(k, 0, 1, [-0.3, eaves])
        quoins(k, wide, -1, [-0.3, eaves])
        const line: P3 = [-0.1, half, wide + 0.1]
        rake(k, line, [eaves - 0.05, ridge], [0, 0.14], 0.16, dark)
        rake(k, line, [eaves - 0.05, ridge], [0.14, 0.34], 0.1, red)
        corbels(k, [0.12, half, wide - 0.12], [eaves + 0.1, ridge], 0.36, red, {
          step: 0.36,
          size: [0.11, 0.1, 0.07],
        })
      }
    )
    lid(
      k,
      tower(k, l + half, 0, [2.9, 0.75], { low: 1.8, sill: 3.95, high: 1.6, top: 5.86, stone: cream, brick }),
      5.88,
      0.5,
      slate,
      0.14
    )
    finial(k, l + half, ridge, 0.1)
    wing(k, {
      u: [l, l + wide],
      v: [back, 0],
      along: 'v',
      eaves,
      ridge,
      crest: true,
      hidden: ['front', i ? 'left' : 'right'],
      holes: {
        [i ? 'right' : 'left']: [plain(2.2, 4, 0.8, 1.5), plain(6.4, 4, 0.9, 1.5), plain(5.6, 1, 1, 1.6)],
        back: [plain(half, 6.4, 0.9, 1.2)],
      },
    })
    cresting(k, [l + half, back], [l + half, 0.1], ridge)
    const x = i ? l : l + wide
    if (i) face(k, [x, -0.6], [x, 0], { top: eaves }, () => quoins(k, 0.6, -1, [-0.3, eaves], 0.3))
    else face(k, [x, 0], [x, -0.6], { top: eaves }, () => quoins(k, 0, 1, [-0.3, eaves], 0.3))
  })
  const middle = w - 2 * wide,
    doors = [0.56, middle - 0.56],
    ledge = Math.max(0.1, step(w / 2, 0) + 0.16)
  face(
    k,
    [wide, -0.6],
    [w - wide, -0.6],
    {
      top: eaves,
      holes: doors.flatMap((x, i): Opening[] => [
        { x, y: ledge, w: 0.96, h: 2.6, door: i ? '#8d5540' : '#33507a', sill: false, arch: [0.24, ...arch] },
        sash(x, 3.95, 0.72, 1.6, { head: 'segment', rise: 0.1 }),
      ]),
      bands: [
        [3.3, 0.12],
        [5.95, 0.12],
      ],
    },
    () => teeth(k, 0.05, middle - 0.05, eaves - 0.24, 0.3, [0.12, 0.1, 0.07], red)
  )
  k.box(w / 2, ledge / 2 - 0.152, -0.38, middle - 0.04, ledge + 0.316, 0.76, 'pavement:#c9c3b6')
  roof(k, {
    axis: 'u',
    across: [back, -0.6],
    eaves,
    ridge: ridge + 0.06,
    ends: [(y) => wide - Math.max(0, y - eaves) / pitch, (y) => w - wide + Math.max(0, y - eaves) / pitch],
    out: [0.2, 0.26],
  })
  cresting(k, [half, -4.55], [w - half, -4.55], ridge + 0.06)
  // A little gabled dormer in white and cream sits over the doors.
  dormer(k, w / 2, -0.95, {
    w: 1.5,
    base: 6.5,
    eaves: 7.35,
    ridge: 8.2,
    pitch: (ridge - eaves) / 3.95,
    foot: 6.65,
    finish: cream,
    window: { x: 0.75, y: 6.75, w: 0.8, h: 0.72, lights: 2, sill: false, blind: 0 },
  })
  face(k, [w - wide, back], [wide, back], { top: eaves })
  chimney(k, w - 0.32, -4.3, [0.8, 2.3], 5.6, 12.4, { brick, ribs: 5, pots: 6, clay })
  chimney(k, 0.4, -4.3, [0.72, 1.2], 5.9, 11, { pots: 3, clay })
  wing(k, {
    u: [2.1, 10.9],
    v: [-13.73, back],
    along: 'v',
    eaves: 5.4,
    ridge: 7.5,
    hidden: ['front'],
    holes: {
      right: [plain(2.6, 3.4, 0.9, 1.4), plain(2.6, 0.9, 1.1, 1.5)],
      back: [plain(2.6, 3.4, 0.9, 1.4), plain(6.2, 3.4, 0.9, 1.4)],
    },
  })
  for (const [l, r] of [
    [0, 2.1],
    [10.9, w],
  ] as Vec2[])
    lean(k, {
      u: [l, r],
      v: [-13.73, back],
      tops: [2.9, 2.9, 2.4, 2.4],
      hidden: ['front', l ? 'left' : 'right'],
    })
})

/** Nos 14 and 16: arched doors between white bays with columns. */
export const fourteen = from(6, 'stock:#bac0ca', (k, step, brick) => {
  const w = 13.06,
    eaves = 6.05,
    ridge = 8.5,
    back = -9.55,
    v = -0.45
  const doors: [number, string][] = [
      [5.62, '#a3282a'],
      [7.42, '#22262b'],
    ],
    ledge = Math.max(0.12, step(6.5, 0) + 0.2)
  face(
    k,
    [0, v],
    [w, v],
    {
      top: eaves,
      holes: doors.flatMap(([x, door]): Opening[] => [
        { x, y: ledge, w: 1.02, h: 2.6, head: 'round', door, sill: false, arch: [0.24, '#ebe7dc'] },
        { x, y: 3.9, w: 0.86, h: 1.55, lintel: white, sill: white },
      ]),
      bands: [
        [3.45, 0.24],
        [eaves - 0.3, 0.26],
      ],
    },
    () => {
      quoins(k, 0, 1, [-0.3, eaves - 0.3])
      quoins(k, w, -1, [-0.3, eaves - 0.3])
      for (const [x] of doors) {
        k.box(x, ledge + 2.74, 0.04, 0.2, 0.34, 0.12, white)
        for (const s of [-1, 1]) k.box(x + s * 0.64, ledge + 2.06, 0.03, 0.28, 0.12, 0.12, white)
      }
      teeth(k, 0.05, w - 0.05, eaves - 0.42, 0.3, [0.12, 0.1, 0.07], red)
      for (const x of [4.35, 8.7]) pipe(k, x, eaves - 0.3)
    }
  )
  k.box(6.52, ledge / 2 - 0.152, v + 0.27, 3.2, ledge + 0.316, 0.86, 'pavement:#c9c3b6')
  for (const u of [2.25, 10.75]) {
    const line = tower(k, u, v, [3.1, 0.82], {
      low: 1.85,
      sill: 3.95,
      high: 1.6,
      top: eaves,
      stone: white,
      brick,
      columns: true,
    })
    course(k, line, 5.86, 0.2, 0.05, red)
    lid(k, line, eaves + 0.04, 1.25, slate, 0.2, 2.05)
    finial(k, u, eaves + 1.2, v - 1.9)
  }
  const flank = gable(v - back, eaves, ridge)
  for (const s of [0, 1])
    face(
      k,
      [s * w, s ? v : back],
      [s * w, s ? back : v],
      {
        top: flank,
        holes: [plain(s ? 6 : 3, 3.9, 0.85, 1.5)],
        bands: [
          [3.45, 0.14],
          [eaves - 0.1, 0.14],
        ],
      },
      () => {
        const mid = (v - back) / 2
        voussoirs(k, { x: mid, y: 5.2, w: 3.4, h: 2.2, head: 'round' }, [0.26, ...arch])
        rake(k, [-0.1, mid, 2 * mid + 0.1], [eaves - 0.05, ridge], [0, 0.16], 0.12, dark)
      }
    )
  face(k, [w, back], [0, back], { top: eaves, holes: [plain(1.4, 3.7, 0.9, 1.4), plain(11.6, 3.7, 0.9, 1.4)] })
  roof(k, { axis: 'u', across: [back, v], eaves, ridge, ends: [-0.14, w + 0.14], out: [0.2, 0.26] })
  cresting(k, [0, (back + v) / 2], [w, (back + v) / 2], ridge)
  for (const u of [0.5, w - 0.5]) chimney(k, u, -5, [0.75, 1.5], 7, 11, { pots: 4, clay })
  wing(k, {
    u: [2.65, 10.2],
    v: [-14.57, back],
    along: 'v',
    eaves: 5.2,
    ridge: 7,
    hidden: ['front'],
    holes: { back: [plain(2, 3.4, 0.9, 1.3), plain(5.6, 3.4, 0.9, 1.3)], right: [plain(2.5, 3.4, 0.9, 1.3)] },
  })
})
