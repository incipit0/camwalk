import { region } from '../../geo/region'
import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { nearest, roadWidth, yawOf } from '../streetPlan'
import { localFootway } from './roadSection'
import { masonry, panel, sheet, type Opening, type Point } from '../blocks/botolphMasonry'

// Walls, roofs and joinery shared by the Rank Building, the Gutteridge
// Building and the 1930 chapel around the Wesley House court. Tints are
// matched by eye to daylight photographs of 2017 to 2025.
export const wesleyBrick = 'brick:#ccccc6',
  header = '#5a565d',
  wesleyStone = 'portland:#cfc4af',
  wesleySlate = 'slate:#a9c2bb',
  bronze = 'metal:#3b3230',
  zinc = 'metal:#6d7577',
  lead = 'metal:#8b8f90',
  // Broad flats mirror the sky if they use the metal finish.
  leadFlat = '#63676a',
  oakGrey = '#9c958c',
  oakShade = '#7f746a',
  oakWarm = '#a47a53'

/** A vertical prism with upright faces. Walk the plan so that each face looks outdoors. */
export function prism(
  k: Kit,
  plan: [number, number][],
  low: number,
  high: number,
  finish: string,
  cap = false
) {
  let run = 0
  plan.forEach(([x, z], i) => {
    const [u, v] = plan[(i + 1) % plan.length]
    const w = Math.hypot(u - x, v - z)
    const a: Point = [x, low, z],
      b: Point = [u, low, v],
      c: Point = [u, high, v],
      d: Point = [x, high, z]
    k.tri(a, b, c, finish, [
      [run, low],
      [run + w, low],
      [run + w, high],
    ])
    k.tri(a, c, d, finish, [
      [run, low],
      [run + w, high],
      [run, high],
    ])
    run += w
    if (cap && i > 1) k.tri([...at(plan[0], high)], [...at(plan[i - 1], high)], [...at(plan[i], high)], finish)
  })
}
const at = ([x, z]: [number, number], y: number): Point => [x, y, z]

/** A plane roof face. The first edge follows the slates. The courses climb away from it. */
export function slope(k: Kit, finish: string, ...points: Point[]) {
  const [[x, y, z], [u, , v]] = points
  const w = Math.hypot(u - x, v - z),
    dx = (u - x) / w,
    dz = (v - z) / w
  const uv = ([a, b, c]: Point): [number, number] => {
    const s = (a - x) * dx + (c - z) * dz
    return [s, Math.hypot(a - x - s * dx, b - y, c - z - s * dz)]
  }
  for (let i = 2; i < points.length; i++) {
    let [b, c] = [points[i - 1], points[i]]
    const up = (b[2] - z) * (c[0] - x) - (b[0] - x) * (c[2] - z)
    if (up < 0) [b, c] = [c, b]
    k.tri(points[0], b, c, finish, [uv(points[0]), uv(b), uv(c)])
  }
}

/** Multi-coloured brick. Dark headers sit on the courses of the shared scan. */
export function brickFace(
  k: Kit,
  w: number,
  base: number,
  h: number,
  holes: Opening[] = [],
  lining = wesleyStone
) {
  masonry(k, w, base, h, wesleyBrick, holes, lining)
  const course = 3 / 38
  let seed = Math.round(w * 977) + 31
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let n = Math.ceil((base + 0.2) / course); (n + 1) * course < h; n++) {
    const y = (n + 0.5) * course
    for (let x = -w / 2 + 0.1 + next() * 1.1; x < w / 2 - 0.1; x += 0.5 + next() * 2.9) {
      if (holes.some((o) => Math.abs(x - o.x) < o.w / 2 + 0.07 && y > o.sill - 0.05 && y < o.head + 0.05))
        continue
      panel(k, x, y, 0.004, 0.104, 0.059, header)
    }
  }
}

/** Two casements in a square stone frame, set back in the brickwork. */
export function stoneLight(k: Kit, o: Opening, lights = 2, pane = 'glass:#39434a') {
  const { x, w, sill, head, depth } = o
  const y = (sill + head) / 2,
    h = head - sill
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.085), y, -0.04, 0.17, h, 0.13, wesleyStone)
    k.box(x, y + s * (h / 2 - 0.085), -0.035, w, 0.17, 0.15, wesleyStone)
  }
  const inner = w - 0.34,
    high = h - 0.34,
    z = -depth
  panel(k, x, y, z, inner, high, 'metal:#565d61', 0.9, 0.7)
  const pitch = inner / lights
  for (let i = 0; i < lights; i++)
    panel(k, x + (i + 0.5 - lights / 2) * pitch, y, z + 0.02, pitch - 0.1, high - 0.12, pane, 1, 0.8)
}

/** A flat-fronted oak post. Rain bleaches the face and stains the foot. The reveals stay brown. */
export function oakPost(
  k: Kit,
  x: number,
  w: number,
  low: number,
  high: number,
  back: number,
  front: number,
  cheek = oakWarm
) {
  const l = x - w / 2,
    r = x + w / 2,
    m = Math.min(high, low + 0.55)
  for (const [a, b, s, t] of [
    [low, m, 0.52, 1],
    [m, high, 1, 1],
  ]) {
    sheet(k, [l, a, front], [r, a, front], [r, b, front], [l, b, front], oakGrey, s, t)
    sheet(k, [l, a, back], [l, a, front], [l, b, front], [l, b, back], cheek, s, t)
    sheet(k, [r, a, front], [r, a, back], [r, b, back], [r, b, front], cheek, s, t)
  }
}

// The footway beside Jesus Lane stops at an estimated width. Real flags run
// back to the building line. Tuck this strip just below the public slabs.
const lane = region.roads.filter((f) => f.id === 'w53580498' || f.id === 'w3986774')
export function laneApron(k: Kit, a: Vec2, b: Vec2) {
  if (k.scope === 'building') return
  const yaw = yawOf(a, b),
    nx = Math.sin(yaw),
    nz = Math.cos(yaw)
  const clear = (x: number, z: number) =>
    Math.min(
      ...lane.flatMap((f) =>
        f.points
          .slice(1)
          .map((q, i) => Math.sqrt(nearest(x, z, f.points[i], q)) - roadWidth(f) / 2 - localFootway)
      )
    )
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6)
  const row = Array.from({ length: n + 1 }, (_, i) => {
    const x = a[0] + (i / n) * (b[0] - a[0]),
      z = a[1] + (i / n) * (b[1] - a[1])
    let d = 0
    while (d < 7 && clear(x + d * nx, z + d * nz) > -0.12) d += 0.06
    return [x, z, d < 7 ? d : 0]
  })
  terrain(k, () => {
    for (let i = 1; i <= n; i++) {
      const [x, z, d] = row[i - 1],
        [u, v, e] = row[i]
      if (!d || !e) continue
      const p: Point[] = [
        [x, -0.041, z],
        [x + d * nx, -0.041, z + d * nz],
        [u + e * nx, -0.041, v + e * nz],
        [u, -0.041, v],
      ]
      k.tri(p[0], p[1], p[2], 'pavement:#cbc5b9')
      k.tri(p[0], p[2], p[3], 'pavement:#cbc5b9')
    }
  })
}
