import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { rigid } from '../../kit'
import { nearest } from '../../streetPlan'
import { turned } from '../clareHallParts'
import { brianPippard } from '../clareHallPippard'
import type { Place } from '../placePainters'
import { pave, shrub } from '../placeParts'
import { strip } from '../ruralParts'
import { bench } from '../wychfieldParts'
import plan, { bed, lamps } from './plans/clareHallGarden'

// The garden between the Stoker, Barnett and Pippard buildings of Clare Hall.
//   Paths of pale slabs with brick edges, globe lamps and birches, June 2000:
//   https://www.cambridge2000.com/cambridge2000/html/0006/P6271538.html
//   The same lawn from the west, April 2000: https://www.cambridge2000.com/cambridge2000/html/0004/P4070627.html
// Paths and lawns follow the map. Estimates: the places of the lamps, benches and shrubs, and the
// shape of the bronze figure in its round bed.
const slabs = 'flags:#d5cfc2',
  brick = 'herringbone:#a9705c',
  bronze = 'metal:#6f6748',
  steel = 'metal:#4d565c'
const paths = region.roads.filter((f) => plan.ways.includes(f.id))
const greens = ['#6d8a4a', '#86955a', '#5d7f45', '#7c8f63']

const place: Place = {
  homes: { w161481369: brianPippard },
  ribbon(k, f, _i, s) {
    strip(k, s, -0.62, 0.62, slabs, -0.012)
    // The brick edges stop where another path runs through them.
    const others = paths.filter((p) => p.id !== f.id),
      n = Math.max(1, Math.round(s.d / 0.25))
    for (const side of [-1, 1]) {
      let from = 0
      for (let i = 0; i <= n; i++) {
        const [x, , z] = s.point(Math.min(1, (i + 0.5) / n), side * 0.73, 0)
        const open = others.some(({ points }) =>
          points.slice(1).some((b, j) => nearest(x, z, points[j], b) < 0.66 ** 2)
        )
        if (i < n && !open) continue
        if (i > from) strip(k, s, side * 0.62, side * 0.84, brick, -0.012, from / n, i / n)
        from = i + 1
      }
    }
  },
  *paint(k) {
    const [x, z, r] = bed,
      n = 16
    const ring = (q: number) =>
      Array.from({ length: n }, (_, i): Vec2 => {
        const a = (i / n) * 2 * Math.PI
        return [x + q * Math.cos(a), z + q * Math.sin(a)]
      })
    pave(k, ring(r + 0.24), -0.006, brick)
    pave(k, ring(r), 0.006, 'aggregate:#6f5a47')
    yield
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 2 * Math.PI
      shrub(k, x + 1.3 * Math.cos(a), z + 1.3 * Math.sin(a), 0.42 + (i % 3) * 0.08, greens[i % 4])
    }
    rigid(k, k.ground(x, z), () => {
      k.box(x, 0.35, z, 0.7, 0.9, 0.7, 'stone:#4b4d4f')
      // Seated figure: seat, legs, body, shoulders and head.
      k.box(x, 0.98, z, 0.46, 0.36, 0.44, bronze, 0, 0.4)
      k.rod(x - 0.1, 1.1, z, x - 0.16, 0.85, z + 0.36, 0.08, bronze, 6)
      k.rod(x + 0.1, 1.1, z, x + 0.12, 0.85, z + 0.38, 0.08, bronze, 6)
      const body: [number, number][] = [
        [0.16, 1.14],
        [0.2, 1.67],
        [0.09, 1.77],
        [0.08, 1.8],
        [0.1, 1.92],
        [0.05, 2],
        [0, 2],
      ]
      turned(k, x, z, body, bronze)
    })
    yield
    for (const [x, z] of lamps)
      rigid(k, k.ground(x, z), () => {
        k.cyl(x, 1.1, z, 0.035, 0.05, 2.3, steel, 8)
        k.ball(x, 2.41, z, 0.19, 0.17, 0.19, '#f0eee6')
      })
    yield
    // Planting at the foot of the walls.
    const beds: [Vec2, Vec2, number][] = [
      [[-956.8, -34.2], [-945.2, -31.8], 8],
      [[-973.4, -0.9], [-966.6, 0.6], 5],
      [[-961.4, 1.9], [-955.4, 3.1], 5],
    ]
    for (const [a, b, n] of beds) {
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1)
        shrub(
          k,
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t,
          0.5 + ((i * 3) % 4) * 0.14,
          greens[(i * 3) % 4]
        )
      }
      yield
    }
    for (const [x, z, yaw] of [
      [-958.6, -14.6, -0.2],
      [-969.8, -20.4, 1.37],
    ])
      k.at(x, k.ground(x, z), z, yaw, () => bench(k, 1.7, 'wood:#a98a63'))
  },
}
export default place
