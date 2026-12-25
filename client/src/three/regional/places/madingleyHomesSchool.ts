import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { paintOf } from '../ladyMargaretParts'
import { boarding } from '../madingleyHomesSchool'
import { gardenWall, hedge, pave } from '../placeParts'
import type { Place } from '../placePainters'
import { box, hedges, high, low } from './plans/madingleyHomesSchool'

// Seen: the brick wall with terracotta coping, gate piers with ball finials,
// grey setts, box hedge and birch of St John's College School, Wikimedia
// Commons, 25 August 2025, and the low dark wall before Saxmeadham, Commons, 16
// October 2021. The report on 07/0973/FUL, October 2007, describes trees and
// fencing around the boarding house.
// Estimates: heights, the exact gateways, and the hedges and trees of the
// boarding house. The map has the two drives.
const red = paintOf('brick:#9a604a').tint,
  coping = paintOf('brick:#8d4a3a').tint,
  dark = paintOf('brick:#6d4a3f').tint,
  stone = 'stone:#cfc4b0'

function pier(k: Kit, [x, z]: Vec2, ball: boolean) {
  const y = k.ground(x, z)
  k.box(x, y + 0.9, z, 0.6, 2.2, 0.6, red)
  k.box(x, y + 2.08, z, 0.78, 0.16, 0.78, stone)
  k.box(x, y + 2.22, z, 0.5, 0.14, 0.5, stone)
  if (ball) k.ball(x, y + 2.5, z, 0.25, 0.25, 0.25, stone)
}

function* paint(k: Kit) {
  // Setts between the wall and Senior House
  pave(
    k,
    [
      [-765.7, -646],
      [-767.7, -617.6],
      [-783.2, -618.4],
      [-783.2, -622.2],
      [-787.4, -622.6],
      [-786.6, -645],
    ],
    -0.034,
    'setts:#a3a19c'
  )
  yield
  for (const line of high) gardenWall(k, line, 1.7, red, coping, 0.34)
  for (const line of low) gardenWall(k, line, 0.7, dark, dark, 0.34)
  yield
  for (const at of [high[0][1], ...high[1], high[2][0]]) pier(k, at, at !== high[2][0])
  for (const at of low[0]) k.box(at[0], k.ground(...at) + 0.35, at[1], 0.5, 1.2, 0.5, dark)
  // Dark name board of the school on the pier beside the gate
  k.box(-765.36, k.ground(-765.7, -645.8) + 1.35, -645.8, 0.05, 0.75, 0.5, '#25272b')
  yield
  hedge(k, box, 0.9, 0.7, '#3f6436')
  for (const line of hedges) {
    yield
    hedge(k, line, 2.2, 1)
  }
}

export default {
  paint,
  homes: { w176200422: boarding },
} satisfies Place
