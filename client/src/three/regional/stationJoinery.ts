import type { Kit } from '../kit'

type Point = [number, number, number]

export const gault = 'stock:#fffbe2'
export const stone = 'portland:#c3b295'
export const paint = '#eee9de'
export const slate = 'slate:#626772'
export const platformWhite = 'portland:#fcf8f0'

// Keep the hundreds of glazing bars and inlaid panels on the station in
// the existing colour batches. Only the visible faces need geometry.
export function panel(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  const a: Point = [l, b, z],
    c: Point = [r, t, z]
  k.tri(a, [r, b, z], c, tint)
  k.tri(a, c, [l, t, z], tint)
}

export function horizontal(k: Kit, x: number, y: number, z: number, w: number, d: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = z - d / 2,
    t = z + d / 2
  const a: Point = [l, y, b],
    c: Point = [r, y, t]
  k.tri(a, [r, y, b], c, tint)
  k.tri(a, c, [l, y, t], tint)
}

// Painted detail on a vertical plane, including the small platform
// legends, rail symbols and stripes inside the heraldic roundels.
export function stroke(
  k: Kit,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  z: number,
  w: number,
  tint: string
) {
  const theta = Math.atan2(by - ay, bx - ax)
  const dx = (-Math.sin(theta) * w) / 2,
    dy = (Math.cos(theta) * w) / 2
  const start: Point = [ax + dx, ay + dy, z],
    end: Point = [bx - dx, by - dy, z]
  k.tri(start, [ax - dx, ay - dy, z], end, tint)
  k.tri(start, end, [bx + dx, by + dy, z], tint)
}

// A stepped stucco case on the street, a simpler bevel on the platforms.
// Unroll the jambs and lintels so the grain runs into the reveal.
export function surround(k: Kit, x: number, low: number, high: number, w: number, tint = stone) {
  const corners = (r: number, z: number): Point[] => [
    [x - w / 2 - r, Math.max(low - r, -0.04), z],
    [x + w / 2 + r, Math.max(low - r, -0.04), z],
    [x + w / 2 + r, high + r, z],
    [x - w / 2 - r, high + r, z],
  ]
  let prev = corners(0.148, -0.012)
  let depth = 0
  const profile =
    tint === platformWhite ? [corners(0.137, 0.171)] : [corners(0.133, 0.159), corners(0.026, 0.155)]
  for (const next of [...profile, corners(-0.008, 0.031)]) {
    const end = depth + Math.hypot(prev[0][2] - next[0][2], prev[0][0] - next[0][0])
    for (let j = 0; j < 4; j++) {
      const a = prev[j],
        b = prev[(j + 1) % 4],
        c = next[j],
        d = next[(j + 1) % 4]
      const uv = ([u, v]: Point, d: number): [number, number] => (j % 2 ? [d, v] : [u, d])
      k.tri(a, b, c, tint, [uv(a, depth), uv(b, depth), uv(c, end)])
      k.tri(c, b, d, tint, [uv(c, end), uv(b, depth), uv(d, end)])
    }
    depth = end
    prev = next
  }
}

export function sash(
  k: Kit,
  x: number,
  low: number,
  high: number,
  w: number,
  tint = stone,
  rows = 4,
  glass = 'glass:#445058',
  columns = 3
) {
  const y = (low + high) / 2,
    h = high - low
  surround(k, x, low, high, w, tint)
  panel(k, x, y, 0.037, w, h, paint)
  if (glass.startsWith('cafeWindow:')) k.box(x, y, 0.033, w - 0.105, h - 0.132, 0.028, glass)
  else panel(k, x, y, 0.047, w - 0.105, h - 0.132, glass)
  for (let i = 1; i < columns; i++)
    panel(k, x + (w - 0.105) * (i / columns - 0.5), y, 0.058, 0.028, h - 0.106, paint)
  for (let i = 1; i < rows; i++)
    panel(k, x, low + 0.066 + ((h - 0.132) * i) / rows, 0.069, w - 0.062, i * 2 === rows ? 0.053 : 0.027, paint)
}

export function cornice(k: Kit, x: number, y: number, w: number, tint = stone) {
  k.box(x, y, 0.106, w, 0.14, 0.252, tint)
  k.box(x, y + 0.122, 0.132, w + 0.15, 0.109, 0.326, tint)
}

// Slate courses follow each inclined roof plane rather than the ground.
// 'inset' is the setback of each end of the ridge from its hip.
export function hip(k: Kit, w: number, d: number, eave: number, rise: number, inset: number, tint = slate) {
  const u = w / 2,
    v = d / 2,
    r = u - inset
  const run = Math.hypot(rise, v)
  const l: Point = [-r, eave + rise, 0],
    h: Point = [r, eave + rise, 0]
  for (const s of [-1, 1]) {
    const p: Point = [-u, eave, s * v],
      q: Point = [u, eave, s * v]
    k.tri(p, q, h, tint, [
      [-u, 0],
      [u, 0],
      [r, run],
    ])
    k.tri(p, h, l, tint, [
      [-u, 0],
      [r, run],
      [-r, run],
    ])
    k.tri([s * u, eave, -v], [s * u, eave, v], s < 0 ? l : h, tint, [
      [-v, 0],
      [v, 0],
      [0, Math.hypot(inset, rise)],
    ])
  }
  k.box(0, eave + rise, 0, 2 * r + 0.037, 0.095, 0.151, '#6a6665')
}
