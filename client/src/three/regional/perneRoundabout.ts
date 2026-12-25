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

function sign(k: Kit, turn: number) {
  const [x, , z] = at(turn, 3.95, 0)
  // The kit turns anticlockwise, from south.
  k.at(x, top, z, Math.PI - turn, () => {
    k.box(0, 0.09, 0, 0.3, 0.2, 0.22, '#2f3032')
    k.box(0, 0.64, 0, 0.44, 0.92, 0.17, '#f0b81c')
    k.box(0, 1.13, 0, 0.34, 0.07, 0.15, '#f0b81c')
    k.cyl(0, 0.76, 0.09, 0.19, 0.19, 0.02, '#1f55a5', 16, Math.PI / 2)
    // Arrow down to the left.
    k.box(0, 0.76, 0.103, 0.035, 0.24, 0.012, '#f3f3ef', 0, 0, -Math.PI / 4)
    k.box(-0.085, 0.725, 0.103, 0.032, 0.12, 0.012, '#f3f3ef')
    k.box(-0.04, 0.68, 0.103, 0.12, 0.032, 0.012, '#f3f3ef')
  })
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
