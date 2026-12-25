import type { Feature, Vec2 } from '../../geo'
import { boundarySpan } from './boundarySpan'
import { parkEdges } from './vineryParkPlan'

// Walls, stores, stairs and garages which stand outside the mapped outlines at
// Danesbury Court, the Christadelphian Hall and 188 to 196 Vinery Road. The
// models draw them from here. Keep the file free of rendering code so that the
// walk can use `vineryEdges` as well.

/** Front edge of each site in map metres, left to right as seen from outside. */
const fronts = {
  west: [
    [2353.7, 368.8],
    [2361.2, 347.1],
  ],
  south: [
    [2380.5, 373.5],
    [2357.8, 365.8],
  ],
  hall: [
    [2385, 247.1],
    [2393.2, 250.9],
  ],
  homes: [
    [2431.5, 148.5],
    [2411.3, 183.5],
  ],
} satisfies Record<string, [Vec2, Vec2]>
type Front = keyof typeof fronts

/**
 * The west range runs this far past the south end of its outline. The 2019
 * survey shows it, and the eight upper flats counted in 2008 need the room.
 */
export const westEnd = 4.3

/** From a site, X along its front and Z outwards, to the map. */
export function toMap(front: Front, x: number, z: number): Vec2 {
  const [a, b] = fronts[front]
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  const [u, v] = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
  if (front === 'west') x -= westEnd
  return [a[0] + u * x - v * z, a[1] + v * x + u * z]
}

/** From the face of the wall to the centre of a stair, and its radius. */
export const pillarOut = 1.08
export const reach = 0.86
/** Pillars along the fronts. */
export const pillars = {
  west: [3.68, 8.98, 14.28, 19.58, 24.88],
  south: [6.18, 13.58, 20.98],
}

/** Free-standing store with its ridge along the front or square to it. */
export type Store = { x: Vec2; z: Vec2; ridge: 'along' | 'across' }
export const stores: Record<'west' | 'south', Store> = {
  west: { x: [11.6, 14.4], z: [4.6, 7.1], ridge: 'along' },
  south: { x: [1.1, 3.6], z: [2.85, 5.5], ridge: 'across' },
}
/** Lean-to on the west range: left, right and projection. */
export const leanTo = { from: 21.85, to: 23.4, out: 2 }
/** Wall between the south range and the recreation ground. */
export const gardenWall = { from: -1, to: 24.4, z: -10.15, high: 1.9 }
/** Boarded fence from the south range towards the road and the laurel beside the store. */
export const yardFence: [Vec2, Vec2] = [
  [-0.25, 6.2],
  [-0.25, 0.1],
]
export const laurel = { x: [15.5, 19.2], z: [4.1, 6.1], high: 2 }
/** Fence round the garden at the north end of 188 to 196 Vinery Road. */
export const northFence: Vec2[] = [
  [-4.2, -6.9],
  [-4.2, -0.04],
  [0, -0.04],
]
/** Five old garages beside the south home, from the corner next to it round by the street. */
export const oldGarages: [Vec2, Vec2, Vec2, Vec2] = [
  [42, 2],
  [46.15, 1.55],
  [44.65, -12.1],
  [40.5, -11.65],
]
/** Low rendered wall and piers in front of the hall. */
export const hallWall = {
  z: 2.35,
  wall: [4.45, 8.15],
  piers: [4.15, 8.45],
  /** Gate posts at the ends. */
  posts: [2.75, 9.85],
  pier: 0.62,
  high: 0.62,
}

const edge = (id: string, a: Vec2, b: Vec2, depth: number, height: number) => ({
  ...boundarySpan(a, b, depth),
  id,
  height,
})
/** Everything solid outside the outlines, for the shared list of street furniture. */
export const vineryEdges: (Feature & { height: number })[] = [
  ...parkEdges,
  ...(['west', 'south'] as const).flatMap((front) => [
    ...pillars[front].map((x, i) =>
      edge(
        `danesbury-${front}-stair-${i}`,
        toMap(front, x - 0.62, pillarOut),
        toMap(front, x + 0.62, pillarOut),
        1.24,
        2.7
      )
    ),
    edge(
      `danesbury-${front}-store`,
      toMap(front, stores[front].x[0], (stores[front].z[0] + stores[front].z[1]) / 2),
      toMap(front, stores[front].x[1], (stores[front].z[0] + stores[front].z[1]) / 2),
      stores[front].z[1] - stores[front].z[0],
      2.1
    ),
  ]),
  // The new end of the west range, as deep as the outline.
  {
    id: 'danesbury-west-end',
    tags: {},
    height: 5.4,
    points: [toMap('west', 0, 0), toMap('west', westEnd, 0), toMap('west', westEnd, -8), toMap('west', 0, -8)],
  },
  edge(
    'danesbury-lean-to',
    toMap('west', leanTo.from, leanTo.out / 2),
    toMap('west', leanTo.to, leanTo.out / 2),
    leanTo.out,
    2.1
  ),
  edge(
    'danesbury-garden-wall',
    toMap('south', gardenWall.from, gardenWall.z),
    toMap('south', gardenWall.to, gardenWall.z),
    0.24,
    gardenWall.high
  ),
  // Its ends run back to the corners of the range.
  ...[gardenWall.from, gardenWall.to].map((x, i) =>
    edge(
      'danesbury-garden-return-' + i,
      toMap('south', x, -7),
      toMap('south', x, gardenWall.z),
      0.24,
      gardenWall.high
    )
  ),
  edge('danesbury-fence', toMap('south', ...yardFence[0]), toMap('south', ...yardFence[1]), 0.12, 1.75),
  edge(
    'danesbury-laurel',
    toMap('south', laurel.x[0], 5.1),
    toMap('south', laurel.x[1], 5.1),
    1.7,
    laurel.high
  ),
  ...northFence
    .slice(1)
    .map((q, i) =>
      edge('vinery-north-fence-' + i, toMap('homes', ...northFence[i]), toMap('homes', ...q), 0.12, 1.75)
    ),
  { id: 'vinery-old-garages', tags: {}, height: 2.1, points: oldGarages.map((p) => toMap('homes', ...p)) },
  edge(
    'vinery-hall-wall',
    toMap('hall', hallWall.piers[0] - 0.31, hallWall.z),
    toMap('hall', hallWall.piers[1] + 0.31, hallWall.z),
    0.4,
    hallWall.high
  ),
  // Both gates are drawn shut. The way to the door leads round the wall.
  ...hallWall.posts.map((x, i) => {
    const pier = hallWall.piers[i] + (i ? 0.31 : -0.31)
    return edge(
      'vinery-hall-gate-' + i,
      toMap('hall', pier, hallWall.z),
      toMap('hall', x, hallWall.z),
      0.1,
      1.1
    )
  }),
]
