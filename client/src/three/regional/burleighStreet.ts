import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import type { roadSection } from './roadSection'

// Pedestrian section from Fitzroy Street to Adam and Eve Street. The 2019
// masterplan shows continuous paving and cycle parking. The council records
// a mix of pavers and modular paving. Colour, courses and drains are estimates.
// https://www.greatercambridgeplanning.org/media/vtzjorw0/grafton-area-masterplan-spd.pdf#page=35
// https://www.cambridgeshire.gov.uk/residents/travel-roads-and-parking/highway-projects/capital-maintenance-programme/pavement-improvements
export const burleighWay = 'w134757107'

// Station along the mapped way and distance from its axis in metres.
// Extend the edge a little under each wall. Carry the aisle over the ends
// of the crossing ways, including the fork at the Grafton entrance.
const grafton: Vec2[] = [
  [0, 12.6],
  [3.5, 15.8],
  [9.6, 9.7],
  [11.8, 11.8],
  [21.2, 2.68],
  [24.6, 2.76],
  [26.4, 4.77],
  [47.8, 5.94],
  [51.5, 5.7],
  [106.5, 5.3],
  [122.6, 5.22],
  [126.9, 5.2],
  [150.9, 5.1],
  [163.2, 4.6],
  [163.23, 5.85],
  [179, 5.38],
]
const shops: Vec2[] = [
  [0, 8.17],
  [8.4, 6.1],
  [9.5, 4.02],
  [21.6, 4.34],
  [97.4, 5.13],
  [120.9, 5.03],
  [153.6, 5.22],
  [161.3, 5.13],
  [179, 5.38],
]

type Section = ReturnType<typeof roadSection>

// Use one station and texture frame along both parades. The central
// aisle and the threshold aprons partition the ground without layering
// coplanar strips. Keep it flush with the other pedestrian crossings.
export function burleighPaving(k: Pick<Kit, 'tri'>, { point, d }: Section) {
  const y = -0.004
  function strip(
    s: number,
    t: number,
    left: number,
    right: number,
    finish: string,
    endLeft = left,
    endRight = right
  ) {
    const a = point(s / d, left, y),
      b = point(s / d, right, y),
      c = point(t / d, endRight, y),
      e = point(t / d, endLeft, y)
    const u: Vec2 = [s, left],
      v: Vec2 = [s, right],
      w: Vec2 = [t, endRight],
      r: Vec2 = [t, endLeft]
    k.tri(a, b, c, finish, [u, v, w])
    k.tri(a, c, e, finish, [u, w, r])
  }
  // Break the long brick field with pale crossings and narrow dark headers.
  let start = 0
  for (const at of [5.8, 22.7, 45.5, 65.2, 92, 115.4, 143.2, 171.9]) {
    strip(start, at - 0.6, -1.95, 1.95, 'herringbone:#e1b49c')
    strip(at - 0.6, at - 0.46, -1.95, 1.95, 'pavers:#b4a08d')
    strip(at - 0.46, at + 0.46, -1.95, 1.95, 'flags:#c2b7a7')
    strip(at + 0.46, at + 0.6, -1.95, 1.95, 'pavers:#b4a08d')
    start = at + 0.6
  }
  strip(start, d, -1.95, 1.95, 'herringbone:#e1b49c')
  for (const side of [-1, 1]) {
    const edge = (a: number, b: number, tint: string) => strip(0, d, side < 0 ? -b : a, side < 0 ? -a : b, tint)
    edge(1.95, 2.11, 'pavers:#b2a08d')
    edge(2.11, 2.204, 'grate:#928879')
    edge(2.204, 2.25, 'stone:#968a7b')
    const profile = side < 0 ? grafton : shops
    for (let i = 1; i < profile.length; i++) {
      const [s, p] = profile[i - 1],
        [t, q] = profile[i]
      const end = Math.min(t, d)
      const finish = 'flags:#d8cdb7'
      if (side < 0) strip(s, end, -p, -2.25, finish, -q, -2.25)
      else strip(s, end, 2.25, p, finish, 2.25, q)
    }
  }
}
