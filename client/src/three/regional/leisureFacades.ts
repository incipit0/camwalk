import type { Kit } from '../kit'
import { aluminium } from './junction'

type Point = [number, number, number]

// Thin infill panels and folded flashings on the four Cambridge Leisure
// buildings. The kit renders both sides, so omit the faces hidden in a wall.
export function sheet(k: Kit, a: Point, b: Point, c: Point, d: Point, colour: string) {
  k.tri(a, b, c, colour)
  k.tri(a, c, d, colour)
}

export function panel(k: Kit, x: number, y: number, z: number, w: number, h: number, colour: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  sheet(k, [l, b, z], [r, b, z], [r, t, z], [l, t, z], colour)
}

// Map the existing grate finish to one sheet. Its channels repeat seven
// times along U or nineteen times along V. The (-1,7/19) step along each
// rib cancels the diagonal so the slats run straight across the sheet.
export function ribs(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  count: number,
  colour: string,
  vertical = false
) {
  const u = vertical ? count / 7 : 1,
    v = vertical ? 0 : -7 / 19,
    a = vertical ? -1 : 0,
    d = vertical ? 7 / 19 : count / 19
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  const tint = 'grate:' + colour
  k.tri([l, b, z], [r, b, z], [r, t, z], tint, [
    [0, 0],
    [u, v],
    [u + a, v + d],
  ])
  k.tri([l, b, z], [r, t, z], [l, t, z], tint, [
    [0, 0],
    [u + a, v + d],
    [a, d],
  ])
}

export function jamb(k: Kit, x: number, y: number, h: number, back: number, front: number, colour: string) {
  const b = y - h / 2,
    t = y + h / 2
  sheet(k, [x, b, front], [x, b, back], [x, t, back], [x, t, front], colour)
}

export function shelf(k: Kit, x: number, y: number, w: number, back: number, front: number, colour: string) {
  const l = x - w / 2,
    r = x + w / 2
  sheet(k, [l, y, front], [r, y, front], [r, y, back], [l, y, back], colour)
}

export function disc(k: Kit, x: number, y: number, z: number, r: number, colour: string, ry = r) {
  const sides = r < 0.1 ? 8 : 16
  const point = (i: number): Point => {
    const angle = (i * 2 * Math.PI) / sides
    return [x + r * Math.cos(angle), y + ry * Math.sin(angle), z]
  }
  for (let i = 0; i < sides; i++) k.tri([x, y, z], point(i), point(i + 1), colour)
}

// Two moving leaves sit forward of the sidelights. Kept transparent so
// each building supplies its own lobby, counter or restaurant behind them.
export function sliders(k: Kit, x: number, z: number, w: number, trim = aluminium) {
  k.box(x, 1.215, z, w, 2.47, 0.036, 'plateGlass:#7d99a7')
  for (let j = -2; j <= 2; j++) {
    const d = Math.abs(j) === 2 ? 0.025 : 0.057
    k.box(x + (j * w) / 4, 1.223, z + d, 0.073, 2.464, 0.099, trim)
  }
  for (const y of [0.062, 2.403]) k.box(x, y, z + 0.061, w, 0.128, 0.106, trim)
  for (let j = -7; j <= 7; j += 2) panel(k, x + (j * w) / 16, 1.41, z + 0.046, 0.069, 0.069, '#eee9d8')
}
