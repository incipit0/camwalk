import type { Kit } from '../kit'

// The three shops and houses opposite the Covent Garden stop have one-over-one
// lights. Keep each pane in its own plane, including the canted cheeks.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=wn-8kzUaTWNFklNt6yzxWQ&heading=220.76&pitch=8&fov=49
export type Point = [number, number, number]

export function face(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

// Use the level eave as the local horizontal axis. Courses then run
// across each sloping face even when a hip turns the roof through 90°.
export function slates(k: Kit, a: Point, b: Point, c: Point, tint: string, d?: Point) {
  const dx = b[0] - a[0],
    dz = b[2] - a[2],
    run = Math.hypot(dx, dz)
  function uv([x, y, z]: Point): [number, number] {
    const across = ((x - a[0]) * dx + (z - a[2]) * dz) / run
    const back = ((x - a[0]) * dz - (z - a[2]) * dx) / run
    return [across, Math.hypot(y - a[1], back)]
  }
  k.tri(a, b, c, tint, [[0, 0], [run, 0], uv(c)])
  if (d) k.tri(a, c, d, tint, [[0, 0], uv(c), uv(d)])
}

// Close the east end of the gutter where the next property steps back
// or rises to a different height. The paired gutters meet through the wall.
export function stopEnd(k: Kit, w: number, eaves: number) {
  k.box(-w / 2, eaves - 0.006, 0.082, 0.016, 0.155, 0.24, 'metal:#47454a')
}

// Flat details seen only from the front share a single batch per finish.
// A projecting horizontal moulding also needs its soffit and top.
export function panel(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  face(k, [l, b, z], [r, b, z], [r, t, z], [l, t, z], tint)
}

export function lip(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  depth: number,
  tint: string,
  capEnds = false
) {
  // A free end needs a solid return. Instance the complete piece to
  // avoid uploading ten individual triangles at every capital and sill.
  if (capEnds) return k.box(x, y, z - depth / 2, w, h, depth, tint)
  panel(k, x, y, z, w, h, tint)
  const a = x - w / 2,
    b = x + w / 2
  for (const v of [y - h / 2, y + h / 2])
    face(k, [a, v, z], [b, v, z], [b, v, z - depth], [a, v, z - depth], tint)
}

// Rebate shadows and a projecting meeting rail keep the white
// casings readable where the two lights share a single broad transom.
export function sashLight(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  glass: string,
  paint = '#eeeae0',
  divide = 0.5,
  curtain = 0
) {
  const middle = y + h * (divide - 0.5)
  panel(k, x, y, z, w + 0.046, h + 0.046, '#463d36')
  const lower = y - h / 2,
    upper = y + h / 2
  for (const u of [x - w / 2, x + w / 2])
    face(k, [u, lower, z + 0.009], [u, upper, z + 0.009], [u, upper, z - 0.031], [u, lower, z - 0.031], paint)
  panel(k, x, y, z + 0.009, w, h, paint)
  panel(k, x, y, z + 0.017, w - 0.095, h - 0.108, '#877e6e')
  panel(k, x, y, z + 0.023, w - 0.115, h - 0.135, glass)
  if (curtain) {
    // Fold the fabric behind a second, reflective sheet. Leave a strip of
    // visible dark room on alternate sides of the window.
    const span = (w - 0.138) * Math.abs(curtain),
      left = curtain < 0 ? x - w / 2 + 0.069 : x + w / 2 - 0.069 - span,
      n = Math.max(4, Math.round(span / 0.073))
    for (let i = 0; i < n; i++) {
      const edge = left + (i * span) / n,
        a = z + (i % 2 ? 0.035 : 0.041),
        b = z + (i % 2 ? 0.041 : 0.035),
        v = h / 2 - 0.073
      face(
        k,
        [edge, y - v, a],
        [edge + span / n, y - v, b],
        [edge + span / n, y + v, b],
        [edge, y + v, a],
        i % 2 ? '#aaa89e' : '#b6b3ab'
      )
    }
    k.box(x, y, z + 0.047, w - 0.11, h - 0.127, 0.008, 'plateGlass:#b8cad6')
  }
  lip(k, x, middle, z + 0.073, w - 0.072, 0.059, 0.071, paint)
  panel(k, x, middle - 0.041, z + 0.057, w - 0.089, 0.019, '#817969')
}

// Slim coloured rims, with a dark throat visible on the lower stacks.
export function chimney(
  k: Kit,
  x: number,
  top: number,
  z: number,
  width: number,
  depth: number,
  wall: string,
  pots: string[],
  height = 1.86
) {
  k.box(x, top - height / 2, z, width, height, depth, wall)
  for (const [dy, spread] of [
    [-0.326, 0.045],
    [-0.113, 0.108],
  ])
    k.box(x, top + dy, z, width + spread, 0.097, depth + spread, 'brick:#c38a69')
  k.box(x, top - 0.016, z, width + 0.168, 0.092, depth + 0.168, wall)
  if (!pots.length) return
  const pitch = depth / pots.length
  for (const [i, tint] of pots.entries()) {
    const dz = z + (i - (pots.length - 1) / 2) * pitch
    const h = i % 3 === 0 ? 0.41 : 0.487
    // Only the outer faces are visible from the walk. Join the moulded
    // rims to the slightly tapered neck instead of capping both cylinders.
    const point = (j: number, r: number, y: number): Point => [
      x + r * Math.sin((j * Math.PI) / 3),
      top + y,
      dz + r * Math.cos((j * Math.PI) / 3),
    ]
    for (let j = 0; j < 6; j++) {
      face(
        k,
        point(j, 0.12, 0.02),
        point(j + 1, 0.12, 0.02),
        point(j + 1, 0.09, h - 0.085),
        point(j, 0.09, h - 0.085),
        tint
      )
      face(
        k,
        point(j, 0.09, h - 0.085),
        point(j + 1, 0.09, h - 0.085),
        point(j + 1, 0.108, h),
        point(j, 0.108, h),
        tint
      )
      k.tri(point(j, 0.108, h), point(j + 1, 0.108, h), [x, top + h, dz], '#332727')
    }
  }
}
