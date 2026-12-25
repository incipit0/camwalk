import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { homePlans, toWorld, type Frame, type HomePlan } from './homePlan'

// Walls, fences and lobbies of the single buildings round Vinery Road and
// Mill Road which stand outside their mapped outlines. The models draw them
// from these numbers and a walker stops at the same places. Each block lies
// in the plan of its building: U runs along the front from left to right and
// V back from it, in metres.
export type Loose = { u: Vec2; v: Vec2; high: number }
type Front = (points: Vec2[]) => [left: Vec2, right: Vec2]

// Waters Almshouses. The front follows the west gable and runs parallel to
// the rear wall. The pickets leave a gap at the open gate.
export const almshouses = {
  front: (({ 5: ne, 6: nw, 7: sw }) => [sw, [sw[0] + ne[0] - nw[0], sw[1] + ne[1] - nw[1]]]) as Front,
  /** Middle of the pickets, and the posts of the gate. */
  line: -2.95,
  gate: [13.45, 14.65] as Vec2,
  pickets: [
    { u: [1.5, 13.45], v: [-3.03, -2.85], high: 1.1 },
    { u: [14.65, 27.4], v: [-3.03, -2.85], high: 1.1 },
  ] satisfies Loose[] as Loose[],
  /** The open leaf of the gate, folded back into the garden. */
  leaf: { u: [14.66, 14.76], v: [-2.85, -1.8], high: 1.05 } as Loose,
  hedge: { u: [-2.6, 1.75], v: [-3.07, -2.33], high: 1.15 } as Loose,
  lobbies: [
    { u: [-2.1, 0], v: [2.1, 5.9], high: 2.32 },
    { u: [27, 29.3], v: [2.1, 5.9], high: 2.32 },
  ] as Loose[],
  /** Shaped gable of the porch, a little in front of the main range. */
  porch: { u: [11.6, 15.2], v: [4.72, 5.1], high: 2.98 } as Loose,
}

// Davison House. The bay with the doors and the store beside it.
export const davison = {
  front: (({ 25: a, 0: b }) => [a, b]) as Front,
  bay: { u: [80, 81.7], v: [-20.6, -8.2], high: 6.85 } as Loose,
  store: { u: [80, 81.7], v: [-26.46, -23.1], high: 2.78 } as Loose,
}

// Wing of Mill Yard, from the 2019 surface.
export const millYard = {
  front: (({ 3: a, 0: b }) => [a, b]) as Front,
  wing: { u: [0.95, 5.85], v: [10.78, 20.2], high: 5.9 } as Loose,
  end: { u: [-4.6, 6.2], v: [20.2, 25], high: 5.65 } as Loose,
}

// Low flat-roofed part between Vinery House and 2A Vinery Road. Its length is
// the gap on the map. The depth and height follow the 2019 surface. The front
// is set back a little, an estimate which keeps the mapped footway open.
export const vineryHouse = {
  front: (({ 3: a, 0: b }) => [a, b]) as Front,
  annexe: { u: [0.22, 3], v: [10.9, 14.8], high: 2.9 } as Loose,
}

// Iron edging of the narrow bed beside the former shop at 49 Vinery Road.
export const cornerShop = {
  front: (({ 5: a, 0: b }) => [a, b]) as Front,
  edging: { u: [0.05, 5.5], v: [-0.45, 0], high: 0.44 } as Loose,
}

// Raised beds in front of block B of The Cam Foundry, seen in Geograph 5914314
// (21 September 2018). The mapped footways run between them. The walls are
// about 0.42 m high. Which beds there are beside the near one is an estimate.
export const foundryBeds = {
  front: (({ 1: a, 2: b }) => [a, b]) as Front,
  beds: [
    { u: [1.95, 7], v: [-18.2, -10.7], high: 0.42 },
    { u: [1.95, 7], v: [-8.9, -3.4], high: 0.42 },
    { u: [-3.4, 0.25], v: [-18.2, -10.9], high: 0.42 },
    { u: [-3.4, 0.25], v: [-9, -3.4], high: 0.42 },
  ] as Loose[],
}

// Upright things with a round or square foot.
const post = ([u, v]: Vec2, half: number, high: number): Loose => ({
  u: [u - half, u + half],
  v: [v - half, v + half],
  high,
})
/** `cone` runs from 0 for a round crown to 1 for a pointed one. */
export type Tree = {
  at: Vec2
  h: number
  r: number
  clear: number
  girth: number
  cone: number
  kind: 'street' | 'belt' | 'robinia' | 'bush'
}

// East pavement of Vinery Road in front of Davison House and the narrow place
// south of Seymour Street. U runs along the axis of the road from Seymour Street
// to the south and V from the axis to the east.
// https://www.geograph.org.uk/photo/7278213 (9 September 2022, from 34 to the north)
// https://www.geograph.org.uk/photo/7278204 (9 September 2022, over the fence)
// https://www.geograph.org.uk/photo/8037795 (5 May 2025, from 70 to the south)
// https://www.geograph.org.uk/photo/4828398 (15 February 2016, narrow place)
// Lengths and heights are scaled from these views, to about half a metre. The
// wall stands a little further back than the photographs suggest, to keep the
// mapped pavement open. The separate trees of the belt, what stands behind 62 to
// 68 and how far the wall and the fence turn back are estimates.
export const roadside = {
  front: (({ 0: a, 1: b }) => [a, b]) as Front,
  /** Old brick wall with its two returns. */
  wall: { u: [28.2, 69.4], v: [4.84, 5.07], high: 1.95 } as Loose,
  end: { u: [28.2, 28.43], v: [5.07, 14.9], high: 1.95 } as Loose,
  pier: { u: [69.4, 69.75], v: [4.8, 5.15], high: 2.1 } as Loose,
  /** Close-boarded fence and gate north of 34. */
  boards: [
    { u: [69.75, 73.6], v: [4.93, 5.02], high: 1.85 },
    { u: [73.51, 73.6], v: [5.02, 23.4], high: 1.85 },
  ] as Loose[],
  /** Grey fence in front of the garages south of 51. */
  grey: { u: [38.45, 55.9], v: [-4.79, -4.69], high: 1.8 } as Loose,
  poles: [
    [-4.46, 4.52],
    [69.05, 4.42],
  ] as Vec2[],
  lamp: [69.75, 4.38] as Vec2,
  stinkPipe: [69.3, 6.6] as Vec2,
  cabinet: { u: [66.5, 67.2], v: [4.4, 4.78], high: 1.15 } as Loose,
  pillarBox: [-10.7, 4.42] as Vec2,
  bollards: [
    [7.7, -1.76],
    [12.4, 3.1],
    [6.4, 3.1],
  ] as Vec2[],
  /** Kerb of the planted build-out, from the north. */
  island: [
    [2.9, -2.95],
    [3.5, -2.1],
    [4.4, -1.62],
    [5.6, -1.45],
    [8.4, -1.45],
    [9.5, -1.7],
    [10.4, -2.25],
    [11, -2.95],
  ] as Vec2[],
  trees: [
    { at: [7.1, -2.3], h: 11.6, r: 4.5, clear: 2.5, girth: 0.2, cone: 0.62, kind: 'street' },
    { at: [32.2, 7.2], h: 7.8, r: 3.1, clear: 2.2, girth: 0.12, cone: 0.2, kind: 'belt' },
    { at: [37.2, 8.3], h: 9.4, r: 3.5, clear: 2.2, girth: 0.15, cone: 0.3, kind: 'belt' },
    { at: [42.6, 7.1], h: 11.4, r: 4.3, clear: 2.3, girth: 0.19, cone: 0.2, kind: 'belt' },
    { at: [48.2, 7.5], h: 12.4, r: 4.4, clear: 2.4, girth: 0.21, cone: 0.35, kind: 'belt' },
    { at: [54, 7], h: 11, r: 4.2, clear: 2.3, girth: 0.18, cone: 0.15, kind: 'belt' },
    { at: [59.6, 7.5], h: 12, r: 4.4, clear: 2.4, girth: 0.2, cone: 0.3, kind: 'belt' },
    { at: [65, 7.2], h: 11.2, r: 4.2, clear: 2.3, girth: 0.18, cone: 0.2, kind: 'belt' },
    { at: [70.6, 9.4], h: 13, r: 3.9, clear: 2.4, girth: 0.17, cone: 0.45, kind: 'robinia' },
    { at: [72.1, 7.6], h: 5.8, r: 2.1, clear: 0.7, girth: 0.07, cone: 0.1, kind: 'bush' },
  ] satisfies Tree[] as Tree[],
}

// Front of the garage beside 16 Vinery Road.
export const garage16 = {
  front: (({ 4: a, 5: b }) => [a, b]) as Front,
  jambs: [
    { u: [-2.8, -2.5], v: [0.5, 0.76], high: 2.62 },
    { u: [-0.24, 0], v: [0.5, 0.76], high: 2.62 },
  ] as Loose[],
  doors: { u: [-2.5, -0.24], v: [0.62, 0.76], high: 2.1 } as Loose,
}

type PlanPier = { plan: HomePlan; at: Vec2 }
const pierHalf = 0.17
/** Capped piers of 18 to 34 Vinery Road, one wherever the front railing meets a gate or ends. */
export const terracePiers: PlanPier[] = ['w968252347', 'w968252345', 'w968252346', 'w968252349', 'w968252348']
  .flatMap((id) => homePlans.get(id) ?? [])
  .flatMap((plan) =>
    frontRails(plan).flatMap(({ a, b }) =>
      [a, b].flatMap((p, i): PlanPier[] => {
        // The railing stops 3 cm short of the opening, and the pier stands at its edge.
        const gate = plan.garden!.gates.map((g) => g[i ? 0 : 1]).find((u) => Math.abs(u - p[0]) < 0.05)
        const free = i ? p[0] > plan.wide + 0.3 : p[0] < -0.5
        if (gate === undefined && !free) return []
        return [{ plan, at: [(gate ?? p[0]) + (i ? -pierHalf : pierHalf), p[1]] }]
      })
    )
  )
/** Railings along the pavement, without those between the gardens. */
export function frontRails(plan: HomePlan) {
  return (plan.garden?.items ?? []).filter(({ kind, a, b }) => kind === 'rail' && Math.abs(a[1] - b[1]) < 0.5)
}

const outlines = new Map([...region.buildings, ...region.roads].map((b) => [b.id, b.points]))
function solids(id: string, frame: Frame, blocks: Record<string, Loose | Loose[]>) {
  return Object.entries(blocks).flatMap(([name, list]) =>
    [list].flat().map(({ u, v, high }, i): Feature & { height: number } => ({
      id: `${id}-${name}-${i}`,
      tags: {},
      height: high,
      points: [
        toWorld(frame, [u[0], v[0]]),
        toWorld(frame, [u[1], v[0]]),
        toWorld(frame, [u[1], v[1]]),
        toWorld(frame, [u[0], v[1]]),
      ],
    }))
  )
}
export function frameOf(id: string, front: Front): Frame {
  const [a, b] = front(outlines.get(id)!)
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { x: a[0], z: a[1], dx: (b[0] - a[0]) / d, dz: (b[1] - a[1]) / d }
}
const guards = (id: string, front: Front, blocks: Record<string, Loose | Loose[]>) =>
  solids(id, frameOf(id, front), blocks)
/** Vinery Road south of Seymour Street. */
export const vineryRoad = 'w775132614'
/**
 * All of them for `regionalFurniture`. The low planter of the mosque gatehouse
 * is left out, because a mapped footpath runs along its edge.
 */
export const millVineryEdges = [
  ...guards('w133619937', almshouses.front, {
    fence: almshouses.pickets,
    gate: almshouses.leaf,
    hedge: almshouses.hedge,
    lobby: almshouses.lobbies,
    porch: almshouses.porch,
  }),
  ...guards('w134013026', davison.front, { bay: davison.bay, store: davison.store }),
  ...guards('w690792120', millYard.front, { wing: millYard.wing, end: millYard.end }),
  ...guards('w132854414', vineryHouse.front, { annexe: vineryHouse.annexe }),
  ...guards('w905010882', foundryBeds.front, { bed: foundryBeds.beds }),
  ...guards('w134018346', cornerShop.front, { edging: cornerShop.edging }),
  ...guards(vineryRoad, roadside.front, {
    wall: [roadside.wall, roadside.end, roadside.pier],
    boards: roadside.boards,
    grey: roadside.grey,
    pole: roadside.poles.map((p) => post(p, 0.13, 3)),
    lamp: post(roadside.lamp, 0.08, 3),
    pipe: post(roadside.stinkPipe, 0.15, 3),
    cabinet: roadside.cabinet,
    letters: post(roadside.pillarBox, 0.2, 1.5),
    bollard: roadside.bollards.map((p) => post(p, 0.09, 1)),
    trunk: roadside.trees.map(({ at, girth }) => post(at, girth + 0.03, 3)),
  }),
  ...guards('w430553237', garage16.front, { jamb: garage16.jambs, doors: garage16.doors }),
  ...terracePiers.flatMap(({ plan, at }, i) =>
    solids(`${plan.id}-${i}`, plan.frame, { pier: post(at, pierHalf, 1.4) })
  ),
]
