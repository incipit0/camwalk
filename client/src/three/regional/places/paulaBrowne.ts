import { terrainHeight } from '@camwalk/shared'
import { absolute, terrain, type Kit } from '../../kit'
import { clump } from '../../plants'
import type { Place } from '../placePainters'
import { gardenWall, pave, shrub } from '../placeParts'
import { strip } from '../ruralParts'
import plan, { lamps } from './plans/paulaBrowne'

// Entrance and paths of Paula Browne House, Murray Edwards College.
// Paths and walls: OpenStreetMap, 25 December 2026. Trees: Environment Agency
// 1 m lidar, December 2019. Block paving, white walls and black bollard lamps:
// Andrew Dunn, 19 December 2004,
//   https://commons.wikimedia.org/wiki/File:KaetsuCentreCambridge.jpg
// and Keith Edkins, 20 June 2008, https://www.geograph.org.uk/photo/851750
// The map has a second ramp wall further south, where it also has the loop road.
// The road stays open, so that wall is left out. Lamp positions and the low
// planting are estimated.
const blocks = 'pavers:#cdbcaa',
  course = 'pavers:#a19389',
  white = 'matte:#e4e2da',
  coping = 'matte:#d2cfc5'

function lamp(k: Kit, x: number, z: number) {
  terrain(k, () => {
    k.cyl(x, 0.36, z, 0.085, 0.085, 0.86, 'enamel:#1f2321', 12)
    k.cyl(x, 0.86, z, 0.075, 0.075, 0.16, '!#f0e6c4', 12)
    k.cyl(x, 0.97, z, 0.03, 0.09, 0.08, 'enamel:#1f2321', 12)
  })
}

const place: Place = {
  ribbon(k, f, i, s) {
    // Both paths start on the middle of the drive. The blocks start at its edge.
    if (f.id === 'w155166002') return strip(k, s, -0.82, 0.82, blocks, -0.015, 0.155)
    // The forecourt covers the first length. Past the door the paving runs from
    // the drum to the curved wall.
    if (!i) return
    strip(k, s, -1.4, 1.22, blocks, -0.015)
    strip(k, s, 1.02, 1.22, course, -0.012)
  },
  *paint(k) {
    pave(
      k,
      [
        [-684.4, -1242.6],
        [-683.4, -1244],
        [-681.8, -1243.9],
        [-676, -1243.2],
        [-670.83, -1242.02],
        [-674.14, -1239.87],
        [-675.97, -1236.48],
        [-677.17, -1237.1],
        [-684.67, -1241],
      ],
      -0.018,
      blocks
    )
    yield
    for (const [name, line, depth, height] of plan.walls) {
      gardenWall(k, line, height - 0.06, white, coping, depth)
      if (name === 'curve') yield
    }
    for (const [x, z] of lamps) lamp(k, x, z)
    // Low planting behind the curved wall
    for (const [x, z, size, tint] of [
      [-681.1, -1254.6, 0.8, '#6d8a4c'],
      [-684.2, -1257, 0.6, '#8a9a5a'],
      [-689.2, -1260, 0.9, '#5f7f45'],
      [-697.8, -1260.2, 0.7, '#7d9150'],
      [-703.9, -1257.6, 0.9, '#5a7a42'],
      [-706.6, -1253.4, 0.7, '#76904e'],
    ] as const)
      shrub(k, x, z, size, tint)
    for (let i = 0; i < 9; i++) {
      const x = -691 - i * 0.75,
        z = -1259.9 - (i % 3) * 0.22
      absolute(k, () =>
        clump(k, [x, terrainHeight(x, z), z], 0.5 + (i % 3) * 0.1, 0.5, i % 2 ? '#a7b56f' : '#93a768', {
          seed: i,
        })
      )
    }
  },
}
export default place
