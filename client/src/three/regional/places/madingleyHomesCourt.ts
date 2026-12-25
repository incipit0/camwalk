import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { house, paintOf } from '../ladyMargaretParts'
import { madingleyHouses } from '../madingleyHomesHouses'
import { along, boardFence, cycleStand, gardenWall, hedge, pave } from '../placeParts'
import type { Place } from '../placePainters'
import plan, { fence, hedges, rail, store, wall } from './plans/madingleyHomesCourt'

// Grounds of Wolfson Court. Seen in Geograph 8243085 and 8243087, 29 January
// 2026, and in the plans pack of 25/04832/FUL, July 2026: the rail around the
// lawn, red-brown tarmac, white name board, hedge and birch at the drive,
// marked bays along it, cycle hoops, brick store and the birches before the
// school wall. The bays are in the aerial photograph of the same pack.
// Estimates: heights of hedges and the school wall, number of hoops and bays,
// and everything along the two gardens of Clarkson Road.
const tarmac = 'asphalt:#8d7a72',
  under = -0.034,
  buff = paintOf('gault:#b99c6e').tint,
  timber = 'plank:#6b5340',
  white = 'matte:#e4e2da'

function* paint(k: Kit) {
  // Car park before the south range, then the bays along the drive
  pave(
    k,
    [
      [-917.9, -581],
      [-952.6, -587.2],
      [-958.6, -586],
      [-957.4, -579.2],
      [-948.4, -576.9],
      [-926, -568.8],
      [-921.8, -567.4],
    ],
    under,
    tarmac
  )
  yield
  pave(
    k,
    [
      [-952.8, -611],
      [-960.8, -611.4],
      [-955, -640],
      [-948, -673.6],
      [-940.6, -672.2],
      [-946.8, -642],
    ],
    under,
    tarmac
  )
  yield
  const bay = (a: Vec2, b: Vec2) => {
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    k.at(x, k.ground(x, z) - 0.024, z, yawOf(a, b), () =>
      k.box(0, 0, 0, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.012, 0.09, white)
    )
  }
  for (let i = 0; i <= 23; i++) {
    const z = -613 - i * 2.5,
      // West edge of the drive, then the hedge
      x = -955.2 + ((-612 - z) / 60) * 12
    bay([x - 0.2, z], [x - 5, z + 0.95])
  }
  yield
  for (let i = 0; i <= 9; i++) bay([-924 - i * 2.5, -570.4 - i * 0.92], [-922.4 - i * 2.5, -575 - i * 0.92])
  for (let i = 0; i <= 9; i++) bay([-922 - i * 2.5, -581.4 - i * 0.44], [-921.2 - i * 2.5, -577 - i * 0.44])
  yield
  for (const [line, height, depth] of hedges) {
    hedge(k, line, height, depth, depth > 1.3 ? '#4d6338' : '#4a6c3a')
    yield
  }
  along(k, rail, 2.4, (size, _, last) => {
    for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 0.18, 0, 0.1, 0.5, 0.1, timber)
    k.box(0, 0.42, 0, size, 0.09, 0.12, timber)
  })
  gardenWall(k, wall, 2.2, paintOf('brick:#94604c').tint, paintOf('brick:#7f4a3b').tint, 0.24)
  yield
  boardFence(k, fence, 1.8)
  yield
  // Store under a lean-to roof
  const [a, b, , d] = store,
    x = (b[0] + d[0]) / 2,
    z = (b[1] + d[1]) / 2,
    long = Math.hypot(a[0] - d[0], a[1] - d[1])
  k.at(x, k.ground(x, z), z, yawOf(d, a), () => {
    k.box(0, 1.45, 0, long, 3.5, 3.96, buff)
    k.box(0, 3.28, 0, long + 0.3, 0.14, 4.3, '#573627')
    k.box(0, 3.4, 0, long + 0.2, 0.1, 4.2, paintOf('pantile:#6d4739').tint)
    for (const s of [-1, 1])
      for (const u of [-5.4, -1.8, 1.8, 5.4]) k.box(u, 1.05, s * 1.99, 1.7, 2.1, 0.05, 'plank:#4e3527')
  })
  // Name board at the drive and hoops beside the way in
  const y = k.ground(-961, -582.6)
  for (const s of [-0.4, 0.4]) k.box(-961 + s, y + 0.55, -582.6, 0.06, 1.2, 0.06, white)
  k.box(-961, y + 1.05, -582.6, 1.1, 0.4, 0.05, white)
  yield
  for (let i = 0; i < 6; i++) {
    const [u, v]: Vec2 = [-914.4 + i * 0.16, -567 - i * 1.05]
    k.at(u, k.ground(u, v), v, 1.4, () => cycleStand(k, 0, 0, 'metal:#2f3132'))
  }
  // Drives of the two gardens
  pave(
    k,
    [
      [-849, -550.4],
      [-845, -550.2],
      [-842.2, -580.2],
      [-849.8, -580.6],
    ],
    under,
    'aggregate:#c2ad8a'
  )
  pave(
    k,
    [
      [-829.8, -549.2],
      [-823, -548.8],
      [-822.8, -558.4],
      [-829.2, -558.9],
    ],
    under,
    'asphalt:#9b9489'
  )
}

export default {
  paint,
  homes: Object.fromEntries(plan.homes.map((id) => [id, (k, site) => house(k, site, madingleyHouses[id])])),
} satisfies Place
