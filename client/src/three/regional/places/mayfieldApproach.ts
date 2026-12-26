import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import { along, alongParts, cycleStand, pave, shrub } from '../placeParts'
import { garden, parking, railHeight, slab } from './plans/mayfieldApproach'

// Mayfield Primary School at the Warwick Road bend. See r5507354 and
// the accompanying plan for the school, survey and boundary evidence.
// The metalwork, nameboard, planting and layout of bays are estimated.
const green = 'metal:#295445'
const blue = 'metal:#355c69'
const zinc = 'metal:#aeb7b6'

function* railings(k: Kit, line: Vec2[]) {
  yield* alongParts(k, line, 2.4, (width, _, last) => {
    for (const x of last ? [-width / 2, width / 2] : [-width / 2]) {
      k.box(x, 0.7, 0, 0.078, 1.62, 0.078, green)
      k.box(x, 1.515, 0, 0.098, 0.033, 0.098, green)
    }
    for (const y of [0.19, railHeight - 0.12]) k.box(0, y, 0, width, 0.046, 0.05, green)
    const n = Math.round(width / 0.145)
    for (let i = 1; i < n; i++) {
      k.box(width * (i / n - 0.5), 0.77, 0, 0.019, railHeight - 0.09, 0.019, green)
    }
  })
}

function entrance(k: Kit) {
  // The last panel turns to face the pedestrian approach.
  along(k, garden.slice(-2), Infinity, () => {
    k.box(0, 1.25, 0.072, 2.19, 0.93, 0.061, blue)
    k.box(0, 0.849, 0.106, 2.18, 0.047, 0.012, '#e1bf59')
    k.sign(0, 1.427, 0.108, 2.01, 0.423, 'Mayfield', 'transparent', '#f8f6e9', 0, { height: 0.86, weight: 600 })
    k.sign(0, 1.071, 0.108, 1.96, 0.299, 'Primary School', 'transparent', '#f8f6e9', 0, {
      height: 0.81,
      weight: 500,
    })
  })
  terrain(k, () => {
    for (const [x, z] of [garden[garden.length - 1], parking[0]]) {
      k.box(x, 0.82, z, 0.127, 1.85, 0.127, green)
      k.box(x, 1.759, z, 0.148, 0.038, 0.148, green)
      for (const y of [0.27, 1.29]) k.box(x, y, z, 0.14, 0.078, 0.14, zinc)
    }
  })
  // The low planting stays on the lawn side of the sign.
  pave(
    k,
    [
      [-519.41, -2010.44],
      [-520.25, -2010.51],
      [-520.72, -2008.18],
      [-520.71, -2006.24],
      [-519.61, -2008.08],
    ],
    -0.026,
    'matte:#716049'
  )
  shrub(k, -519.79, -2010, 0.42, '#647447')
  shrub(k, -519.87, -2009.51, 0.47, '#607d44')
  shrub(k, -519.84, -2008.93, 0.37, '#7b914e')
  shrub(k, -520.18, -2008.49, 0.47, '#617947')
  shrub(k, -520.05, -2007.95, 0.4, '#789050')
  shrub(k, -520.28, -2007.52, 0.46, '#5d7043')
  // Flared paving just inside the gate, under the mapped footway.
  pave(
    k,
    [
      [-519.27, -2010.66],
      [-520.81, -2015.06],
      [-526.34, -2014.38],
      [-525.8, -2011.54],
    ],
    -0.027,
    'aggregate:#b7afa1'
  )
}

function bay(k: Kit, left: Vec2, right: Vec2) {
  const d = Math.hypot(right[0] - left[0], right[1] - left[1])
  const [dx, dz] = [((right[1] - left[1]) * 0.041) / d, ((left[0] - right[0]) * 0.041) / d]
  pave(
    k,
    [
      [left[0] + dx, left[1] + dz],
      [right[0] + dx, right[1] + dz],
      [right[0] - dx, right[1] - dz],
      [left[0] - dx, left[1] - dz],
    ],
    -0.014,
    'marking:#e6e3d3'
  )
}

function forecourt(k: Kit) {
  // Only the south end of private surface parking w126289970.
  // Leave the service way down the middle and the foot link to its end.
  pave(
    k,
    [
      [-544.78, -2024.69],
      [-539.89, -2019.74],
      [-538.16, -2014.42],
      [-536.04, -2013.14],
      [-521.06, -2014.94],
      [-523.34, -2024.55],
      [-528.6, -2023.7],
      [-535.2, -2024.83],
      [-540.3, -2024.11],
    ],
    -0.035,
    'asphalt:#777875'
  )
  for (let i = 0; i <= 3; i++) {
    const u = -526.32 - 0.56 * i,
      v = -2015.49 - 2.47 * i
    bay(k, [u, v], [u + 4.54, v - 1.04])
    const a = -533.35 - 0.44 * i,
      b = -2015.95 - 2.48 * i
    bay(k, [a, b], [a - 4.6, b + 0.8])
  }
  // A small bed between the tarmac and the turn towards reception.
  pave(
    k,
    [
      [-544.1, -2020],
      [-542.17, -2021.02],
      [-540.05, -2019.42],
      [-538.69, -2014.41],
      [-539.84, -2014.31],
      [-541.52, -2016.19],
    ],
    -0.028,
    'matte:#756149'
  )
  shrub(k, -543.17, -2019.95, 0.44, '#69844e')
  shrub(k, -542.6, -2020.27, 0.48, '#476c43')
  shrub(k, -541.7, -2020.11, 0.38, '#7e8c48')
  shrub(k, -539.47, -2015.42, 0.46, '#607845')
  shrub(k, -539.75, -2015.02, 0.34, '#7f924d')
}

function cycles(k: Kit) {
  pave(k, slab, -0.035, 'aggregate:#a4a49f')
  // Return the cycle approach to the front of the recessed doors on
  // edge 19 of r5507354, beneath the last bend of w1234018756.
  pave(
    k,
    [
      slab[1],
      slab[2],
      [-547.96, -2027.9],
      [-545.48, -2025.4],
      [-547.46, -2022.62],
      [-549.05, -2022.42],
      [-549.43, -2021.81],
      [-552.38, -2023.93],
    ],
    -0.037,
    'aggregate:#b6b1a6'
  )
  terrain(k, () =>
    k.at(-553.57, 0, -2028.24, yawOf(slab[0], slab[3]), () => {
      for (const x of [-1.79, 1.79]) {
        for (const z of [-1.31, 1.31]) k.box(x, 1.02, z, 0.076, 2.23, 0.076, blue)
        k.box(x, 2.086, 0, 0.08, 0.075, 2.7, blue)
      }
      for (const s of [-1, 1]) {
        k.box(0, 2.17, s * 0.8, 4.29, 0.074, 1.62, 'metal:#86989c', s * 0.105)
        k.box(0, 2.059, s * 1.59, 4.3, 0.095, 0.054, blue)
      }
      k.box(0, 2.26, 0, 4.31, 0.097, 0.126, blue)
      for (const x of [-1.25, -0.42, 0.42, 1.25]) cycleStand(k, x, 0, zinc)
    })
  )
}

export default {
  *paint(k) {
    forecourt(k)
    yield
    cycles(k)
    yield
    entrance(k)
    yield
    yield* railings(k, garden)
    yield* railings(k, parking)
  },
} satisfies Place
