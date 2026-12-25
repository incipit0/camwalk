import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { every, taper } from './huntingdonRoad'
import { paint, strip } from './madingleyRoad'
import { on } from './places/plans/stationRoad'

// Surfaces and street furniture of Station Road. Along the road, s is the
// distance east on the mapped axis and o the offset to its south side.
export const tar = 'asphalt:#9f9c98',
  darkTar = 'asphalt:#8b8885',
  footTar = 'asphalt:#8b827b',
  slabs = 'flags:#cbb99a',
  redBlock = 'flags:#b8786a',
  greySlabs = 'flags:#b7b1a6',
  granite = 'stone:#c9c3b6',
  setts = 'setts:#a08a72',
  yellow = 'marking:#d9b43c',
  white = 'marking:#dcdacf'

/** Kerbs in metres from the axis. East of Tenison Road both close in to the standard road. */
export const north = taper(-9.4, -2.73, 12, -3.3, 180, -3.3, 222, -2.95, 400, -2.95)
export const south = taper(-11.6, 6.7, 45.2, 5.9, 60, 5.7, 180, 5.7, 222, 2.95, 400, 2.95)
/** Backs of both footways. */
export const northBack = taper(0, -7.42, 165, -7.42, 180, -5.15, 200, -5, 222, -4.86, 400, -4.86)
export const southBack = taper(0, 8.1, 180, 8.1, 186, 7.66, 200, 6.54, 222, 4.85, 400, 4.83)
/** The crown moves north at the lights, where there are two lanes to one. */
export const crown = taper(0, -0.3, 30, -0.2, 62, 1.2, 180, 1.2, 222, 0, 400, 0)

type Offset = number | ((s: number) => number)
export const at = (o: Offset, s: number) => (typeof o === 'number' ? o : o(s))
export const line = (o: Offset, from: number, to: number) => every(from, to).map((s) => on(s, at(o, s)))

/**
 * A flat band between two offsets, the second further south. A scale above zero
 * turns slabs or setts to run with the road.
 */
export function band(
  k: Kit,
  l: Offset,
  r: Offset,
  from: number,
  to: number,
  y: number,
  finish: string,
  scale = 0
) {
  const stops = every(from, to)
  stops.slice(1).forEach((b, i) => {
    const a = stops[i]
    const corner = (s: number, o: Offset): { p: [number, number, number]; uv: Vec2 } => {
      const [x, z] = on(s, at(o, s))
      return { p: [x, y, z], uv: [s * scale, -at(o, s) * scale] }
    }
    const [p, u, q, v] = [corner(a, l), corner(a, r), corner(b, r), corner(b, l)]
    for (const [e, f, g] of [
      [p, u, q],
      [p, q, v],
    ])
      k.tri(e.p, f.p, g.p, finish, scale ? [e.uv, f.uv, g.uv] : undefined)
  })
}

/** Fill an outline. A direction turns its slabs, and points along a straight edge do no harm. */
export function tiled(k: Kit, outline: Vec2[], y: number, finish: string, yaw?: number, scale = 1) {
  const ring = outline.map(([x, z]) => new Vector2(x, z)),
    [c, s] = [Math.cos(yaw ?? 0), Math.sin(yaw ?? 0)]
  terrain(k, () => {
    for (const face of ShapeUtils.triangulateShape(ring, [])) {
      const [a, b, d] = face.map((i) => outline[i])
      const twice = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])
      if (Math.abs(twice) < 1e-4) continue
      const p = twice > 0 ? [a, d, b] : [a, b, d]
      const uv = p.map(([x, z]): Vec2 => [(x * c - z * s) * scale, (-x * s - z * c) * scale])
      const [i, j, l] = p.map(([x, z]): [number, number, number] => [x, y, z])
      k.tri(i, j, l, finish, yaw === undefined ? undefined : [uv[0], uv[1], uv[2]])
    }
  })
}

/** Row of short white bars on each side of a crossing, with the walkers between them. */
export function dots(k: Kit, a: Vec2, b: Vec2, gap = 2.4) {
  const d = length(a, b),
    n = Math.max(1, Math.round(d / 0.55))
  const u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  for (let i = 0; i < n; i++) {
    const s = ((i + 0.5) / n) * d
    for (const side of [-1, 1]) {
      const x = a[0] + u[0] * s - (u[1] * side * gap) / 2,
        z = a[1] + u[1] * s + (u[0] * side * gap) / 2
      strip(
        k,
        [
          [x - u[0] * 0.13, z - u[1] * 0.13],
          [x + u[0] * 0.13, z + u[1] * 0.13],
        ],
        -0.06,
        0.06,
        paint,
        paint,
        white
      )
    }
  }
}

const steel = 'metal:#9da2a3'
/** Galvanised rail with an upright every 12 cm. */
export function guard(k: Kit, rail: Vec2[]) {
  rail.slice(1).forEach((b, j) => {
    const a = rail[j],
      whole = length(a, b),
      bays = Math.round(whole / 2)
    for (let m = 0; m < bays; m++) {
      const d = whole / bays,
        t = (m + 0.5) / bays,
        n = Math.round(d / 0.12)
      k.at(a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, yawOf(a, b), () => {
        for (const y of [0.17, 1.03]) k.box(0, y, 0, d, 0.045, 0.04, steel)
        for (let i = 1; i < n; i++) k.box((i / n - 0.5) * d, 0.6, 0, 0.014, 0.84, 0.014, steel)
        k.box(-d / 2, 0.5, 0, 0.05, 1.12, 0.05, steel)
        if (m === bays - 1) k.box(d / 2, 0.5, 0, 0.05, 1.12, 0.05, steel)
      })
    }
  })
}

/** Black signal head on a grey pole with a white-edged backing board, seen from local +Z. */
export function lights(k: Kit) {
  k.cyl(0, 1.6, 0, 0.057, 0.057, 3.4, 'metal:#7d8385', 10)
  k.box(0, 2.72, 0.11, 0.58, 1.26, 0.02, '#e2e2dc')
  k.box(0, 2.72, 0.122, 0.52, 1.2, 0.02, '#17191a')
  k.box(0, 2.72, 0.2, 0.3, 0.94, 0.16, '#1c1f20')
  for (const [i, tint] of ['!#d8452f', '#4a3512', '#17402c'].entries()) {
    k.cyl(0, 3.02 - i * 0.3, 0.285, 0.1, 0.1, 0.015, tint, 14, Math.PI / 2)
    k.box(0, 3.14 - i * 0.3, 0.34, 0.24, 0.02, 0.14, '#17191a')
  }
  k.box(0, 2.2, -0.12, 0.26, 0.3, 0.14, '#1c1f20')
  k.box(0.11, 1.05, 0, 0.12, 0.3, 0.14, 'enamel:#e0a81c')
}

/** Solar-powered litter bin with a rounded hood. */
export function solarBin(k: Kit) {
  k.box(0, 0.6, 0, 0.56, 1.22, 0.56, 'enamel:#25292b')
  k.box(0, 1.24, 0, 0.6, 0.1, 0.6, '#1b1e20')
  k.box(0, 1.3, 0, 0.46, 0.03, 0.46, 'glass:#26384c')
  k.box(0, 1.02, -0.285, 0.42, 0.16, 0.02, '#0f1112')
  k.box(0, 0.5, -0.285, 0.4, 0.6, 0.012, 'enamel:#3b5b4b')
}
