import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length } from '../streetPlan'
import { strip } from './barnabasChurch'
import type { P3 } from './placeParts'

// Openings and corner stones of King's Church and the Salisbury Arms on
// Tenison Road. All sizes are metres on the current wall, +Z outdoors.

/** Opening under a depressed arch that ends in a slight point. */
export type Arch = { x: number; sill: number; spring: number; w: number; rise: number }

/** The head from right to left. */
export const head = ({ x, spring, w, rise }: Arch, n = 4): Vec2[] => {
  const side = Array.from({ length: n + 1 }, (_, i): Vec2 => {
    const a = (i / n) * (Math.PI / 3)
    return [(w / 2) * Math.cos(a), 0.97 * rise * Math.sin(a)]
  })
  return [
    ...side.map(([u, v]): Vec2 => [x + u, spring + v]),
    [x, spring + rise],
    ...side.reverse().map(([u, v]): Vec2 => [x - u, spring + v]),
  ]
}
export const outline = (o: Arch): Vec2[] => [[o.x - o.w / 2, o.sill], [o.x + o.w / 2, o.sill], ...head(o)]
/** The same opening with a splay around its sides and head. */
export const wider = (o: Arch, by: number): Arch => ({ ...o, w: o.w + 2 * by, rise: o.rise + by })

/** Splayed sides between two like openings at different depths. */
export function lining(k: Kit, outer: Arch, inner: Arch, front: number, back: number, finish: string) {
  const a = outline(outer),
    b = outline(inner),
    deep = front - back
  let run = 0
  a.forEach((p, i) => {
    const j = (i + 1) % a.length,
      d = length(p, a[j])
    const corners: P3[] = [
      [...p, front],
      [...a[j], front],
      [...b[j], back],
      [...b[i], back],
    ]
    const uv: Vec2[] = [
      [run, 0],
      [run + d, 0],
      [run + d, deep],
      [run, deep],
    ]
    k.tri(corners[0], corners[1], corners[2], finish, [uv[0], uv[1], uv[2]])
    k.tri(corners[0], corners[2], corners[3], finish, [uv[0], uv[2], uv[3]])
    run += d
  })
}
/** Glass or a door leaf that fills the opening. */
export function fill(k: Kit, o: Arch, z: number, finish: string) {
  const ring = outline(o)
  for (let i = 2; i < ring.length; i++) k.tri([...ring[0], z], [...ring[i - 1], z], [...ring[i], z], finish)
}

/** Stone lights with small arched heads under one arch, and a circle in the middle of a wide one. */
export function tracery(k: Kit, o: Arch, lights: number, foot: number, z: number, finish: string) {
  const bay = o.w / lights
  for (let i = 1; i < lights; i++) {
    const u = o.x + (i - lights / 2) * bay
    const top = i * 2 === lights ? o.spring + o.rise * (lights > 2 ? 0.45 : 0.9) : foot
    k.box(u, (o.sill + top) / 2, z + 0.05, 0.09, top - o.sill, 0.1, finish)
  }
  for (let i = 0; i < lights; i++)
    strip(
      k,
      head({ x: o.x + (i + 0.5 - lights / 2) * bay, sill: 0, spring: foot, w: bay, rise: bay * 0.62 }, 2),
      0.035,
      z,
      0.08,
      finish
    )
  if (lights < 4) return
  // Narrow panels stand over the lights, and two arches carry a small circle.
  for (let i = 0; i < lights; i++) {
    const u = o.x + (i + 0.5 - lights / 2) * bay
    const over = o.spring + o.rise * (Math.abs(i + 0.5 - lights / 2) > 1 ? 0.62 : 0.55)
    k.box(u, (foot + bay * 0.6 + over) / 2, z + 0.04, 0.06, over - foot - bay * 0.6, 0.08, finish)
  }
  for (const s of [-1, 1])
    strip(
      k,
      head({ x: o.x + s * bay, sill: 0, spring: foot + 0.12, w: 2 * bay, rise: o.rise * 0.86 }, 3),
      0.04,
      z,
      0.09,
      finish
    )
  const ring = Array.from({ length: 9 }, (_, i): Vec2 => {
    const a = ((i % 8) / 8) * 2 * Math.PI
    return [o.x + bay * 0.36 * Math.cos(a), o.spring + o.rise * 0.68 + bay * 0.36 * Math.sin(a)]
  })
  strip(k, ring, 0.035, z, 0.09, finish)
}

/** Long and short stones down both sides of an opening. */
export function jambs(k: Kit, x: number, half: number, from: number, to: number, finish: string, tall = 0.33) {
  const n = Math.max(2, Math.round((to - from) / tall)),
    step = (to - from) / n
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? 0.16 : 0.34
    for (const s of [-1, 1])
      k.box(x + s * (half + w / 2), from + (i + 0.5) * step, 0, w, step - 0.012, 0.044, finish)
  }
}

/** Long and short stones on an outer corner. `sx` and `sz` point outdoors. */
export function quoins(
  k: Kit,
  x: number,
  z: number,
  from: number,
  to: number,
  sx: number,
  sz: number,
  finish: string
) {
  const n = Math.round((to - from) / 0.36),
    step = (to - from) / n
  for (let i = 0; i < n; i++) {
    const [w, d] = i % 2 ? [0.24, 0.46] : [0.46, 0.24]
    k.box(
      x + sx * (0.022 - w / 2),
      from + (i + 0.5) * step,
      z + sz * (0.022 - d / 2),
      w,
      step - 0.012,
      d,
      finish
    )
  }
}
