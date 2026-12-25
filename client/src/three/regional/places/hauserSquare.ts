import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../../art/pixel'
import type { Vec2 } from '../../../geo'
import { absolute, rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { clump, pieces, steelRail, strapGrass } from '../hauserParts'
import type { Place } from '../placePainters'
import { along, pave, sheet, type P3 } from '../placeParts'
import { thicket } from '../ruralParts'
import {
  beamAt,
  beams,
  benches,
  brink,
  broers,
  broersBeds,
  centre,
  centreBeds,
  columns,
  lines,
  posts,
  walk,
  westBeams,
  westEnd,
} from './plans/hauserSquare'

// Square of the Hauser Forum, 2010, and the steel canopy between its two
// buildings. Canopy level and outline: Environment Agency 1 m laser survey.
// Beams, bars, columns and benches: geograph.org.uk/photo/5604081 (19 November
// 2017), 6480940 (21 May 2020) and 3869348 (12 January 2014), with pictures by
// WilkinsonEyre (about 2010) and Cambridge Enterprise (undated). Beam and
// column spacing follows from the panels of the Centre in those pictures. Bar
// sizes, their exact order of colours, the bench positions and the planting are
// estimates. The ground here falls 1.6 m to the ramp, more than the real slabs.
const slabs = 'flags:#dad6cb',
  beamSteel = 'metal:#76818a',
  columnSteel = 'metal:#808b93',
  granite = 'plaster:#d3d1cc',
  edging = 'plaster:#cbc6bb',
  concrete = 'portland:#c5c1b8'
const top = 22.86 // Upper face of the beams
const paints = {
  yellow: 'matte:#efb62c',
  orange: 'matte:#e56a35',
  white: 'matte:#e9e8e3',
  grey: 'matte:#8b949a',
  slate: 'matte:#5d666d',
}
type Paint = keyof typeof paints

function floor(k: Kit) {
  pave(
    k,
    [
      [-1848.5, -572.2],
      [-1850.8, -572.4],
      [-1865.3, -519.1],
      [-1875.4, -520.3],
      [-1867.5, -549.8],
      [-1877.2, -550.5],
      [-1874.2, -574.8],
    ],
    -0.01,
    slabs
  )
}

/** A straight member between two plan points, centred at a height. */
function member(k: Kit, a: Vec2, b: Vec2, y: number, h: number, w: number, tint: string) {
  k.at((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, yawOf(a, b), () => k.box(0, 0, 0, length(a, b), h, w, tint))
}
function beam(k: Kit, a: Vec2, b: Vec2, h = 0.4) {
  member(k, a, b, top - h / 2, h - 0.03, 0.03, beamSteel)
  for (const y of [top - 0.013, top - h + 0.013]) member(k, a, b, y, 0.026, 0.19, beamSteel)
}
const mix = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

function* canopy(k: Kit) {
  const { east, middle } = lines,
    south = beams - 1,
    slat = (a: Vec2, b: Vec2, paint: Paint) => member(k, a, b, top - 0.17, 0.2, 0.075, paints[paint])
  absolute(k, () => {
    for (let i = 0; i < beams; i++) beam(k, beamAt(i, east), beamAt(i, middle))
    for (let i = 0; i < westBeams; i++) beam(k, beamAt(i, middle), westEnd(i))
    for (const t of [east, middle]) beam(k, beamAt(0, t), beamAt(south, t), 0.44)
    beam(k, westEnd(0), westEnd(westBeams - 1), 0.44)
    // Perforated walkway beside the Broers Building, held off its wall by short ties.
    member(k, beamAt(0, 1), beamAt(south, 1), top - 0.3, 0.05, 0.62, 'perforated:#7f888e')
    for (let i = 0; i < south - 1; i += 2)
      member(k, beamAt(i, 0), beamAt(i, east), top - 0.28, 0.12, 0.12, beamSteel)
  })
  yield
  absolute(k, () => {
    // Close-set bars beside the Broers Building keep one colour for the whole length.
    const close: Paint[] = [
      'slate',
      'grey',
      'slate',
      'slate',
      'grey',
      'slate',
      'grey',
      'slate',
      'white',
      'slate',
      'grey',
    ]
    close.forEach((paint, i) => {
      const t = 1.5 + i * 0.3
      slat(beamAt(0, t), beamAt(south, t), paint)
    })
    // The others thin out towards the middle and change colour at each beam.
    const wide: [number, Paint[]][] = [
      [4.85, ['yellow', 'grey', 'white', 'yellow', 'grey', 'orange']],
      [5.25, ['grey', 'yellow', 'yellow', 'white', 'orange', 'grey']],
      [5.75, ['orange', 'white', 'grey', 'yellow', 'yellow', 'white']],
      [6.4, ['yellow', 'yellow', 'orange', 'white', 'yellow', 'grey', 'white']],
      [7.2, ['white', 'orange', 'yellow', 'yellow', 'white', 'yellow', 'orange']],
      [8.05, ['yellow', 'yellow', 'white', 'yellow', 'white']],
      [8.58, ['white', 'white', 'white', 'grey']],
    ]
    for (const [t, order] of wide)
      for (let i = 0; i < south; i++) slat(beamAt(i, t), beamAt(i + 1, t), order[(i * 5 + 1) % order.length])
    // Distance from the edge beam along the Centre, close at the wall and wide at the middle.
    const west: [number, Paint[]][] = [
      [0.35, ['white']],
      [0.62, ['white', 'orange']],
      [0.92, ['orange', 'white', 'white']],
      [1.26, ['white', 'orange']],
      [1.65, ['orange', 'orange', 'white']],
      [2.12, ['white', 'orange', 'yellow']],
      [2.7, ['orange', 'yellow', 'white']],
      [3.4, ['yellow', 'orange', 'orange']],
      [4.25, ['orange', 'yellow']],
      [5.3, ['yellow', 'orange', 'yellow', 'white']],
      [6.55, ['orange', 'yellow', 'orange']],
      [8, ['yellow', 'orange', 'white']],
      [9.7, ['orange', 'yellow', 'white', 'yellow']],
      [11.7, ['orange', 'orange', 'yellow']],
    ]
    // The two buildings draw closer to the south, so the last bars stop where the bay narrows.
    const reach = (j: number) => length(westEnd(j), beamAt(j, middle))
    for (const [d, order] of west)
      for (let i = 0; i < westBeams - 1 && d < reach(i + 1) - 0.3; i++) {
        const at = (j: number) => mix(westEnd(j), beamAt(j, middle), d / reach(j))
        slat(at(i), at(i + 1), order[(i * 2) % order.length])
      }
    // Crossed wires brace alternate pairs of bays.
    const wire = (a: Vec2, b: Vec2) =>
      k.rod(a[0], top - 0.03, a[1], b[0], top - 0.03, b[1], 0.011, beamSteel, 3)
    for (let i = 0; i < south; i += 4) {
      wire(beamAt(i, east), beamAt(i + 2, middle))
      wire(beamAt(i + 2, east), beamAt(i, middle))
    }
    for (const i of [0, 4]) {
      wire(beamAt(i, middle), westEnd(i + 2))
      wire(beamAt(i + 2, middle), westEnd(i))
    }
    for (const [x, z] of columns) {
      const foot = terrainHeight(x, z) - 0.1,
        head = top - 0.42
      k.cyl(x, (foot + head) / 2, z, 0.115, 0.115, head - foot, columnSteel, 14)
      k.cyl(x, head - 0.03, z, 0.17, 0.17, 0.05, columnSteel, 14)
    }
  })
}

/** Low planting inside a pale kerb, in the frame of one wall. */
function* beds(k: Kit) {
  const r = rng(1009)
  for (const [at, list, kerb] of [
    [broers, broersBeds, true],
    [centre, centreBeds, false],
  ] as const)
    for (const [from, to, depth] of list) {
      const outline = [at(from, 0), at(from, depth), at(to, depth), at(to, 0)]
      pave(k, outline, -0.002, 'aggregate:#6d6152')
      if (kerb) along(k, outline, 2.6, (size) => k.box(0, 0.06, 0, size + 0.02, 0.36, 0.2, edging))
      else along(k, outline, 3, (size) => k.box(0, 0, 0, size + 0.02, 0.1, 0.08, edging))
      yield
      // Low shrubs at the wall, with strap-leaved grasses in front of them.
      const back = depth * 0.42
      thicket(k, [at(to - 0.5, back), at(from + 0.5, back)], depth * 0.62, kerb ? 0.62 : 0.5, {
        size: 0.42,
        sprays: 13,
        rough: 0.3,
      })
      const inner = depth - (kerb ? 0.3 : 0.2)
      for (let s = from + 0.5; s < to - 0.3; s += kerb ? 0.42 : 0.9)
        clump(k, at(s + r(0.3), inner - r(0.35)), strapGrass, r)
      yield
    }
}

function furniture(k: Kit) {
  const yaw = yawOf(centre(0, 0), centre(1, 0))
  for (const [x, z] of benches)
    rigid(k, terrainHeight(x, z), () =>
      k.at(x, 0, z, yaw, () => {
        k.box(0, 0.06, 0, 1.96, 0.24, 0.4, 'plaster:#8f8c86')
        k.box(0, 0.31, 0, 2.2, 0.29, 0.6, granite)
      })
    )
  terrain(k, () => {
    for (const [x, z] of posts) {
      k.cyl(x, 0.46, z, 0.065, 0.065, 1.02, 'metal:#b9bdbd', 12)
      k.box(x, 0.86, z, 0.05, 0.12, 0.14, 'metal:#3b4043')
    }
  })
}

/** Concrete upstand and boards outside the cafe glass, level with its floor. */
function raisedWalk(k: Kit) {
  const { from, to, inner, outer, level } = walk,
    t = (inner + outer) / 2,
    w = inner - outer
  pieces(k, [broers(from, t), broers(to, t)], 3.6, (size, ground) => {
    k.box(0, (level - 0.05 + ground - 0.15) / 2, 0, size + 0.01, level + 0.1 - ground, w, concrete)
    k.box(0, level - 0.1, w / 2 + 0.02, size + 0.01, 0.18, 0.05, beamSteel)
  })
  absolute(k, () => {
    const n = 8
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((e) => from + ((to - from) * e) / n)
      const at = (s: number, u: number): P3 => {
        const [x, z] = broers(s, u)
        return [x, level, z]
      }
      sheet(k, [at(b, inner), at(a, inner), at(a, outer), at(b, outer)], 'wood:#94897b')
    }
  })
  // Two steps down to the slabs at the level end.
  for (const [i, drop] of [0.16, 0.31].entries()) {
    const [x, z] = broers(to + 0.2 + i * 0.4, t)
    absolute(k, () =>
      k.at(x, 0, z, yawOf(broers(0, 0), broers(1, 0)), () =>
        k.box(0, level - drop - 0.35, 0, 0.42, 0.7, w, concrete)
      )
    )
  }
  steelRail(k, [broers(to, outer + 0.05), broers(from, outer + 0.05), broers(from, inner - 0.05)], { level })
  steelRail(k, brink)
}

const place: Place = {
  at: [-1864, -545],
  reach: 42,
  *paint(k) {
    floor(k)
    yield
    yield* canopy(k)
    yield
    yield* beds(k)
    furniture(k)
    yield
    raisedWalk(k)
  },
  // The slabs cover the cycle route south of the plaza. Its first length
  // still crosses the footway of Charles Babbage Road.
  ribbon(k, f, index, { point, half }) {
    if (f.id !== 'w1113776301' || index) return
    const [a, b, c, d] = [
      point(0, -half, -0.017),
      point(0, half, -0.017),
      point(1, half, -0.017),
      point(1, -half, -0.017),
    ]
    k.tri(a, b, c, 'flags:#e3dacc')
    k.tri(a, c, d, 'flags:#e3dacc')
  },
}
export default place
