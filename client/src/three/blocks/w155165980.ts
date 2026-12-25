import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { column, concrete, edge, felt, frame, wall, weathered, type Part } from '../regional/newHallRanges'
import { sheet, type P3 } from '../regional/placeParts'
import { glass, hole, level, quad } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Porters' Lodge of Murray Edwards College, by Austin-Smith:Lord, opened in
// June 1995. Plan from OpenStreetMap. Roof, cone and lantern heights:
// Environment Agency 1 m lidar. Fascia, columns, glass front, side windows and
// the seams of the cone: Kim Fyson, 12 July 2013,
//   https://www.geograph.org.uk/photo/4029059
// Vysotsky, 23 July 2014,
//   https://commons.wikimedia.org/wiki/File:Dome_of_Murray_Edwards_College,_Cambridge.jpg
// and Paul Harrop, 26 April 2015, https://www.geograph.org.uk/photo/4448797
// The real floor is five steps above the forecourt. The walk is level there, so
// the glass is taller here. The side towards the cycle yard is estimated.
const top = 4.65,
  soffit = 3.6,
  gutter = 'metal:#8fa09b',
  seams = 'metal:#8d979c'
const [cx, cz] = [-577.2, -1134.7]
/** A point by its bearing in degrees, from east through south, and its distance from the middle. */
const at = (turn: number, r: number, [x, z]: Vec2 = [cx, cz]): Vec2 => {
  const a = (turn * Math.PI) / 180
  return [x + r * Math.cos(a), z + r * Math.sin(a)]
}
const from = 43.2,
  to = -65.8
const rim = (turn: number) => 8.8 + 0.006 * Math.max(0, turn - 25)

/** Upright faces round part of a circle, seen from outside, or from inside when `inner`. */
function arc(
  k: Kit,
  [a, b]: Vec2,
  r: number | ((turn: number) => number),
  y: number,
  Y: number,
  finish: string,
  { inner = false, centre = undefined as Vec2 | undefined, step = 5, R = r } = {}
) {
  const n = Math.ceil(Math.abs(a - b) / step),
    out = (f: typeof r, turn: number) => (typeof f === 'number' ? f : f(turn))
  let run = 0
  for (let i = 0; i < n; i++) {
    const [s, t] = [i, i + 1].map((j) => a + ((b - a) * j) / n)
    const [p, q, P, Q] = [
      at(s, out(r, s), centre),
      at(t, out(r, t), centre),
      at(s, out(R, s), centre),
      at(t, out(R, t), centre),
    ]
    const next = run + Math.hypot(q[0] - p[0], q[1] - p[1])
    const ring: P3[] = [
        [p[0], y, p[1]],
        [q[0], y, q[1]],
        [Q[0], Y, Q[1]],
        [P[0], Y, P[1]],
      ],
      rise = Math.hypot(Y - y, Math.hypot(P[0] - p[0], P[1] - p[1])),
      uv: Vec2[] = [
        [run, y],
        [next, y],
        [next, y + rise],
        [run, y + rise],
      ]
    for (const f of [
      [0, 1, 2],
      [0, 2, 3],
    ]) {
      const [u, v, w] = inner ? [f[0], f[2], f[1]] : f
      k.tri(ring[u], ring[v], ring[w], finish, [uv[u], uv[v], uv[w]])
    }
    run = next
  }
}
const turns = (a: number, b: number, step = 5) => {
  const n = Math.ceil(Math.abs(b - a) / step)
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
}

/** A window of three panes below two top lights, on a ledge with block ends. */
const triple = (x: number, y = 1.72): Part => {
  const h = hole(x, 1.9, y, 1.5)
  return {
    hole: h,
    paint(k) {
      glass(k, h, -0.17, { frame, lights: 2, bars: [0.72], bar: 0.08 })
      k.box(x, y - 0.08, 0.05, 2.2, 0.12, 0.26, weathered)
      for (const s of [-1, 1]) k.box(x + s * 1.18, y - 0.06, 0.08, 0.3, 0.2, 0.3, weathered)
    },
  }
}
const slot = (x: number): Part => {
  const h = hole(x, 0.5, 0.55, 2.85)
  return { hole: h, paint: (k) => glass(k, h, -0.17, { frame, bars: [0.3, 0.76], bar: 0.07 }) }
}

/** Doors with a frame, `leaves` wide. */
function doors(k: Kit, x: number, y: number, w: number, h: number, leaves: number) {
  k.box(x, y + h / 2, 0.02, w + 0.12, h, 0.08, frame)
  for (let i = 0; i < leaves; i++) {
    const c = x + ((i + 0.5) / leaves - 0.5) * w
    k.box(c, y + h / 2, 0.05, w / leaves - 0.08, h - 0.12, 0.05, 'glass:#4a585c')
    const s = i || leaves === 1 ? -1 : 1
    k.rod(
      c + s * (w / leaves / 2 - 0.14),
      y + 0.7,
      0.13,
      c + s * (w / leaves / 2 - 0.14),
      y + 1.75,
      0.13,
      0.018,
      'metal:#c3c6c4',
      6
    )
  }
}

function drum(k: Kit) {
  // Fascia, with its joints, coping and underside
  arc(k, [from, to], rim, soffit, top, weathered)
  arc(k, [from, to], (t) => rim(t) - 0.28, 4.4, top, concrete, { inner: true })
  for (const t of [21.5, 0.8, -20, -40.7]) {
    const [x, z] = at(t, rim(t))
    k.box(x, (soffit + top) / 2, z, 0.02, top - soffit, 0.02, 'matte:#6f6b61', 0, (-t * Math.PI) / 180)
  }
  const ring = turns(from, to)
  ring.slice(1).forEach((b, i) => {
    const a = ring[i]
    level(k, [at(a, rim(a)), at(b, rim(b)), at(b, rim(b) - 0.28), at(a, rim(a) - 0.28)], top, concrete)
    if (a > -45) level(k, [at(a, rim(a)), at(b, rim(b)), at(b, 4.3), at(a, 4.3)], soffit, 'matte:#d9d6cb', true)
  })
  for (const t of [0.8, -20.2]) {
    const [x, z] = at(t, 8.6)
    k.box(x, soffit / 2 - 0.15, z, 0.3, soffit + 0.3, 0.3, 'plaster:#e0e5e8', 0, (-t * Math.PI) / 180)
  }

  // The glass front, set back below the fascia, and the room behind it
  const [a, b] = [30, -25],
    r = 7.2,
    panes = 8
  const posts = turns(a, b, (a - b) / panes)
  const doorway = 5
  posts.slice(1).forEach((t, i) => {
    edge(k, at(posts[i], r), at(t, r), (w) => {
      if (i === doorway) {
        doors(k, w / 2, -0.05, w - 0.1, 2.5, 2)
        quad(k, 0, w, 2.5, soffit, 0, 'plateGlass:#a1b7be')
      } else quad(k, 0, w, -0.05, soffit, 0, 'plateGlass:#a1b7be')
      k.box(0, soffit / 2, 0, 0.07, soffit, 0.09, frame)
      for (const y of [0.06, 2.55, soffit - 0.05]) k.box(w / 2, y, 0, w, 0.08, 0.08, frame)
    })
  })
  const [px, pz] = at(b, r)
  k.box(px, soffit / 2, pz, 0.09, soffit, 0.09, frame, 0, (-b * Math.PI) / 180)
  arc(k, [62, -58], 4.3, -0.1, soffit, 'matte:#a9a294', { step: 12 })
  for (const [a, b] of [
    [at(from, 8.6), at(62, 4.3)],
    [at(-58, 4.3), at(-40.7, 8.4)],
  ])
    edge(k, a, b, (w) => quad(k, 0, w, -0.1, soffit, 0, 'matte:#b3ac9e'))
  // Notice boards and the counter of the lodge
  arc(k, [22, 4], 6.3, 0.05, 1.75, 'matte:#6f9fc0', { step: 6 })
  arc(k, [-26, -48], 5.6, -0.05, 1.1, 'matte:#8a6a4c', { step: 8 })
  arc(k, [-26, -48], 5.6, 1.1, 1.16, 'matte:#d9d4c6', { step: 8, R: 5 })

  // Brick at each side of the glass, with tall narrow windows
  edge(k, at(from, 8.7), at(a, r), (w) => wall(k, [0, w], [-0.45, soffit], [slot(w * 0.42)]))
  edge(k, at(b, r), at(-40.7, 8.5), (w) => wall(k, [0, w], [-0.16, soffit], [slot(w * 0.3), slot(w * 0.72)]))
  for (const [t, d] of [
    [from, 8.72],
    [-40.7, 8.58],
  ]) {
    const [x, z] = at(t, d)
    k.box(x, soffit / 2 - 0.2, z, 0.34, soffit + 0.4, 0.34, concrete, 0, (-t * Math.PI) / 180)
  }

  // Seamed cone, from its gutter to the lantern
  const centre: Vec2 = [-576, -1134],
    whole: Vec2 = [360, 0]
  arc(k, whole, 6.25, 4.38, 4.95, gutter, { centre, step: 9 })
  arc(k, whole, 6.25, 4.95, 5.12, gutter, { centre, step: 9, R: 6.05 })
  arc(k, whole, 6.05, 5.12, 6.95, seams, { centre, step: 7.5, R: 1.85 })
  for (let i = 0; i < 24; i++) {
    const [p, q] = [at(i * 15, 6.02, centre), at(i * 15, 1.86, centre)]
    k.rod(p[0], 5.15, p[1], q[0], 6.98, q[1], 0.035, 'metal:#7c878d', 4)
  }
  arc(k, whole, 1.85, 6.95, 7.36, 'glass:#5b6f7a', { centre, step: 15 })
  for (let i = 0; i < 24; i++) {
    const [x, z] = at(i * 15, 1.86, centre)
    k.box(x, 7.15, z, 0.05, 0.42, 0.05, seams, 0, (-i * 15 * Math.PI) / 180)
  }
  k.cyl(centre[0], 7.4, centre[1], 1.95, 1.95, 0.1, seams, 24)
}

const model: BuildingDetail = {
  id: 'w155165980',
  name: 'Murray Edwards College Porters’ Lodge',
  aliases: ['New Hall Porters’ Lodge'],
  view: [-557.5, -1133.5, -569, -1135.2, 3],
  wall: weathered,
  eaves: top,
  roofRise: 0,
  mass(k, { points: p }) {
    if (p.length !== 15) return false
    const foot = (y: number) => (k.scope === 'building' ? -0.12 : y)
    drum(k)
    const face = (i: number, base: number, parts: (w: number) => Part[], low = soffit) =>
      edge(k, p[i], p[(i + 1) % 15], (w) => {
        if (parts(w).length || base < 3) wall(k, [0, w], [foot(base), low], parts(w))
        k.box(w / 2, (low + top) / 2, -0.1, w + 0.12, top - low, 0.36, weathered)
      })
    // The wing towards Buckingham Road. Its lower floor is below the ground here.
    face(0, -0.63, () => [3.4, 7.6, 11.8, 16, 20.2, 24.4].map((x) => triple(x)))
    face(1, -0.68, () => [triple(3.2), slot(5.9), slot(6.8)])
    face(2, -0.61, () => [triple(2.6), slot(7.6), slot(8.6), triple(11), slot(13.3), slot(14.2)])
    // Short end beside the kitchen
    face(14, -0.63, () => [])
    edge(k, p[2], p[3], () => {
      doors(k, 5.46, k.scope === 'building' ? 0 : -0.36, 1, 2.3, 1)
      k.box(5.46, 2.25, 0.4, 1.7, 0.1, 0.9, concrete)
    })
    // North side of the drum, beside the forecourt range, and the light well
    edge(k, p[8], p[9], (w) => wall(k, [0, w], [foot(-0.16), soffit], []))
    edge(k, p[9], p[10], (w) => wall(k, [0, w], [foot(-0.16), top], []))
    edge(k, p[10], p[11], (w) => quad(k, 0, w, 3.3, top, 0, concrete))
    face(11, -0.16, (w) => [column(w / 2, 1.5, [[1.1, 2.9]], { lights: 2 })])
    face(12, -0.16, () => [])

    const outline = [p[0], p[1], p[2], ...turns(from, to).map((t) => at(t, rim(t) - 0.2)), ...p.slice(10)]
    level(k, outline, 4.4, felt)
    // Two roof lights over the wing
    edge(k, p[0], p[1], () => {
      for (const x of [13, 21]) {
        k.box(x, 4.55, -4.2, 2.4, 0.34, 1.2, 'metal:#a3a7a6')
        sheet(
          k,
          [
            [x - 1.1, 4.735, -3.7],
            [x + 1.1, 4.735, -3.7],
            [x + 1.1, 4.735, -4.7],
            [x - 1.1, 4.735, -4.7],
          ],
          'glass:#7f929a'
        )
      }
    })
    return true
  },
}
export default model
