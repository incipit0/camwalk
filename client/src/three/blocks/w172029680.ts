import type { Vec2 } from '../../geo'
import { fronted, face, wall } from '../regional/trumpingtonRowParts'
import { buff, clerestory, eavesBoard, joinery, tiles } from '../regional/unionRoadParts'
import type { BuildingDetail } from './types'

// Eight-sided music room of the Stephen Perse Senior School behind the wall on Coronation Street, by
// Saunders Boston, 1979: an upper floor of buff brick on posts below a tiled roof with a glass top.
// Seen: https://www.cambridge2000.com/cambridge2000/html/2007/P41919865e.html of 19 April 2007.
// Measured: eaves 7.5 m and roof 9.7 m from the Environment Agency 1 m height survey flown on 11
// December 2019. Estimated: the ground floor and the sides away from the street.
const model: BuildingDetail = {
  id: 'w172029680',
  name: 'Stephen Perse Senior School, octagonal music room',
  partOf: 'w172029694',
  view: [566.5, 822, 567, 815.8, 5.5],
  wall: buff,
  roof: tiles,
  eaves: 7.5,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    fronted(k, site, 1, (ring) => {
      const [cx, cz] = ring.reduce(([a, b], [x, z]) => [a + x / 8, b + z / 8], [0, 0])
      const at = ([x, z]: Vec2, t: number, y: number): [number, number, number] => [
        cx + (x - cx) * t,
        y,
        cz + (z - cz) * t,
      ]
      ring.forEach((p, i) => {
        const q = ring[(i + 1) % 8]
        face(k, p, q, (n) => {
          clerestory(k, n, [2.5, 6.1, 7.4])
          eavesBoard(k, n, 7.36, 0.5)
          for (const x of [0.25, n - 0.25]) k.box(x, 1.05, -0.3, 0.24, 3, 0.24, joinery)
        })
        // Ground floor in the shade, a metre behind the posts
        const inside = (o: Vec2): Vec2 => [cx + (o[0] - cx) * 0.82, cz + (o[1] - cz) * 0.82]
        face(k, inside(p), inside(q), (n) => wall(k, [0, n], [-0.5, 2.5], buff))
        k.tri(at(p, 1, 2.5), at(p, 0.8, 2.5), at(q, 1, 2.5), '#6f6151')
        k.tri(at(q, 1, 2.5), at(p, 0.8, 2.5), at(q, 0.8, 2.5), '#6f6151')
        const [a, b, c, d] = [at(p, 1.09, 7.5), at(q, 1.09, 7.5), at(q, 0.26, 9.3), at(p, 0.26, 9.3)]
        k.tri(a, b, c, tiles)
        k.tri(a, c, d, tiles)
        k.tri(d, c, [cx, 10.4, cz], 'glass:#8fa5ae')
        k.rod(...d, cx, 10.4, cz, 0.035, '#d5dad8', 4)
      })
    })
    return true
  },
}
export default model
