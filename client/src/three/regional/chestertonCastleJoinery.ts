import type { Kit } from '../kit'

// The four Chesterton Road and Castle Street frontages use painted relief,
// glazing bars and shallow rebates. Draw only exposed faces, in wall space
// with the original metre grain for any textured material.
export type Point = [number, number, number]

export function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

export function panel(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string, angle = 0) {
  const dx = (w / 2) * Math.cos(angle),
    dy = (w / 2) * Math.sin(angle),
    u = (-h / 2) * Math.sin(angle),
    v = (h / 2) * Math.cos(angle)
  quad(
    k,
    [x - dx - u, y - dy - v, z],
    [x + dx - u, y + dy - v, z],
    [x + dx + u, y + dy + v, z],
    [x - dx + u, y - dy + v, z],
    tint
  )
}

// A mitred, splayed return from the outer to the inner rectangle. An inset
// of zero gives straight jambs. Positive depth makes a raised moulding.
export function bevel(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  inset: number,
  depth: number,
  tint: string
) {
  const outline = (dx: number, dy: number, front: number): Point[] => [
    [x - dx, y - dy, front],
    [x + dx, y - dy, front],
    [x + dx, y + dy, front],
    [x - dx, y + dy, front],
  ]
  const a = outline(w / 2, h / 2, z),
    b = outline(w / 2 - inset, h / 2 - inset, z + depth)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    quad(k, a[i], a[j], b[j], b[i], tint)
  }
}

// A lintel cap, half-round fanlight, or oval plaque. A second radius forms
// the return of an arched recess, with no coincident face at the centre.
export function round(
  k: Kit,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  tint: string,
  from = 0,
  to = 2 * Math.PI,
  segments = 18,
  inner = 0,
  depth = 0
) {
  const point = (i: number, scale: number, d: number): Point => {
    const angle = from + ((to - from) * i) / segments
    return [x + scale * rx * Math.cos(angle), y + scale * ry * Math.sin(angle), z + d]
  }
  for (let i = 0; i < segments; i++) {
    const a = point(i, 1, 0),
      b = point(i + 1, 1, 0)
    if (inner) quad(k, a, b, point(i + 1, inner, depth), point(i, inner, depth), tint)
    else k.tri(a, b, [x, y, z + depth], tint)
  }
}

// Fine-scale painted masonry on public walls. The size of the courses is
// independent of the box underneath, including the narrow party returns.
export function courses(
  k: Kit,
  a: number,
  b: number,
  y: number,
  top: number,
  z: number,
  tint: string,
  size = 5.421
) {
  const l: Point = [a, y, z],
    r: Point = [b, y, z],
    high: Point = [b, top, z],
    end: Point = [a, top, z],
    nx = (b - a) * size,
    ny = (top - y) * size
  k.tri(l, r, high, tint, [
    [0, 0],
    [nx, 0],
    [nx, ny],
  ])
  k.tri(l, high, end, tint, [
    [0, 0],
    [nx, ny],
    [0, ny],
  ])
}
