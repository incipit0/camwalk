import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import { boardFence, hedge, lampColumn, pave } from '../placeParts'
import plan from './plans/ladyMargaret'

// Hedges, fences, drives and lamps round Madingley Road, Grange Road and Lucy
// Cavendish College.
//
// Tall clipped evergreen hedges and close trees on both sides of Madingley Road:
//   https://www.geograph.org.uk/photo/5377278
// High board fences at the north end of Grange Road, grey to the east and red
// brown to the west, with hedges further south:
//   https://www.geograph.org.uk/photo/5377280
// Both photographs were taken on 14 January 2017.
// Trees over 7.5 m, their heights and crowns: Environment Agency 1 m LiDAR, 11
// December 2019. Dense crowns in that winter survey are drawn as evergreens.
// Gravel forecourt of 3 Madingley Road: Wikimedia Commons, "3 Madingley Road,
// Cambridge.jpg".
// Estimated: the gaps in the hedges for the drives of Nos 5 to 11, their
// gravel, the fences between the gardens, and the places of the lamps.
const gravel = 'aggregate:#cdbf9f'
const drives: Vec2[][] = [
  // The forecourt of No. 3 and its way in from the lane to the east
  [
    [-575.5, -738.6],
    [-576.8, -732.6],
    [-588.4, -731.2],
    [-589.4, -731.6],
    [-602.2, -741.5],
    [-607.7, -733.8],
    [-612.4, -737.4],
    [-606, -746.6],
    [-590, -742.4],
  ],
  [
    [-645, -755.6],
    [-650, -756.4],
    [-650.2, -742],
    [-644.4, -741],
  ],
  [
    [-675, -760.8],
    [-679, -761.8],
    [-684.8, -752],
    [-683.6, -740.6],
    [-681.3, -740.6],
    [-680, -750.2],
    [-671.6, -752.8],
  ],
  [
    [-692, -765.3],
    [-697, -766.7],
    [-705, -745.4],
    [-699.6, -744.4],
    [-693, -743.4],
  ],
  [
    [-732, -780.6],
    [-737.5, -782.8],
    [-737.8, -774.2],
    [-731.6, -773.8],
  ],
]
const lamps: Vec2[] = [
  [-590, -749.4],
  [-628, -757.7],
  [-666, -766],
  [-704, -776.1],
  [-740, -787.3],
]
const boards: Record<string, string> = {
  'grange-w1': '#7b5642',
  'grange-w2': '#7b5642',
  'grange-e1': '#8f8b82',
}

function* hedges(k: Kit) {
  for (const [name, line, depth, height] of plan.walls) {
    if (depth > 0.5) hedge(k, line, height, depth, '#76955c')
    else boardFence(k, line, height, boards[name] ?? '#93836a')
    yield
  }
}

export default {
  *paint(k) {
    for (const outline of drives) {
      pave(k, outline, 0.012, gravel)
      yield
    }
    yield* hedges(k)
    // Tall columns on the south verge, with their arms over the road
    const yaw = yawOf([-562.1, -750.1], [-749.2, -797.2])
    for (const [x, z] of lamps) lampColumn(k, x, z, yaw, 8)
  },
} satisfies Place
