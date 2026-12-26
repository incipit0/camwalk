import type { Vec2 } from '../../../geo'
import { bicycle } from '../../furniture'
import { rigid, terrain, type Kit } from '../../kit'
import type { Place } from '../placePainters'
import { cycleStand, shrub } from '../placeParts'
import { tuft } from '../ruralParts'
import { door, lane, rackDepth, stands, yaw } from './plans/universityPrimary'

// The orchard, covered outdoor teaching spaces and rainwater rill are
// described by Marks Barfield for the school opened in September 2015.
// https://marksbarfield.com/projects/cambridge-primary-school/
// https://www.alumni.cam.ac.uk/news/back-to-school-in-eddington
// https://universityprimaryschool.org.uk/parent-information/travel/
// The school's travel page confirms cycle racks outside (December 2026).
// Hard surfaces meet OSM w906215675 and the paved apron of r5507184.
// Paving limits, bed layout, tree heights and stand positions estimated.

function approach(k: Kit) {
  terrain(k, () => {
    // Match both corners of the last 3.6 m-wide section, then open out
    // onto the flags beneath the classroom canopy. No kerb across the path.
    k.convexGround([lane(0, -1.8), lane(0, 1.8), lane(3.8, 1.8), lane(3.8, -1.8)], -0.021, 'asphalt:#c6c1b7')
    k.convexGround(
      [lane(3.8, -1.8), lane(3.8, 1.8), lane(7.5, 3.8), lane(7.5, -3.8)],
      -0.022,
      'herringbone:#d9c7ae'
    )
    for (const side of [-1, 1]) {
      const r = 1.8 * side
      k.convexGround(
        [lane(0, r - 0.07), lane(0, r + 0.07), lane(3.8, r + 0.07), lane(3.8, r - 0.07)],
        -0.015,
        'pavers:#928878'
      )
      k.convexGround(
        [
          lane(3.8, r - 0.07),
          lane(3.8, r + 0.07),
          lane(7.28, 3.68 * side + 0.07),
          lane(7.28, 3.68 * side - 0.07),
        ],
        -0.015,
        'pavers:#928878'
      )
    }
    // Continue around the return beside the high hall to the west entrance.
    k.convexGround(
      [
        [-1997, -1787.5],
        [-1978.3, -1788.88],
        [-1978.1, -1791.35],
        [-1997.15, -1789.98],
      ],
      -0.031,
      'flags:#d9cdb6'
    )
    k.convexGround(
      [
        [-1999.35, -1784.62],
        [-1996.64, -1784.95],
        [-1997.15, -1789.98],
        [-1999.68, -1789.78],
      ],
      -0.031,
      'flags:#d9cdb6'
    )
  })
}

const leaves = ['#64804b', '#547549', '#758e50', '#6f803f']
function bed(k: Kit, points: Vec2[], size: number) {
  for (const [i, [x, z]] of points.entries()) {
    const h = size * (0.88 + 0.13 * Math.sin(x * 2 + z))
    shrub(k, x, z, h, leaves[i % leaves.length])
    for (const a of [i, i + 2.3, i + 4.7])
      tuft(k, x + 0.63 * size * Math.cos(a), z + 0.63 * size * Math.sin(a), 0.32 * h + 0.12, 'matte:#97a459')
  }
}
export default {
  *paint(k) {
    approach(k)
    yield
    // Two low borders leave a broad view through to the classroom doors.
    bed(
      k,
      [
        lane(0.32, -3.6),
        lane(0.82, -4.47),
        lane(1.58, -5.1),
        lane(2.6, -5.44),
        lane(3.48, -5.89),
        lane(4.08, -6.82),
      ],
      0.85
    )
    yield
    bed(
      k,
      [
        lane(-0.47, 4.62),
        lane(0.36, 4.91),
        lane(1.19, 5.23),
        lane(2.25, 5.48),
        lane(3.05, 5.97),
        lane(3.71, 6.73),
      ],
      0.83
    )
    yield
    bed(
      k,
      [lane(6.62, -10.81), lane(7.21, -11.89), lane(7.82, -12.96), lane(8.33, -14.04), lane(8.86, -15.11)],
      0.92
    )
    yield
    // Flush stone channels with narrow dark centres beside the orchard.
    terrain(k, () => {
      const end = lane(11.66, -23.6)
      k.convexGround([lane(4.84, -9.8), lane(5.27, -9.61), lane(12.09, -23.4), end], -0.009, 'stone:#adac9e')
      k.convexGround(
        [lane(4.96, -9.75), lane(5.15, -9.66), lane(11.97, -23.45), lane(11.78, -23.54)],
        -0.005,
        'aggregate:#6a7770'
      )
    })
    yield
    bed(k, [door(-7.86, 1.95), door(-8.13, 1.16), door(-8.46, 0.35), door(-8.67, -0.51)], 0.76)
    bed(k, [door(11.93, 1.31), door(12.04, 0.23), door(12.17, -0.9), door(12.32, -2.03)], 0.94)
    yield
    for (const [u, occupied] of stands) {
      const [x, z] = door(u, rackDepth)
      rigid(k, k.ground(x, z) - 0.036, () =>
        k.at(x, 0, z, yaw, () => {
          cycleStand(k, 0, 0)
          if (occupied) k.at(0.16, 0, 0, -0.045, () => bicycle(k, u < 0 ? '#415d6b' : '#864f38', false))
        })
      )
      yield
    }
  },
} satisfies Place
