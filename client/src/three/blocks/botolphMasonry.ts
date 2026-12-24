import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallFooting } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'

export type Point = [number, number, number]
export const at = ([x, z]: Vec2, y: number): Point => [x, y, z]
export const mix = ([x, z]: Vec2, [u, v]: Vec2, f: number): Vec2 => [x + f * (u - x), z + f * (v - z)]
export const trim = '#ede9dd'
export const iron = 'metal:#282a28'
export const lime = 'paintedStock:#ebe8dc'
export const slate = 'slate:#94969a'

// Invert the same taper as the café pots so both rows of chimneys
// and the smaller fittings share the district's instanced geometry.
export function chimneyPot(k: Kit, x: number, base: number, z: number) {
  k.cyl(x, base + 0.29, z, 0.178, 0.178 * 0.78, 0.58, '#a86044', 8, Math.PI)
  k.cyl(x, base + 0.55, z, 0.16, 0.16, 0.082, '#b66b4d', 8)
  k.cyl(x, base + 0.592, z, 0.114, 0.114, 0.015, '#40342e', 8)
}

// The front of each wall is at z = 0 and the building lies behind it.
// Joinery stays level, individual thresholds meet the sloping pavement.
export function elevation(
  k: Kit,
  site: Feature,
  a: Vec2,
  b: Vec2,
  paint: (w: number, base: number, grade: (x: number) => number) => void
) {
  const [x, z] = mix(a, b, 0.5)
  const yaw = yawOf(a, b)
  const level = foundationLevel(site)
  const inStreet = k.scope === 'district'
  const grade = (u: number) =>
    inStreet
      ? walkHeight(x + u * Math.cos(yaw) + 0.22 * Math.sin(yaw), z - u * Math.sin(yaw) + 0.22 * Math.cos(yaw)) -
        level
      : 0
  const base = inStreet ? wallFooting(a, b, level, -0.16) : 0
  k.at(x, 0, z, yaw, () => paint(length(a, b), base, grade))
}

// Use the same sheet for a run of brickwork, thin glazing bars or a reveal.
// Direct light and reflections still move over the faint shading at the back.
export function sheet(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string, near = 1, far = near) {
  // The shadow of the street belongs to the district. A detached
  // textured wall or pane keeps its own UVs and takes light from its
  // new surroundings. Plain paint can carry the reveal gradient in
  // either export format.
  const local = k.scope === 'district' || tint.startsWith('#')
  k.tri(a, b, c, tint, undefined, local ? [near, near, far] : undefined)
  k.tri(a, c, d, tint, undefined, local ? [near, far, far] : undefined)
}
export function panel(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  tint: string,
  bottom = 1,
  top = bottom
) {
  const l = x - w / 2,
    r = x + w / 2,
    lo = y - h / 2,
    hi = y + h / 2
  sheet(k, [l, lo, z], [r, lo, z], [r, hi, z], [l, hi, z], tint, bottom, top)
}

// Narrow surface details share a pair of triangles. The ends stay
// flush with the panel even at grazing angles.
export function stroke(
  k: Kit,
  x: number,
  y: number,
  u: number,
  v: number,
  z: number,
  width: number,
  tint: string
) {
  const half = width / (2 * Math.hypot(u - x, v - y))
  const dx = (y - v) * half,
    dy = (u - x) * half
  sheet(k, [x - dx, y - dy, z], [u - dx, v - dy, z], [u + dx, v + dy, z], [x + dx, y + dy, z], tint)
}

export function opening(x: number, w: number, sill: number, head: number, depth = 0.16) {
  return { x, w, sill, head, depth }
}
export type Opening = ReturnType<typeof opening>

// Cut the openings out of the face. Working in horizontal courses keeps
// the brick UVs continuous right up to an uneven row of heads and sills.
export function masonry(
  k: Kit,
  w: number,
  base: number,
  h: number,
  tint: string,
  holes: Opening[] = [],
  lining = '#c9c0af'
) {
  // Keep the dull splashback near the foot of the wall local to the
  // bottom few courses. The effect tapers out before the window sills.
  const light = (y: number) => 0.64 + 0.36 * Math.min(1, (y - base) / 0.67)
  const courses = [...new Set([base, base + 0.67, h, ...holes.flatMap((o) => [o.sill, o.head])])].sort(
    (a, b) => a - b
  )
  const sorted = [...holes].sort((a, b) => a.x - b.x)
  for (let i = 1; i < courses.length; i++) {
    const low = courses[i - 1],
      high = courses[i]
    let left = -w / 2
    function pier(right: number) {
      if (right > left)
        panel(
          k,
          (left + right) / 2,
          (low + high) / 2,
          0,
          right - left,
          high - low,
          tint,
          light(low),
          light(high)
        )
    }
    for (const o of sorted) {
      if (o.sill >= high || o.head <= low) continue
      pier(o.x - o.w / 2)
      left = o.x + o.w / 2
    }
    pier(w / 2)
  }
  for (const { x, w, sill: a, head: b, depth } of holes) {
    const l = x - w / 2,
      r = x + w / 2,
      z = -depth
    sheet(k, [l, b, 0], [l, a, 0], [l, a, z], [l, b, z], lining, 1, 0.54)
    sheet(k, [r, a, 0], [r, b, 0], [r, b, z], [r, a, z], lining, 1, 0.54)
    sheet(k, [l, a, 0], [r, a, 0], [r, a, z], [l, a, z], lining, 1, 0.65)
    sheet(k, [r, b, 0], [l, b, 0], [l, b, z], [r, b, z], lining, 0.78, 0.4)
  }
}

// Paired sash boxes with a projecting meeting rail. Use single faces
// for the narrow glazing bars between the rails.
export function sash(k: Kit, o: Opening, glass: string, short = false, blind = 0) {
  const { x, w, sill, head, depth } = o,
    h = head - sill,
    y = (sill + head) / 2
  const z = -depth
  panel(k, x, y, z, w, h, 'glass:' + glass, 0.97, 0.59)
  if (blind) {
    panel(k, x, head - blind / 2, z + 0.009, w, blind, '#b6ab94', 0.76, 0.53)
    panel(k, x, head - blind, z + 0.015, w, 0.026, '#e3dfce')
  }
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.043), y, z + 0.038, 0.089, h, 0.084, trim)
    panel(k, x, y + s * (h / 2 - 0.045), z + 0.044, w - 0.155, 0.09, trim)
    panel(k, x + (s * (w - 0.14)) / 6, y, z + 0.026, 0.026, h - 0.13, trim)
    if (!short) panel(k, x, y + (s * (h - 0.1)) / 4, z + 0.029, w - 0.14, 0.023, trim)
  }
  k.box(x, y + 0.028, z + 0.045, w - 0.135, 0.069, 0.089, trim)
  k.box(x, sill - 0.044, 0.052 - depth / 2, w + 0.15, 0.09, 0.22 + depth, '#c8c0ab')
}
