import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import type { Place } from '../placePainters'
import { alongParts, cycleStand, lampColumn, shrub, type P3 } from '../placeParts'
import { sloping } from '../stPetersFront'
import { beds, bollards, court, lamps, northRail, northStands, stands, yaw } from './plans/gurdonCourt'

// The entrance court of the Gurdon Institute on Tennis Court Road.
// Pale slabs with darker bands, low beds and slim lamps: Cambridge 2000, taken in 2004,
//   P71915831. Walls: OpenStreetMap. The two trees: Environment Agency 1 m survey.
// Estimated: spacing of the bands, the beds, the bollards on the line of the footway, the
// cycle stands, and the rail and stands beside the Sanger Building to the north.
const slabs = 'flags:#ece9e2',
  band = 'flags:#b8b4ac',
  steel = 'metal:#c3c6c4',
  edge = 'portland:#fffdf6'
/** Below the ribbons of the mapped paths. */
const level = -0.034

/** Limits of the court from the entrance front, with the line of the footway beyond. */
const [south, north] = [-1.76, 23.25],
  street = (u: number) => 16.1 + (u - 3.9) * 0.016

/** Slabs and bands side by side, so that no two sheets share a level. */
function* paving(k: Kit) {
  const cuts = (from: number, to: number, n: number) => {
    const wide = 0.38,
      field = (to - from - wide * (n - 1)) / n
    return Array.from({ length: 2 * n - 1 }, (_, i): [number, number, boolean] => {
      const start = from + Math.floor(i / 2) * (field + wide) + (i % 2 ? field : 0)
      return [start, start + (i % 2 ? wide : field), i % 2 > 0]
    })
  }
  for (const [u, U, dark] of cuts(south, north, 6)) {
    for (const [v, V, cross] of cuts(0, 16, 4)) {
      const last = V > 15.9
      const corners = [court(u, v), court(U, v), court(U, last ? street(U) : V), court(u, last ? street(u) : V)]
      sloping(
        k,
        corners.map(([x, z]): P3 => [x, level, z]),
        dark || cross ? band : slabs
      )
    }
    yield
  }
  // Recesses at both ends of the front
  for (const [u, U, v] of [
    [south, -0.02, -1.34],
    [21.03, north, -0.88],
  ])
    sloping(
      k,
      [court(u, v), court(U, v), court(U, 0), court(u, 0)].map(([x, z]): P3 => [x, level, z]),
      slabs
    )
  yield
}

function* planting(k: Kit) {
  for (const [i, [u, U, v, V]] of beds.entries()) {
    const ring: Vec2[] = [court(u, v), court(U, v), court(U, V), court(u, V)]
    sloping(
      k,
      ring.map(([x, z]): P3 => [x, 0.24, z]),
      'matte:#5d4c3b'
    )
    yield* alongParts(k, [...ring, ring[0]], 6, (size) => {
      k.box(0, 0.12, 0, size + 0.3, 0.44, 0.3, 'stock:#fff6e6')
      k.box(0, 0.37, 0, size + 0.36, 0.08, 0.36, edge)
    })
    const n = Math.round((U - u) / 1.1)
    for (let j = 0; j < 2 * n; j++) {
      const at = court(
        u + 0.55 + ((j % n) + (j < n ? 0 : 0.35)) * ((U - u - 1.1) / (n - 0.65)),
        v + (j < n ? 0.75 : V - v - 0.75)
      )
      shrub(
        k,
        ...at,
        0.62 + ((j * 5 + i) % 4) * 0.12,
        ['#5d7f45', '#6f8a52', '#4d6b3c', '#7c8f5a'][(j * 3 + i) % 4]
      )
      yield
    }
  }
}

function* objects(k: Kit) {
  for (const [x, z] of lamps) lampColumn(k, x, z, yaw - Math.PI / 2, 5, steel)
  yield
  terrain(k, () => {
    for (const [x, z] of bollards)
      k.at(x, 0, z, 0, () => {
        k.cyl(0, 0.45, 0, 0.055, 0.055, 1, steel, 12)
        k.cyl(0, 0.96, 0, 0.04, 0.055, 0.025, steel, 12)
        k.cyl(0, 0.86, 0, 0.057, 0.057, 0.05, '#33383b', 12)
      })
    for (const [x, z] of [...stands, ...northStands])
      k.at(x, 0, z, yaw + Math.PI / 2, () => cycleStand(k, 0, 0, steel))
  })
  yield
  yield* alongParts(k, northRail, 1.6, (size, _, last) => {
    for (const y of [0.45, 0.78, 1.08]) k.rod(-size / 2, y, 0, size / 2, y, 0, 0.022, 'metal:#858b8e', 6)
    for (const x of last ? [-size / 2, size / 2] : [-size / 2])
      k.box(x, 0.5, 0, 0.05, 1.2, 0.05, 'metal:#858b8e')
  })
}

const place: Place = {
  *paint(k) {
    yield* paving(k)
    yield* planting(k)
    yield* objects(k)
  },
}
export default place
