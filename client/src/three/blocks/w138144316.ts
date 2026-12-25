import type { Vec2 } from '../../geo'
import { block, onSide, rect } from '../regional/judgeParts'
import { bays, hallDoor, volume, white, type Light, type Side, type Skin } from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// West House of the Leys School, by Beard, Bennett, Wilkins and Partners, 1959 to
// 1961. Cambridge 2000 P9012316 (1 September 2000) shows the side to the playing
// field: three storeys of brown-red brick, white windows in pairs, a glazed ground
// floor, a glass stair at the bend and a set-back top floor with a ribbon of
// windows. The 1 m survey gives both roofs and the low rooms on the west, whose
// windows are estimates.
// https://www.cambridge2000.com/cambridge2000/html/0009/P9012316.html
const brick = 'brick:#b08e78',
  concrete = '#cfc9ba'
const skin: Skin = { wall: brick, dress: concrete, bars: white, bands: [[2.95, 0.2]] }
const pair = (y: number, at: number[]): Light => ({
    y,
    h: 1.55,
    w: 1.35,
    at,
    lights: 2,
    rails: [0.32],
    plain: true,
  }),
  glazed = (at: number[]): Light => ({ y: 0.35, h: 2.3, w: 1.9, at, lights: 2, rails: [0.75], plain: true })
const side = (w: number, n: number): Side => {
  const at = bays(0.5, w - 0.5, n)
  return { rows: [glazed(at), pair(3.9, at), pair(6.9, at)] }
}

export default {
  id: 'w138144316',
  name: 'West House, The Leys School',
  partOf: 'w138144307',
  view: [108.3, 983.2, 100.8, 976.6, 5],
  wall: brick,
  eaves: 9.4,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 15 || !near(p[0], 69.8, 977.2)) return false
    const inner: Vec2 = [85.8, 979.8]
    volume(
      k,
      site,
      [p[3], p[4], p[5], p[6], p[7], p[8], inner],
      9.35,
      [
        { rows: [pair(3.9, [6.8]), pair(6.9, [6.8])] },
        side(16, 5),
        side(16.5, 5),
        {
          rows: [pair(3.9, [5.4]), pair(6.9, [5.4])],
          paint: (w) => hallDoor(k, w / 2, 0.1, 1.7, 2.2, white, concrete),
        },
        side(11, 4),
        { from: 3.2, rows: [pair(3.9, [2.2, 5.5, 8.8]), pair(6.9, [2.2, 5.5, 8.8])] },
        side(18.1, 6),
      ],
      skin,
      { cap: concrete }
    )
    // Glass stair at the bend, with white bars
    for (const [a, b] of [
      [p[4], p[5]],
      [p[5], p[6]],
    ])
      onSide(k, a, b, (w) => {
        const [l, r] = a === p[4] ? [w - 1.6, w + 0.1] : [-0.1, 1.6]
        rect(k, l, r, 0, 9.9, 0.3, 'glass:#4b5864')
        for (const x of [l, (l + r) / 2, r]) block(k, [x - 0.04, x + 0.04], [0, 9.9], [0, 0.36], white, 'flr')
        for (let y = 0.1; y < 10; y += 1.08)
          block(k, [l, r], [y, y + 0.06], [0, 0.35], white, y > 1 ? 'ftu' : 'ft')
      })
    // Set-back top floor
    const attic: Vec2[] = [
      [86.7, 990.4],
      [91.3, 992.4],
      [95.2, 983.4],
      [103.3, 974.2],
      [99.4, 970.7],
      [90.3, 981.2],
    ]
    volume(
      k,
      site,
      attic,
      12,
      attic.map((a, i) => {
        const b = attic[(i + 1) % 6],
          w = Math.hypot(b[0] - a[0], b[1] - a[1])
        return {
          from: 9.1,
          rows: [
            {
              y: 10.1,
              h: 1.4,
              w: (w - 1) / Math.round(w / 1.7) - 0.1,
              at: Math.round(w / 1.7),
              lights: 1,
              rails: [0.3],
              plain: true,
            },
          ],
        }
      }),
      { wall: '#8f8a80', dress: concrete, bars: white },
      { cap: '#d9d5c8', parapet: 0.02 }
    )
    attic.forEach((a, i) =>
      onSide(k, a, attic[(i + 1) % 6], (w) =>
        block(k, [-0.4, w + 0.4], [12, 12.18], [-0.3, 0.55], '#d9d5c8', 'ftu')
      )
    )
    // Low rooms towards the river
    const low: Skin = { ...skin, bands: [] }
    volume(
      k,
      site,
      [p[1], [85.4, 981], inner, p[8], p[9], p[10], p[11], p[12], p[13]],
      3.5,
      [side3(15.3, 5), null, null, side3(12.4, 3), {}, side3(5.1, 1), {}, side3(8.8, 3), side3(25.3, 8)],
      low,
      { cap: concrete }
    )
    volume(k, site, [p[0], p[1], p[14]], 3, [{}, null, {}], low, { cap: concrete })
    return true
  },
} satisfies BuildingDetail

function side3(w: number, n: number): Side {
  return {
    rows: [{ y: 0.95, h: 1.7, w: 1.7, at: bays(0.5, w - 0.5, n), lights: 2, rails: [0.3], plain: true }],
  }
}
