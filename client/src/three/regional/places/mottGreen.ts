import type { Vec2 } from '../../../geo'
import { bicycle } from '../../furniture'
import { terrain, type Kit } from '../../kit'
import { length } from '../../streetPlan'
import { bushes } from '../hauserParts'
import { heading, origin, silver } from '../mottParts'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, cycleStand, pave } from '../placeParts'
import plan from './plans/mottGreen'

// Mott East Green: lawn, asphalt path, block paving, beech hedges and the two
// cycle shelters in front of the Mott Building's east side.
// The University's picture on its Cavendish II project page (put online in
// February 2026, date not given) and cambridge2000.com P7281916 (28 July 2000)
// show the layout. The
// camera position was solved from the mapped wall, which places the hedge,
// path and shelter to about 2 m. The lidar gives the 2 m hedges near the
// wall. Outlines: OpenStreetMap, December 2026 (ODbL). The number of cycle
// stands, the cars' positions and the tree kinds are estimates. The same
// picture shows only the edge of the northern shelter, so it copies the other.
const tar = 'asphalt:#86847f',
  blocks = 'herringbone:#b39a86',
  edging = 'stone:#a39d92',
  steel = 'metal:#989d9d',
  beech = { core: ['#66803f', '#6d8745', '#61793c'], rough: 0.05, sprays: 11, size: 0.4 }

const at = (u: number, v: number): Vec2 => [
  origin[0] + 0.9907 * u + 0.1358 * v,
  origin[1] + 0.1358 * u - 0.9907 * v,
]
const area = (...ring: Vec2[]) => ring.map(([u, v]) => at(u, v))
const guard = (name: string) => plan.walls.find(([id]) => id === name)!
const stand = (k: Kit, u: number, v: number, paint: () => void) => {
  const [x, z] = at(u, v)
  terrain(k, () => k.at(x, 0, z, heading, paint))
}

function surfaces(k: Kit) {
  pave(k, area([79.1, 56.3], [125.6, 56.3], [125.6, 63.3], [79.1, 63.6]), -0.0065, blocks)
  pave(k, area([94.2, 49.7], [118.7, 49.9], [118.7, 56.3], [94.2, 56.3]), -0.0065, blocks)
  pave(k, area([118.7, 51.5], [125.6, 51.5], [125.6, 56.3], [118.7, 56.3]), -0.0065, blocks)
  // The path follows the mapped way and flares where it meets the blocks.
  const left: Vec2[] = [
      [118.7, 51.5],
      [117.6, 47],
      [115.3, 41],
      [97.4, -4.4],
      [86.2, -4.7],
    ],
    right: Vec2[] = [
      [125.6, 51.5],
      [121.7, 47],
      [118.9, 41],
      [100.9, -8],
      [86.4, -8.3],
    ]
  for (let i = 1; i < left.length; i++)
    pave(k, area(left[i - 1], right[i - 1], right[i], left[i]), -0.0125, tar)
  for (const side of [left.slice(0, 4), right.slice(0, 4)])
    along(k, area(...side), 3, (w) => k.box(0, -0.02, 0, w + 0.02, 0.05, 0.08, edging))
  along(k, area([118.7, 51.5], [125.6, 51.5]), 2.3, (w) => k.box(0, -0.028, 0, w, 0.05, 0.22, edging))
}

/** Pale flat roof on tubular posts, open towards local -Z, with a row of cycle stands. */
function openShelter(k: Kit, w: number, stands: number) {
  const n = 5
  k.box(0, 2.3, 0, w, 0.07, 3, 'metal:#a9aba6', -0.06)
  k.box(0, 2.39, 1.5, w + 0.04, 0.16, 0.05, 'metal:#5d625f')
  k.box(0, 2.21, -1.5, w + 0.04, 0.16, 0.05, 'metal:#5d625f')
  for (let i = 0; i <= n; i++) {
    const x = (i / n - 0.5) * (w - 0.8)
    k.rod(x, -0.1, 0.9, x, 2.3, 0.9, 0.045, steel, 8)
    k.rod(x, 2.27, 1.3, x, 2.13, -1.4, 0.04, steel, 8)
    k.rod(x, 1.5, 0.9, x, 2.17, -0.5, 0.03, steel, 6)
  }
  for (let i = 0; i < stands; i++) cycleStand(k, (i - (stands - 1) / 2) * 1.02, 0.1, silver)
}

function shelter(k: Kit) {
  const l = 98.6,
    r = 115.6
  stand(k, (l + r) / 2, 54, () => openShelter(k, r - l, 16))
  for (const [u, paint] of [
    [100.8, '#2f4d6b'],
    [109, '#7a2f2c'],
  ] as const)
    stand(k, u, 53.9, () => bicycle(k, paint, false))
}

function furniture(k: Kit) {
  // Pale switchgear cabinets on the grass, with louvred doors.
  for (const [u, v, w, d, h] of [
    [96.85, 17.8, 1.2, 2.7, 2],
    [96.85, 23.6, 1, 1.9, 1.75],
  ])
    stand(k, u, v, () => {
      k.box(0, 0.04, 0, w + 0.2, 0.24, d + 0.2, 'stone:#b1aca0')
      k.box(0, h / 2 + 0.06, 0, w, h - 0.1, d, '#dcdacf')
      k.box(0, h + 0.02, 0, w + 0.08, 0.07, d + 0.08, '#c8c6bb')
      const doors = Math.round(d / 0.9)
      for (let i = 0; i < doors; i++) {
        const z = ((i + 0.5) / doors - 0.5) * d
        k.box(w / 2 + 0.01, h / 2 + 0.05, z, 0.03, h - 0.35, d / doors - 0.08, '#d2d0c5')
        for (const y of [0.35, 0.45, 0.55]) k.box(w / 2 + 0.03, y, z, 0.02, 0.05, 0.5, '#9b9a92')
      }
    })
  const [x, z] = at(116.9, 47.7)
  terrain(k, () =>
    k.at(x, 0, z, Math.atan2(0.9, -0.45), () => {
      for (const s of [-0.36, 0.36]) k.cyl(s, 1.1, -0.06, 0.035, 0.035, 2.5, steel, 8)
      k.box(0, 1.98, 0, 0.8, 0.62, 0.04, '#1f4f91')
      k.sign(0, 1.98, 0.026, 0.78, 0.6, 'Reception', '#1f4f91', '#f1f1ec', 0, {
        font: 'Arial,sans-serif',
        weight: 600,
        height: 0.26,
        border: false,
      })
    })
  )
  for (const [name, corners] of plan.solids)
    if (name.startsWith('car-')) {
      const first = name.endsWith('0')
      parkedCar(k, {
        way: 'w164021960',
        segment: 0,
        centre: [(corners[0][0] + corners[2][0]) / 2, (corners[0][1] + corners[2][1]) / 2],
        yaw: heading + (first ? 0 : Math.PI / 2),
        paint: first ? 2 : 5,
        scale: 0.97,
        height: 1,
        panels: [],
      })
    }
}

const place: Place = {
  // In the building's tile, so that the green arrives with its walls.
  at: [-1758, -530],
  reach: 78,
  *paint(k) {
    surfaces(k)
    yield
    for (const name of ['beech-west', 'beech-south', 'beech-east']) {
      const [, line, depth, height] = guard(name)
      bushes(k, line, depth, height, beech)
    }
    yield
    shelter(k)
    yield
    furniture(k)
  },
  homes: {
    // The second shelter faces the first across the block paving.
    w164368487(k, site) {
      const [a, b, c, d] = site.points
      k.at((a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2, heading + Math.PI, () =>
        openShelter(k, Math.max(length(a, b), length(b, c), length(c, d)) - 0.1, 20)
      )
    },
  },
}
export default place
