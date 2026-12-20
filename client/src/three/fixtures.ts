import { bridgeSection } from '@camwalk/shared'
import nodes from '../geo/fixtures.json'
import type { Vec2 } from '../geo'
import { allTrees } from '../geo/trees'
import { xuBenchObstacles, xuZhimoObstacles } from '../geo/xuZhimo'
import { landmarkObstacles } from '../geo/landmarkSites'
import { sidneyFurniture } from './SidneyPaving'
import { passageFurniture } from './SenatePassage'
import { northFurniture } from './NorthPaving'
import { marketFurniture } from './MarketLanes'
import { westFurniture } from './WestPaving'
import { southFurniture } from './SouthPaving'
import { millApproach, millApproachFurniture } from './MillApproach'
import { silverCorner, silverFurniture } from './SilverCorner'
import { emmanuelFurniture, emmanuelSignals } from './regional/emmanuelSignals'
import { directionPost, restrictionPost, chopPost, benetPost, passageLamp } from './Wayfinding'
import { hostelSlip } from './causeway'
import { streetAxes, streetClear, yawOf, nearest } from './streetPlan'
import { bicycle } from './furniture'
import { trinityPillar } from './TrinityFurniture'
import { gateObstacles } from './blocks/dokettGate'
import { mcgrathObstacles } from './blocks/mcgrathEdge'
import { rigid, type Kit } from './kit'
import { hiltonPoint, hiltonPorch } from './hiltonPlan'
import { walkHeight } from './walkHeight'

type Obstacle = { pos: Vec2; r: number; h: number; absolute?: boolean; routePad?: number }
type Fixture = (typeof nodes)[number] & { yaw: number }
export const streetObstacles: Obstacle[] = [
  ...landmarkObstacles,
  ...xuZhimoObstacles,
  ...xuBenchObstacles,
  ...gateObstacles,
  ...mcgrathObstacles,
  ...passageFurniture,
  ...northFurniture,
  ...marketFurniture,
  ...westFurniture,
  ...hostelSlip.bollards.map((pos) => ({ pos, r: 0.095, h: 0.844, routePad: 0.43 })),
  { pos: hostelSlip.lamp, r: 0.144, h: 4.34 },
  ...southFurniture,
  ...millApproachFurniture,
  ...silverFurniture,
  ...emmanuelFurniture,
]
// Four planters and the paired posts of the three glazed hotel vaults.
for (const i of hiltonPorch.supports) {
  streetObstacles.push({ pos: hiltonPoint(i * 4, hiltonPorch.pots), r: 0.32, h: 1.5 })
  streetObstacles.push({ pos: hiltonPoint(i * hiltonPorch.pitch, hiltonPorch.posts), r: 0.253, h: 3 })
}
for (const pos of [directionPost, restrictionPost, chopPost, benetPost])
  streetObstacles.push({ pos, r: 0.09, h: 3.1 })
const fittings: Fixture[] = []
// These sites have bespoke fixtures in Streets, MarketLife or SidneyPaving.
const bespoke = new Set([
  'n595417855', // St Andrew's Street cycle stands sit along the bus stop kerb.
  'n12051094287', // Crescent seat by the Sussex Street birch
  'n1495612750', // Group of three posts at the mouth of Laundress Lane
  'n66555389',
  'n66556231',
  'n847875174',
  'n343563259',
  'n11690938578',
  'n7073211379',
  'n428857600',
])
const axes = streetAxes.flatMap((f) => f.points.slice(1).map((b, i) => ({ a: f.points[i], b })))
function orientation(x: number, z: number) {
  let best = Infinity,
    yaw = 0
  for (const { a, b } of axes) {
    const d = nearest(x, z, a, b)
    if (d >= best) continue
    best = d
    yaw = yawOf(a, b)
    if ((a[0] - x) * Math.sin(yaw) + (a[1] - z) * Math.cos(yaw) < 0) yaw += Math.PI
  }
  return yaw
}

// Most trees and fixtures are far outside this footprint. Reject them by
// easting before computing the exact clearance for nearby objects.
function overlaps(x: number, z: number, point: Vec2, gap: number) {
  const dx = x - point[0]
  return Math.abs(dx) < gap && Math.hypot(dx, z - point[1]) < gap
}

for (const node of nodes) {
  const {
    kind,
    point: [east, z],
  } = node
  if (bespoke.has(node.id) || kind === 'street_lamp') continue
  const seat = kind === 'bench',
    stand = kind === 'bicycle_parking'
  // A point marks the middle of a group of stands, with no measured extent.
  // Represent one occupied stand at the surveyed point. Align with path.
  const twin = node.id === 'n66560273'
  // The footprint falls against the gate jamb using the raw point.
  // The 2017 CB2 10 view places the box in line with the two bins along
  // the kerb, leaving the footway open beside Whewell's Court.
  const x = twin ? east - 1.54 : east
  const yaw = twin ? 1.53 : node.direction ? Math.PI * (1 - Number(node.direction) / 180) : orientation(x, z)
  const h = seat ? (node.backrest === 'no' ? 0.47 : 0.91) : kind === 'post_box' ? 1.43 : 1.04
  const r = seat ? 0.278 : stand ? 0.308 : kind === 'bollard' ? 0.092 : 0.312
  const footprint = (seat || stand ? [-0.61, -0.305, 0, 0.305, 0.61] : twin ? [-0.15, 0.15] : [0]).map(
    (t): Obstacle => ({
      pos: [x + t * Math.cos(yaw), z - t * Math.sin(yaw)],
      r,
      h,
    })
  )
  if (
    footprint.some(
      ({ pos: [a, b] }) =>
        !streetClear(a, b, r + 0.02) ||
        allTrees.some((t) => overlaps(a, b, t.point, r + 0.27)) ||
        sidneyFurniture.some((o) => overlaps(a, b, o.pos, o.r + r + 0.17)) ||
        streetObstacles.some((o) => overlaps(a, b, o.pos, o.r + r))
    )
  )
    continue
  streetObstacles.push(...footprint)
  fittings.push({ ...node, point: [x, z], yaw })
}

const iron = 'metal:#353939'
function seat(k: Kit, back: boolean, metal: boolean) {
  for (const s of [-1, 1]) {
    const x = s * 0.674
    k.box(x, 0.037, 0, 0.133, 0.061, 0.49, iron)
    for (const i of [-1, 1]) k.rod(x, 0.05, 0.184 * i, x, 0.402, 0.106 * i, 0.034, iron, 8)
    k.box(x, 0.374, 0, 0.071, 0.073, 0.51, iron)
    if (back) {
      k.rod(x, 0.381, -0.2, x, 0.91, -0.284, 0.031, iron, 8)
      k.rod(x, 0.397, 0.193, x, 0.667, 0.136, 0.027, iron, 8)
      k.rod(x, 0.665, 0.145, x, 0.665, -0.23, 0.027, iron, 8)
    }
  }
  for (let i = 0; i < (back ? 8 : 5); i++) {
    const timber = metal ? 'metal:#414447' : ['#83563b', '#906344', '#996840', '#956944'][i % 4]
    const y = i < 5 ? 0.445 : 0.609 + (i - 5) * 0.115,
      z = i < 5 ? (i - 2) * 0.103 : -0.196 - (i - 5) * 0.019
    k.box(0, y, z, 1.79, i < 5 ? 0.046 : 0.099, i < 5 ? 0.093 : 0.042, timber, i < 5 ? 0 : -0.16)
    for (const s of [-1, 1])
      k.box(s * 0.674, y + (i < 5 ? 0.024 : 0), z + (i < 5 ? 0 : 0.022), 0.013, 0.013, 0.013, 'metal:#aaa697')
  }
}

// Keep the seat slats and cast-iron frames level on the sloping river
// approaches. Small footings reach below both raised flags and the
// lower plaza mesh, even when the two ends differ by a full riser.
function placeFixture(k: Kit, fixture: Fixture, paint: () => void) {
  const {
    kind,
    point: [x, z],
    yaw,
  } = fixture
  const bench = kind === 'bench'
  if (!bench && kind !== 'waste_basket') return k.at(x, 0, z, yaw, paint)
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const width = bench ? 0.78 : 0.32,
    depth = bench ? 0.27 : 0.32
  let top = walkHeight(x, z),
    base = top
  for (const u of [-width, width])
    for (const v of [-depth, depth]) {
      const y = walkHeight(x + u * c + v * s, z - u * s + v * c)
      top = Math.max(top, y)
      base = Math.min(base, y)
    }
  const h = top - base + 0.14
  k.at(x, 0, z, yaw, () => {
    rigid(k, top, () => {
      if (bench) {
        for (const u of [-0.674, 0.674]) k.box(u, 0.014 - h / 2, 0, 0.205, h, 0.536, 'stone:#b8af9b')
      } else k.cyl(0, -h / 2, 0, 0.319, 0.324, h, 'stone:#b8af9b', 16)
      paint()
    })
  })
}

export function fixtures(k: Kit, pillar: (k: Kit) => void) {
  millApproach(k)
  silverCorner(k)
  emmanuelSignals(k)
  for (const fixture of fittings) {
    const { id, kind, backrest, material } = fixture
    placeFixture(k, fixture, () => {
      if (kind === 'bench') return seat(k, backrest !== 'no', material === 'metal')
      if (id === 'n66560273') return trinityPillar(k)
      if (kind === 'post_box') return pillar(k)
      if (kind === 'bicycle_parking') {
        for (const s of [-1, 1]) k.rod(s * 0.362, 0, -0.128, s * 0.362, 0.77, -0.128, 0.026, iron, 8)
        k.rod(-0.38, 0.77, -0.128, 0.38, 0.77, -0.128, 0.026, iron, 8)
        const i = Number(id.slice(-2))
        k.at(0, 0, 0.081, i % 2 ? 1.52 : -1.59, () =>
          bicycle(k, ['#30485f', '#30594e', '#853f33', '#a6a496'][i % 4], i % 5 === 0)
        )
      } else if (kind === 'bollard') {
        k.cyl(0, 0.46, 0, 0.065, 0.092, 0.92, iron)
        k.cyl(0, 0.755, 0, 0.077, 0.077, 0.051, '#e9dfd0')
        k.ball(0, 0.911, 0, 0.076, 0.082, 0.076, iron)
      } else {
        k.cyl(0, 0.406, 0, 0.298, 0.268, 0.812, iron, 16)
        k.cyl(0, 0.861, 0, 0.193, 0.193, 0.197, '#17191c')
        k.cyl(0, 1.009, 0, 0.169, 0.32, 0.097, iron, 16)
        for (const y of [0.122, 0.77, 0.958]) k.cyl(0, y, 0, 0.304, 0.304, 0.024, 'metal:#a79356', 16)
        for (const s of [-1, 1]) k.box(s * 0.267, 0.889, 0, 0.049, 0.179, 0.184, iron)
        k.box(0, 0.593, 0.285, 0.195, 0.095, 0.029, 'metal:#b6a471')
      }
    })
  }
}
const silver = bridgeSection({ id: 'w13488289' })
export const surveyedLamps: Vec2[] = [
  passageLamp,
  // Market Hill, shop side of the bend by St Mary’s Passage. Estimated
  // from the w1212634130 footway and the w147493268 kerb return.
  [84.64, -121.81],
  // Stall side of Market Hill. Estimate the setback from the kerb
  // between the burger van (w400160686) and the east aisle.
  [129.41, -128.64],
  silver.point(-0.23, 0.9 - silver.w),
  silver.point(1, silver.w - 0.9),
  ...nodes
    .filter((n) => n.kind === 'street_lamp' && streetClear(n.point[0], n.point[1], 0.19))
    .map((n) => n.point as Vec2),
]
for (const pos of surveyedLamps) streetObstacles.push({ pos, r: 0.13, h: 4 })
