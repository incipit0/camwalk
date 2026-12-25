import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { bicycle } from '../../furniture'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { face } from '../eddingtonGround'
import { raisedFootway } from '../footways'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, cycleStand, glazed, hedge, pave, sheet, shrub, threshold, walls, type P3 } from '../placeParts'
import { localFootway, roadSection } from '../roadSection'
import { strip, thicket } from '../ruralParts'
import plan from './plans/babbage'

// Charles Babbage Road at J J Thomson Avenue, the slab plaza, Physics of
// Medicine's approach and yard, and the roads of the old Cavendish site.
// Outlines, hedges, fences, crossings: OpenStreetMap, December 2026 (ODbL).
// Junction and plaza: geograph.org.uk/photo/6004323 and 6004344 (9 November
// 2018), 6438058 to 6438061 (26 October 2018), 7723381 (4 March 2024).
// Approach: geograph.org.uk/photo/6069686 (21 February 2019), 1290050 (2009).
// Block paving to the west: 6438061. Car park: 1290069 (21 February 2009).
// Forecourt: geograph.org.uk/photo/7333231 and 7333234 (15 December 2017).
// Heights of hedges, posts, signs and lamps, bay marks, parked cars, tree
// positions and everything in the rear yard are estimates. No photograph of
// the single-storey building w164348326 was found. Its finish follows the
// neighbouring 1974 blocks, with its height from 1 m LiDAR.
const tar = 'asphalt:#9a9995',
  slabs = 'flags:#dad6cb',
  blocks = 'pavers:#a6bcc5',
  setts = 'pavers:#8298a8',
  forecourt = 'flags:#e3dacc',
  gravel = 'aggregate:#cdbd9f',
  concrete = 'asphalt:#c9b9a0',
  path = 'asphalt:#a9a59f',
  joint = 'marking:#5d554a',
  turf = 'grass:#78a556',
  edging = 'stone:#a8b3bd',
  cast = 'plaster:#c9c5b9',
  white = 'marking:#dcdacd',
  yellow = 'marking:#cfa94a',
  steel = 'metal:#b7babb',
  galvanised = 'metal:#9da3a5',
  black = 'metal:#26282a',
  holly = '#48663a'

const way = (id: string) => region.roads.find((f) => f.id === id)!
const spur = way('w4195859'),
  west = way('w53600490'),
  aisle = way('w164348518')
const wall = (name: string) => plan.walls.find(([id]) => id === name)!

/** A strip beside a line, between two offsets to its right, with mitred bends. */
function band(k: Kit, line: Vec2[], left: number, right: number, y: number, finish: string) {
  const unit = (a: Vec2, b: Vec2): Vec2 => {
    const d = length(a, b) || 1
    return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]
  }
  const mitre = line.map((p, i) => {
    const [x, z] = unit(line[i - 1] ?? p, i ? p : line[1]),
      [u, v] = unit(i < line.length - 1 ? p : line[i - 1], line[i + 1] ?? p)
    const scale = 1 / Math.max(0.65, 1 + x * u + z * v)
    return (r: number): Vec2 => [p[0] + (x + u) * scale * r, p[1] + (z + v) * scale * r]
  })
  for (let i = 1; i < line.length; i++) {
    const a = mitre[i - 1],
      b = mitre[i]
    pave(k, [a(left), b(left), b(right), a(right)], y, finish)
  }
}
/** Even marks of a given size along one line. */
function dashes(k: Kit, [a, b]: Vec2[], r: number, wide: number, size: number, gap: number, y: number) {
  const d = length(a, b),
    n = Math.floor((d + gap) / (size + gap))
  const at = (s: number): Vec2 => [a[0] + ((b[0] - a[0]) * s) / d, a[1] + ((b[1] - a[1]) * s) / d]
  for (let i = 0; i < n; i++) {
    const s = i * (size + gap)
    band(k, [at(s), at(s + size)], r, r + wide, y, white)
  }
}
const doubleYellow = (k: Kit, line: Vec2[], inset = 0.3) => {
  for (const r of [inset, inset + 0.16]) band(k, line, r, r + 0.06, 0.003, yellow)
}
/** Stations and offsets of a street's first segment. Positive offsets lie on its right. */
function rail(f: Feature) {
  const { point, d } = roadSection(f, 0)
  return (s: number, r: number): Vec2 => {
    const [x, , z] = point(s / d, r, 0)
    return [x, z]
  }
}
const onSpur = rail(spur),
  onWest = rail(west),
  onAisle = rail(aisle)

/** Pave or plant part of a raised footway at its walking height. A lift lays it over the standard flags. */
function refinish(k: Kit, f: Feature, side: number, from: number, to: number, finish: string, lift = 0) {
  const section = roadSection(f, 0),
    [p, q] = f.points
  const station = ([x, , z]: P3) => ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / length(p, q)
  raisedFootway(f, 0, side, section, undefined, (a, b, c, d) => {
    const s = station(a),
      e = station(d),
      u = Math.max(0, (from - s) / (e - s)),
      v = Math.min(1, (to - s) / (e - s))
    if (v <= u) return
    const mix = (i: P3, j: P3, t: number) => i.map((n, axis) => n + (j[axis] - n) * t) as P3
    const at = (t: number, r: number, h: number): P3 => {
      const edge = mix(mix(a, d, t), mix(b, c, t), r / localFootway)
      return [edge[0], edge[1] + h, edge[2]]
    }
    // Split each ramp along the same diagonal as the standard flags beneath.
    const quad = (i: P3, j: P3, l: P3, m: P3, tint: string) => {
      face(k, i, j, l, tint)
      face(k, i, l, m, tint)
    }
    quad(at(u, 0.17, lift), at(u, localFootway, lift), at(v, localFootway, lift), at(v, 0.17, lift), finish)
    // A short bank runs down to the ground behind.
    const toe = (t: number): P3 => {
      const [x, , z] = at(t, localFootway + 0.6, 0)
      return [x, -0.05, z]
    }
    quad(at(u, localFootway, lift), toe(u), toe(v), at(v, localFootway, lift), finish)
    if (lift) return
    quad(at(u, 0, 0), at(u, 0.17, 0), at(v, 0.17, 0), at(v, 0, 0), edging)
    const foot = (t: number): P3 => {
      const [x, , z] = at(t, 0, 0)
      return [x, -0.037, z]
    }
    k.groundWall(foot(u), at(u, 0, 0), at(v, 0, 0), foot(v), 'stone:#807a6f')
  })
}

function roads(k: Kit) {
  const { d } = roadSection(spur, 0)
  // The mouth of the avenue flares between the mapped verges and the forecourt.
  // jjThomson.ts carries the carriageway north from here.
  const corner: Vec2[] = [
    onWest(4.6, 2.95),
    onWest(4.6, 4.45),
    [-1854.2, -630.2],
    [-1853.6, -632],
    [-1853.2, -633.8],
  ]
  const north: Vec2[] = [
    [-1842.95, -631.5],
    [-1842.6, -630],
    [-1843.3, -628],
    onSpur(d - 4.6, 4.45),
    onSpur(d - 4.6, 2.95),
  ]
  const kerb = [onSpur(d - 4.6, -2.95), onWest(0.1, -2.95), onWest(14.4, -2.95), onWest(14.4, 2.95)]
  pave(k, [...corner.slice(0, 4), ...north, ...kerb], -0.003, tar)
  band(k, [onSpur(0, 0), onSpur(d - 4.5, 0)], -2.95, 2.95, -0.003, tar)
  // The mapped forecourt outline spills past the kerb here.
  pave(
    k,
    [
      [-1849.6, -631.4],
      [-1853.4, -631.4],
      [-1853.2, -633.7],
      [-1852, -635],
      [-1851.3, -636.6],
      [-1849.4, -636.4],
    ],
    -0.003,
    tar
  )
  band(k, corner, -0.15, 0, 0, edging)
  pave(
    k,
    [
      onWest(14.4, 4.4),
      ...corner.slice(1),
      [-1855.3, -633.3],
      [-1857.5, -632.6],
      [-1859.6, -630.9],
      [-1861.2, -630.3],
    ],
    -0.012,
    slabs
  )
  // The raised footways end where the avenue flares. Flush paving fills its corners.
  pave(
    k,
    [
      ...north.slice(1, 4),
      onSpur(d - 4.6, 2.95),
      onSpur(56.3, 2.95),
      onSpur(56.3, 4.45),
      onSpur(60.9, 4.45),
      [-1840.7, -627.4],
    ],
    0,
    blocks
  )
  band(k, [...north.slice(1), onSpur(56.3, 2.95)], 0, 0.14, 0.001, edging)
  pave(k, [onWest(4.6, 3.1), onWest(8.3, 3.1), onWest(8.3, 4.45), onWest(4.6, 4.45)], -0.004, slabs)
  band(k, [onWest(4.6, 2.95), onWest(8.3, 2.95)], 0, 0.15, 0.001, edging)
  // The avenue's own west kerb starts within these slabs. They rise over it.
  const ridge: P3[] = [
    [-1860.4, -0.03, -630.2],
    [-1859.7, 0.042, -630.75],
    [-1857.5, 0.042, -632.5],
    [-1855.3, 0.042, -633.15],
    [-1853.3, 0.042, -633.72],
  ]
  terrain(k, () =>
    ridge.slice(1).forEach((b, i) => {
      for (const side of [-0.6, 0.6]) {
        const foot = ([x, , z]: P3): P3 => [x + 0.43 * side, -0.03, z + 0.9 * side]
        face(k, ridge[i], b, foot(b), slabs)
        face(k, ridge[i], foot(b), foot(ridge[i]), slabs)
      }
    })
  )

  // Give way to Charles Babbage Road.
  const line: Vec2[] = [
    [-1844.2, -626.7],
    [-1853.1, -627.9],
  ]
  for (const r of [0, 0.42]) dashes(k, line, r, 0.2, 0.6, 0.32, 0.003)

  // Zebra to the laboratory door. The bars run with the traffic.
  for (let i = 0; i < 5; i++) {
    const r = -2.65 + i * 1.18
    band(k, [onSpur(51.6, 0), onSpur(54.1, 0)], r, r + 0.58, 0.003, white)
  }
  doubleYellow(k, [onWest(14.4, 2.95), onWest(4.6, 2.95)])
  doubleYellow(k, [...corner.slice(3), [-1851.95, -635.1], [-1851.2, -637.1]])
  doubleYellow(k, [onSpur(51, 2.95), onSpur(4, 2.95)].reverse(), -0.52)
  doubleYellow(k, [onSpur(4, -2.95), onSpur(35.6, -2.95)])
  doubleYellow(k, [onSpur(42.2, -2.95), onSpur(51, -2.95)])
  doubleYellow(k, [onSpur(55.4, -2.95), onSpur(d, -2.95), onWest(14.4, -2.95)])
}

function pavements(k: Kit) {
  terrain(k, () => {
    refinish(k, spur, -1, 0, 32, 'pavement:#cbc5b9')
    refinish(k, spur, -1, 32, 56.6, path)
    refinish(k, spur, -1, 56.6, 66, slabs)
    refinish(k, west, -1, 0, 26.7, slabs, 0.006)
    refinish(k, west, -1, 26.7, 33.2, blocks, 0.006)
    for (const side of [-1, 1]) refinish(k, west, side, side < 0 ? 33.2 : 4.6, 110, forecourt, 0.006)
    refinish(k, spur, 1, 0, 50.4, turf)
    refinish(k, spur, 1, 50.4, 66, blocks)
  })
  // Fill the mapped paving south of the block road, which is drawn as a hollow band.
  pave(
    k,
    [
      [-1882.2, -616.4],
      [-1881.2, -623.6],
      [-1964.3, -633.3],
      [-1965.2, -626.8],
    ],
    -0.034,
    forecourt
  )
  // Asphalt crosses the dropped kerbs at the service road.
  band(k, [onSpur(33, 0), onSpur(45, 0)], -4.6, -2.95, -0.016, path)
  band(k, [onSpur(0, 0), onSpur(7, 0)], -4.4, -2.95, -0.028, path)
  band(k, [onSpur(0, 0), onSpur(7, 0)], 2.95, 4.4, -0.04, turf)
}

const plazaWest: Vec2[] = [
    [-1876.1, -616.3],
    [-1849.4, -613.1],
    [-1857.9, -579.7],
  ],
  plazaEast: Vec2[] = [
    [-1836.7, -615.5],
    [-1847.5, -575.9],
  ]
function plaza(k: Kit) {
  // Turf covers the outer half of the mapped outline's ribbon, which
  // otherwise paves 2.5 m of each lawn.
  band(k, plazaWest, 0, 2.7, -0.014, turf)
  band(k, plazaEast, -2.7, 0, -0.014, turf)
  const y = -0.01
  const mouth: Vec2 = [-1836, -618.2]
  pave(k, [plazaWest[0], [-1875.5, -623.1], [-1849, -619.95], plazaWest[1]], y, slabs)
  pave(k, [plazaWest[1], [-1849, -619.95], mouth, plazaEast[0]], y, slabs)
  pave(k, [plazaWest[1], plazaEast[0], plazaEast[1], plazaWest[2]], y, slabs)
  pave(
    k,
    [
      plazaWest[2],
      plazaEast[1],
      [-1848.5, -572.2],
      [-1850.8, -572.4],
      [-1874.2, -574.8],
      [-1889.3, -576.6],
      [-1889, -583.2],
      [-1873.9, -581.4],
    ],
    y,
    slabs
  )
  band(k, plazaWest, 0, 0.15, -0.004, edging)
  band(k, plazaEast, -0.15, 0, -0.004, edging)
  // Lawn between the back of the pavement and the mapped bank.
  pave(
    k,
    [
      [-1836.2, -616.9],
      [-1822.3, -614.9],
      [-1824, -613.9],
      [-1836.7, -615.3],
    ],
    -0.044,
    turf
  )
  const chain = wall('chain')[1]
  for (const [x, z] of chain) terrain(k, () => k.cyl(x, 0.3, z, 0.05, 0.05, 0.9, 'matte:#6f6251', 8))
  along(k, chain, 1.1, (size, i) => {
    const sag = [0.6, 0.46, 0.46, 0.6]
    k.rod(-size / 2, sag[i], 0, size / 2, sag[i + 1], 0, 0.018, black, 5)
  })
}

/** Street lamp with a short raked arm and an oval dish. The arm reaches along local +Z. */
function lamp(k: Kit, [x, z]: Vec2, yaw: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, 0.7, 0, 0.085, 0.095, 1.7, galvanised, 10)
      k.cyl(0, 4.7, 0, 0.055, 0.075, 6.6, galvanised, 10)
      k.rod(0, 7.75, 0, 0, 7.9, 0.95, 0.035, galvanised, 6)
      k.ball(0, 7.92, 1.2, 0.2, 0.09, 0.42, galvanised)
      k.box(0, 7.85, 1.2, 0.24, 0.05, 0.5, '#e8e4d2')
    })
  )
}
const plain = (height: number) => ({ font: 'Arial,sans-serif', weight: 600, height, border: false })

/** Painted panel on a plinth between two points, read from the right of the line. */
function monolith(k: Kit, a: Vec2, b: Vec2, height: number, text: string, back: string) {
  const w = length(a, b)
  terrain(k, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, 0.1, 0, w - 0.16, 0.5, 0.36, cast)
      k.box(0, height / 2 + 0.17, -0.06, w, height - 0.34, 0.2, back)
      k.box(0, height / 2 + 0.17, 0.07, w, height - 0.34, 0.06, 'enamel:#2b3033')
      k.sign(-w * 0.22, height * 0.76, 0.106, w * 0.5, 0.3, text, '#2b3033', '#d8dadb', 0, plain(0.6))
    })
  )
}
function noEntry(k: Kit, [x, z]: Vec2, yaw: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, 1.2, 0, 0.038, 0.038, 2.6, galvanised, 8)
      k.cyl(0, 2.2, 0.05, 0.3, 0.3, 0.02, 'enamel:#b3202b', 20, Math.PI / 2)
      k.box(0, 2.2, 0.064, 0.44, 0.1, 0.01, 'enamel:#efeee8')
    })
  )
}
function picnicTable(k: Kit, x: number, z: number, yaw: number) {
  const timber = 'matte:#8a7a62'
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      for (const u of [-0.3, -0.1, 0.1, 0.3]) k.box(0, 0.73, u, 1.8, 0.04, 0.17, timber)
      for (const s of [-1, 1]) {
        k.box(0, 0.44, s * 0.66, 1.8, 0.04, 0.24, timber)
        k.box(s * 0.6, 0.4, 0, 0.07, 0.09, 1.5, timber)
        for (const t of [-1, 1]) k.rod(s * 0.6, 0.71, t * 0.2, s * 0.6, -0.05, t * 0.62, 0.045, timber, 5)
      }
    })
  )
}
function stands(k: Kit, [x, z]: Vec2, n: number, pitch: number, yaw: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      for (let i = 0; i < n; i++) cycleStand(k, (i - (n - 1) / 2) * pitch, 0, steel)
    })
  )
}
const middle = (outline: Vec2[]): Vec2 => [
  outline.reduce((n, [x]) => n + x, 0) / outline.length,
  outline.reduce((n, [, z]) => n + z, 0) / outline.length,
]
const solids = (name: string) => plan.solids.filter(([id]) => id.startsWith(name)).map(([, p]) => middle(p))

function furniture(k: Kit) {
  terrain(k, () => {
    for (const [x, z] of solids('bollard')) {
      k.cyl(x, 0.45, z, 0.062, 0.062, 1.1, steel, 12)
      k.cyl(x, 1.01, z, 0.045, 0.062, 0.03, steel, 12)
    }
    for (const [x, z] of solids('light')) {
      k.box(x, 1.65, z, 0.12, 3.5, 0.12, black, 0, 0.27)
      k.box(x - 0.062, 2.85, z, 0.02, 0.7, 0.07, '#e2dfd0', 0, 0.27)
    }
    // Low lights at the edge of the lawn west of the plaza.
    for (const [x, z] of [
      [-1852.6, -603.8],
      [-1854.9, -594.6],
      [-1857.2, -585.4],
    ])
      k.box(x, 0.38, z, 0.16, 0.95, 0.12, black, 0, 0.25)
    // Iron grilles around the street planes.
    for (const [x, z] of plan.trees.slice(0, 6))
      for (const s of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          k.box(x, 0.003, z + s * (0.24 + i * 0.09), 1.2, 0.012, 0.05, black, 0, 0.12)
          k.box(x + s * (0.42 + i * 0.045), 0.002, z, 0.02, 0.012, 1.2, black, 0, 0.12)
        }
      }
    const [x, z] = [-1837.1, -612]
    k.cyl(x, 3.2, z, 0.07, 0.1, 6.8, galvanised, 10)
    k.rod(x, 6.6, z, x - 0.3, 6.85, z, 0.035, galvanised, 6)
    k.ball(x - 0.38, 6.68, z, 0.13, 0.15, 0.13, galvanised)
    // Assembly point sign, read from the plaza.
    k.at(-1853.4, 0, -604.8, 0.2, () => {
      k.cyl(0, 1.1, 0, 0.035, 0.035, 2.4, 'enamel:#e4e5e2', 8)
      k.box(0, 2, 0.045, 1.1, 0.62, 0.03, 'enamel:#eceee9')
      k.box(0, 2, 0.062, 1.06, 0.58, 0.01, 'enamel:#138a4e')
      for (const [i, text] of ['Fire', 'assembly', 'point'].entries())
        k.sign(0.2, 2.17 - i * 0.17, 0.07, 0.6, 0.16, text, '#138a4e', '#f4f6f1', 0, plain(0.7))
      for (const [u, v] of [
        [-0.42, 0],
        [-0.31, -0.08],
        [-0.2, 0],
      ])
        k.box(u, 1.98 + v, 0.07, 0.07, 0.2, 0.01, 'enamel:#f4f6f1')
    })
  })
  lamp(k, [-1835.2, -615.7], Math.PI)
  lamp(k, [-1875, -618.9], Math.PI - 0.1)
  lamp(k, [-1870.7, -630.7], -0.12)
  lamp(k, [-1896.6, -633.8], -0.12)
  lamp(k, [-1801.5, -611.2], Math.PI)
  monolith(k, [-1850.6, -611.75], [-1853.2, -612.05], 1.3, 'Hauser Forum', cast)
  picnicTable(k, -1860.3, -598.6, 0.4)
  picnicTable(k, -1856.9, -606.4, -0.2)
  stands(k, [-1845.1, -587.5], 4, 0.8, Math.PI / 2 - 0.27)
  stands(k, [-1840.9, -574.6], 6, 0.95, -0.11)
  stands(k, [-1870.6, -585.4], 6, 0.95, Math.PI / 2 - 0.1)
  terrain(k, () => {
    k.at(-1845.6, 0, -588.1, Math.PI / 2 - 0.2, () => bicycle(k, '#d8553f', false))
    k.at(-1842.6, 0, -574.7, 0.1, () => bicycle(k, '#3f5d74', false))
  })
}

/** Paving laid as shallow treads. The walking surface stays on the terrain. */
function treads(k: Kit, a: Vec2, b: Vec2, half: number, n: number) {
  band(k, [a, b], -half, half, -0.006, 'flags:#c9c4b8')
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      d = 0.035 / length(a, b)
    const at = (u: number): Vec2 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]
    band(k, [at(t - d), at(t + d)], -half, half, 0, 'marking:#5f5b54')
  }
}
function handrail(k: Kit, line: Vec2[], base = 0) {
  const [a, b] = line,
    d = length(a, b)
  terrain(k, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, base + 0.9, 0, d + 0.3, 0.045, 0.045, steel)
      k.box(0, base + 0.55, 0, d, 0.025, 0.025, steel)
      for (const s of [-0.46, 0, 0.46]) k.cyl(s * d, (base + 0.8) / 2, 0, 0.022, 0.022, base + 1, black, 8)
    })
  )
}

function* approach(k: Kit) {
  const y = -0.012
  pave(
    k,
    [
      [-1833.4, -624.9],
      [-1832.5, -629.4],
      [-1831, -635.7],
      [-1829.7, -641],
      [-1828.9, -644.6],
      [-1824.5, -643.5],
      [-1825.9, -639],
      [-1828.4, -629],
      [-1829.2, -624.5],
    ],
    y,
    blocks
  )
  treads(k, [-1829.7, -637.26], [-1834.4, -638.4], 1.22, 8)
  for (const name of ['steps-left', 'steps-right']) {
    const line = wall(name)[1]
    along(k, line, 4, (size) => k.box(0, 0.14, 0, size, 0.62, 0.24, cast))
    handrail(k, line)
  }
  // Clipped beech keeps its dry leaves in every winter view.
  for (const name of ['beech-north', 'beech-south']) {
    const [, line, depth, height] = wall(name)
    thicket(k, [...line].reverse(), depth, height, {
      core: ['#e0b183', '#cfa173', '#ecc094'],
      tints: ['#ffa066', '#ff9058', '#ffb780', '#e07f4a'],
      rough: 0.05,
      sprays: 13,
      size: 0.42,
    })
    yield
  }
  monolith(k, [-1833.43, -628.89], [-1834.37, -625.21], 1.6, 'Physics of Medicine', 'enamel:#2b3033')
  hedge(k, wall('low-sign')[1], 0.4, 0.55, '#5b7045')
  // Blue post sign at the head of the steps, facing the shared path.
  terrain(k, () =>
    k.at(-1832.75, 0, -634.7, -1.816, () => {
      for (const s of [-1, 1]) k.box(s * 0.48, 1.02, 0, 0.09, 2.3, 0.09, 'enamel:#1f5fa8')
      k.box(0, 1.72, 0, 0.88, 0.8, 0.06, 'enamel:#1d4f94')
      k.sign(0, 1.9, 0.036, 0.8, 0.2, 'Physics of Medicine', '#1d4f94', '#f2f4f4', 0, plain(0.42))
    })
  )
  // Bamboo behind the sign, then evergreens along the south wall.
  const [, canes, depth, height] = wall('bamboo')
  thicket(k, canes, depth, height, {
    core: ['#c3c472', '#b2b863'],
    tints: ['#f6ea8c', '#e2df7a', '#fff3a4', '#cfd473'],
    rough: 0.25,
    sprays: 26,
    size: 0.7,
  })
  const [, [a, b]] = wall('medicine-shrubs')
  for (let i = 0; i < 16; i++) {
    const t = (i + 0.3 + ((i * 3) % 5) * 0.09) / 16
    shrub(
      k,
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t + (((i * 7) % 4) - 1.5) * 0.22,
      i ? 0.85 + ((i * 5) % 7) * 0.12 : 1.9,
      ['#3f5a33', '#5f7a42', '#4b6a3c', '#7b8a48'][(i * 3) % 4]
    )
  }
  noEntry(k, [-1815.5, -613.3], Math.PI - 0.14)
  noEntry(k, [-1822.4, -614.4], Math.PI - 0.14)
  terrain(k, () => {
    for (const [x, z] of [
      [-1829.3, -625.7],
      [-1814.2, -613.3],
      [-1812.9, -613.2],
    ]) {
      k.cyl(x, 0.35, z, 0.06, 0.06, 0.9, black, 10)
      k.cyl(x, 0.68, z, 0.063, 0.063, 0.06, '#e9e6da', 10)
    }
  })
}

function carPark(k: Kit) {
  const end = roadSection(aisle, 0).d
  pave(
    k,
    [
      [-1891.4, -610.3],
      [-1866.6, -607.9],
      [-1869, -580.8],
      [-1873.9, -581.2],
      [-1889, -583],
      [-1893.7, -583.9],
    ],
    -0.03,
    gravel
  )
  band(k, [onAisle(3, 0), onAisle(end, 0)], -2.9, 2.9, -0.024, gravel)
  band(k, [onAisle(4.4, 0), onAisle(9.6, 0)], -2.9, 2.9, -0.012, blocks)
  for (const s of [-1, 1]) {
    // A planted margin fills the space behind each row of bays.
    band(k, [onAisle(19, 0), onAisle(40, 0)], s * 8.1, s * (s > 0 ? 10.6 : 11.6), -0.02, 'grass:#6b8a4c')
    band(k, [onAisle(19, 0), onAisle(40, 0)], s * 8, s * 8.14, -0.008, edging)
    for (let i = 0; i <= 8; i++)
      band(k, [onAisle(19.5 + i * 2.5, s * 3), onAisle(19.5 + i * 2.5, s * 7.9)], -0.05, 0.05, -0.018, white)
    for (let i = 0; i < 5; i++) {
      const [x, z] = onAisle(20 + i * 4.4 + (i % 2) * 0.7, s * (9.2 + (i % 2) * 0.5))
      shrub(k, x, z, 0.75 + (i % 3) * 0.15, i % 2 ? '#5b7a42' : '#6f7f3f')
    }
  }
  solids('car').forEach((centre, i) =>
    parkedCar(k, {
      way: aisle.id,
      segment: 0,
      centre,
      yaw: Math.PI / 2 - 0.1 + (i % 2) * Math.PI,
      paint: [2, 5, 0, 3][i],
      scale: 0.97,
      height: 1,
    })
  )
  for (const name of ['holly-park', 'holly-entrance', 'holly-bank'])
    hedge(k, wall(name)[1], wall(name)[3], 0.9, name === 'holly-bank' ? '#566f40' : holly)
  hedge(k, wall('low-street')[1], 0.45, 1, '#64733f')
}

/** Worn slabs with a central and regular cross joints. */
function slabRoad(k: Kit, line: Vec2[], half: number) {
  band(k, line, -half, half, -0.026, concrete)
  band(k, line, -0.03, 0.03, -0.018, joint)
  line.slice(1).forEach((b, j) => {
    const a = line[j],
      d = length(a, b)
    for (let s = 2.5; s < d; s += 5) {
      const at = (u: number): Vec2 => [a[0] + ((b[0] - a[0]) * u) / d, a[1] + ((b[1] - a[1]) * u) / d]
      band(k, [at(s - 0.03), at(s + 0.03)], -half, half, -0.018, joint)
    }
  })
}
function cavendish(k: Kit) {
  const east = way('w164368506').points,
    back = way('w273317246').points
  slabRoad(
    k,
    [
      [-1782.6, -611.4],
      [-1784.5, -598],
      [-1786.1, -584],
    ],
    2.75
  )
  slabRoad(
    k,
    [
      [-1822.4, -581.4],
      [-1819.2, -613],
    ],
    2.6
  )
  band(k, [[-1819.2, -613], back[1]], -2.6, 2.6, -0.016, path)
  band(k, [east[0], [-1782.6, -611.4]], -2.75, 2.75, -0.016, path)
  // Forecourt before the old reception, open between the mapped lawns.
  const lawn: Vec2[] = [
    [-1817.8, -591.2],
    [-1817.5, -585.8],
    [-1815.9, -583],
    [-1811, -581.3],
    [-1810.3, -586.5],
    [-1798.9, -584.9],
    [-1799.4, -579.6],
    [-1792.5, -579.1],
    [-1789.3, -580.7],
    [-1788.2, -588.5],
    [-1786.2, -606.6],
    [-1786.4, -609.2],
  ]
  pave(
    k,
    [
      [-1822.1, -573.9],
      [-1825.3, -574.4],
      [-1825.2, -581.4],
      [-1819.8, -581.4],
      [-1819.3, -586],
      ...lawn.slice(1, 9),
      [-1788.8, -584],
      [-1783.4, -584],
      [-1776.6, -581.8],
      [-1778.7, -563],
      [-1788, -561.5],
      [-1793.5, -565.7],
      [-1813.8, -568.7],
      [-1813.1, -574.4],
      [-1818.8, -575.2],
    ],
    -0.026,
    concrete
  )
  for (const [a, b] of [
    [
      [-1824.8, -578],
      [-1777.4, -571.6],
    ],
    [
      [-1812.6, -575],
      [-1811.2, -581.2],
    ],
    [
      [-1803.8, -567.3],
      [-1802, -585.2],
    ],
    [
      [-1793.6, -566],
      [-1792, -579],
    ],
    [
      [-1785.8, -564],
      [-1784.2, -585],
    ],
  ] as [Vec2, Vec2][])
    band(k, [a, b], -0.03, 0.03, -0.018, joint)
  for (let i = 0; i < 4; i++)
    band(
      k,
      [
        [-1808.4 + i * 2.7, -581.3 + i * 0.35],
        [-1809 + i * 2.7, -586 + i * 0.35],
      ],
      -0.05,
      0.05,
      -0.014,
      white
    )
  // The road widens to the kerb where the lawn narrows towards the junction.
  pave(k, [[-1787.1, -598.5], ...lawn.slice(10), [-1786.7, -611.5], [-1785.1, -611.4]], -0.027, concrete)
  // Pale kerbs and double yellow lines follow both lawns.
  band(k, lawn.slice(1), -0.14, 0, -0.01, edging)
  for (const r of [0.3, 0.46]) band(k, lawn.slice(8), r, r + 0.06, -0.01, yellow)
  const island: Vec2[] = [
    [-1776.5, -581.9],
    [-1783.9, -585.7],
    [-1781.9, -598.1],
    [-1779, -600.2],
  ]
  band(k, island, 0, 0.14, -0.01, edging)
  for (const r of [-0.36, -0.52]) band(k, island, r, r + 0.06, -0.01, yellow)
  // Turf on either side of the road below the bank.
  pave(
    k,
    [
      [-1824.1, -614.2],
      [-1821.9, -614.1],
      [-1825.1, -581],
      [-1827, -579.5],
    ],
    -0.044,
    turf
  )
  pave(
    k,
    [
      [-1816.6, -613],
      [-1814.9, -612.4],
      [-1817.4, -594],
      [-1817.6, -585.9],
      [-1819.2, -586],
    ],
    -0.044,
    turf
  )

  // Lawn north of the street, and the hard yard within the service loop.
  pave(
    k,
    [
      [-1805, -625.4],
      [-1806.2, -620.9],
      [-1782.2, -617.7],
      [-1781.2, -625],
      [-1785.6, -624.4],
    ],
    -0.05,
    turf
  )
  pave(
    k,
    [
      [-1777.9, -625.2],
      [-1774.6, -624.9],
      [-1773.8, -630.3],
      [-1777.1, -630.6],
    ],
    -0.05,
    turf
  )
  pave(
    k,
    [
      [-1776.9, -632.4],
      [-1763, -630.8],
      [-1761.8, -641.4],
      [-1772.2, -642.6],
      [-1771.2, -652.6],
      [-1774.8, -653],
    ],
    -0.05,
    turf
  )
  pave(
    k,
    [
      [-1780.6, -601.4],
      [-1770, -600.4],
      [-1768.6, -597.4],
      [-1755.4, -604],
      [-1754, -619],
      [-1777.8, -622.2],
    ],
    -0.032,
    'asphalt:#bdb7ad'
  )

  // Steps down the bank from the plaza, then those beside the rear zebra.
  treads(k, [-1831.8, -571.5], [-1834.2, -571.7], 0.95, 5)
  handrail(k, wall('bank-rail')[1])
  treads(k, [-1776, -631.5], [-1777, -631.55], 0.82, 2)
  for (let i = 0; i < 3; i++)
    band(
      k,
      [
        [-1778.55, -632.9],
        [-1778.9, -630.4],
      ],
      -1.5 + i * 1.18,
      -0.92 + i * 1.18,
      -0.012,
      white
    )
}

/** Steel paling fence, with the pales on local +Z. */
function palisade(k: Kit, line: Vec2[]) {
  const green = 'metal:#4c5a50'
  along(k, line, 2.4, (size) => {
    k.box(-size / 2, 0.95, 0, 0.08, 2.1, 0.08, green)
    for (const y of [0.35, 1.6]) k.box(0, y, 0, size, 0.05, 0.05, green)
    const n = Math.round(size / 0.2)
    for (let i = 0; i < n; i++) k.box(((i + 0.5) / n - 0.5) * size, 1.02, 0.04, 0.09, 1.9, 0.02, green)
  })
}
function yard(k: Kit) {
  // Low planting separates the laboratory windows from the car park.
  pave(
    k,
    [
      [-1808.6, -625.5],
      [-1805, -627.2],
      [-1803, -640.5],
      [-1799.1, -650.4],
      [-1798.1, -657.4],
      [-1793.7, -683],
      [-1793.4, -683.4],
    ],
    -0.05,
    turf
  )
  // Lawns on the way to the Maxwell Centre and beside the Rutherford Building.
  pave(
    k,
    [
      [-1798.1, -657.4],
      [-1776.4, -654.8],
      [-1766.3, -674.9],
      [-1793.3, -683.6],
    ],
    -0.052,
    turf
  )
  pave(
    k,
    [
      [-1774.6, -654],
      [-1763.2, -652],
      [-1761.6, -640.8],
      [-1757.3, -674.4],
      [-1764.6, -673.6],
    ],
    -0.052,
    turf
  )
  pave(
    k,
    [
      [-1782.8, -630],
      [-1781.2, -644.8],
      [-1777.2, -644.4],
      [-1779.1, -629.6],
    ],
    -0.05,
    turf
  )
  const ground: Vec2[] = [
    [-1795.4, -656.4],
    [-1782, -655],
    [-1782.7, -649.1],
    [-1779, -648.7],
    [-1777.2, -644.2],
    [-1781, -644.6],
    [-1782.6, -630.2],
    [-1779, -629.8],
    [-1779.4, -625.8],
    [-1785.7, -624.6],
    [-1804.5, -627.1],
    [-1803, -632.2],
    [-1801.9, -640.9],
    [-1798.5, -650.3],
    [-1796.1, -651.1],
  ]
  pave(k, ground, -0.028, concrete)
  for (const [a, b] of [
    [
      [-1804, -629.8],
      [-1779.3, -627.4],
    ],
    [
      [-1798.8, -648.8],
      [-1779, -646.4],
    ],
    [
      [-1793.2, -625.8],
      [-1790.4, -655.8],
    ],
  ] as [Vec2, Vec2][])
    band(k, [a, b], -0.03, 0.03, -0.02, joint)
  // Two rows of bays between the aisles, and the marked bay by the building.
  for (let i = 0; i <= 3; i++) {
    const x = -1783.9 - i * 2.6
    band(
      k,
      [
        [x - 0.1, -633.4 - i * 0.28],
        [x + 0.9, -642.6 - i * 0.28],
      ],
      -0.05,
      0.05,
      -0.02,
      white
    )
  }
  band(
    k,
    [
      [-1783.5, -638],
      [-1791.3, -638.85],
    ],
    -0.05,
    0.05,
    -0.02,
    white
  )
  band(
    k,
    [
      [-1799.4, -634],
      [-1796, -633.6],
      [-1795.4, -638.4],
      [-1798.8, -638.8],
      [-1799.4, -634],
    ],
    -0.05,
    0.05,
    -0.02,
    yellow
  )
  const [a, b, c, d] = plan.solids.find(([id]) => id === 'compound')![1]
  palisade(k, [a, b, c, d, a])
  palisade(k, [
    [-1794.4, -625],
    [-1795, -621.2],
  ])
  terrain(k, () => {
    for (const [x, z, w, h, t] of [
      [-1796.7, -623.3, 1.9, 1.7, 1.5],
      [-1792.6, -623.1, 1, 1.5, 0.8],
      [-1790.6, -622.7, 1.7, 1.8, 1.2],
    ]) {
      k.box(x, h / 2 - 0.1, z, w, h + 0.2, t, 'metal:#77827a', 0, -0.13)
      k.box(x, h + 0.03, z, w + 0.1, 0.06, t + 0.1, 'metal:#5e6962', 0, -0.13)
    }
    pave(k, [a, b, c, d], -0.018, 'aggregate:#aaa598')
  })
  pave(
    k,
    [
      [-1772.1, -642.4],
      [-1771, -652.8],
      [-1763.2, -652],
      [-1764.3, -641.6],
    ],
    -0.026,
    path
  )
  for (const [x, z] of solids('cycles')) {
    terrain(k, () =>
      k.at(x, 0, z, Math.PI / 2 - 0.11, () => {
        for (let i = 0; i < 9; i++) cycleStand(k, (i - 4) * 1.05, 0, galvanised)
        for (let i = 0; i < 5; i++) k.box((i - 2) * 2.35, 0.8, -0.85, 0.07, 1.9, 0.07, galvanised)
        for (let i = 0; i < 5; i++)
          k.rod((i - 2) * 2.35, 1.62, -0.85, (i - 2) * 2.35, 1.84, 0.9, 0.03, galvanised, 6)
        k.box(0, 1.79, 0, 9.7, 0.05, 2.05, 'metal:#8f979a', -0.125)
      })
    )
  }
  for (let i = 0; i < 12; i++) {
    const t = (i + 0.35 * Math.sin(i * 5)) / 11.3
    shrub(
      k,
      -1805.4 + t * 10.4 + ((i * 3) % 4) * 0.25,
      -633.4 - t * 41,
      0.7 + ((i * 5) % 7) * 0.16,
      ['#5d7440', '#8f8147', '#4c6a3a', '#75834a'][(i * 3) % 4]
    )
  }
}

/** Single-storey range W014 in the old laboratory yard. */
function range(k: Kit, site: Feature) {
  const top = 3.1,
    panel = 'stone:#a2a5a3',
    frame = '#e6e5de'
  walls(k, site, top, (face, base, i) => {
    const { w } = face
    k.box(0, (top + base) / 2, -0.1, w + 0.02, top - base, 0.2, panel)
    k.box(0, top + 0.02, -0.02, w + 0.16, 0.26, 0.26, 'metal:#5b5751')
    k.box(0, 0.12, 0.012, w, 0.26 - 2 * base, 0.02, 'stone:#7b7f80')
    const n = Math.round(w / 1.83)
    for (let j = 1; j < n; j++) k.box((j / n - 0.5) * w, 1.6, 0.004, 0.025, 2.6, 0.014, 'matte:#6b6356')
    // The service road passes the long south side.
    if (i === 3) {
      const sill = threshold(k, site, face, 3.7)
      for (const x of [-7.3, -3.7, 0, 7.3])
        glazed(k, x, 1.3, x ? 3.3 : 2.9, 1.15, { frame, lights: 3, sill: frame })
      k.box(3.7, sill + 1.06, 0.03, 1.1, 2.18, 0.06, frame)
      k.box(3.7, sill + 1.03, 0.055, 0.94, 2.06, 0.04, 'enamel:#3c4a55')
      k.box(3.7, sill + 1.5, 0.078, 0.5, 0.6, 0.012, 'glass:#4d5860')
      k.box(3.7, sill - 0.06, 0.4, 1.5, 0.14, 0.8, 'stone:#bdb5a6')
    }
    if (i === 1)
      for (const x of [-6.4, -2.75, 0.9, 4.6]) glazed(k, x, 1.5, 2.4, 0.95, { frame, lights: 2, sill: frame })
    if (i === 0) glazed(k, 0, 1.4, 1.6, 1.05, { frame, sill: frame })
  })
  sheet(
    k,
    site.points.map(([x, z]): P3 => [x, top + 0.04, z]),
    'matte:#74736f'
  )
  const [, , c, d] = site.points
  k.at((c[0] + d[0]) / 2 + 2.4, 0, (c[1] + d[1]) / 2 + 0.35, yawOf(d, site.points[0]), () => {
    k.box(0, 3.45, 0, 2.6, 0.8, 3, 'metal:#8b8d89')
    k.box(0, 3.87, 0, 2.74, 0.06, 3.14, 'metal:#6d6f6c')
  })
}

export default {
  *paint(k) {
    for (const part of [roads, pavements, plaza, furniture, approach, carPark, cavendish, yard]) {
      yield* part(k) ?? []
      yield
    }
  },
  // Asphalt covers the junction. Dark blocks carry the street on to the west.
  ribbon(k, f, index, section) {
    if (f !== west) return
    strip(k, section, -section.half, section.half, setts, -0.003, 14.4 / section.d)
    // The shared painter winds the left side downwards.
    const flags = {
      tri: (...[a, b, c, finish, uv]: Parameters<Kit['tri']>) => face(k, a, b, c, finish, uv),
      groundWall: (...wall: Parameters<Kit['groundWall']>) => k.groundWall(...wall),
    }
    for (const side of [-1, 1]) raisedFootway(f, index, side, section, flags)
  },
  homes: { w164348326: range },
} satisfies Place
