import type { Vec2 } from '../../geo'
import { block, onSide, rect } from '../regional/judgeParts'
import { lean, volume, white, type Light, type Side, type Skin } from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Fen House of the Leys School, by Beard, Bennett, Wilkins and Partners, 1965 to
// 1967. Cambridge 2000 P8292237 (29 August 2000) shows the side to the playing
// field: four storeys of grey-brown brick between concrete bands, white window
// strips on the middle floors, a glazed corner stair and two raised blocks with
// sloping copper. The 1 m survey gives both blocks. The west and north sides
// repeat the east and are estimates.
// https://www.cambridge2000.com/cambridge2000/html/0008/P8292237.html
const wall = 'stock:#a8988f',
  concrete = '#c9c3b2',
  copper = 'metal:#8fae9b'
const skin: Skin = {
  wall,
  dress: concrete,
  bars: white,
  bands: [
    [2.75, 0.24],
    [5.5, 0.24],
    [8.25, 0.24],
  ],
}
const strip = (y: number, at: number | number[], w = 2.3): Light => ({
    y,
    h: 1.75,
    w,
    at,
    lights: 3,
    rails: [0.36],
    plain: true,
  }),
  small = (y: number, at: number | number[]): Light => ({ y, h: 1.45, w: 0.85, at, plain: true })

export default {
  id: 'w138144340',
  name: 'Fen House, The Leys School',
  partOf: 'w138144307',
  view: [141.6, 883.4, 131.6, 883.1, 5],
  wall,
  eaves: 11.4,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4 || !near(p[0], 131.2, 897.1)) return false
    const at = Array.from({ length: 8 }, (_, i) => 5.2 + i * 2.9)
    const long: Side = {
      rows: [small(0.8, at), strip(3.35, at), strip(6.1, at), small(8.95, at)],
      paint(w) {
        rect(k, 0, w, 10.6, 11.4, 0.02, concrete)
        for (const x of [1, 2.6]) rect(k, x - 0.4, x + 0.4, 9, 10.2, 0.02, 'glass:#4b5864')
      },
    }
    const short: Side = {
      rows: [
        small(0.8, [8, 11.5]),
        strip(3.35, [8, 11.5], 1.7),
        strip(6.1, [8, 11.5], 1.7),
        small(8.95, [8, 11.5]),
      ],
      paint: (w) => rect(k, 0, w, 10.6, 11.4, 0.02, concrete),
    }
    volume(k, site, p, 11.4, [long, short, long, short], skin, { cap: concrete })
    // Glazed stair on the south front, with a white frame
    onSide(k, p[3], p[0], () => {
      const [l, r] = [1, 4.6]
      rect(k, l, r, 0.1, 10.8, 0.1, 'glass:#4b5864')
      for (const x of [l, (l + r) / 2, r]) block(k, [x - 0.07, x + 0.07], [0, 10.9], [0, 0.22], white, 'flr')
      for (let y = 0; y <= 10.9; y += 2.72)
        block(k, [l - 0.1, r + 0.1], [y, y + 0.18], [0, 0.26], concrete, y ? 'ftu' : 'ft')
      for (let y = 1.3; y < 10.9; y += 2.72) rect(k, l, r, y, y + 0.07, 0.13, white)
    })
    // Raised blocks, each with a slope of copper to the roof
    const box = (a: Vec2, b: Vec2, c: Vec2, d: Vec2) => {
      const brick: Skin = { wall, dress: concrete }
      lean(k, site, [a, b, c, d], [11.6, 14.4], [11.2, 11.2, 11.2, 11.2], brick, copper)
    }
    box([125.8, 879], [131.4, 879.2], [131.7, 869.6], [126, 869.4])
    box([121.9, 888.4], [116.6, 888.2], [116.2, 896.4], [121.6, 896.6])
    return true
  },
} satisfies BuildingDetail
