import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { bush, cobble, flags, gardenWall, kerbside, lawn, pave, under } from './castleEndGround'
import { broadTree, malloryTree } from './castleEndTrees'
import { iron } from './magdaleneVillage'

// Courts behind Magdalene Street. Flagged paths cross clipped lawns between
// margins of set cobbles. The mapped lawns and paths lie over this base.
// https://www.geograph.org.uk/photo/5342313 (10 December 2016)
// https://commons.wikimedia.org/wiki/File:Magdalene_Cambridge_Mallory_Court.jpg (14 May 2010)
// https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_Magdalene_College_Mallory_Court.jpg (uploaded 2024)
const path = 'pavement:#dbd6cb'

export function malloryGround(k: Kit) {
  // Village passage, the two eastern lawns and the approach from the south
  pave(
    k,
    [
      [-140.7, -711.9],
      [-139.2, -710.5],
      [-145, -701.5],
      [-151.5, -691.5],
      [-156.5, -683],
      [-157.6, -675],
      [-152.4, -676.2],
      [-151.6, -672.5],
      [-157, -671.6],
      [-166.3, -676],
      [-168, -671],
      [-167.3, -668.9],
      [-169.2, -667],
      [-179.9, -655.9],
      [-181.7, -655.3],
      [-195.1, -656.3],
      [-196.5, -659.7],
      [-189.2, -657.1],
      [-180.2, -657.7],
      [-174.6, -664.5],
      [-179, -667],
      [-181, -690],
      [-183, -705],
      [-176.8, -708.5],
      [-166.5, -711],
      [-164, -706.5],
      [-161, -699.5],
      [-157, -700.8],
      [-151.9, -707.2],
      [-145.5, -709],
    ],
    under,
    cobble
  )
  // Whole flags across the mouth of the passage and below the Dutch gable
  pave(
    k,
    [
      [-140.7, -711.9],
      [-139.2, -710.5],
      [-143.6, -705.9],
      [-145.2, -707.4],
    ],
    -0.05,
    path
  )
  pave(
    k,
    [
      [-174.6, -677.7],
      [-173.8, -677.7],
      [-174.2, -688.4],
      [-178.8, -688.4],
      [-178.8, -686.2],
      [-175.1, -686.2],
    ],
    -0.05,
    path
  )
  // Planted bed under the climbers of the low range, with a brick edge
  pave(
    k,
    [
      [-180, -691.4],
      [-179.3, -691.4],
      [-180.1, -703],
      [-181, -704],
    ],
    -0.02,
    'aggregate:#6d5846'
  )
  gardenWall(
    k,
    [
      [-179.95, -702.6],
      [-179.25, -691.6],
    ],
    { h: 0.16, depth: 0.22, tint: 'stock:#b5a789', cap: 'stock:#a99b80', over: 0.02 }
  )
  // Lawns north and west of the old almshouses run up to the paths.
  pave(
    k,
    [
      [-212.3, -689.6],
      [-187.8, -689.6],
      [-187, -679],
      [-188.4, -667.6],
      [-179, -666.4],
      [-174.6, -664.5],
      [-180.2, -657.7],
      [-189.2, -657.1],
      [-196.5, -659.7],
      [-200.4, -661.3],
      [-223, -683.4],
      [-217, -690.4],
      [-213.5, -693],
    ],
    under,
    lawn
  )
  pave(
    k,
    [
      [-187.8, -695.5],
      [-212, -695.5],
      [-216.9, -690.6],
      [-232, -705.4],
      [-240.2, -697.6],
      [-247.4, -700.9],
      [-262.4, -717.5],
      [-256.2, -712.4],
      [-252.2, -716],
      [-237.4, -712.1],
      [-213, -718.6],
      [-196.5, -723.5],
      [-196.6, -716.8],
      [-194.4, -710.4],
      [-187.8, -707.6],
    ],
    under,
    lawn
  )
  // A tarred yard closes the service way. Its outline is an estimate from
  // the mapped lawn and the end of the way.
  pave(
    k,
    [
      [-196, -723.2],
      [-196.9, -717.4],
      [-194.5, -710.2],
      [-188.4, -708],
      [-179.6, -714.3],
      [-178.4, -719.6],
      [-183.8, -724],
      [-187.5, -725.5],
    ],
    -0.05,
    'asphalt:#c6c1b7'
  )
  // Pebbles between the path and the plinth of the almshouses
  pave(
    k,
    [
      [-212.4, -689],
      [-187.6, -689],
      [-187.3, -688.4],
      [-212.4, -688.4],
    ],
    -0.05,
    cobble
  )
  // Silver-leaved shrub on the upper lawn, and beds along the west wing of
  // the house beside the passage. Sizes are estimated from the 2010 view.
  const silver = ['#b9c4a4', '#a9b896', '#c9cfb4', '#93a681']
  bush(k, -172.4, -698.6, 1.7, 2.3, 31, silver)
  bush(k, -176.6, -701.6, 1, 1.5, 32)
  bush(k, -178.3, -699.2, 0.8, 1.2, 33)
  bush(k, -159.9, -684.6, 0.75, 1.3, 34)
  bush(k, -161.1, -680.9, 0.7, 1.1, 35, silver)
  broadTree(k, malloryTree)
}

/** Open leaves of the village gate, folded against the walls. */
export const villageGates: [Vec2, Vec2][] = [
  [
    [-139.52, -710.24],
    [-140.88, -708.83],
  ],
  [
    [-142, -710.45],
    [-140.7, -711.75],
  ],
]
// Spiked iron gates on black posts stand open at the street end.
// https://commons.wikimedia.org/wiki/File:Mallory_Court_-_geograph.org.uk_-_6674856.jpg (24 September 2019)
export function villageGate(k: Kit) {
  terrain(k, () => {
    for (const [a, b] of villageGates) {
      const w = length(a, b)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        for (const y of [0.12, 1.1, 1.86]) k.box(0, y, 0, w, 0.05, 0.035, iron)
        for (let i = 0; i <= 11; i++) {
          const x = -w / 2 + (w * i) / 11
          k.box(x, 1.04, 0, 0.022, 1.96, 0.022, iron)
          k.cyl(x, 2.08, 0, 0.002, 0.024, 0.14, iron, 4)
        }
      })
    }
    for (const [x, z] of [villageGates[0][0], villageGates[1][1]]) {
      k.box(x, 1.1, z, 0.1, 2.4, 0.1, iron, 0, -0.8)
      k.cyl(x, 2.38, z, 0.01, 0.07, 0.18, iron, 4)
    }
  })
}

export function streetPaving(k: Kit, line: Vec2[]) {
  kerbside(k, line, ['w3992970', 'w1447831383'], flags, 6)
}

// Low brick edge of the flagged terrace before Benson Court F and G, with a
// break for the two shallow steps.
// https://cambridge2000.com/cambridge2000/html/0008/P8152088.html (15 August 2000)
export const terraceEdges: Vec2[][] = [
  [
    [-151.75, -677.2],
    [-150.4, -675.9],
  ],
  [
    [-148.7, -674.25],
    [-139.55, -665.5],
  ],
]
export function bensonTerrace(k: Kit) {
  pave(
    k,
    [
      [-154.4, -680.2],
      [-151.6, -677.2],
      [-134.6, -660.9],
      [-129.9, -665.6],
      [-134.8, -664.4],
      [-152.5, -681.2],
    ],
    -0.05,
    path
  )
  pave(
    k,
    [
      [-157.5, -674],
      [-152.8, -679.2],
      [-134.8, -661.6],
      [-136.9, -662.7],
      [-149.2, -674.6],
      [-151.6, -672.4],
      [-156.9, -671.5],
    ],
    under,
    cobble
  )
  for (const line of terraceEdges)
    gardenWall(k, line, { h: 0.1, depth: 0.26, tint: 'stock:#a99a7c', cap: 'stone:#b8b0a0', over: 0.06 })
}

// Flags fill the alley between the two Buckingham ranges. One round shrub
// stands beside the steps.
// https://commons.wikimedia.org/wiki/File:Magdalene_Cambridge_Buckingham_Court.jpg (14 May 2010)
export function buckinghamAlley(k: Kit) {
  pave(
    k,
    [
      [-224.4, -682.7],
      [-222.6, -684.6],
      [-237.9, -699.2],
      [-240, -697.6],
      [-236.9, -695],
    ],
    -0.05,
    path
  )
  bush(k, -218.4, -688.75, 0.95, 1.7, 41)
}
