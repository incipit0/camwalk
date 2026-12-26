import { foundationLevel, wallFooting } from '../foundations'
import { terrain, type Kit } from '../kit'
import { flatRoof } from '../regional/bandedWall'
import { length, yawOf } from '../roadPlan'
import { walkHeight } from '../walkHeight'
import { glazedEntrance } from './shopDisplays'
import type { BuildingDetail } from './types'

// Eddington Avenue, the square-ended hall on the west of the school ring.
// Marks Barfield, opened September 2015. See the September 2017 forecourt views
// and notes on the inferred divisions in tools/buildings/sites/w501347031.json.
// https://marksbarfield.com/projects/cambridge-primary-school/
// https://www.geograph.org.uk/photo/5537870
const brick = 'stock:#f8e6cb'
const coping = 'metal:#a39e93'
const bronze = 'metal:#494440'
const height = 7.9

function glazing(k: Kit, width: number, sill: number, head: number, lights: number, hall = false) {
  const y = (head + sill) / 2,
    high = head - sill
  k.box(0, y, 0.015, width + 0.17, high + 0.18, 0.085, '#373a39')
  k.box(0, y, 0.063, width, high, 0.05, hall ? 'glass:#273749' : 'glass:#556774')
  for (let i = 0; i <= lights; i++)
    k.box(width * (i / lights - 0.5), y, 0.099, 0.066, high + 0.11, 0.126, bronze)
  for (const v of [sill, head - (hall ? 2.92 : 0.52), head])
    k.box(0, v, 0.118, width + 0.1, 0.07, 0.115, bronze)
  k.box(0, sill - 0.092, 0.084, width + 0.24, 0.121, 0.307, 'stone:#d4c8b3')
  if (!hall) return
  // Scattered points in the two-storey glass suggest the Milky Way motif.
  // No photograph or reproduction of the original graphic.
  for (let i = 0; i < 78; i++) {
    const x = (((i * 29) % 79) / 79 - 0.5) * (width - 0.3)
    const v = y + x * 0.32 + Math.cos(i * 11.7) * (0.4 + (i % 6) * 0.14)
    const r = 0.018 + 0.006 * (i % 5)
    k.tri([x - r, v - r, 0.094], [x + r, v - r, 0.094], [x, v + r, 0.094], i % 7 ? '#96adb7' : '#e5e2cf')
  }
}

function entrance(k: Kit, threshold: number) {
  const w = 5.05
  k.at(0, threshold, 0, 0, () => glazedEntrance(k, 2.46, 2.95 - threshold, bronze, true))
  for (const sign of [-1, 1]) {
    k.at(1.848 * sign, 0, 0, 0, () => glazing(k, 1.04, threshold + 0.2, 2.95, 1))
    k.box(2.43 * sign, 1.56, 0.52, 0.12, 3.25, 0.14, coping)
    k.box(2.43 * sign, 3.02, 0.42, 0.164, 0.15, 0.92, bronze)
    k.box(2.43 * sign, threshold + 0.065, 0.52, 0.194, 0.17, 0.196, bronze)
  }
  k.box(0, 3.128, 0.182, w + 0.38, 0.155, 1.41, bronze)
  k.box(0, 3.357, 0.81, w + 0.38, 0.352, 0.126, 'metal:#d2c7b3')
  k.sign(0, 3.37, 0.891, 5.28, 0.284, 'UNIVERSITY OF CAMBRIDGE PRIMARY SCHOOL', 'transparent', '#332f2d', 0, {
    font: 'Arial,sans-serif',
    height: 0.84,
    weight: 600,
    tracking: 0.047,
    raised: true,
  })
  glazing(k, 4.52, 4.32, 6.95, 4)
  if (k.scope === 'building') return
  // A fan of herringbone pavers trimmed to the diagonal cycle path w430429945.
  // The outer edge runs just under its paving.
  terrain(k, () => {
    k.convexGround(
      [
        [-7.4, -3.35],
        [-7.4, 5.54],
        [5.7, 14.19],
        [5.7, -3.35],
      ],
      -0.036,
      'herringbone:#c7c3b8'
    )
    k.convexGround(
      [
        [5.7, -3.35],
        [5.7, 10.54],
        [11.6, 9.1],
        [11.6, -3.35],
      ],
      -0.036,
      'herringbone:#c7c3b8'
    )
    for (const u of [-4.33, 4.33])
      k.convexGround(
        [
          [u - 0.18, -3.3],
          [u - 0.18, 10.45 + u * 0.68],
          [u + 0.18, 10.45 + u * 0.68],
          [u + 0.18, -3.3],
        ],
        -0.03,
        'flags:#a39e94'
      )
  })
}

const model: BuildingDetail = {
  id: 'w501347031',
  name: 'University of Cambridge Primary School',
  aliases: ['UCPS'],
  // Stand along the public path. Keep both studies out of the school grounds.
  view: [-2010.87, -1777.42, -1999.3, -1777.45, 3.45],
  eaves: 7.4,
  roofRise: 0.9,
  wall: brick,
  roof: coping,
  mass(k, site) {
    const p = site.points,
      level = foundationLevel(site)
    for (const [i, a] of p.entries()) {
      const b = p[(i + 1) % p.length],
        w = length(a, b)
      const x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2
      const low = k.scope === 'building' ? -0.12 : wallFooting(a, b, level, -0.12)
      k.at(x, 0, z, yawOf(a, b), () => {
        k.box(0, (height + low) / 2, -0.12, w + 0.038, height - low, 0.24, brick)
        k.box(0, height - 0.057, -0.09, w + 0.092, 0.133, 0.352, coping)
        // The curved seam with the classroom roof has no openings.
        if (i === 17) entrance(k, k.scope === 'building' ? 0 : walkHeight(x - 0.32, z) - level)
        if (i === 3) {
          k.at(0.7, 0, 0, 0, () => glazing(k, 7.46, 0.86, 6.86, 6, true))
          // Hit-and-miss brick ventilation at the west end of the hall.
          for (const u of [-4.72, 5.31])
            for (let row = 0; row < 17; row++)
              for (let j = 0; j < 3; j++)
                k.box(
                  u + (j - 1) * 0.295 + (row % 2) * 0.108,
                  3.68 + row * 0.15,
                  0.007,
                  0.18,
                  0.064,
                  0.019,
                  '#53473a'
                )
        }
        if (i === 13) {
          glazing(k, w - 1.23, 0.77, 3.02, 5)
          glazing(k, w - 1.23, 4.41, 6.88, 5)
        }
        if (i === 4 || i === 5 || i === 12) {
          const count = i === 4 ? 3 : i === 5 ? 5 : 7
          const step = (w - 0.54) / count
          for (let j = 0; j < count; j++) {
            // Where the two volumes meet the roof obscures the ground floor.
            const open = i === 4 || (i === 12 ? j >= 2 : j === 0)
            k.at((j + 0.5 - count / 2) * step, 0, 0, 0, () => {
              if (open) glazing(k, step - 0.71, 0.76, 3.02, 3)
              if (open || i === 12) glazing(k, step - 0.71, 4.42, 6.86, 3)
            })
          }
        }
      })
    }
    flatRoof(k, p, height - 0.24, 'metal:#878781')
    // Tilt each rank toward the south. Keep the high edges under the measured top.
    k.at(-1984.6, height - 0.22, -1775.43, yawOf(p[4], p[5]), () => {
      for (let row = 0; row < 6; row++)
        for (let j = 0; j < 10; j++) {
          const x = (j - 4.5) * 1.87,
            z = (row - 2.5) * 3.11
          k.box(x, 0.28, z, 1.82, 0.092, 1.99, bronze, 0.23)
          k.box(x, 0.344, z, 1.73, 0.034, 1.89, 'glass:#344752', 0.23)
        }
    })
    return true
  },
}

export default model
