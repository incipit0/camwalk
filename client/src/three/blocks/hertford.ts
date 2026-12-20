import type { Kit } from '../kit'
import { entrance, sash } from '../regional/housing'
import { walkHeight } from '../walkHeight'
import type { Elevation } from './types'

const cream = 'stone:#e9dfca'
const iron = 'metal:#494440'
const doors = ['#194c40', '#265448', '#293e50', '#713e32', '#455849', '#494541', '#30425e']

// Count uphill. The low end of each run is local right. Pair the doors
// towards the common party wall, with a sash over each entrance.
export function doorAxis(w: number, first: number, count: number, i: number) {
  const unit = w / count
  return w / 2 - (i + 0.5) * unit + ((first + i) % 2 ? 1 : -1) * (unit / 2 - 1)
}

// Pale masonry and eight dark panes share one batch. The gaps
// between the panes leave thin radial bars in the arched opening.
function fanlight(k: Kit) {
  const edge = (i: number, r: number, z: number): [number, number, number] => {
    const a = (i * Math.PI) / 8
    return [r * Math.cos(a), 2.614 + r * 0.73 * Math.sin(a), z]
  }
  for (let i = 0; i < 8; i++) {
    k.tri([0, 2.614, 0.079], edge(i, 0.677, 0.079), edge(i + 1, 0.677, 0.079), '#e8e0cd')
    k.tri([0, 2.641, 0.103], edge(i + 0.063, 0.515, 0.103), edge(i + 0.937, 0.515, 0.103), '#798c8c')
  }
}

// Both ends of the four red houses carry a full-height bay. A shallow
// canted plan fits inside the setback, including the projected sills.
function bay(k: Kit, wall: string, lower: number, upper: number, tall: boolean) {
  const top = tall ? upper + 1.06 : lower + 1.16
  const flat = 0.68,
    side = 1.13,
    depth = 0.42
  function panel(w: number) {
    k.box(0, (top - 0.29) / 2, -0.052, w + 0.023, top + 0.29, 0.111, wall)
    sash(k, 0, lower, w - 0.35, 1.73, cream)
    if (tall) sash(k, 0, upper, w - 0.35, 1.51, cream)
    k.box(0, top - 0.054, 0.042, w + 0.083, 0.109, 0.171, cream)
  }
  k.at(0, 0, depth, 0, () => panel(flat * 2))
  for (const s of [-1, 1]) {
    k.at((s * (flat + side)) / 2, 0, depth / 2, s * Math.atan2(depth, side - flat), () =>
      panel(Math.hypot(depth, side - flat))
    )
  }
  const slate = 'slate:#888688'
  k.tri([-side, top, 0], [-flat, top, depth], [flat, top, depth], slate)
  k.tri([-side, top, 0], [flat, top, depth], [side, top, 0], slate)
}

export function streetFront(
  k: Kit,
  face: Elevation,
  level: number,
  first: number,
  count: number,
  wall: string,
  setback: number
) {
  const { x, z, yaw, w, h } = face
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const grade = (u: number) => walkHeight(x + u * c + 0.25 * s, z - u * s + 0.25 * c) - level
  const unit = w / count
  k.at(0, 0, -setback, 0, () => {
    k.box(0, h - 0.091, 0.042, w, 0.181, 0.113, cream)
    if (first !== 9) k.box(0, h - 0.166, 0.119, w, 0.098, 0.155, iron)
    for (let i = 0; i < count; i++) {
      const n = first + i
      const centre = w / 2 - (i + 0.5) * unit
      const door = doorAxis(w, first, count, i)
      // Leave space for the corner downpipe and central garden gate.
      const offset = n === 11 || n === 12 ? 0.68 : Math.min(unit / 2 - 1.44, Math.max(0.96, 0.18 * unit))
      const axis = centre + (n % 2 ? -offset : offset)
      const step = grade(door),
        sill = grade(axis)
      const floor = Math.min(grade(centre + unit / 2), step, sill) - 0.19
      const course = grade(centre) + 0.31
      k.box(centre, (course + floor) / 2, 0.014, unit, course - floor, 0.076, 'stone:#a39886')
      k.at(door, step, 0, 0, () => {
        entrance(k, 0, doors[n % doors.length], cream)
        const d = setback + 0.19
        k.box(0, -0.05, d / 2, 1.27, 0.302, d, 'stone:#c1b8a6')
        if (n < 2 || (n >= 10 && n < 14)) fanlight(k)
      })
      const upper = h - (n < 14 ? 1.56 : 1.38)
      const tall = n === 10 || n === 13
      sash(k, door, upper, 1.05, 1.51, cream)
      if (!tall) sash(k, axis, upper, 1.15, 1.51, cream)
      if (unit > 6.5) sash(k, (axis + door) / 2, upper, 0.94, 1.51, cream)
      if (n < 14) {
        k.at(axis, sill, 0, 0, () => bay(k, wall, Math.min(2, (h - sill) * 0.283), upper - sill, tall))
        if (n === 9) sash(k, 0, h + 0.78, 1.05, 1.04, cream)
      } else sash(k, axis, sill + 1.54, 1.35, 1.55, cream)
      if (n === 11) {
        // Narrow shared garden gate between the two pairs.
        const u = -w / 2,
          y = grade(u)
        k.box(u, y + 0.91, 0.072, 0.847, 2.11, 0.132, '#3f4139')
        for (const a of [-1, 1]) k.box(u + a * 0.419, y + 0.92, 0.122, 0.089, 2.16, 0.083, iron)
      }
      if (n % 2 === 0 && n !== 12) {
        k.cyl(
          centre + unit / 2 - 0.115,
          (h + floor) / 2 - 0.083,
          0.108,
          0.048,
          0.048,
          h - 0.166 - floor,
          iron,
          7
        )
      }
    }
  })
}
