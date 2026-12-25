import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The Six Bells, corner of Covent Garden and Mill Street. The walls and roofs are a
// row in regional/streets/w3241037.ts. Here are the sashes over the low front, the
// chimney, the lettering and the hanging sign, all placed as in a street view of the
// 1970s. Colours of today are estimates.
// https://capturingcambridge.org/petersfield/covent-garden/
// https://camra.org.uk/pubs/six-bells-cambridge-131279
const frame = '#eeece4',
  glass = 'glass:#51524c',
  stock = 'gault:#9c8b69',
  pot = '#a4583f',
  iron = 'metal:#2f3132',
  board = '#26382f',
  gold = '#d8bd7c'

function sash(k: Kit, x: number, y: number) {
  k.box(x, y, 0.02, 0.98, 1.3, 0.06, frame)
  for (const s of [-1, 1]) k.box(x, y + s * 0.31, 0.055, 0.8, 0.53, 0.02, glass)
  k.box(x, y - 0.7, 0.07, 1.14, 0.09, 0.16, frame)
}

function street(k: Kit) {
  // The upper wall stands a metre behind the low front.
  k.at(0, 0, -1, 0, () => {
    for (const x of [1.5, 3.9, 6.3]) sash(k, x, 3.98)
  })
  k.box(3.9, 2.84, 0.03, 7.7, 0.13, 0.12, frame)
  // Sign on an iron arm at the corner.
  k.rod(0.35, 4.72, -1, 0.35, 4.72, 0.12, 0.022, iron, 6)
  k.rod(0.35, 4.3, -1, 0.35, 4.7, -0.55, 0.016, iron, 6)
  k.box(0.35, 4.13, -0.28, 0.05, 1, 0.72, board)
  for (const s of [-1, 1])
    k.at(0.35 + s * 0.028, 4.13, -0.28, (s * Math.PI) / 2, () => {
      k.sign(0, 0.33, 0.002, 0.62, 0.17, 'SIX BELLS', 'transparent', gold, 0, { weight: 700, height: 0.85 })
      for (let i = 0; i < 6; i++)
        k.cyl((i % 3) * 0.2 - 0.2, i < 3 ? 0.08 : -0.22, 0.01, 0.035, 0.08, 0.16, gold, 6)
    })
}

function gable(k: Kit, wide: number) {
  const x = wide - 2.95
  // Paving between the footway of Mill Street and the wall.
  k.box(wide / 2, -0.03, 0.62, wide, 0.09, 1.24, 'flags:#cfcac0')
  k.sign(x, 4.5, 0.015, 2.7, 0.4, 'SIX BELLS', 'transparent', '#3a3b3d', 0, {
    weight: 700,
    tracking: 0.05,
    height: 0.85,
  })
  k.box(x, 6.3, -0.42, 1.15, 1.5, 0.6, stock)
  k.box(x, 7.08, -0.42, 1.27, 0.13, 0.72, stock)
  for (const d of [-0.36, 0, 0.36]) k.cyl(x + d, 7.3, -0.42, 0.1, 0.12, 0.34, pot, 8)
}

export default {
  id: 'w372486548',
  name: 'Six Bells',
  aliases: ['The Six Bells', 'Six Bells Covent Garden'],
  view: [1147.2, 393.9, 1156.4, 401.6, 3],
  extra(k, { points }) {
    const [, east, north, south] = points
    k.at(north[0], 0, north[1], yawOf(north, south), () => street(k))
    k.at(east[0], 0, east[1], yawOf(east, north), () =>
      gable(k, Math.hypot(north[0] - east[0], north[1] - east[1]))
    )
  },
} satisfies BuildingDetail
