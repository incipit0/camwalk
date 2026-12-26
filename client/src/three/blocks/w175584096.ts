import type { BuildingDetail } from './types'
import { at, elevation, masonry, opening, sheet } from './botolphMasonry'
import { casement } from './kingStreet'
import { bicycle } from '../furniture'
import { terrain, type Kit } from '../kit'
import { doorway, glazing, room } from '../regional/millTenisonShops'

// Cycle workshop at 100 Stretten Avenue. The 2014 account describes a
// garage business. The 2023 cycle map and the Feb 2024 plan for 104 put
// it on the east side, in the narrow plot immediately south of 102.
// https://www.cambridge.co.uk/reviews/26424/
// https://www.homerton.cam.ac.uk/sites/default/files/2023-08/cambridge-cycle-map-2023.pdf#page=1
// https://docs.planning.org.uk/20240307/179/S9TMO9DXMLV00/efj6fydnwldjayqs.pdf#page=8
// OSM 16 Dec 2026 supplies the 4.9 × 7.6 m plan. No EA height fit. Roof
// height, glazed garage opening, workbench, side lights, colours and
// paving are estimates. No lettering or assumed present-day tenant.
const wall = 'brick:#c99573'
const lead = 'metal:#4a5054'
const frame = '#384c48'
const pale = '#e4e1d3'
const eaves = 2.82

function bench(k: Kit) {
  // The front bay is a deep reveal with a view down to the wheels.
  // Keep the entire cycle and the repair bench inside the footprint.
  room(k, { l: -2.16, r: 2.08, head: 2.38, depth: 2.25, tint: '#77746a', floor: '#777874' })
  k.box(-0.69, 0.445, -1.9, 2.53, 0.84, 0.55, 'wood:#654e3d')
  k.box(-0.69, 0.89, -1.9, 2.64, 0.075, 0.61, 'wood:#b89666')
  for (const x of [-1.56, -0.7, 0.16]) {
    for (const y of [0.31, 0.67]) {
      k.box(x, y, -1.61, 0.79, 0.32, 0.035, 'wood:#8e6349')
      k.box(x, y + 0.07, -1.58, 0.22, 0.035, 0.035, lead)
    }
  }
  // Tools hang on a rail above the bench. Small machine oil bottles
  // share the space at the other end.
  k.box(-0.6, 1.79, -2.19, 2.34, 0.05, 0.12, lead)
  for (const x of [-1.5, -1.27, -1.04, -0.81]) {
    k.cyl(x, 1.65, -2.12, 0.021, 0.021, 0.31, 'metal:#c7c6b4', 6)
    k.cyl(x, 1.46, -2.12, 0.041, 0.041, 0.17, '#af5035', 6)
  }
  for (const [index, colour] of ['#36445d', '#9c552f', '#c1a954'].entries()) {
    const x = -0.15 + index * 0.2
    k.box(x, 1.055, -1.92, 0.13, 0.25, 0.12, colour)
    k.cyl(x, 1.21, -1.92, 0.031, 0.031, 0.06, lead, 6)
  }
  // Bike on a low service stand, bright enough to read through the glass.
  k.box(-0.68, 0.075, -0.73, 1.14, 0.08, 0.49, lead)
  k.cyl(-0.68, 0.36, -0.73, 0.03, 0.03, 0.55, lead, 6)
  k.at(-0.68, 0.31, -0.73, 1.43, () => bicycle(k, '#c0623d', false))
  k.box(-0.68, 2.34, -0.85, 1.69, 0.08, 0.11, pale)
  k.box(-0.68, 2.28, -0.85, 1.65, 0.04, 0.085, 'light:#fff1ce')
}

export default {
  id: 'w175584096',
  name: 'Stretten Avenue cycle workshop',
  tenantUnverified: true,
  view: [59.64, -1794.3, 64.7, -1792.25, 1.5],
  eaves,
  roofRise: 0,
  wall,
  roof: 'felt:#5c605f',
  mass(k, site) {
    const [rearRight, rearLeft, left, right] = site.points
    // The common north wall meets the taller house. Close it for
    // individual exports too, keeping it entirely free of openings.
    elevation(k, site, rearLeft, left, (w, base) => masonry(k, w, base, eaves, wall))
    elevation(k, site, right, rearRight, (w, base) => {
      masonry(k, w, base, eaves, wall)
      for (const x of [-1.5, 1.25]) casement(k, x, 1.78, 1.35, 0.72, pale, 2)
      k.box(0, eaves, 0, w, 0.11, 0.12, lead)
    })
    elevation(k, site, rearRight, rearLeft, (w, base, grade) => {
      const step = Math.max(0, grade(-1.18)) + 0.045
      masonry(k, w, base, eaves, wall, [opening(-1.18, 1, step, 2.28)])
      k.at(0, step, 0, 0, () =>
        doorway(k, -1.18, 1, 2.28 - step, frame, { solid: true, transom: 2.28 - step, z: -0.105 })
      )
      casement(k, 0.88, 1.55, 1.58, 1, pale, 2)
      k.box(0, eaves, 0, w, 0.11, 0.12, lead)
      k.cyl(2.15, (eaves + base) / 2, 0.08, 0.048, 0.048, eaves - base, lead, 7)
    })
    sheet(k, at(left, eaves), at(right, eaves), at(rearRight, eaves), at(rearLeft, eaves), 'felt:#5c605f')
    elevation(k, site, left, right, (w, base, grade) => {
      const step = Math.max(0, grade(1.52)) + 0.045
      masonry(
        k,
        w,
        base,
        eaves,
        wall,
        [opening(-0.68, 2.93, 0.21, 2.36), opening(1.52, 1.09, step, 2.36)],
        '#a2917f'
      )
      bench(k)
      k.at(-0.68, 0, -0.11, 0, () =>
        glazing(k, 2.93, 0.21, 2.36, frame, { transom: 1.95, mullions: [-0.93, 0.93] })
      )
      k.at(0, step, 0, 0, () =>
        doorway(k, 1.52, 1.09, 2.36 - step, frame, {
          leaf: '#61736b',
          transom: 2.04 - step,
          kick: 0.67,
          z: -0.1,
        })
      )
      k.box(1.52, (step + base) / 2, 0.066, 1.18, step - base, 0.28, 'stone:#9b958d')
      k.box(-0.68, 0.19, 0.015, 3.02, 0.08, 0.24, 'stone:#b8aea0')
      // The roller box stops at the brick pier beside the entrance.
      k.box(-0.68, 2.52, 0.045, 3.18, 0.28, 0.29, lead)
      for (const y of [2.44, 2.5, 2.56, 2.62]) k.box(-0.68, y, 0.198, 3.1, 0.014, 0.02, 'metal:#8e9694')
      k.box(0, eaves, 0, w + 0.12, 0.11, 0.16, lead)
      if (k.scope === 'district')
        terrain(k, () =>
          k.convexGround(
            [
              [-w / 2, 0],
              [-w / 2, 4.93],
              [w / 2, 5.04],
              [w / 2, 0],
            ],
            -0.014,
            'asphalt:#9c978c'
          )
        )
    })
    return true
  },
} satisfies BuildingDetail
