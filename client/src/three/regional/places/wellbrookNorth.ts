import type { Feature, Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { length } from '../../streetPlan'
import { parkedCar, streetParking } from '../parking'
import { lampColumn, type P3 } from '../placeParts'
import type { Place } from '../placePainters'
import type { roadSection } from '../roadSection'
import { hedgerow } from '../cotonHedge'
import { beside, sapling, tuft } from '../ruralParts'
import { bush, thornBelt } from '../wellbrookBelt'
import { belt, car, foot, lamps, main, saplings, screen, shrubs, sign } from './plans/wellbrookNorth'
import ground from './wellbrookGround'

// Wellbrook Way, Girton, at and north-west of the crossroads: paving, the green,
// street planting and lamps, and the public footpath behind the estate.
//
// Seen on 1 September 2012, Hugh Venables, CC BY-SA 2.0: reddish asphalt, weeds
// along concrete kerbs, a band of pale setts, grey-brown blocks, the lamp and
// the car at the corner of the green, its shrubs and the leaning round sign.
// https://www.geograph.org.uk/photo/3154134
// The hawthorn and bramble belt with its gaps to the field, same day:
// https://www.geograph.org.uk/photo/3154142 and /3154151
// Pale gravel path between mown grass and the belt, and cars at both kerbs of the
// main street: aerial view of Girton Green by its operator, file dated July 2024.
// Belt position, depth and height, the hedge beside the green, low shrubs and
// young trees: Environment Agency 1 m LiDAR, 11 December 2019.
// Ways and the green: OpenStreetMap contributors, read December 2026.
//
// Estimated: the surface of the two short paths, exact lamp places beyond the
// crossroads, all species, the gap in the belt, about 3 m clear, and the parked cars.
// The survey puts the bank beside Girton Green 0.8 to 1 m above the path. The
// shared ground, which people walk on, rises about half as much.

const blocks = 'herringbone:#b6bcbe',
  granite = 'setts:#d3d8de',
  patch = 'asphalt:#85807c',
  gravel = 'aggregate:#cdbd9d',
  worn = 'aggregate:#9c9468',
  mown = 'grass:#86a85c',
  rough = 'grass:#8b9a55'

/** The bright shrubs along the street in the photograph. */
const lime = ['#d3e08c', '#bfd27c', '#dfe6a2', '#abc470']

/** Block paving shares the grid of the neighbouring streets, square to the main street. */
const grid = ([x, , z]: P3): Vec2 => [
  (x + 1830.8) * 0.78379 + (z + 2859) * 0.62102,
  (z + 2859) * 0.78379 - (x + 1830.8) * 0.62102,
]
/** Corners in order round the outline, clockwise as seen from above on the map. */
function quad(k: Kit, [a, b, c, d]: P3[], finish: string) {
  k.tri(a, c, b, finish, [a, c, b].map(grid))
  k.tri(a, d, c, finish, [a, d, c].map(grid))
}

type Section = ReturnType<typeof roadSection>
/** Flat strip across part of a way, from t to u along it and l to r to its right. */
function band(
  k: Kit,
  { point }: Section,
  t: number,
  u: number,
  l: number,
  r: number,
  y: number,
  finish: string
) {
  const p = [point(t, l, y), point(t, r, y), point(u, r, y), point(u, l, y)],
    uv = p.map(grid)
  k.tri(p[0], p[1], p[2], finish, uv.slice(0, 3))
  k.tri(p[0], p[2], p[3], finish, [uv[0], uv[2], uv[3]])
}

function street(k: Kit, f: Feature, index: number, s: Section) {
  ground.ribbon!(k, f, index, s)
  if (f.id === 'w1369947957') {
    // Setts mark both ends of the asphalt, each with a repaired joint beside them.
    for (const [a, b, l, r, y, finish] of [
      [0, 1.25, -s.half, s.half, -0.001, granite],
      [1.25, 1.65, -2.4, 2.7, -0.006, patch],
      [s.d - 1.25, s.d, -s.half, s.half, -0.001, granite],
      [s.d - 1.75, s.d - 1.25, -2.5, 2.3, -0.006, patch],
      [9.4, 15.6, -2.2, -1.2, -0.0075, patch],
      [30.2, 31.3, -2.95, 0.9, -0.0075, patch],
      [50.6, 57.4, 0.7, 1.8, -0.0075, patch],
      [18, 18.46, 2.55, 2.89, -0.005, 'grate:#5c5e5d'],
      [51.4, 51.86, -2.89, -2.55, -0.005, 'grate:#5c5e5d'],
      [62.6, 63.06, -2.89, -2.55, -0.005, 'grate:#5c5e5d'],
      [40.4, 41.06, -0.5, 0.16, -0.006, 'grate:#77797a'],
    ] as [number, number, number, number, number, string][])
      band(k, s, a / s.d, b / s.d, l, r, y, finish)
    // Two repairs on the asphalt footway beside the green
    const back = (q: number) => 0.0335 + (0.036 * q) / 1.48
    for (const [a, b, p, q] of [
      [55.8, 58.9, 0.5, 1.3],
      [46.4, 48.2, 0.3, 1.45],
    ]) {
      const at = (m: number, w: number): P3 => s.point(m / s.d, -s.half - w, back(w))
      quad(k, [at(a, q), at(b, q), at(b, p), at(a, p)], patch)
    }
  } else if (f.id === 'w1369947959')
    // One plain face over the crossing hides the channels of the four arms.
    quad(
      k,
      [main(-3, -4.5), main(3, -4.5), main(3, 4.5), main(-3, 4.5)].map(([x, z]) => [x, 0, z]),
      blocks
    )
  streetParking(k, f.id, index)
}

/** The bank beside Girton Green lies along these segments of the footpath. */
const bank = [17, 29]
function footpath(k: Kit, f: Feature, index: number, s: Section) {
  for (const side of [-1, 1]) {
    const strip = (a: number, b: number, y: number, finish: string) =>
      band(k, s, 0, 1, Math.min(side * a, side * b), Math.max(side * a, side * b), y, finish)
    if (f.id === 'w486138182') {
      if (side > 0) strip(0.8, 3.4, -0.0405, rough)
      else strip(0.8, index >= bank[0] && index <= bank[1] ? 4.8 : 2.4, -0.0405, mown)
    }
    // Trodden edges of the gravel are never quite straight.
    const steps = Math.max(1, Math.round(s.d / 2.2)),
      [a, b] = [f.points[index], f.points[index + 1]]
    const edge = (t: number, base: number, size: number) => {
      const x = a[0] + (b[0] - a[0]) * t,
        z = a[1] + (b[1] - a[1]) * t
      return base + size * (Math.sin(x * 1.3 + side) + Math.sin(z * 0.77 - side * 2))
    }
    for (const [base, size, y, finish] of [
      [1.12, 0.12, -0.029, worn],
      [0.84, 0.07, -0.0185, gravel],
    ] as const)
      for (let i = 0; i < steps; i++) {
        const [t, u] = [i / steps, (i + 1) / steps]
        const p = [
          s.point(t, 0, y),
          s.point(t, side * edge(t, base, size), y),
          s.point(u, side * edge(u, base, size), y),
          s.point(u, 0, y),
        ]
        if (side < 0) p.reverse()
        k.tri(p[0], p[1], p[2], finish)
        k.tri(p[0], p[2], p[3], finish)
      }
  }
}

/** Block paving at the corner of the green, up from grass level to the footway. */
function corner(k: Kit) {
  const at = (s: number, r: number, y: number): P3 => {
    const [x, z] = main(s, r)
    return [x, y, z]
  }
  const low = -0.025,
    high = 0.068
  terrain(k, () => {
    quad(k, [at(-11.9, -6.8, low), at(-4.3, -6.8, low), at(-4.3, -4.78, low), at(-11.9, -4.78, low)], blocks)
    quad(
      k,
      [at(-11.9, -4.78, low), at(-6.1, -4.78, low), at(-6.1, -4.42, high), at(-11.9, -4.42, high)],
      blocks
    )
    quad(k, [at(-6.1, -4.78, low), at(-4.3, -4.78, low), at(-4.3, -4.42, low), at(-6.1, -4.42, high)], blocks)
  })
}

/** Yaw that turns local +Z along the main street, away from Girton Green. */
const ahead = Math.atan2(0.7848, 0.6198)

const place: Place = {
  at: [-1800, -2925],
  reach: 165,
  ribbon(k, f, index, section) {
    if (f.tags.highway === 'footway' && f.id !== 'w679235528') footpath(k, f, index, section)
    else street(k, f, index, section)
  },
  *paint(k) {
    corner(k)
    parkedCar(k, {
      way: 'w1369947958',
      segment: 0,
      centre: car,
      yaw: ahead,
      paint: 3,
      scale: 1,
      height: 0.982,
      panels: [],
    })
    for (const [at, s, r] of lamps) {
      const [x, z] = at(s, r),
        [u, v] = at(s, 0)
      lampColumn(k, x, z, Math.atan2(u - x, v - z), 7)
    }
    // The back of a round sign on a post that leans towards the kerb
    terrain(k, () =>
      k.at(sign[0], 0, sign[1], ahead, () => {
        k.rod(0, -0.2, 0, 0.3, 2.45, 0, 0.038, 'metal:#8d9292', 8)
        k.cyl(0.27, 2.2, 0.06, 0.3, 0.3, 0.02, 'metal:#7d8283', 20, Math.PI / 2)
      })
    )
    yield

    const [line, wide, tall] = screen
    hedgerow(
      k,
      line.map(([x, z]) => [x, z, tall + 0.3, wide + 0.2])
    )
    // Lower growth at its foot beside the street
    for (const [[x, z], height] of foot) bush(k, x, z, height, 1.35)
    for (const [row, [[x, z], [u, v], count, depth, height]] of shrubs.entries())
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1),
          size = 1 + (((i * 5 + count) % 4) - 1.5) * 0.14
        bush(k, x + (u - x) * t, z + (v - z) * t, height * size, (depth + 0.3) * size, row ? undefined : lime)
      }
    for (const [x, z, height, crown] of saplings) sapling(k, x, z, height, crown)
    // Weeds in the channel along the main street
    for (let i = 0; i < 40; i++) {
      const [x, z] = main(-77 + i * 1.62 + ((i * 7) % 5) * 0.2, (i % 3 ? -1 : 1) * 2.9)
      if ((i * 5) % 7 > 1) tuft(k, x, z, 0.13 + (i % 4) * 0.035, i % 2 ? '#8b9c55' : '#7b8f4c')
    }
    yield

    // Fewer leaves where the belt leaves the estate
    for (const run of belt)
      for (let i = 0; i + 1 < run.length; i += 4) {
        thornBelt(k, run.slice(i, i + 5), run[i][0] > -1685 ? 0.45 : 0.74)
        yield
      }

    // Rough grass at the foot of the belt
    const edge = belt.flat().map(([x, z]): Vec2 => [x, z]),
      total = edge.slice(1).reduce((sum, p, i) => sum + length(edge[i], p), 0)
    for (let i = 0, s = 1; s < total; i++, s += 1.55 + ((i * 7) % 5) * 0.16) {
      const p = beside(edge, s, 0.15 + ((i * 3) % 7) * 0.13)
      tuft(k, p.x, p.z, 0.26 + ((i * 5) % 6) * 0.06, ['#8d9a52', '#78894a', '#a39c5f'][i % 3])
    }
  },
}
export default place
