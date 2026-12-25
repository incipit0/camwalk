import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { toWorld } from './homePlan'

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

// Wing of Mill Yard, from the 2022 surface.
export const millYard = {
  front: (({ 3: a, 0: b }) => [a, b]) as Front,
  wing: { u: [0.95, 5.85], v: [10.78, 20.2], high: 5.9 } as Loose,
  end: { u: [-4.6, 6.2], v: [20.2, 25], high: 5.65 } as Loose,
}

// Low flat-roofed part between Vinery House and 2A Vinery Road. Its length
// is the gap on the map. The depth and height follow the 2022 surface. The
// front is set back a little, an estimate which keeps the mapped footway open.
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

const outlines = new Map(region.buildings.map((b) => [b.id, b.points]))
function guards(id: string, front: Front, blocks: Record<string, Loose | Loose[]>) {
  const [a, b] = front(outlines.get(id)!)
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  const frame = { x: a[0], z: a[1], dx: (b[0] - a[0]) / d, dz: (b[1] - a[1]) / d }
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
]
