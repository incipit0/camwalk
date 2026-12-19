import type { Feature, Vec2 } from '../geo'
import { fountain } from './CitySurface'
import type { Kit } from './kit'
import { marketRoofs } from './streetPlan'

type Point = [number, number, number]

// The aisle axis follows the long sides of the pitches. Offsets, gully
// positions and falls are estimates. Existing granite, bond changes and
// dished channels in the council's survey, section 5.4, p.23:
// https://www.cambridge.gov.uk/media/eatdsw1l/schedule-7_structural-and-civil-engineering.pdf#page=24
const c = Math.cos(0.12)
const s = Math.sin(0.12)
const place = (x: number, z: number): Vec2 => [fountain[0] + c * x + s * z, fountain[1] - s * x + c * z]

export function marketPaving(k: Pick<Kit, 'tri'>, square: Feature) {
  const left = -19.8,
    right = 18.81,
    north = -20.7,
    south = 26.1
  // The eight open canopies are holes in the mapped plaza. The granite
  // continues beneath them. Preserve the separate opening on Market Hill.
  const openings =
    square.holes?.filter(
      ([a]) => !marketRoofs.some(({ points }) => points.some(([x, z]) => x === a[0] && z === a[1]))
    ) ?? []
  const field = [place(left, north), place(left, south), place(right, south), place(right, north)]
  const lip = -0.026

  // Cut the channels and ironwork into the same surface, avoiding
  // overlapping planes. Long stones run across the aisle and turn at the drains.
  function point(x: number, z: number, y: number): Point {
    const [u, v] = place(x, z)
    return [u, x === left || x === right || z === north || z === south ? lip : y, v]
  }
  function strip(
    x: number,
    u: number,
    z: number,
    v: number,
    low: number,
    high: number,
    tint: string,
    turn = false
  ) {
    const a = point(x, z, low),
      b = point(x, v, low)
    const d = point(u, z, high),
      e = point(u, v, high)
    const uv = (i: number, j: number): Vec2 => (turn ? [j * 0.83, i] : [i * 0.78, -j * 1.09])
    k.tri(a, b, e, tint, [uv(x, z), uv(x, v), uv(u, v)])
    k.tri(a, e, d, tint, [uv(x, z), uv(u, v), uv(u, z)])
  }
  // Short end courses meet the surrounding apron without a raised step.
  const from = north + 0.36,
    to = south - 0.36
  const level = -0.002,
    bed = -0.014
  function course(x: number, u: number, low: number, high: number, tint: string, turn = false) {
    strip(x, u, north, from, low, high, 'setts:#b19c95', true)
    strip(x, u, from, to, low, high, tint, turn)
    strip(x, u, to, south, low, high, 'setts:#a89a94', true)
  }
  function drain(x: number, gully: number) {
    const start = x - 0.18,
      end = x + 0.18
    course(x - 0.3, start, level, bed, 'setts:#a1938f', true)
    course(end, x + 0.3, bed, level, 'setts:#a1938f', true)
    const line = (a: number, b: number, tint: string) => strip(start, end, a, b, bed, bed, tint, true)
    line(north, from, 'setts:#a59a92')
    line(from, gully - 0.25, 'setts:#948783')
    line(gully - 0.25, gully - 0.22, 'metal:#423e3b')
    line(gully - 0.22, gully + 0.22, 'grate:#474643')
    line(gully + 0.22, gully + 0.25, 'metal:#423e3b')
    line(gully + 0.25, to, 'setts:#948783')
    line(to, south, 'setts:#a59a92')
  }
  // Reuse the variegated granite finish from Green Street. Its stone and
  // weather variation stays in the same draw batch as that street.
  const granite = 'greenSetts:#c8b0ac'
  course(left, left + 0.42, level, level, 'setts:#b1a199', true)
  let cursor = left + 0.42
  for (const [x, z] of [
    [-17.26, 12.3],
    [-10.34, 0.7],
    [8.94, -11.6],
  ]) {
    course(cursor, x - 0.3, level, level, granite)
    drain(x, z)
    cursor = x + 0.3
  }
  course(cursor, right - 0.42, level, level, granite)
  course(right - 0.42, right, level, level, 'setts:#b1a199', true)
  return { apron: { ...square, holes: [...openings, field] }, lip }
}
