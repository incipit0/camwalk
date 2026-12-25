import type { Kit } from '../../kit'
import { house, paintOf } from '../ladyMargaretParts'
import { madingleyHouses } from '../madingleyHomesHouses'
import { boardFence, hedge, pave } from '../placeParts'
import type { Place } from '../placePainters'
import plan, { fences, gates, hedges } from './plans/madingleyHomes'

// Front gardens of Nos. 15 to 21 Madingley Road and the fenced path to Clarkson
// Road. Seen: gravel drives and the belt of trees in the aerial photographs of
// 25/04832/FUL, July 2026, and the high gates of Nos. 17, 19A and 21 in Cambridge
// City Council, Suburbs and Approaches: Madingley Road, March 2009.
// Estimates: heights of hedges and fences, places and kinds of trees, and the
// exact position of each gateway, because no open photograph shows them.
const gravel = 'aggregate:#c2ad8a',
  under = -0.034,
  brick = paintOf('brick:#8f5a45').tint,
  wood = 'plank:#5b4a3b'

function gate(k: Kit, x: number, z: number, leaves: boolean) {
  const y = k.ground(x, z)
  for (const s of [-1, 1]) {
    k.box(x + s * 2.15, y + 0.95, z, 0.46, 2.2, 0.46, brick)
    k.box(x + s * 2.15, y + 2.09, z, 0.56, 0.1, 0.56, 'stone:#c9c0b0')
    if (!leaves) continue
    k.box(x + s * 0.96, y + 1, z, 1.86, 1.75, 0.06, wood)
    for (const h of [0.3, 1.7]) k.box(x + s * 0.96, y + h, z - 0.05, 1.86, 0.12, 0.05, wood)
  }
}

function* paint(k: Kit) {
  // Forecourt of No. 15 beside the mapped drive, and the drives behind the gates
  pave(
    k,
    [
      [-820.6, -790],
      [-821.8, -777.2],
      [-826.3, -777],
      [-834.5, -779.2],
      [-840.4, -781],
      [-841, -786],
      [-831, -790.4],
    ],
    under,
    gravel
  )
  pave(
    k,
    [
      [-873.8, -811.6],
      [-870.2, -811.6],
      [-861, -804.4],
      [-861, -798.6],
      [-877.4, -798.6],
      [-877.4, -804],
    ],
    under,
    gravel
  )
  yield
  pave(
    k,
    [
      [-887.8, -811.7],
      [-884.2, -811.7],
      [-884.6, -803],
      [-886.6, -797.6],
      [-892, -792.6],
      [-896, -794],
      [-893, -801],
    ],
    under,
    gravel
  )
  pave(
    k,
    [
      [-910.8, -811.7],
      [-907.2, -811.7],
      [-906.4, -800],
      [-904, -793.4],
      [-911, -793.6],
      [-912, -801],
    ],
    under,
    gravel
  )
  yield
  pave(
    k,
    [
      [-946.8, -811.2],
      [-943.2, -811.2],
      [-935.4, -803],
      [-934.6, -791.6],
      [-951.4, -794.8],
      [-951.8, -802],
    ],
    under,
    'aggregate:#cfc3aa'
  )
  yield
  for (const line of hedges) {
    hedge(k, line, 2.2, 1)
    yield
  }
  for (const [[x, z], leaves] of gates) gate(k, x, z, leaves)
  for (const line of fences) {
    yield
    boardFence(k, line, 1.8, '#7b6a55')
  }
}

export default {
  paint,
  homes: Object.fromEntries(plan.homes.map((id) => [id, (k, site) => house(k, site, madingleyHouses[id])])),
} satisfies Place
