import type { Vec2 } from '../../geo'
import { block, disc, onSide, rect } from '../regional/judgeParts'
import { pitch } from '../regional/groveJudgeParts'
import { mix, volume, white, type Skin } from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Cricket pavilion of the Leys School. Cambridge 2000 P8292237 (29 August 2000)
// shows its white fascia with a clock, the raised verandah with a white rail and
// steps, and the green copper lantern. The 1 m survey gives the height. The sides
// away from the field are estimates.
// https://www.cambridge2000.com/cambridge2000/html/0008/P8292237.html
const skin: Skin = { wall: 'stock:#a8988f', dress: white, bars: white },
  copper = 'metal:#8fae9b'

export default {
  id: 'w1225898925',
  name: 'Cricket Pavilion, The Leys School',
  partOf: 'w138144307',
  view: [152.9, 888.1, 153.1, 878.1, 3],
  wall: skin.wall,
  eaves: 3.6,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4 || !near(p[0], 157.6, 878.2)) return false
    // Rooms stand behind a verandah 2.2 m deep.
    const front: [Vec2, Vec2] = [mix(p[3], p[2], 0.27), mix(p[0], p[1], 0.27)]
    volume(
      k,
      site,
      [front[0], front[1], p[1], p[2]],
      3.6,
      [
        { rows: [{ y: 0.75, h: 2.14, w: 2.3, at: 3, lights: 3, rails: [0.3], plain: true }] },
        { rows: [{ y: 1.4, h: 1.3, w: 1.4, at: 2, lights: 2, plain: true }] },
        { rows: [{ y: 1.4, h: 1.3, w: 1.4, at: 3, lights: 2, plain: true }] },
        { rows: [{ y: 1.4, h: 1.3, w: 1.4, at: 2, lights: 2, plain: true }] },
      ],
      skin,
      { parapet: 0 }
    )
    onSide(k, p[3], p[0], (w) => {
      block(k, [0, w], [-0.4, 0.6], [-2.3, 0], '#b7b0a0', 'flrt')
      block(k, [-0.1, w + 0.1], [2.95, 3.75], [-2.3, 0.12], white, 'flru')
      for (const x of [0.15, 3, 5.9, w - 0.15]) k.box(x, 1.8, -0.12, 0.12, 2.4, 0.12, white)
      for (const [a, b] of [
        [0.15, 3],
        [5.9, w - 0.15],
      ])
        for (let i = 0; i < 4; i++) k.rod(a, 0.85 + i * 0.22, -0.12, b, 0.85 + i * 0.22, -0.12, 0.022, white, 5)
      for (let i = 0; i < 3; i++)
        block(k, [3.2, 5.7], [-0.2, 0.42 - i * 0.2], [0, 0.3 + i * 0.3], '#b7b0a0', 'ft')
      disc(k, w / 2, 3.35, 0.135, 0.3, '#23272b', 14)
      disc(k, w / 2, 3.35, 0.145, 0.25, '#f4f2ea', 14)
      rect(k, w / 2 - 0.015, w / 2 + 0.015, 3.35, 3.54, 0.155, '#23272b')
      rect(k, w / 2, w / 2 + 0.13, 3.335, 3.365, 0.155, '#23272b')
      // Copper lantern with a sloping front
      const [l, r, z, Z] = [w / 2 - 1.7, w / 2 + 1.7, -5.6, -2.6]
      const top: [number, number][] = [
        [l + 0.9, z + 0.8],
        [r - 0.9, z + 0.8],
        [r - 0.9, Z - 0.8],
        [l + 0.9, Z - 0.8],
      ]
      const low: [number, number][] = [
        [l, z],
        [r, z],
        [r, Z],
        [l, Z],
      ]
      low.forEach((a, i) => {
        const j = (i + 1) % 4
        pitch(
          k,
          [
            [a[0], 3.6, a[1]],
            [low[j][0], 3.6, low[j][1]],
            [top[j][0], 5.5, top[j][1]],
            [top[i][0], 5.5, top[i][1]],
          ],
          i === 2 ? 'glass:#5f7488' : copper
        )
      })
      pitch(
        k,
        top.map(([x, v]): [number, number, number] => [x, 5.5, v]),
        copper
      )
      // Roof over the verandah
      pitch(
        k,
        [
          [-0.1, 3.75, 0.12],
          [w + 0.1, 3.75, 0.12],
          [w + 0.1, 3.75, -2.3],
          [-0.1, 3.75, -2.3],
        ],
        'matte:#74777a'
      )
    })
    return true
  },
} satisfies BuildingDetail
