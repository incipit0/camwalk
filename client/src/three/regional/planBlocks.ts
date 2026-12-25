import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { coat, face, type Coat, type Point } from './homeFinish'
import { paintWall, type Hole } from './homeFronts'
import { heightAt, toWorld, type Frame, type HomePlan, type Plane } from './homePlan'
import { alongEdge, tiles, wallTop } from './homeRoof'

// Walls and roofs for single buildings which do not fit the plan of a house.
// Everything lies on a flat plan with U to the right and V up, in metres from
// one corner. Rings run anticlockwise. A roof plane [a, b, c] stands at
// a * u + b * v + c above the ground floor. The brick, tile and opening work
// comes from the suburban house kit.

export type Bed = {
  k: Kit
  frame: Frame
  /** Ground floor above the Cam. */
  level: number
  /** Height where the courses of tile start. */
  eaves: number
}
/** Frame with its origin at one corner and U along the line to another. */
export function frameOn([x, z]: Vec2, [u, v]: Vec2): Frame {
  const d = Math.hypot(u - x, v - z)
  return { x, z, dx: (u - x) / d, dz: (v - z) / d }
}
export function onPlan(k: Kit, site: Feature, frame: Frame, eaves: number, paint: (bed: Bed) => void) {
  const bed = { k, frame, level: foundationLevel(site), eaves }
  k.at(frame.x, 0, frame.z, Math.atan2(-frame.dz, frame.dx), () => paint(bed))
}
/** Work in wall space: X runs from P to Q as seen from outside, +Z faces out. */
export const facing = ({ k }: Bed, p: Vec2, q: Vec2, paint: (w: number) => void) => alongEdge(k, p, q, paint)

type Opening = Pick<Hole, 'x' | 'w' | 'low' | 'top'> & { deep?: number }
export type WallWork = {
  brick: Coat
  /** Roof over the wall, or its height. */
  under: Plane[] | number
  /** Foot of a wall which stands on a lower roof. Others go down into the ground. */
  foot?: number
  openings?: Opening[]
  phase?: number
  detail?: (w: number) => void
}
/** Wall from P to Q with the outdoors on the right-hand side. */
export function wall(bed: Bed, p: Vec2, q: Vec2, work: WallWork) {
  const { k, frame, level } = bed
  const { brick, under, foot, openings = [], phase = 0, detail } = work
  const base =
    foot ??
    (k.scope === 'building' ? -0.12 : wallProfile(toWorld(frame, p), toWorld(frame, q), level, -0.12).base)
  facing(bed, p, q, (w) => {
    const tops: Vec2[] =
      typeof under === 'number'
        ? [
            [0, under],
            [w, under],
          ]
        : wallTop(under, { p, q })
    const holes = openings.map((o): Hole => ({ kind: 'window', lights: 1, deep: 0.09, ...o }))
    // The painter cuts openings up to the lower end of a sloping head. Start
    // a second strip beside an opening which reaches above it.
    const [s, e] = [tops[0], tops[tops.length - 1]]
    const head = Math.min(s[1], e[1])
    const above = tops.length === 2 ? holes.filter((o) => o.top > head + 1e-4) : []
    const cut = !above.length
      ? w
      : s[1] < e[1]
        ? Math.min(...above.map((o) => o.x - o.w / 2))
        : Math.max(...above.map((o) => o.x + o.w / 2))
    const middle = s[1] + ((e[1] - s[1]) * cut) / w
    for (const [from, to] of cut < w - 1e-4
      ? [
          [0, cut],
          [cut, w],
        ]
      : [[0, w]])
      k.at(from, 0, 0, 0, () =>
        paintWall(k, {
          w: to - from,
          base,
          tops:
            from || to < w
              ? [
                  [0, from ? middle : s[1]],
                  [to - from, from ? e[1] : middle],
                ]
              : tops,
          holes: holes.filter((o) => o.x > from && o.x < to).map((o) => ({ ...o, x: o.x - from })),
          paint: () => brick,
          phase: phase + from,
        })
      )
    detail?.(w)
  })
}

/** One tiled or slated slope. */
export function slope({ k, frame, eaves }: Bed, ring: Vec2[], plane: Plane, cover: string, lift = 0) {
  tiles(k, { frame, eaves } as HomePlan, { ring, plane }, cover, lift)
}
/** Underside of a roof, `below` its surface. */
export function soffit({ k }: Bed, ring: Vec2[], plane: Plane, below: number, tint: string) {
  const at = (p: Vec2): Point => [p[0], heightAt(plane, p) - below, -p[1]]
  for (let i = 2; i < ring.length; i++) k.tri(at(ring[0]), at(ring[i]), at(ring[i - 1]), tint)
}
/** Raised seams of a metal roof, at right angles to the edge from P to Q. */
export function seams({ k }: Bed, p: Vec2, q: Vec2, plane: Plane, climb: number, step: number, tint: string) {
  const long = Math.hypot(q[0] - p[0], q[1] - p[1])
  const [x, y] = [(q[0] - p[0]) / long, (q[1] - p[1]) / long]
  const n = Math.max(1, Math.round(long / step))
  for (let i = 0; i <= n; i++) {
    const a: Vec2 = [p[0] + (x * long * i) / n, p[1] + (y * long * i) / n],
      b: Vec2 = [a[0] - y * climb, a[1] + x * climb]
    k.rod(a[0], heightAt(plane, a) + 0.012, -a[1], b[0], heightAt(plane, b) + 0.012, -b[1], 0.022, tint, 4)
  }
}

/** Sloping board in wall space with plumb ends, from the left to the right. */
export function rake(k: Kit, a: Vec2, b: Vec2, deep: number, back: number, front: number, tint: string) {
  const at = ([x, y]: Vec2, down: number, z: number): Point => [x, y - down, z]
  const quad = (p: Point, q: Point, r: Point, s: Point) => {
    k.tri(p, q, r, tint)
    k.tri(p, r, s, tint)
  }
  quad(at(a, deep, front), at(b, deep, front), at(b, 0, front), at(a, 0, front))
  quad(at(a, deep, back), at(b, deep, back), at(b, deep, front), at(a, deep, front))
  quad(at(b, deep, front), at(b, deep, back), at(b, 0, back), at(b, 0, front))
  quad(at(a, deep, back), at(a, deep, front), at(a, 0, front), at(a, 0, back))
}
/** Flat many-sided piece of wall in wall space, anticlockwise. */
export function piece(k: Kit, corners: Vec2[], z: number, brick: Coat, phase = 0) {
  face(
    k,
    corners.map(([x, y]): Point => [x, y, z]),
    brick,
    corners.map(([x, y]) => [x + phase, y])
  )
}
/** Bricks set on end, as over an opening or along a band. */
export function soldiers(k: Kit, x0: number, x1: number, low: number, high: number, brick: Coat, z = 0.004) {
  const uv: Vec2[] = [
    [low, x0],
    [low, x1],
    [high, x1],
    [high, x0],
  ]
  face(
    k,
    [
      [x0, low, z],
      [x1, low, z],
      [x1, high, z],
      [x0, high, z],
    ],
    brick,
    uv
  )
}
export { coat, heightAt, toWorld }
export type { Coat, Plane, Frame }
