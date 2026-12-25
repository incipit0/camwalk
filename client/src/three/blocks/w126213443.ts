import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { brick, concrete, edge, seams, wall, type Part } from '../regional/newHallRanges'
import { sheet, type P3 } from '../regional/placeParts'
import { glass, hole, quad, type Hole } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Pearl House, Murray Edwards College, first-year rooms by Austin-Smith:Lord,
// 1994 to 1995. Plan from OpenStreetMap. Eaves, ridges, the change from four
// storeys to three and the lower stair joint: Environment Agency 1 m lidar.
// No close photograph was found. White walls, close-set white windows, deep eaves
// and a grey roof are seen from the road, 20 June 2008,
//   https://www.geograph.org.uk/photo/851750
// Window sizes, balconies, bands and doors are estimated from Paula Browne House,
// by the same architects in the same year.
const light = '#dcdeda',
  tint = 'glass:#4a5f69',
  sea = 'matte:#a9c4ba',
  metal = 'metal:#8a9092',
  rib = 'metal:#9aa0a1',
  gutter = 'metal:#5b6163'

/** A pair of lights. Every fourth has a coloured panel in its foot. */
function pair(x: number, y: number, i: number, w = 1.5, h = 1.35): Part {
  const o = hole(x, w, y, h)
  return {
    hole: o,
    paint(k) {
      glass(k, o, -0.17, { tint, frame: light, lights: 2 })
      if (i % 4 === 1) quad(k, o.l + 0.07, o.r - 0.07, o.y + 0.07, o.y + 0.45, -0.14, sea)
      else if (i % 3)
        quad(
          k,
          i % 2 ? o.l + 0.06 : o.r - 0.5,
          i % 2 ? o.l + 0.5 : o.r - 0.06,
          o.y + 0.06,
          o.Y - 0.06,
          -0.155,
          'glass:#a9aca4'
        )
    },
  }
}
function rooms(
  from: number,
  to: number,
  bays: number,
  floors: number[],
  skip: (bay: number) => boolean = () => false
) {
  return floors.flatMap((y, f) =>
    Array.from({ length: bays }, (_, i) => i)
      .filter((i) => !skip(i))
      .map((i) => pair(from + ((i + 0.5) * (to - from)) / bays, y + 0.95, i * 3 + f * 5))
  )
}
/** Shared kitchens look out over a balcony within the wall. */
const balcony = (x: number, y: number): Part => {
  const o: Hole = { ...hole(x, 3, y + 0.1, 2.3), deep: 1 }
  return {
    hole: o,
    paint(k) {
      glass(k, o, -0.98, { tint, frame: light, lights: 3, bars: [0.42] })
      quad(k, o.l, o.r, o.y, o.y + 0.95, -0.06, 'glass:#7f9f9a')
      k.box(x, o.y + 0.98, -0.05, 3, 0.06, 0.07, light)
    },
  }
}

/** Glazed stair front with entrance doors. */
function stair(k: Kit, w: number, base: number, top: number, door: number, y: number) {
  const o: Hole = { l: 0.5, r: w - 0.5, y: base, Y: top - 0.6 }
  wall(
    k,
    [0, w],
    [base, top],
    [
      {
        hole: o,
        paint(k) {
          const bars = Array.from({ length: 12 }, (_, i) => (i * 1.45 + 2.35 - base) / (o.Y - base)).filter(
            (v) => v < 0.95
          )
          glass(k, o, -0.17, { tint: 'glass:#5b8886', frame: light, lights: 5, bars, bar: 0.08 })
        },
      },
    ]
  )
  k.box(door, y + 1.12, -0.06, 1.86, 2.26, 0.1, light)
  for (const s of [-1, 1]) {
    k.box(door + s * 0.45, y + 1.08, -0.01, 0.84, 2.14, 0.06, '#2f5a86')
    k.box(door + s * 0.45, y + 1.25, 0.025, 0.56, 1.5, 0.02, 'glass:#5b8886')
    k.rod(door + s * 0.12, y + 0.8, 0.07, door + s * 0.12, y + 1.4, 0.07, 0.018, 'metal:#c3c6c4', 6)
  }
  k.box(door, y + 2.5, 0.55, 2.6, 0.12, 1.3, concrete)
}

const south = { eaves: 11.45, ridge: 12.85, floors: [-0.45, 2.5, 5.45, 8.4] },
  north = { east: 10.05, west: 10.35, ridge: 11.45, floors: [0.85, 3.85, 6.85] }

const model: BuildingDetail = {
  id: 'w126213443',
  name: 'Pearl House, Murray Edwards College',
  view: [-689, -1152.5, -704.6, -1133.5, 5.5],
  wall: brick,
  eaves: south.eaves,
  roofRise: 0,
  mass(k, { points: p }) {
    if (p.length !== 16) return false
    const face = (
      i: number,
      base: number,
      Y: number,
      parts: (w: number) => Part[] = () => [],
      bands: number[] = []
    ) =>
      edge(k, p[i], p[(i + 1) % 16], (w) => {
        wall(k, [0, w], [k.scope === 'building' ? -0.12 : base, Y], parts(w))
        for (const y of bands) k.box(w / 2, y + 0.02, 0.01, w, 0.2, 0.06, concrete)
      })
    const lower = south.floors.slice(1),
      upper = north.floors.slice(1)

    // South part: four storeys below a symmetrical roof
    const flat = (w: number) => [
      ...rooms(0.8, w - 0.6, 8, south.floors, (i) => i === 3),
      balcony(0.8 + 3.5 * ((w - 1.4) / 8), south.floors[1]),
      balcony(0.8 + 3.5 * ((w - 1.4) / 8), south.floors[2]),
      balcony(0.8 + 3.5 * ((w - 1.4) / 8), south.floors[3]),
      pair(0.8 + 3.5 * ((w - 1.4) / 8), south.floors[0] + 0.95, 1, 2.4),
    ]
    face(2, -0.56, south.eaves, flat, lower)
    face(14, -0.64, south.eaves, flat, lower)
    face(0, -0.65, south.eaves, () => [], lower)
    edge(k, p[0], p[1], (w) => {
      const y = k.scope === 'building' ? 0 : -0.48
      k.box(w / 2, y + 1.1, 0.03, 1.14, 2.24, 0.1, light)
      k.box(w / 2, y + 1.06, 0.08, 0.94, 2.1, 0.05, '#2f5a86')
      k.box(w / 2, y + 1.3, 0.11, 0.6, 1.3, 0.02, 'glass:#5b8886')
      k.box(w / 2, y + 2.45, 0.45, 1.7, 0.12, 0.9, concrete)
    })
    face(
      1,
      -0.64,
      south.eaves,
      (w) => {
        const o = hole(w / 2, 1.2, 0.4, 10.4)
        return [
          {
            hole: o,
            paint: (k) =>
              glass(k, o, -0.17, { tint, frame: light, lights: 2, bars: [0.13, 0.27, 0.41, 0.55, 0.69, 0.83] }),
          },
        ]
      },
      lower
    )
    face(15, -0.65, south.eaves, (w) => south.floors.slice(1).map((y) => pair(w / 2, y + 0.95, 2, 1.2)), lower)

    // North part: three storeys, with an open corner towards the service yard
    face(6, -0.16, north.east, (w) => rooms(0.6, w - 0.4, 10, north.floors), upper)
    face(10, -0.34, north.west, (w) => rooms(0.4, w - 0.6, 8, north.floors), upper)
    face(9, -0.34, north.west, () => [], upper)
    face(8, -0.47, 11.2, (w) => north.floors.slice(1).map((y) => pair(w / 2, y + 0.95, 1)), upper)

    // Stair joint, lower on the east side
    const steps = [0.05, 0.12]
    face(3, -0.19, 11.4)
    face(5, -0.16, north.east)
    face(11, -0.16, north.west)
    face(13, -0.16, 11.6)
    edge(k, p[4], p[5], (w) =>
      stair(k, w, k.scope === 'building' ? -0.12 : -0.19, 9.35, 4.9, k.scope === 'building' ? 0 : steps[0])
    )
    edge(k, p[12], p[13], (w) =>
      stair(k, w, k.scope === 'building' ? -0.12 : -0.16, 11.65, 5.3, k.scope === 'building' ? 0 : steps[1])
    )

    /** One slope between two heights, from its eaves to the ridge. */
    const slope = (l: number, r: number, [z, y]: Vec2, [Z, Y]: Vec2, n: number) => {
      const ring: P3[] = [
        [l, y, z],
        [r, y, z],
        [r, Y, Z],
        [l, Y, Z],
      ]
      sheet(k, z > Z ? ring : ring.reverse(), metal)
      if (n) seams(k, [[l + 0.1, z], y], [[r - 0.1, z], y], [[l + 0.1, Z], Y], n, rib)
    }
    const drip = (l: number, r: number, z: number, y: number, s: 1 | -1) => {
      k.box((l + r) / 2, y - 0.02, z + s * 0.05, r - l, 0.14, 0.14, gutter)
      const ring: P3[] = [
        [l, y - 0.05, z],
        [r, y - 0.05, z],
        [r, y - 0.05, z - s * 0.6],
        [l, y - 0.05, z - s * 0.6],
      ]
      sheet(k, s > 0 ? ring.reverse() : ring, '#d8d7d0')
    }
    edge(k, p[2], p[3], () => {
      const [l, r, d] = [-0.35, 34.3, 13.15],
        mid = -d / 2,
        fall = (0.5 * (south.ridge - south.eaves)) / (d / 2)
      slope(l, r, [0.5, south.eaves - fall], [mid, south.ridge], 28)
      slope(l, r, [-d - 0.5, south.eaves - fall], [mid, south.ridge], 28)
      drip(l, r, 0.5, south.eaves - fall, 1)
      drip(l, r, -d - 0.5, south.eaves - fall, -1)
      for (const [x, s] of [
        [0, -1],
        [34.22, 1],
      ])
        k.at(x, 0, mid, (s * Math.PI) / 2, () =>
          k.tri([-d / 2, south.eaves, 0], [d / 2, south.eaves, 0], [0, south.ridge - 0.03, 0], brick)
        )
      // Pale soffit where the south-west corner steps back below the roof
      sheet(
        k,
        [
          [-0.02, 11.43, -13.5],
          [2.3, 11.43, -13.5],
          [2.3, 11.43, -9.05],
          [-0.02, 11.43, -9.05],
        ],
        '#dfded7'
      )
      // Flat roofs of the joint
      const flatRoof = (a: number, b: number, y: number) =>
        sheet(
          k,
          [
            [34.2, y, a],
            [42.2, y, a],
            [42.2, y, b],
            [34.2, y, b],
          ],
          'matte:#8f8f8a'
        )
      flatRoof(-5.5, -10.6, 9.3)
      flatRoof(-10.6, -15.7, 11.55)
      k.at(38.2, 0, -10.6, 0, () => quad(k, -4, 4, 9.3, 11.65, 0, brick))
      // End of the higher part above the lower roof
      k.at(34.22, 0, 0, Math.PI / 2, () => quad(k, 5.4, 10.6, 9.25, south.eaves, 0, brick))
      // and above the lower roof of the north part
      k.at(41.87, 0, 0, Math.PI / 2, () => quad(k, 10.6, 15.7, 9.25, 11.65, 0, brick))
    })
    edge(k, p[6], p[7], () => {
      const [l, m, r] = [-0.25, 32.62, 38.42],
        ridge = -10,
        rise = (north.ridge - north.east) / 10
      slope(l, m, [0.5, north.east - rise / 2], [ridge, north.ridge], 27)
      slope(m, r, [0.5, north.east - rise / 2], [-8.76, north.east + 8.76 * rise], 4)
      slope(l, m, [-13.05, north.west - 0.15], [ridge, north.ridge], 27)
      drip(l, r, 0.5, north.east - rise / 2, 1)
      drip(l, m, -13.05, north.west - 0.15, -1)
      // Walls below the two slopes at each end
      const gable = (x: number, s: 1 | -1, to: number) =>
        k.at(x, 0, 0, (s * Math.PI) / 2, () => {
          const u = (z: number) => -s * z
          const ring: P3[] = [
            [u(0), s < 0 ? 9.25 : 10, 0],
            [u(to), s < 0 ? 9.25 : 10, 0],
          ]
          if (to < ridge) ring.push([u(to), north.west - 0.03, 0], [u(ridge), north.ridge - 0.03, 0])
          else ring.push([u(to), north.east - to * rise - 0.03, 0])
          ring.push([u(0), north.east - 0.02, 0])
          sheet(k, s > 0 ? ring : ring.reverse(), brick)
        })
      gable(-0.02, -1, -12.5)
      gable(m, 1, -12.6)
    })
    return true
  },
}
export default model
