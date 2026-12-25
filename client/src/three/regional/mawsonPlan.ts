import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { length, nearest, roadWidth, yawOf } from '../roadPlan'
import { roadSection } from './roadSection'
import {
  frameAt,
  frameOf,
  solidBox,
  solidLine,
  solidPost,
  solidQuad,
  type Frame,
  type Solid,
} from './solidSpans'

// Garden walls, yard walls, hedges and posts of Mawson Road, Felton Street
// and the north end of Tenison Road. The painters and the route planner both
// read these figures. The sources stand with the models.
const way = (id: string) => region.roads.find((f) => f.id === id)!
const site = (id: string) => region.buildings.find((f) => f.id === id)!
/** The frame of one mapped wall, with v pointing out to the street. */
function front(f: Feature, edge: number): { at: Frame; w: number; a: Vec2; b: Vec2 } {
  const a = f.points[edge],
    b = f.points[(edge + 1) % f.points.length]
  return { at: frameOf(a, b), w: length(a, b), a, b }
}

// Distance from the house wall to the back of the public footway. The
// strip between them is the garden, never the pavement itself.
export function gardenDepth(id: string, a: Vec2, b: Vec2) {
  const road = way(id)
  const edge = roadWidth(road) / 2 + 1.48
  const [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    yaw = yawOf(a, b)
  return (u: number) => {
    const p = x + u * Math.cos(yaw),
      q = z - u * Math.sin(yaw)
    for (let d = 0; d < 6; d += 0.05) {
      const s = p + d * Math.sin(yaw),
        t = q + d * Math.cos(yaw)
      if (road.points.slice(1).some((e, i) => nearest(s, t, road.points[i], e) < edge * edge)) return d
    }
    return 0
  }
}

const tenison = way('w143954797')
// Carriageway half width and the mapped footway.
const footwayBack = 2.95 + 1.48

/** Distance along the outward normal of an edge to the back of the Tenison Road pavement. */
export function frontage(site: Feature, edge: number, way = tenison, offset = footwayBack) {
  const { w, a, b } = front(site, edge)
  const yaw = yawOf(a, b)
  const reach = (u: number) => {
    const t = u / w + 0.5
    const x = a[0] + (b[0] - a[0]) * t,
      z = a[1] + (b[1] - a[1]) * t
    const gap = (d: number) => {
      let best = Infinity
      for (let i = 1; i < way.points.length; i++)
        best = Math.min(
          best,
          nearest(x + d * Math.sin(yaw), z + d * Math.cos(yaw), way.points[i - 1], way.points[i])
        )
      return Math.sqrt(best) - offset
    }
    let low = 0,
      high = 12
    for (let i = 0; i < 16; i++) {
      const mid = (low + high) / 2
      if (gap(mid) > 0) low = mid
      else high = mid
    }
    return high
  }
  return { w, reach }
}

type Span = [from: number, to: number]
/** The low walls each side of a garden path, in the frame of the front wall. */
export function gardenRuns(left: number, right: number, depth: (x: number) => number, [from, to]: Span) {
  return [
    [left, from],
    [to, right],
  ].flatMap(([l, r]) => {
    const z = (depth(l) + depth(r)) / 2 - 0.16
    if (r - l < 0.12) return []
    return [{ l, r, z, turn: -Math.atan2(depth(r) - depth(l), r - l), wall: z >= 0.2 }]
  })
}

// Albert Houses, 15–39 Mawson Road. A porch at the right (1) or left (-1) of
// the bay sets the gap for the path. Hedges stand behind some of the walls.
export const albertPlots: { s: 1 | -1; hedge?: number; rail?: boolean }[] = [
  { s: 1 },
  { s: -1 },
  { s: 1, hedge: 1.35 },
  { s: -1, hedge: 1.2 },
  { s: 1, hedge: 1.3 },
  { s: -1 },
  { s: 1, hedge: 1.25 },
  { s: -1 },
  { s: 1, hedge: 1.4 },
  { s: 1, hedge: 1.25 },
  { s: -1, rail: true },
  { s: 1 },
]
/** Offset of the porch and its path from the middle of a house. */
export const albertPorch = 1.72
/** Centre line and gap of the path of house i in a front w metres long. */
export function albertPlot(w: number, i: number) {
  const unit = w / albertPlots.length,
    x = (i + 0.5) * unit - w / 2,
    path = x + albertPorch * albertPlots[i].s
  return { x, unit, gate: [path - 0.52, path + 0.52] as Span }
}
/** The corner house keeps a stub of wall beside its shop door. */
export const cornerPlot = (w: number) => ({ gate: [-w / 2 + 0.95, w / 2] as Span, height: 0.5 })

function albertWalls(): Solid[] {
  const [, , , , a, b] = site('w134835584').points
  const at = (t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
    p = at(12 / 13)
  const row = (
    id: string,
    [c, d]: [Vec2, Vec2],
    plots: { l: number; r: number; gate: Span; height?: number; hedge?: number; rail?: boolean }[]
  ) => {
    const depth = gardenDepth('w143954794', c, d),
      frame = frameOf(c, d)
    return plots.flatMap(({ l, r, gate, height = 0.62, hedge, rail }, i) =>
      gardenRuns(l, r, depth, gate).flatMap((run, j) => {
        if (!run.wall) return []
        const w = run.r - run.l,
          own = frameAt(frame((run.l + run.r) / 2, run.z), yawOf(c, d) + run.turn),
          name = `${id}-${i}-${j}`
        return [
          solidBox(name, own, 0, 0, w, 0.25, rail ? 0.94 : height + 0.06),
          ...(hedge && w > 1 ? [solidBox(name + '-hedge', own, 0, -0.27, w - 0.3, 0.5, hedge)] : []),
        ]
      })
    )
  }
  const w = length(a, p),
    corner = length(p, b)
  return [
    ...row(
      'albert',
      [a, p],
      albertPlots.map((plot, i) => {
        const { x, unit, gate } = albertPlot(w, i)
        return { l: x - unit / 2, r: x + unit / 2, gate, ...plot }
      })
    ),
    ...row('albert-corner', [p, b], [{ l: -corner / 2, r: corner / 2, ...cornerPlot(corner) }]),
  ]
}

// 4–40 Tenison Road, counted from No. 40 at the Felton Street end. Nos. 4, 14
// and 38 have the door on the viewer's right. No. 40 has no garden wall.
export const tenisonHouses = 19
const tenisonCorner = 6.8
const mirrored = new Set([4, 14, 38])
/** Distance of the party line at the left of house i. */
export const party = (w: number, i: number) =>
  (i ? tenisonCorner + ((i - 1) * (w - tenisonCorner)) / (tenisonHouses - 1) : 0) - w / 2
export function tenisonPlot(w: number, i: number) {
  const number = 40 - 2 * i,
    hand: 1 | -1 = mirrored.has(number) ? -1 : 1
  const left = party(w, i),
    pitch = party(w, i + 1) - left,
    x = left + pitch / 2,
    door = -hand * 1.62
  // Every path has a gap in the low front wall.
  const walls: Span[] = i
    ? [
        [left + 0.02, x + door - 0.56],
        [x + door + 0.56, left + pitch - 0.02],
      ]
    : []
  return { number, hand, left, pitch, x, door, walls, h: 0.52 + ((i * 7) % 4) * 0.07 }
}
export const tenisonSetback = 0.17
function tenisonWalls(): Solid[] {
  const f = site('w134707624'),
    { at, w } = front(f, 0),
    { reach } = frontage(f, 0)
  const end = (x: number) => at(x, reach(x) - tenisonSetback)
  return Array.from({ length: tenisonHouses }, (_, i) => tenisonPlot(w, i)).flatMap(({ walls, h, number }) =>
    walls.flatMap(([l, r], j) =>
      r - l < 0.2 ? [] : solidLine(`tenison-${number}-${j}`, [end(l), end(r)], 0.26, h + 0.09)
    )
  )
}

// The two rows on the east side. A hand of 1 has the door on the left.
type VillaPlot = { hand: 1 | -1; hedge?: number }
export const villaRows: Record<'w134746670' | 'w134746674', { w: number; plots: VillaPlot[] }> = {
  // 33–39 Tenison Road
  w134746670: {
    w: 26.42,
    plots: [
      { hand: -1, hedge: 1.35 },
      { hand: 1, hedge: 1.3 },
      { hand: -1, hedge: 1.2 },
      { hand: 1, hedge: 1.25 },
    ],
  },
  // 27–31 Tenison Road
  w134746674: { w: 16.74, plots: [{ hand: 1 }, { hand: 1, hedge: 1.25 }, { hand: 1, hedge: 1.3 }] },
}
export function villaPlot(id: keyof typeof villaRows, i: number) {
  const { w, plots } = villaRows[id],
    pitch = w / plots.length
  return { x: i * pitch - w / 2, w: pitch, ...plots[i] }
}
export const villaSetback = 0.23,
  villaWall = 0.86
/** Garden wall, brick piers and hedge of one house, and the line of its path. */
export function villaGarden(house: { x: number; w: number; hand: number; hedge?: number }, i: number) {
  const l = house.x + (i ? 0.02 : 0.05),
    r = house.x + house.w - 0.02,
    door = house.hand > 0 ? house.x + 1.28 : house.x + house.w - 1.28
  const walls: { run: Span; piers: number[] }[] = [
    { run: [l, door - 0.6], piers: door - 0.6 - l > 1 ? [door - 0.78] : [] },
    { run: [door + 0.6, r], piers: r - door - 0.6 > 1 ? [door + 0.78] : [] },
  ]
  // Shrubs fill the garden behind the wall but keep off the path.
  const hedge: Span | undefined = house.hedge
    ? house.hand > 0
      ? [door + 0.95, r - 0.1]
      : [l + 0.1, door - 0.95]
    : undefined
  return { door, walls, hedge }
}
/** Middle of a hedge behind the line of the wall. */
export const hedgeSetback = 0.75
const villaWalls = (Object.keys(villaRows) as (keyof typeof villaRows)[]).flatMap((id): Solid[] => {
  const f = site(id),
    { at } = front(f, 2),
    { reach } = frontage(f, 2)
  const line = (x: number) => reach(x) - villaSetback
  return villaRows[id].plots.flatMap((_, i) => {
    const plot = villaPlot(id, i),
      { walls, hedge } = villaGarden(plot, i)
    return [
      ...walls.flatMap(({ run: [l, r], piers }, j) => [
        ...(r - l < 0.2
          ? []
          : solidLine(`${id}-${i}-${j}`, [at(l, line(l)), at(r, line(r))], 0.26, villaWall + 0.09)),
        ...piers.map((x) => solidBox(`${id}-${i}-${j}-pier`, at, x, line(x), 0.36, 0.36, villaWall + 0.35)),
      ]),
      ...(hedge
        ? [
            solidBox(
              `${id}-${i}-hedge`,
              at,
              (hedge[0] + hedge[1]) / 2,
              line((hedge[0] + hedge[1]) / 2) - hedgeSetback,
              hedge[1] - hedge[0],
              0.7,
              plot.hedge! * 0.92
            ),
          ]
        : []),
    ]
  })
})

// Low brick wall in front of 9 Mawson Road, with a shut iron gate beside No. 7,
// in metres along the street. The wall line follows the back of the paving.
export const cottageWall: Span = [5.1, 9.2],
  cottageGate: Span = [9.26, 10.12]
const mawsonNorth = roadSection(way('w143954796'), 0)
export function cottageLine(s: number): Vec2 {
  const [x, , z] = mawsonNorth.point(s / mawsonNorth.d, 3.2 - ((s - 4.6) / 5.8) * 0.44 + 0.13, 0)
  return [x, z]
}
/** The no entry sign on the corner of 70 Mill Road. */
export const noEntryPlace = { along: 8.45, from: 1.12 }
const mawsonCorner = roadSection(way('w143954795'), 0)
const [signX, , signZ] = mawsonCorner.point(noEntryPlace.along / mawsonCorner.d, noEntryPlace.from, 0)

// Yard and garden walls along Felton Street. Every door in them is shut. They
// run between the ends, with the front face at v = 0 and the core behind it.
const albert = site('w134835584').points
export const feltonWalls: Record<
  'office' | 'albert' | 'south' | 'north',
  { ends: [Vec2, Vec2]; core: number; top: number }
> = {
  // The yard beside David Joy Architects, with a teal door
  office: { ends: [site('w134707622').points[2], [1229.6, 522]], core: -0.12, top: 1.98 },
  // Beside the last of the Albert Houses, with a boarded door
  albert: { ends: [albert[0], [1237.1, 519.5]], core: -0.12, top: 1.86 },
  // Flint wall and garage
  south: {
    ends: [
      [1256.86, 540.02],
      [1246.45, 532.12],
    ],
    core: -0.13,
    top: 1.92,
  },
  // The wall behind 40 Tenison Road
  north: {
    ends: [
      [1248.68, 527.52],
      [1257.75, 534.42],
    ],
    core: -0.13,
    top: 2.1,
  },
}
/** Range behind 40 Tenison Road, which is not on the map, from the right end. */
export const rearRangeSize = { l: 6, r: 0.04, deep: 3.1, low: 4.2, high: 5.4 }

/** Timber posts at the corners of Felton Street. Their number is an estimate. */
export const feltonPosts: Vec2[] = [
  [1219.7, 506.6],
  [1218.8, 508.3],
  [1220.45, 509.1],
  [1216.6, 512.8],
  [1215.7, 514.6],
]
/** Timber posts at the kerb by the Citadel and Sally Ann’s, May 2020 and July 2023. */
export const citadelPosts: Vec2[] = [
  [1311.7, 459.1],
  [1308.75, 465.95],
  [1303.1, 479.1],
]
/** The posts are 15 cm square and stand at this turn. */
export const postTurn = 0.46

// The hall at 2A Tenison Road. The map stops 87 cm short of the gable and
// leaves out the wing. Metres run along the front from the corner by the alley.
export const hallWing = {
  from: 6.6,
  to: 10.83,
  mill: [1313.2, 432.7] as Vec2,
  rear: [1306.7, 428.6] as Vec2,
  /** Inner back corner, along the front and behind it. */
  back: [8.0, 8.32] as Vec2,
  top: 3.76,
  /** Telephone cabinets against the wall. */
  cabinets: [7.62, 9.2],
}
function hallSolids(): Solid[] {
  const { from, mill, rear, back, top, cabinets } = hallWing,
    corner = site('w134707628').points[0]
  const at = frameAt(corner, yawOf(corner, mill))
  return [
    solidQuad(
      'hall-wing',
      [at(from - 0.5, -0.05), mill, [rear[0] + 0.3, rear[1] + 0.2], at(back[0], -back[1])],
      top
    ),
    ...cabinets.map((x, i) => solidBox('hall-cabinet-' + i, at, x, 0.24, 1.36, 0.52, 1.35)),
  ]
}

// Dwarf walls, piers and railings in front of the Citadel, then its shop yard.
export const citadel = {
  half: 5.55,
  axis: -0.15,
  /** Distance of the railings from the front wall. */
  line: 1.08,
  /** Rendered blocks each side of the entrance, from the axis. */
  block: 2.42,
  /** Corner piers, from the ends of the front. */
  inset: 0.2,
  yard: {
    wall: { x: 9.05, w: 6.9, h: 2.45 },
    pier: 12.62,
    z: -1.5,
    /** Middle and turn of each open leaf. */
    leaves: [
      [12.72, -2.95, Math.PI / 2 - 0.12],
      [16.55, -4.6, Math.PI / 2 + 0.08],
    ] as [number, number, number][],
    leaf: 2.45,
  },
}
function citadelSolids(): Solid[] {
  const f = site('w134708383'),
    { at, a, b } = front(f, 2),
    { half, axis, line, block, inset, yard } = citadel
  return [
    ...[-1, 1].flatMap((s) => {
      const u = axis + s * block,
        corner = s * (half - inset),
        ends = [u + s * 0.26, corner - s * 0.18]
      return [
        solidBox('citadel-block-' + s, at, u, 0.72, 0.6, 0.96, 1.3),
        solidBox('citadel-pier-' + s, at, corner, line, 0.42, 0.42, 1.2),
        solidBox('citadel-rail-' + s, at, (ends[0] + ends[1]) / 2, line, Math.abs(ends[1] - ends[0]), 0.24, 1),
        solidBox('citadel-return-' + s, at, corner, line / 2, 0.25, line, 1),
      ]
    }),
    ...solidLine(
      'citadel-yard-wall',
      [at(yard.wall.x - yard.wall.w / 2, yard.z), at(yard.wall.x + yard.wall.w / 2, yard.z)],
      0.26,
      yard.wall.h + 0.07
    ),
    solidBox('citadel-yard-pier', at, yard.pier, yard.z, 0.42, 0.42, 2.6),
    ...yard.leaves.map(([u, v, turn], i) =>
      solidBox('citadel-leaf-' + i, frameAt(at(u, v), yawOf(a, b) + turn), 0, 0, yard.leaf, 0.06, 1.9)
    ),
  ]
}

// The clipped hedge in front of Bolton’s Warehouse and the open yard gates
// beside it, as in October 2026. The line lies 62 cm inside the pavement.
export const bolton = {
  half: 5.385,
  setback: 0.62,
  hedge: { l: 0.25, r: 0.42, h: 1.98, d: 0.92 },
  /** Railing and wicket next to the hedge, then the boarded leaf. */
  from: 5.365,
  to: 9.6,
  wicket: { u: 0.26, turn: 0.95, w: 0.98 },
  leaf: { turn: Math.PI - 0.16, w: 2.05 },
  h: 2.06,
  /** The near pier stands just inside the wicket. */
  piers: [
    [5.365 + 0.62, -0.95],
    [9.6 + 0.24, -0.02],
  ] as Vec2[],
}
export function boltonLine(f: Feature) {
  const { reach } = frontage(f, 2)
  return Math.min(reach(-bolton.half), reach(bolton.half)) - bolton.setback
}
function boltonSolids(): Solid[] {
  const f = site('w134708386'),
    { at, a, b } = front(f, 2),
    line = boltonLine(f)
  const { half, hedge, from, to, wicket, leaf, h, piers } = bolton
  const swing = (id: string, u: number, turn: number, w: number, d: number) =>
    solidBox(id, frameAt(at(u, line), yawOf(a, b) + turn), w / 2, 0, w, d, h)
  return [
    ...solidLine('bolton-hedge', [at(hedge.l - half, line), at(half - hedge.r, line)], hedge.d, hedge.h - 0.03),
    solidBox('bolton-post', at, -half - 0.02, line, 0.36, 0.3, 1.22),
    ...solidLine('bolton-rail', [at(from - 0.36, line), at(from + 0.28, line)], 0.09, 1.72),
    swing('bolton-wicket', from + wicket.u, wicket.turn, wicket.w, 0.09),
    swing('bolton-leaf', to, leaf.turn, leaf.w, 0.09),
    ...piers.map(([u, v], i) => solidBox('bolton-pier-' + i, at, u, line + v, 0.46, 0.46, 2.3)),
  ]
}

function rearRange(): Solid {
  const { ends } = feltonWalls.north,
    at = frameOf(...ends),
    half = length(...ends) / 2,
    { l, r, deep, low } = rearRangeSize
  return solidBox('felton-range', at, half + (r - l) / 2, -deep / 2, l + r, deep, low)
}

export const mawsonSolids: Solid[] = [
  ...albertWalls(),
  ...tenisonWalls(),
  ...villaWalls,
  ...solidLine('cottage-wall', cottageWall.map(cottageLine), 0.26, 0.92),
  ...solidLine('cottage-gate', cottageGate.map(cottageLine), 0.06, 1),
  solidPost('no-entry', [signX, signZ], 0.09, 2.75),
  ...Object.entries(feltonWalls).flatMap(([id, { ends, core, top }]) => {
    const at = frameOf(...ends),
      half = length(...ends) / 2
    return solidLine('felton-' + id, [at(-half, core), at(half, core)], 0.26, top + 0.07)
  }),
  rearRange(),
  ...[...feltonPosts, ...citadelPosts].map((p, i) => solidPost('timber-post-' + i, p, 0.155, 1, postTurn)),
  ...hallSolids(),
  ...citadelSolids(),
  ...boltonSolids(),
].map((s) => ({ ...s, id: 'mawson-' + s.id }))
