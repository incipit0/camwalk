import type { BuildingDetail } from './types'
import type { Feature, Vec2 } from '../../geo'
import { near } from './regionalDetails'
import { cream, iron, rearWindows, sash, slate } from '../regional/millNorth'
import { frontRoof, villas } from '../regional/millMackenzie'

// Here the mapped edge follows the projecting bays. Move the backing
// wall 90 cm north-east, leaving the angled sills inside the footprint.
function shell(b: Feature): Feature {
  const points = b.points.map(([x, z], i): Vec2 => (i === 0 || i === 9 ? [x + 0.505, z - 0.746] : [x, z]))
  return { ...b, points }
}
const wall = 'stock:#ceb190'
const model: BuildingDetail = {
  id: 'w134912760',
  name: '35–39 Mill Road',
  aliases: ['35 Mill Road', '37 Mill Road', '39 Mill Road'],
  view: [1166.73, 328.75, 1169.5, 318.4, 4.25],
  wall,
  roof: slate,
  roofRise: 0,
  eaves: 6.4,
  shell,
  extra(k, b, h) {
    frontRoof(k, shell(b), h, wall, [0.52, 5.71, 11.43, 16.59], 6.73)
  },
  facade(k, { a, w, h }) {
    if (near(a, 1162.905, 312.854))
      villas(k, w, h, [
        [35, 1, '#44554b', cream],
        [37, -1, '#61443c', 'portland:#e8daba'],
        [39, 1, '#243946', cream],
      ])
    else if (near(a, 1177.105, 322.454)) {
      k.sign(1.469 - w / 2, 3.21, 0.063, 1.929, 0.233, 'MACKENZIE ROAD', '#f6efdd', '#2a2827')
      k.cyl(0.223 - w / 2, h / 2, 0.092, 0.059, 0.059, h, iron, 8)
      for (const dx of [-0.599, 0.599]) sash(k, dx - 1.826, 4.595, 0.94, 1.645)
      for (const dx of [1.726, 4.038]) {
        sash(k, dx, 4.5, 0.992, 1.61)
        sash(k, dx, 1.683, 1.114, 1.607)
      }
    } else if (near(a, 1183.9, 312.4) || near(a, 1178.8, 305.9) || near(a, 1172.9, 301.9)) rearWindows(k, w, 2)
    return true
  },
}
export default model
