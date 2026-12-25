import type { Vec2 } from '../../geo'
import { bays, foot, grid, like, roof, side, slates } from '../regional/pantonNorthParts'
import { archway, band, fronted, wall } from '../regional/trumpingtonRowParts'
import type { BuildingDetail } from './types'

// School building of 1930 and 1931 by T. H. Lyon on the corner of Union Road:
// four storeys under a broad hipped roof, with a lower range to the road.
// New Town and Glisson Road Conservation Area Appraisal, 2012:
// https://www.greatercambridgeplanning.org/media/1628/new-town-and-glisson-road-conservation-area-appraisal-2012.pdf
// Seen: geograph 6060346 of 15 February 2019 along Union Road and 6606649 of
// 17 September 2020, with the blue door in its round arch on Panton Street.
// Measured: eaves and ridges of both parts, from the Environment Agency 1 m
// height survey flown on 11 December 2019.
// Estimated: the exact places of the windows.
const brick = like('gault:#a4926d'),
  arch = like('gault:#b7a47c'),
  look = { across: 4, up: 2, arch, high: 0.24, sill: 'stone:#d9cdb4' },
  low = 7.2,
  high = 11.3,
  joint = -6

const model: BuildingDetail = {
  id: 'w172029692',
  name: 'Stephen Perse Senior School, corner of Union Road',
  partOf: 'w172029694',
  view: [480.8, 767.1, 486.1, 765.75, 5],
  wall: brick,
  roof: slates,
  eaves: high,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 5) return false
    fronted(k, site, 3, (ring) => {
      const [c, d, e, a, b] = ring,
        w = b[0],
        cut = (p: Vec2, q: Vec2): Vec2 => [p[0] + ((q[0] - p[0]) * (joint - p[1])) / (q[1] - p[1]), joint],
        east = cut(a, e),
        west: Vec2 = [c[0] + ((d[0] - c[0]) * (joint - c[1])) / (d[1] - c[1]), joint]
      const small: Vec2[] = [
        [1.2, 2.6],
        [4.4, 5.9],
      ]
      side(
        k,
        a,
        b,
        [foot, low],
        brick,
        (n) => grid(bays(n, 5), 1.05, small),
        look,
        (n) => band(k, [0, n], [3.35, 3.5], 0.04, arch)
      )
      side(k, b, west, [foot, low], brick, (n) => grid([n * 0.3, n * 0.72], 1.05, small), look)
      side(k, east, a, [foot, low], brick)
      roof(k, [0, w, joint - 1, 0], [low, 9], { hips: [3.4, 3.4], over: 0.7, trim: '#d9d3c4' })
      const tall: Vec2[] = [
        [4.35, 5.95],
        [6.9, 8.4],
        [9.3, 10.6],
      ]
      // West front with the arched door, then the other three sides of the high part
      const door = archway(2.2, 1.35, 0.06, 2.35, 0.24)
      side(
        k,
        west,
        d,
        [foot, high],
        brick,
        () => [...grid([2.2, 5], 1.1, tall), ...grid([5], 1.1, [[1.2, 2.7]])],
        look,
        (n) => {
          k.at(0, 0, 0.2, 0, () => {
            wall(k, [1.05, 3.35], [foot, 3.35], brick, [door.hole], '#c9bda4')
            door.draw(k, brick, arch, '#2f93a0')
            band(k, [0.98, 3.42], [3.33, 3.46], 0.05, 'stone:#d9cdb4', 0.2)
          })
          band(k, [0, n], [3.65, 3.8], 0.04, arch)
        }
      )
      side(k, d, e, [foot, high], brick, (n) => grid(bays(n, 4), 1.1, [tall[1], tall[2]]), look)
      side(k, e, east, [foot, high], brick, (n) => grid([n * 0.3, n * 0.7], 1.1, [tall[1], tall[2]]), look)
      side(k, east, west, [low - 0.5, high], brick, (n) => grid(bays(n, 5), 1.1, [tall[2]]), look)
      const back = (d[1] + e[1]) / 2
      roof(k, [0, w, back, joint], [high, 12.8], { hips: [3.6, 3.6], over: 0.85, trim: '#d9d3c4' })
    })
    return true
  },
}
export default model
