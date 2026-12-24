// Rigid vehicle panels in metres. A sheet patch identifies each window,
// number plate or display. Traffic bakes these faces into moving instances.
// Parked cars can reuse them in their street tile without a second fleet.
export type Point = [number, number, number]
export type Patch = [number, number, number, number]
export const white: Patch = [460, 218, 1, 1]
export const driver: Patch = [150, 164, 148, 88]
export const glass: Patch = [302, 164, 68, 88]
export const front: Patch = [302, 2, 208, 44]
export const rear: Patch = [302, 50, 208, 44]
export const paints = [0xa4242b, 0x465b6e, 0xdededa, 0x243959, 0xa9b2bd, 0x255855, 0x34363a, 0xc4baba]
export const sides = [-1, 1]
export const trim = 0x16222c,
  tyre = 0x222426,
  alloy = 0xb7bfc3
export type Face = (a: Point, b: Point, c: Point, d: Point, color: number, patch?: Patch) => void

export function panelTools(face: Face) {
  type Section = [number, number, number, number]
  function band(bottom: Section, top: Section, colour: number, bevel = 0.13) {
    const ring = ([y, w, back, nose]: Section): Point[] => [
      [-w + bevel, y, nose],
      [w - bevel, y, nose],
      [w, y, nose - bevel],
      [w, y, back + bevel],
      [w - bevel, y, back],
      [-w + bevel, y, back],
      [-w, y, back + bevel],
      [-w, y, nose - bevel],
    ]
    const a = ring(bottom),
      b = ring(top)
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8
      face(a[i], a[j], b[j], b[i], colour)
    }
    if (bottom[0] < 0.25) face(a[0], a[5], a[4], a[1], trim)
    face(b[0], b[1], b[4], b[5], colour)
    face(b[1], b[2], b[3], b[4], colour)
    face(b[5], b[6], b[7], b[0], colour)
  }
  function side(x: number, z: number, w: number, y: number, h: number, color: number, patch = white, top = x) {
    const a = z + (Math.sign(x) * w) / 2,
      b = 2 * z - a
    face([x, y, a], [x, y, b], [top, y + h, b], [top, y + h, a], color, patch)
  }
  function end(z: number, x: number, w: number, y: number, h: number, color: number, patch = white, top = z) {
    const a = x - (Math.sign(z) * w) / 2,
      b = 2 * x - a
    face([a, y, z], [b, y, z], [b, y + h, top], [a, y + h, top], color, patch)
  }
  return { face, side, end, band }
}

export function carPanels(p: ReturnType<typeof panelTools>, t: ReturnType<typeof panelTools>) {
  const paint = 0xffffff
  p.band([0.16, 0.78, -2.055, 2.02], [0.24, 0.863, -2.15, 2.136], 0x727272)
  p.band([0.24, 0.863, -2.15, 2.136], [0.41, 0.884, -2.186, 2.186], 0xe4e4e4)
  p.band([0.41, 0.884, -2.186, 2.186], [0.7, 0.892, -2.18, 2.178], paint)
  p.band([0.7, 0.892, -2.18, 2.178], [0.784, 0.873, -2.156, 2.034], paint)
  p.band([0.784, 0.873, -2.156, 2.034], [0.89, 0.845, -2.09, 1.21], paint)
  p.band([0.89, 0.845, -2.09, 1.21], [1.393, 0.695, -1.6, 0.45], paint)
  p.band([1.393, 0.695, -1.6, 0.45], [1.465, 0.608, -1.49, 0.35], paint)
  // The roof is narrower than the scuttle. Keep inset glass on the raked shell.
  t.face(
    [-0.7, 0.903, 1.207],
    [0.7, 0.903, 1.207],
    [0.564, 1.357, 0.522],
    [-0.564, 1.357, 0.522],
    paint,
    driver
  )
  t.face(
    [0.683, 0.909, -2.081],
    [-0.683, 0.909, -2.081],
    [-0.557, 1.354, -1.65],
    [0.557, 1.354, -1.65],
    paint,
    glass
  )
  t.face([-0.52, 0.28, 2.165], [0.52, 0.28, 2.165], [0.401, 0.412, 2.192], [-0.401, 0.412, 2.192], trim)
  t.end(2.192, 0, 0.912, 0.565, 0.101, trim)
  for (const y of [0.595, 0.635]) t.end(2.195, 0, 0.875, y, 0.011, 0x8593a1)
  t.end(2.198, 0, 0.52, 0.42, 0.11, paint, front)
  t.end(-2.195, 0, 0.52, 0.42, 0.11, paint, rear)
  t.end(-1.634, 0, 0.5, 1.351, 0.029, 0xab2525)
  t.end(-2.195, 0, 1.408, 0.397, 0.018, alloy)
  for (const s of sides) {
    const pane = (a: number, b: number, c: number, d: number, patch: Patch) => {
      const x = s * 0.849,
        u = s * 0.72
      const lower: Point[] = [
        [x, 0.907, a],
        [x, 0.907, b],
      ]
      const upper: Point[] = [
        [u, 1.338, c],
        [u, 1.338, d],
      ]
      if (s < 0) {
        lower.reverse()
        upper.reverse()
      }
      t.face(lower[0], lower[1], upper[1], upper[0], paint, patch)
    }
    pane(0.984, -0.39, 0.285, -0.423, s > 0 ? glass : driver)
    pane(-0.465, -1.881, -0.5, -1.525, glass)
    t.side(s * 0.898, 0, 4.06, 0.681, 0.013, trim)
    for (const z of [-0.42, 0.897]) {
      t.side(s * 0.892, z, 0.008, 0.312, 0.388, trim, white, s * 0.899)
      t.side(s * 0.899, z, 0.008, 0.7, 0.18, trim, white, s * 0.854)
    }
    for (const z of [-1.22, -0.24]) t.side(s * 0.88, z, 0.181, 0.784, 0.034, alloy)
    t.end(0.86, s * 0.914, 0.214, 0.953, 0.114, trim)
    t.end(0.79, s * 0.914, -0.209, 0.96, 0.1, alloy)
    t.side(s * 1.021, 0.825, 0.075, 0.953, 0.114, trim)
    t.end(2.191, s * 0.599, 0.329, 0.521, 0.171, trim)
    t.end(2.175, s * 0.617, 0.14, 0.29, 0.047, alloy)
    t.end(-2.191, s * 0.6, 0.322, 0.497, 0.178, trim)
    t.side(s * 0.898, -1.96, 0.175, 0.548, 0.105, 0x8a2021)
  }
}

export function wheelPanels(face: Face) {
  const point = (i: number, x: number, r: number): Point => [
    x,
    r * Math.cos((i * Math.PI) / 8),
    r * Math.sin((i * Math.PI) / 8),
  ]
  const inner: Point = [-0.29, 0, 0],
    cap: Point = [0.29, 0, 0]
  for (let i = 0; i < 16; i++) {
    const next = i + 1
    const rim = (at: number, r: number) => point(at, 0.29, r)
    face(point(i, -0.29, 1), point(next, -0.29, 1), rim(next, 1), rim(i, 1), tyre)
    face(point(next, -0.29, 1), point(i, -0.29, 1), inner, inner, tyre)
    face(rim(i, 1), rim(next, 1), rim(next, 0.651), rim(i, 0.651), tyre)
    face(rim(i, 0.651), rim(next, 0.651), rim(next, 0.54), rim(i, 0.54), alloy)
    face(rim(i, 0.54), rim(next, 0.54), rim(next, 0.19), rim(i, 0.19), i % 2 ? 0x394149 : alloy)
    face(rim(i, 0.19), rim(next, 0.19), cap, cap, 0x889799)
  }
}
