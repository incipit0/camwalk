import type { Vec2 } from '../../geo'
import {
  along,
  behind,
  brick,
  dark,
  foot,
  glass,
  groundAt,
  lead,
  pavilion,
  postedWindows,
  stairDoor,
  stone,
} from '../regional/burrellsParts'
import { sheet } from '../regional/placeParts'
import { quad } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Staircases M, N and O at Burrell's Field, by MacCormac Jamieson Prichard, 1995. A link of two
// storeys joins the high square by the pool to a lower one. The sources are in burrellsParts.ts.
// The photograph of March 2000 shows the garden side, and that of October 2018 shows O.
// Estimated: the back of the link and the doors.
const garden: [Vec2, Vec2] = [
  [-697.1, -279.1],
  [-684, -289.6],
]
const width = 16.8,
  depth = 6.8
const model: BuildingDetail = {
  id: 'w133762415',
  name: 'Burrell’s Field',
  aliases: ['Burrell’s Field, Trinity College'],
  view: [-676, -308.5, -680.5, -299, 4],
  eaves: 10,
  roofRise: 0,
  mass(k, site) {
    pavilion(k, site, {
      at: [-702.2, -279.2],
      yaw: -0.089,
      sides: ['bay', 'bay', 'stair', 'bay'],
      raised: 1,
      half: 5,
      bay: 1.6,
      base: 1.95,
      floors: 3,
      tower: 13.4,
      out: 1.1,
      door: true,
    })
    pavilion(k, site, {
      at: [-682.2, -295],
      yaw: 0.676,
      sides: ['bay', 'bay', 'bay', 'stair'],
      half: 4.8,
      bay: 1.4,
      base: 1.95,
      floors: 2,
      tower: 10.6,
    })
    // Both long sides of the link: posts and windows below a lead slope, then a glazed band.
    const low = foot(k, site),
      back: [Vec2, Vec2] = [behind(...garden, width, depth), behind(...garden, 0, depth)]
    for (const [line, door] of [
      [garden, false],
      [back, true],
    ] as const)
      along(k, ...line, () => {
        quad(k, 0, width, low, 3.05, 0, brick)
        if (door) {
          postedWindows(k, 0.4, 6.6, 3, 1.05, 2.6)
          postedWindows(k, 9.6, 16, 3, 1.05, 2.6)
          stairDoor(k, 8.1, groundAt(k, site, behind(...garden, width / 2, depth + 0.6)) + 0.1)
        } else postedWindows(k, 0.4, width - 0.4, 6, 0.95, 2.65)
        const roof = (l: number, r: number, y: number, z: number, Y: number, Z: number) => {
          sheet(
            k,
            [
              [l, y, z],
              [r, y, z],
              [r, Y, Z],
              [l, Y, Z],
            ],
            lead
          )
          k.box((l + r) / 2, y - 0.06, z - 0.03, r - l, 0.16, 0.07, dark)
          sheet(
            k,
            [
              [r, y - 0.12, z],
              [l, y - 0.12, z],
              [l, y - 0.12, 0],
              [r, y - 0.12, 0],
            ],
            dark
          )
        }
        roof(0, width, 3.1, 0.55, 3.85, -1.7)
        quad(k, 0, width, 3.8, 5.35, -1.7, dark)
        for (let i = 0; i < 8; i++) {
          const x = (i + 0.5) * (width / 8)
          quad(k, x - 0.85, x + 0.85, 4.05, 5.15, -1.68, glass)
          k.box(x, 4.6, -1.66, 0.07, 1.1, 0.05, dark)
        }
        k.at(0, 0, -1.7, 0, () => roof(0, width, 5.45, 0.5, 5.95, -(depth / 2 - 1.7)))
        k.box(width / 2, 0.98, 0.03, width, 0.1, 0.08, stone)
      })
    return true
  },
}
export default model
