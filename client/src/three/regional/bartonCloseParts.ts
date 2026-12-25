import type { Feature, Vec2 } from '../../geo'
import { yawOf } from '../streetPlan'
import type { Kit } from '../kit'
import { glazed, pitched, sheet } from './placeParts'

// Walls and roofs for the painted houses around Barton Close. A plan is measured
// along the front from its left end and then into the house.

/** Put a drawing at the left end of one wall of the map, with +X along it and +Z outdoors. */
export function atFront(k: Kit, site: Feature, edge: number, paint: () => void) {
  const a = site.points[edge],
    b = site.points[(edge + 1) % site.points.length]
  k.at(a[0], 0, a[1], yawOf(a, b), paint)
}
export const box = (l: number, r: number, f: number, b: number): Vec2[] => [
  [l, f],
  [r, f],
  [r, b],
  [l, b],
]
/** One wall between two points of the plan, from left to right as seen from outdoors. */
export function side(k: Kit, [u, v]: Vec2, [U, V]: Vec2, paint: (wide: number) => void) {
  k.at(u, 0, -v, yawOf([u, -v], [U, -V]), () => paint(Math.hypot(U - u, V - v)))
}
export function wall(k: Kit, w: number, low: number, top: number, finish: string, from = 0) {
  sheet(
    k,
    [
      [from, low, 0],
      [w, low, 0],
      [w, top, 0],
      [from, top, 0],
    ],
    finish
  )
}
/** Walls round a plan. Leave out those which another part covers. */
export function shell(k: Kit, ring: Vec2[], low: number, top: number, finish: string, covered: number[] = []) {
  ring.forEach((p, i) => {
    if (!covered.includes(i)) side(k, p, ring[(i + 1) % ring.length], (w) => wall(k, w, low, top, finish))
  })
}
export const deck = (k: Kit, ring: Vec2[], y: number, finish: string) =>
  sheet(
    k,
    ring.map(([u, v]) => [u, y, -v]),
    finish
  )
/** Ceiling of a passage, seen from below. */
export const soffit = (k: Kit, ring: Vec2[], y: number, finish: string) =>
  deck(k, [...ring].reverse(), y, finish)

type Roof = Omit<Parameters<typeof pitched>[1], 'w' | 'd'>
/** Pitched roof over a rectangle of the plan. `deep` runs its ridge into the house. */
export function roof(k: Kit, [l, r, f, b]: number[], about: Roof, deep = false) {
  const [w, d] = [(r - l) / 2, (b - f) / 2]
  k.at((l + r) / 2, 0, -(f + b) / 2, deep ? Math.PI / 2 : 0, () =>
    pitched(k, { ...about, w: deep ? d : w, d: deep ? w : d })
  )
}
/** Sash window in small panes. Louvred shutters stand open on both sides where a colour is named. */
export function sash(k: Kit, x: number, y: number, w: number, h: number, shutters?: string) {
  glazed(k, x, y, w, h, { lights: 3, transom: 0.5, frame: '#efede6', sill: 'stone:#dcd8cc' })
  if (!shutters) return
  const leaf = w / 2 + 0.02
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 + leaf / 2 + 0.03), y + h / 2, 0.03, leaf, h + 0.04, 0.05, shutters)
    for (const t of [0.26, 0.74])
      k.box(x + s * (w / 2 + leaf / 2 + 0.03), y + h * t, 0.058, leaf - 0.12, h * 0.4, 0.012, shutters)
  }
}
