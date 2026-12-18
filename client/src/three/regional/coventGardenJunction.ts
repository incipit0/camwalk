import type { Kit } from '../kit'

// The four shops at Covent Garden. Keep small fittings and the faces of
// stock inside the displays in one mesh. Use full-depth sections for the
// surrounding joinery, reveals and shelves seen from the side streets.
type Point = [number, number, number]

export function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, paint: string) {
  k.tri(a, b, c, paint)
  k.tri(a, c, d, paint)
}

// Slate courses run parallel to the eaves on both shops' dormers.
// Measure up the rake to keep the slates the same size on both pitches.
export function dormerSlope(
  k: Kit,
  run: number,
  eave: number,
  peak: number,
  front: number,
  eaveEnd: number,
  ridgeEnd: number,
  tint: string
) {
  const a: Point = [0, peak, front],
    b: Point = [run, eave, front],
    c: Point = [run, eave, eaveEnd],
    d: Point = [0, peak, ridgeEnd]
  const rake = Math.hypot(run, peak - eave)
  k.tri(a, b, c, tint, [
    [0, rake],
    [0, 0],
    [front - eaveEnd, 0],
  ])
  k.tri(a, c, d, tint, [
    [0, rake],
    [front - eaveEnd, 0],
    [front - ridgeEnd, rake],
  ])
}

export function face(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  quad(k, [l, b, z], [r, b, z], [r, t, z], [l, t, z], tint)
}

// Only the face and the two long reveals of a rail or mullion can be
// seen when the ends butt into other frame sections.
export function rail(k: Kit, x: number, y: number, z: number, w: number, h: number, d: number, tint: string) {
  const front = z + d / 2,
    back = z - d / 2
  face(k, x, y, front, w, h, tint)
  for (const side of [-1, 1]) {
    const u = x + (side * w) / 2,
      v = y + (side * h) / 2
    if (w > h)
      quad(k, [x - w / 2, v, back], [x + w / 2, v, back], [x + w / 2, v, front], [x - w / 2, v, front], tint)
    else quad(k, [u, y - h / 2, back], [u, y + h / 2, back], [u, y + h / 2, front], [u, y - h / 2, front], tint)
  }
}

export function stroke(k: Kit, x: number, y: number, u: number, v: number, z: number, w: number, tint: string) {
  const scale = w / (2 * Math.hypot(u - x, v - y)),
    dx = (y - v) * scale,
    dy = (u - x) * scale
  quad(k, [x - dx, y - dy, z], [u - dx, v - dy, z], [u + dx, v + dy, z], [x + dx, y + dy, z], tint)
}

export function oval(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string, sides = 12) {
  function rim(i: number): Point {
    const a = (Math.PI * 2 * i) / sides
    return [x + (Math.cos(a) * w) / 2, y + (Math.sin(a) * h) / 2, z]
  }
  for (let i = 2; i < sides; i++) k.tri(rim(0), rim(i - 1), rim(i), tint)
}

// The narrow casements at 38–40 and all five faces of the oriel at
// 42 have the same six-pane overlight and an undivided lower pane.
// https://capturingcambridge.org/mill-road-area/mill-road/38-mill-road-mezereon-cottage/
const white = '#f2efdf'
export function casements(k: Kit, width: number, count: number, head: number, foot: number) {
  const mid = (head + foot) / 2,
    height = head - foot
  const pane = (width - 0.072) / count
  const transom = head - 0.51
  k.box(0, mid, 0.021, width + 0.038, height + 0.058, 0.067, '#625f57')
  k.box(0, mid, 0.056, width, height, 0.071, white)
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * pane
    const opener = count === 3 && i === 1
    k.box(x, mid, 0.095, pane - 0.065, height - 0.129, 0.036, i === 1 ? 'glass:#85949a' : 'glass:#a5b0b2')
    if (opener) {
      // The central vent sits inside a second frame, slightly proud of
      // the fixed fanlights. The two fine bars stop at its bottom rail.
      for (const s of [-1, 1]) face(k, x + s * (pane / 2 - 0.057), head - 0.265, 0.128, 0.039, 0.434, white)
      face(k, x, head - 0.081, 0.13, pane - 0.072, 0.045, white)
      face(k, x, transom + 0.054, 0.134, pane - 0.072, 0.051, white)
    }
    for (const s of [-1, 1]) {
      face(k, x + (s * (pane - 0.079)) / 6, head - 0.273, 0.12, 0.018, 0.43, white)
      face(k, x + s * (pane / 2 - 0.019), mid, 0.117, 0.036, height - 0.018, white)
    }
    face(k, x, head - 0.27, 0.124, pane - 0.056, 0.021, white)
  }
  rail(k, 0, transom, 0.114, width - 0.03, 0.064, 0.057, white)
  k.box(0, foot + 0.028, 0.113, width + 0.055, 0.058, 0.091, white)
}

// White replacement units with a single meeting rail. The sash crop
// used on the neighbouring shops would introduce extra glazing bars.
export function twoLights(k: Kit, x: number, y: number, w: number, h: number, frame = white) {
  k.box(x, y, 0.023, w + 0.093, h + 0.09, 0.068, '#51473b')
  face(k, x, y, 0.063, w, h, frame)
  k.box(x, y, 0.074, w - 0.121, h - 0.122, 0.016, 'glass:#939ea1')
  rail(k, x, y + 0.016, 0.093, w, 0.063, 0.063, frame)
  face(k, x, y - 0.029, 0.091, w - 0.124, 0.02, '#746d5d')
}
