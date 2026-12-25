import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  downpipe,
  edge,
  iron,
  opening,
  outset,
  panel,
  pitch,
  sheet,
  type Opening,
  type Point,
} from './magdaleneVillage'

// Buckingham Court, by David Roberts and Geoffrey Clarke, 1968-70. Plain
// red brick below, with balconies cut into the corners under a deep pale
// soffit. These parts serve the ranges on both sides of the court.
// https://cambridge2000.com/cambridge2000/html/0008/P8092011.html
// https://commons.wikimedia.org/wiki/File:Magdalene_Cambridge_Buckingham_Court.jpg
export const brick = 'brick:#c6a69c',
  engineering = 'brick:#8b8384',
  soffit = '#cdc6b6',
  slate = 'slate:#7f8486',
  concrete = 'stone:#c5beb2',
  band = '#8e959b',
  frame = '#d9d3c4',
  glass = 'glass:#3d484e'

/** A low hipped roof. Its soffit is level from the gutter to the brick. */
export function hood(k: Kit, corners: Vec2[], eaves: number, ridge: number, over = 0.9, hip = 0.5) {
  const out = outset(corners, [over, over, over, over])
  const mid = (p: Vec2, q: Vec2): Vec2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  const l = mid(out[0], out[3]),
    r = mid(out[1], out[2]),
    span = Math.hypot(out[0][0] - out[3][0], out[0][1] - out[3][1]),
    length = Math.hypot(l[0] - r[0], l[1] - r[1]),
    t = (span * hip) / length
  const at = ([x, z]: Vec2, y: number): Point => [x, y, z]
  const L = at([l[0] + t * (r[0] - l[0]), l[1] + t * (r[1] - l[1])], ridge),
    R = at([r[0] + t * (l[0] - r[0]), r[1] + t * (l[1] - r[1])], ridge)
  const [a, b, c, d] = out.map((p) => at(p, eaves + 0.1))
  for (const face of [
    [a, b, R, L],
    [c, d, L, R],
    [d, a, L],
    [b, c, R],
  ])
    pitch(k, face, slate)
  for (const [p, q] of [
    [L, R],
    [a, L],
    [d, L],
    [b, R],
    [c, R],
  ])
    edge(k, p, q, 0.07, 'slate:#6b7073')
  out.forEach((p, i) => {
    const q = out[(i + 1) % 4],
      u = corners[(i + 1) % 4],
      v = corners[i]
    sheet(k, at(p, eaves), at(v, eaves), at(u, eaves), at(q, eaves), soffit, 0.95, 0.72)
    sheet(k, at(p, eaves), at(q, eaves), at(q, eaves + 0.12), at(p, eaves + 0.12), '#2a2c2e')
    edge(k, at(p, eaves + 0.08), at(q, eaves + 0.08), 0.06, iron)
  })
}

// A deep brick return. Its courses follow the wall instead of stretching.
function cheek(k: Kit, x: number, z: number, lo: number, hi: number, s: number) {
  const q: Point[] = [
    [x, lo, 0],
    [x, hi, 0],
    [x, hi, z],
    [x, lo, z],
  ]
  if (s < 0) q.reverse()
  const uv = ([, y, d]: Point): Vec2 => [d, y]
  for (const t of [
    [q[0], q[1], q[2]],
    [q[0], q[2], q[3]],
  ])
    k.tri(t[0], t[1], t[2], brick, t.map(uv), k.scope === 'district' ? [0.72, 0.72, 0.72] : undefined)
}

// The glazed inner wall of a balcony. Its floor stands behind the parapet.
export function balcony(k: Kit, o: Opening, floor: number) {
  const { x, w, sill, head, depth } = o
  panel(k, x, (floor + head) / 2, -depth + 0.02, w, head - floor, glass, 0.9, 0.6)
  sheet(
    k,
    [x + w / 2, floor, -0.22],
    [x - w / 2, floor, -0.22],
    [x - w / 2, sill, -0.22],
    [x + w / 2, sill, -0.22],
    brick,
    0.7
  )
  sheet(
    k,
    [x - w / 2, floor, 0],
    [x + w / 2, floor, 0],
    [x + w / 2, floor, -depth],
    [x - w / 2, floor, -depth],
    '#8b857b'
  )
  for (const s of [-1, 1]) cheek(k, x + s * (w / 2 - 0.004), -depth, floor, head, s)
  for (const u of [-w / 2 + 0.04, 0, w / 2 - 0.04])
    k.box(x + u, (floor + head) / 2, -depth + 0.06, 0.07, head - floor, 0.08, frame)
  k.box(x, head - 0.05, -depth + 0.06, w, 0.1, 0.08, frame)
  k.box(x, floor + 0.9, -depth + 0.05, w, 0.05, 0.06, frame)
  k.box(x, sill + 0.03, -0.09, w + 0.02, 0.07, 0.26, concrete)
  k.box(x, sill - 0.56, 0.015, w + 0.06, 0.07, 0.03, band)
}

/**
 * A balcony that opens at the left corner of this wall and the right corner
 * of the next. Local coordinates belong to this wall, with the room behind.
 */
export function cornerBalcony(k: Kit, w: number, long: number, short: number, sill: number, head: number) {
  const l = -w / 2,
    r = l + long,
    z = -short,
    floor = sill - 0.95
  const board = '#cfc8b8'
  // The room beyond is glazed along the back and closed by brick at the side.
  sheet(k, [l, floor, z], [r, floor, z], [r, head, z], [l, head, z], glass, 0.95, 0.6)
  cheek(k, r, z, floor, head, 1)
  sheet(k, [l, floor, 0], [r, floor, 0], [r, floor, z], [l, floor, z], '#8b857b')
  for (const u of [l + 0.04, (l + r) / 2, r - 0.04])
    k.box(u, (floor + head) / 2, z + 0.04, 0.08, head - floor, 0.08, frame)
  k.box((l + r) / 2, head - 0.07, z + 0.04, long, 0.14, 0.08, frame)
  // Two parapets meet below a dark post.
  sheet(k, [r, floor, -0.22], [l, floor, -0.22], [l, sill, -0.22], [r, sill, -0.22], brick, 0.7)
  k.box((l + r) / 2, sill + 0.035, -0.1, long + 0.02, 0.08, 0.27, concrete)
  k.box(l + 0.1, sill + 0.035, z / 2, 0.27, 0.08, short, concrete)
  k.box((l + r) / 2, sill - 0.6, 0.015, long, 0.08, 0.03, band)
  k.box(l + 0.13, (sill + head) / 2, -0.13, 0.09, head - sill, 0.09, '#26282a')
  k.box((l + r) / 2, head - 0.04, z / 2, long, 0.05, short, board)
}

// Cast vents, a darker foot and one soldier course break up the brick.
export function dress(
  k: Kit,
  w: number,
  base: number,
  grade: (x: number) => number,
  course: number,
  vents: number[]
) {
  k.box(0, course, 0.008, w, 0.075, 0.016, 'brick:#b18e85')
  for (const u of vents) {
    const x = u - w / 2,
      y = grade(x) + 0.55
    k.box(x, y, 0.004, 0.24, 0.24, 0.012, '#1f1e1e')
    k.box(x, y + 0.14, 0.012, 0.3, 0.04, 0.03, concrete)
  }
}

/** Low strip windows directly below the soffit. */
export function clerestory(k: Kit, o: Opening, lights: number) {
  const { x, w, sill, head, depth } = o
  panel(k, x, (sill + head) / 2, -depth, w, head - sill, glass, 0.9, 0.7)
  for (let i = 0; i <= lights; i++)
    k.box(
      x + (i / lights - 0.5) * (w - 0.06),
      (sill + head) / 2,
      -depth + 0.04,
      0.055,
      head - sill,
      0.08,
      frame
    )
  for (const y of [sill + 0.03, head - 0.03]) k.box(x, y, -depth + 0.04, w, 0.06, 0.08, frame)
  k.box(x, sill - 0.03, 0.02, w + 0.04, 0.06, 0.16, concrete)
}

export function glazedDoor(k: Kit, o: Opening, base: number, grade: (x: number) => number) {
  const step = Math.max(0.04, grade(o.x)) + 0.05,
    h = o.head - step,
    z = -o.depth + 0.04
  if (o.depth > 0.3) for (const s of [-1, 1]) cheek(k, o.x + s * (o.w / 2 - 0.004), -o.depth, step, o.head, s)
  panel(k, o.x, step + h / 2, -o.depth, o.w, h, glass, 0.9, 0.6)
  for (const s of [-1, 1]) k.box(o.x + s * (o.w / 2 - 0.04), step + h / 2, z, 0.08, h, 0.08, '#3a332d')
  for (const y of [step + 0.1, step + 1.02, o.head - 0.05])
    k.box(o.x, y, z, o.w, y < step + 0.5 ? 0.2 : 0.09, 0.07, '#3a332d')
  k.box(o.x + o.w * 0.3, step + 1.05, z + 0.06, 0.03, 0.3, 0.04, '#b0aca2')
  k.box(o.x, (step + base) / 2, -o.depth / 2 + 0.12, o.w + 0.02, step - base, o.depth + 0.5, concrete)
}

export { downpipe, opening }
