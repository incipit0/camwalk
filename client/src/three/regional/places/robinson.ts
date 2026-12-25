import type { Vec2 } from '../../../geo'
import { absolute, type Kit } from '../../kit'
import { foundationLevel } from '../../foundations'
import { region } from '../../../geo/region'
import type { Place } from '../placePainters'
import { pave, shrub } from '../placeParts'
import { half, ramp } from './plans/robinson'
import { at, brick, deck, paver, shade } from '../robinsonParts'
import { gardenWall, range } from '../robinsonRanges'
import { quad } from '../wychfieldParts'

// The ramp to the gate of Robinson College and the planting against its walls.
// The Architects' Journal of 5 August 1981 shows the ramp with its brick
// parapets. Its slope follows from the surveyed levels of the pavement and the
// court. The college's aerial view shows dense shrubs, whose kinds are estimated.
const site = region.buildings.find((b) => b.id === 'w12390499')!

function paintRamp(k: Kit) {
  const [[x, z], [X, Z]] = ramp,
    length = Math.hypot(X - x, Z - z),
    low = k.ground(x, z) + 0.015,
    high = foundationLevel(site) + deck
  // Brick paving leads up from the pavement.
  const [u, v] = [(X - x) / length, (Z - z) / length],
    clear = half - 0.34
  const apron = ([s, t]: Vec2): Vec2 => [x + u * s - v * t, z + v * s + u * t]
  pave(
    k,
    (
      [
        [-3.4, -clear],
        [0.02, -clear],
        [0.02, clear],
        [-1.5, clear],
      ] as Vec2[]
    ).map(apron),
    -0.012,
    paver
  )
  absolute(k, () =>
    k.at(x, 0, z, Math.atan2(z - Z, X - x), () => {
      k.tri([0, low, -clear], [0, low, clear], [length, high, clear], paver)
      k.tri([0, low, -clear], [length, high, clear], [length, high, -clear], paver)
      for (const s of [-1, 1]) {
        const rise = 0.95
        const wall = (w: number, base: number) => {
          const d = s * w
          k.tri([0, base, d], [length, base, d], [length, high + rise, d], brick)
          k.tri([0, base, d], [length, high + rise, d], [0, low + rise, d], brick)
        }
        wall(half, low - 1.6)
        wall(clear, low - 0.2)
        // Bricks on edge round off the top.
        const [a, b] = [s * (clear - 0.04), s * (half + 0.04)],
          mid = (a + b) / 2
        for (const [p, q, y, Y] of [
          [a, mid, 0, 0.13],
          [mid, b, 0.13, 0],
        ]) {
          k.tri([0, low + rise + y, p], [length, high + rise + y, p], [length, high + rise + Y, q], shade)
          k.tri([0, low + rise + y, p], [length, high + rise + Y, q], [0, low + rise + Y, q], shade)
        }
        k.at(0, 0, s * ((half + clear) / 2), -Math.PI / 2, () =>
          quad(k, -0.17, 0.17, low - 0.4, low + rise + 0.06, 0, brick)
        )
      }
    })
  )
}

const greens = ['#4f7040', '#5d7f45', '#6b8450', '#47653c']

const place: Place = {
  *paint(k) {
    paintRamp(k)
    yield
    // The mapped outline runs about 3 m in front of the garden wall. A planted border fills it.
    const herschel = range[0],
      edge: Vec2[] = [
        [-871, -82.3],
        [-924.1, -93.2],
      ]
    const [from, to] = [at(herschel, 61, gardenWall - 0.1), at(herschel, 3, gardenWall - 0.1)]
    // Short lengths follow the ground.
    const between = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    for (let i = 0; i < 18; i++) {
      const [t, T] = [i / 18, (i + 1) / 18]
      const bed = [
        between(edge[0], edge[1], t),
        between(edge[0], edge[1], T),
        between(from, to, T),
        between(from, to, t),
      ]
      pave(k, bed, -0.02, 'grass:#5c6b41')
    }
    yield
    const n = 24
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5 + 0.25 * Math.sin(i * 2.4)) / n,
        lean = 0.45 + 0.12 * Math.sin(i * 5.1)
      const p = (axis: 0 | 1) => {
        const a = edge[0][axis] + (edge[1][axis] - edge[0][axis]) * t,
          b = from[axis] + (to[axis] - from[axis]) * t
        return a + (b - a) * lean
      }
      if (i % 6 !== 4) shrub(k, p(0), p(1), 0.8 + 0.35 * Math.abs(Math.sin(i * 1.7)), greens[i % 4])
      if (i % 4 === 3) yield
    }
    // Shrubs on both sides of the ramp and beside the library window.
    for (const [x, z, size, tint] of [
      [-823.6, -50.6, 1.5, 0],
      [-821.4, -47.8, 1.2, 2],
      [-825.6, -53, 1.1, 1],
      [-818.8, -45.3, 0.9, 3],
      [-818.2, -57.6, 1.6, 1],
      [-815.6, -53.8, 1.4, 0],
      [-820.2, -60, 1.1, 2],
      [-813.2, -50.8, 1, 3],
      [-842.6, -43, 1.2, 1],
      [-838.4, -44.8, 1.1, 0],
      [-852.6, -46, 1.2, 3],
    ])
      shrub(k, x, z, size, greens[tint])
  },
}
export default place
