import { rigid, terrain, type Kit } from '../../kit'
import { coat, panel } from '../homeFinish'
import { homePlans } from '../homePlan'
import type { Place } from '../placePainters'
import plan from './plans/riverLane'

// The 1887 corner at Beche Road retains a blocked-up doorway with the
// remains of an old sign. The sign is unlettered here. The timber colour,
// arch and infill details are estimates. Appraisal March 2012, p.19, and
// Capturing Cambridge, photographs and a 2021 account.
// https://www.greatercambridgeplanning.org/media/eryhzohw/riverside-and-stourbridge-common-conservation-area-appraisal.pdf#page=23
// https://capturingcambridge.org/barnwell/river-lane/33-47-river-lane/
function corner(k: Kit) {
  const house = homePlans.get('w137126679')?.[0]
  if (!house) return
  const [[x, z], [u, v]] = house.site.points.slice(2, 4)
  const turn = Math.atan2(z - v, u - x)
  rigid(k, house.datum, () =>
    k.at((x + u) / 2, 0, (z + v) / 2, turn, () => {
      const sandy = coat('gault:#b7a684')
      const jamb = coat('gault:#8b785c').tint
      k.box(0, 1.23, 0.015, 1.26, 2.47, 0.053, jamb)
      panel(k, -0.55, 0.55, 0.035, 2.38, 0.046, sandy, 0.14)
      k.box(0, 0.07, 0.045, 1.25, 0.13, 0.115, '#aaa28f')
      k.box(0, 2.493, 0.041, 1.44, 0.18, 0.109, '#a69a7e')
      for (let i = -5; i <= 5; i++)
        k.box(i * 0.127, 2.499, 0.082, 0.116, 0.177, 0.045, i % 2 ? '#b7a482' : '#bca98b', 0, 0, -i * 0.027)
      // A weathered board fixed flat to the splay above the string course.
      k.box(0, 4.19, 0.05, 1.2, 1.44, 0.105, '#524b40')
      for (let i = -3; i <= 3; i++)
        k.box(
          i * 0.144,
          4.19,
          0.111,
          0.14,
          1.27,
          0.038,
          ['#62645a', '#68685b', '#6d6d5d', '#686957', '#656555', '#6c6d5e', '#62645a'][i + 3]
        )
      for (const s of [-1, 1]) {
        k.box(s * 0.557, 4.19, 0.117, 0.079, 1.39, 0.073, '#776d59')
        k.box(0, 4.19 + s * 0.682, 0.123, 1.23, 0.084, 0.084, '#766d5d')
      }
      k.box(0, 4.955, 0.101, 1.32, 0.063, 0.159, '#a49a81')
    })
  )
}

// East Area Committee minutes, 7 April 2016, p.8, record cycle parking
// at the centre. Number, type and position within the forecourt estimated.
// https://democracy.cambridge.gov.uk/documents/g2880/Printed%20minutes%2007th-Apr-2016%2019.00%20East%20Area%20Committee.pdf?T=1#page=8
function stands(k: Kit) {
  // Tuck the flags 75 mm under the River Lane pavement and the
  // parallel asphalt path w259093931 along the centre.
  terrain(k, () =>
    k.convexGround(
      [
        [1681.504, -727.6],
        [1683.748, -724.632],
        [1686.649, -726.826],
        [1684.401, -729.791],
      ],
      -0.023,
      'flags:#c7c1b3'
    )
  )
  const steel = 'metal:#858b87'
  for (const [, [[x, z], [u, v]]] of plan.walls) {
    const cx = (x + u) / 2,
      cz = (z + v) / 2
    rigid(k, k.ground(cx, cz), () =>
      k.at(cx, 0, cz, Math.atan2(z - v, u - x), () => {
        k.rod(-0.345, 0.75, 0, 0.345, 0.75, 0, 0.026, steel)
        for (const s of [-1, 1]) {
          k.cyl(0.429 * s, 0.29, 0, 0.026, 0.026, 0.76, steel, 8)
          k.cyl(0.429 * s, 0.012, 0, 0.055, 0.055, 0.07, 'metal:#575f5a', 10)
          k.rod(0.429 * s, 0.67, 0, 0.403 * s, 0.728, 0, 0.027, steel)
          k.rod(0.403 * s, 0.728, 0, 0.342 * s, 0.75, 0, 0.027, steel)
        }
      })
    )
  }
}

export default {
  *paint(k: Kit) {
    corner(k)
    yield
    stands(k)
  },
} satisfies Place
