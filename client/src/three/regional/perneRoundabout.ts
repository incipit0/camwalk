import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'
import { bush, evergreen, laurel } from './newnhamPlanting'

// Island of the Perne Road roundabout: a slope of white blocks with black
// chevrons round a bed of clipped shrubs, and a yellow sign facing each road.
// https://www.geograph.org.uk/photo/591253 (22 October 2007)
// https://www.geograph.org.uk/photo/7781379 (25 May 2024)
// https://www.geograph.org.uk/photo/7371899 (31 December 2022)
// Radius and rise follow the 2022 survey. The number of chevrons and the place
// of each shrub are estimates. Sponsors' boards change and are left out. The
// small tree with pale stems in the bed comes from the map, which makes it too big.
export const centre: Vec2 = [2399.95, 1910.45]
export const radius = 6.45
const kerb = 0.15,
  bed = 4.3,
  foot = 0.12,
  top = 0.64
const chevrons = 22,
  rows = 9
const block = 'paintedStock:#bdb9ae',
  black = 'paintedStock:#424346',
  joint = '#8f8b80'

type V = [number, number, number]
// Turns run clockwise from north like the traffic.
const at = (turn: number, r: number, y: number): V => [r * Math.sin(turn), y, -r * Math.cos(turn)]
const slope = (f: number): [r: number, y: number] => [
  radius - kerb + f * (bed - radius + kerb),
  foot + f * (top - foot),
]

function apron(k: Kit) {
  const n = 72,
    step = (2 * Math.PI) / n
  const run = Math.hypot(radius - kerb - bed, top - foot)
  const quad = (a: V, b: V, c: V, d: V, tint: string, uv?: Vec2[]) => {
    k.tri(a, b, c, tint, uv && [uv[0], uv[1], uv[2]])
    k.tri(a, c, d, tint, uv && [uv[0], uv[2], uv[3]])
  }
  const [r0, y0] = slope(0),
    [r1, y1] = slope(1)
  for (let i = 0; i < n; i++) {
    // Seen from the road the turn grows to the left.
    const [a, b] = [(i + 1) * step, i * step]
    quad(at(a, radius, -0.25), at(b, radius, -0.25), at(b, radius, foot), at(a, radius, foot), '#a29d92')
    quad(at(a, radius, foot), at(b, radius, foot), at(b, r0, foot), at(a, r0, foot), '#b5b0a4')
    const u = -i * step * 5.4,
      w = u - step * 5.4
    quad(at(a, r0, y0), at(b, r0, y0), at(b, r1, y1), at(a, r1, y1), block, [
      [w, 0],
      [u, 0],
      [u, run],
      [w, run],
    ])
    k.tri(at(a, r1, y1), at(b, r1, y1), [0, top + 0.2, 0], 'grass:#66724c')
  }
  // Joints between the courses, broken from one course to the next.
  for (let j = 1; j < rows; j++) {
    const [r, y] = slope(j / rows)
    const [ra, ya] = slope(j / rows + 0.013)
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i + 1) * step, i * step]
      quad(at(a, r, y + 0.007), at(b, r, y + 0.007), at(b, ra, ya + 0.007), at(a, ra, ya + 0.007), joint)
    }
  }
  const stones = 88
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < stones; i++) {
      const b = ((i + (j % 2) / 2) * 2 * Math.PI) / stones
      const [ra, ya] = slope(j / rows),
        [rb, yb] = slope((j + 1) / rows)
      const [p, q] = [0.022 / ra, 0.022 / rb]
      quad(
        at(b + p, ra, ya + 0.006),
        at(b, ra, ya + 0.006),
        at(b, rb, yb + 0.006),
        at(b + q, rb, yb + 0.006),
        joint
      )
    }
  // Each chevron steps from course to course and points along the traffic.
  const wide = 0.42
  for (let i = 0; i < chevrons; i++)
    for (let j = 0; j < rows; j++) {
      const lead = 0.62 * (1 - Math.abs(j - (rows - 1) / 2) / ((rows - 1) / 2))
      const [ra, ya] = slope(j / rows),
        [rb, yb] = slope((j + 1) / rows)
      const mid = (i * 2 * Math.PI) / chevrons
      const [a, b] = [mid + (lead + wide) / 5.4, mid + lead / 5.4]
      const [s, t] = [(j * run) / rows, ((j + 1) * run) / rows]
      quad(at(a, ra, ya + 0.014), at(b, ra, ya + 0.014), at(b, rb, yb + 0.014), at(a, rb, yb + 0.014), black, [
        [0, s],
        [wide, s],
        [wide, t],
        [0, t],
      ])
    }
}

// Turn in degrees, distance from the middle, width, height and kind.
type Shrub = [turn: number, out: number, w: number, h: number, kind: 'gold' | 'dark' | 'green' | 'low']
const shrubs: Shrub[] = [
  [2, 2.9, 2.2, 1.75, 'green'],
  [32, 3.1, 2.1, 1.8, 'gold'],
  [62, 3.2, 2, 1.5, 'low'],
  [90, 2.9, 2.2, 1.7, 'green'],
  [121, 3.1, 2.1, 1.85, 'gold'],
  [152, 3, 2.1, 1.7, 'dark'],
  [181, 3.2, 1.9, 1.5, 'low'],
  [210, 3, 2.1, 1.8, 'green'],
  [241, 3.1, 2.1, 1.8, 'gold'],
  [272, 3.1, 2, 1.55, 'low'],
  [301, 2.9, 2.2, 1.75, 'dark'],
  [331, 3.1, 2.1, 1.85, 'gold'],
  [45, 1.4, 2.4, 2.1, 'dark'],
  [165, 1.3, 2.4, 2, 'green'],
  [285, 1.4, 2.4, 2.1, 'dark'],
]
const kinds = {
  gold: { tints: ['#d6d389', '#c2c678', '#e4dea0'], core: 'grass:#97a05a' },
  dark: { tints: evergreen, core: 'grass:#4c5f3c' },
  green: { tints: laurel, core: 'grass:#5f7a45' },
  low: { tints: ['#a08a7c', '#8c7a72', '#97a07a'], core: 'grass:#5d5a48' },
}

/** Yellow plate facing south, with a white arrow down to the left. */
function keepLeft(k: Kit) {
  k.box(0, 0.09, 0, 0.3, 0.2, 0.22, '#2f3032')
  k.box(0, 0.64, 0, 0.44, 0.92, 0.17, '#f0b81c')
  k.box(0, 1.13, 0, 0.34, 0.07, 0.15, '#f0b81c')
  k.cyl(0, 0.76, 0.09, 0.19, 0.19, 0.02, '#1f55a5', 16, Math.PI / 2)
  k.box(0, 0.76, 0.103, 0.035, 0.24, 0.012, '#f3f3ef', 0, 0, -Math.PI / 4)
  k.box(-0.085, 0.725, 0.103, 0.032, 0.12, 0.012, '#f3f3ef')
  k.box(-0.04, 0.68, 0.103, 0.12, 0.032, 0.012, '#f3f3ef')
}

function sign(k: Kit, turn: number) {
  const [x, , z] = at(turn, 3.95, 0)
  // The kit turns anticlockwise, from south.
  k.at(x, top, z, Math.PI - turn, () => keepLeft(k))
}
/** Towards Perne Road, both ends of Cherry Hinton Road and Mowbray Road. */
const roads: Vec2[] = [
  [2401.6, 1900.4],
  [2410, 1912.6],
  [2397.2, 1920.4],
  [2389.7, 1910],
]

export function perneRoundabout(k: Kit) {
  const [cx, cz] = centre
  const r = rng(591)
  rigid(k, k.ground(cx, cz), () =>
    k.at(cx, 0, cz, 0, () => {
      apron(k)
      for (const [x, z] of roads) sign(k, Math.atan2(x - cx, cz - z))
    })
  )
  for (const [turn, out, w, h, kind] of shrubs) {
    const [x, , z] = at((turn * Math.PI) / 180, out, 0)
    const { tints, core } = kinds[kind]
    bush(k, r, cx + x, cz + z, w, h, tints, core)
  }
}

// Kerbed islands between the two directions of each road, with a sign at both
// ends. Those on Cherry Hinton Road leave a flush gap where the map has the
// crossing. The other two are paved and have none. Lengths and widths are
// estimated from the photographs.
// https://www.geograph.org.uk/photo/4942413 (19 February 2016, west)
// https://www.geograph.org.uk/photo/7371899 (31 December 2022, east)
// https://www.geograph.org.uk/photo/7694202 (23 January 2024, Perne Road)
// https://www.geograph.org.uk/photo/5244432 (1 October 2016, Mowbray Road)
type Splitter = {
  /** Middle of the end by the roundabout, and of the end facing traffic. */
  near: Vec2
  far: Vec2
  wide: number
  /** Metres from the near end to the flush gap, and its length. */
  gap?: [from: number, long: number]
  paved: string
}
const tarmac = 'asphalt:#8b8782',
  brick = 'flags:#a3968a'
export const splitters: Splitter[] = [
  { near: [2385.95, 1909.07], far: [2379.65, 1907.52], wide: 1.3, gap: [1.7, 1.8], paved: tarmac },
  { near: [2416.7, 1915.1], far: [2425.2, 1917.95], wide: 1.7, gap: [3.6, 2], paved: tarmac },
  { near: [2402.55, 1896.1], far: [2403.67, 1891.2], wide: 1.6, paved: brick },
  { near: [2395.45, 1926.1], far: [2393.6, 1932.1], wide: 1.5, paved: brick },
]

export function splitterIslands(k: Kit) {
  for (const { near, far, wide, gap, paved } of splitters) {
    const long = Math.hypot(far[0] - near[0], far[1] - near[1])
    const [x, z] = [(near[0] + far[0]) / 2, (near[1] + far[1]) / 2]
    const outline = (from: number, to: number, inset: number): Vec2[] => {
      const [a, b, w] = [from + inset, to - inset, wide / 2 - inset]
      // Free ends are narrow. Ends at the gap are square.
      const [c, d] = [from > 0 ? 0.06 : 0.42, to < long ? 0.06 : 0.42]
      return [
        [a, c - w],
        [a, w - c],
        [a + c, w],
        [b - d, w],
        [b, w - d],
        [b, d - w],
        [b - d, -w],
        [a + c, -w],
      ]
    }
    const parts = gap
      ? [
          [0, gap[0]],
          [gap[0] + gap[1], long],
        ]
      : [[0, long]]
    rigid(k, k.ground(x, z), () =>
      k.at(near[0], 0, near[1], Math.atan2(near[1] - far[1], far[0] - near[0]), () => {
        for (const [from, to] of parts) {
          const edge = outline(from, to, 0),
            inner = outline(from, to, 0.13)
          edge.forEach(([x0, z0], i) => {
            const j = (i + 1) % edge.length
            const [x1, z1] = edge[j]
            const [low, high]: V[] = [
              [x0, -0.25, z0],
              [x1, foot, z1],
            ]
            k.tri(low, [x1, -0.25, z1], high, '#a29d92')
            k.tri(low, high, [x0, foot, z0], '#a29d92')
            const [p, q]: V[] = [
              [inner[i][0], foot, inner[i][1]],
              [inner[j][0], foot, inner[j][1]],
            ]
            k.tri([x0, foot, z0], high, q, '#b5b0a4')
            k.tri([x0, foot, z0], q, p, '#b5b0a4')
          })
          k.convexGround(inner, foot + 0.002, paved)
        }
        if (gap) {
          const [a, b, w] = [gap[0], gap[0] + gap[1], wide / 2]
          const patch: Vec2[] = [
            [a, -w],
            [a, w],
            [b, w],
            [b, -w],
          ]
          k.convexGround(patch, 0.012, 'flags:#b8ae9b')
        }
        for (const [s, yaw] of [
          [0.75, -Math.PI / 2],
          [long - 0.75, Math.PI / 2],
        ])
          k.at(s, foot, 0, yaw, () => keepLeft(k))
      })
    )
  }
}
