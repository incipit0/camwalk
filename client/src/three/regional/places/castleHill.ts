import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { alongParts, hedge, pave, shrub } from '../placeParts'
import type { Place } from '../placePainters'
import { edge, fence, front, gate, side } from './plans/castleHill'

// Forecourt of Westfield House on Huntingdon Road.
// Waymarking WMAP2X and Wikimedia Commons, 30 January 2011: gravel up to the walls,
// iron gates, a white picket fence and a black board with gold lettering.
// https://www.waymarking.com/waymarks/WMAP2X_Evangelical_Lutheran_Church_of_England_28_Huntingdon_Road_Cambridge_Cambridgeshire_UK
// The line of the fence, the width of the gate, the hedge and the tree are estimates.
const gravel = 'aggregate:#cdbd9f',
  picket = '#e9e6dc',
  iron = '#26282a',
  gold = '#d2b064'

function* paint(k: Kit) {
  // The gravel runs through the gate to the mapped footway.
  pave(k, [front(0.6, 0.05), front(20.5, 0.05), front(20.5, edge), front(0.6, edge)], 0.006, gravel)
  pave(
    k,
    [front(gate[0], edge), front(gate[1], edge), front(gate[1], 10.4), front(gate[0], 10.4)],
    0.006,
    gravel
  )
  yield
  for (const line of fence)
    yield* alongParts(k, line, 1.9, (size, _, last) => {
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 0.55, 0, 0.09, 1.2, 0.09, picket)
      for (const y of [0.3, 0.8]) k.box(0, y, -0.03, size, 0.07, 0.03, picket)
      for (let i = 0; i < 12; i++) k.box((i / 12 - 0.46) * size, 0.55, 0.01, 0.07, 0.95, 0.018, picket)
    })
  yield
  // Both gates stand open against the gravel.
  const yaw = yawOf(front(0, edge), front(1, edge))
  for (const [i, u] of gate.entries()) {
    const [x, z] = front(u, edge)
    terrain(k, () => k.at(x, 0, z, yaw, () => k.box(0, 0.7, 0, 0.14, 1.5, 0.14, iron)))
    const [gx, gz] = front(u + (i ? 0.06 : -0.06), edge - 0.95)
    terrain(k, () =>
      k.at(gx, 0, gz, yaw + Math.PI / 2, () => {
        for (const y of [0.15, 0.75, 1.2]) k.box(0, y, 0, 1.6, 0.04, 0.03, iron)
        for (let j = 0; j < 12; j++) k.box(-0.75 + j * 0.136, 0.7, 0, 0.02, 1.15, 0.02, iron)
      })
    )
  }
  yield
  const [sx, sz] = front(12.2, edge - 0.5)
  terrain(k, () =>
    k.at(sx, 0, sz, yaw, () => {
      for (const x of [-0.75, 0.75]) k.box(x, 0.95, -0.03, 0.08, 1.95, 0.08, iron)
      k.box(0, 1.4, 0, 1.6, 0.85, 0.05, iron)
      k.sign(0, 1.56, 0.03, 1.4, 0.24, 'Westfield House', 'transparent', gold)
      k.sign(0, 1.26, 0.03, 1.4, 0.13, 'Evangelical Lutheran Church of England', 'transparent', gold)
    })
  )
  yield
  hedge(k, side as Vec2[], 1.3, 0.6)
  yield
  for (const [u, v, size] of [
    [2.1, 0.75, 0.8],
    [4.6, 0.7, 0.65],
    [13.7, 0.7, 0.85],
    [18.4, 8.7, 1],
    [15.6, 8.8, 0.8],
  ]) {
    const [x, z] = front(u, v)
    shrub(k, x, z, size)
  }
}

export default { paint } satisfies Place
