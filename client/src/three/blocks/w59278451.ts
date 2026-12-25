import type { Vec2 } from '../../geo'
import { block, face, onSide, rect } from '../regional/judgeParts'
import { pitch } from '../regional/groveJudgeParts'
import {
  hallDoor,
  mix,
  polygon,
  prism,
  slate,
  spire,
  volume,
  white,
  type Light,
  type Skin,
} from '../regional/leysParts'
import type { P3 } from '../regional/placeParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Leys Sports Centre, by Lyster, Grillet and Harding, 1995, extended in 2006.
// Cambridge 2000 P6061143 (6 June 2000) shows the side to the playing field before
// the extension: yellow brick between piers, a dark hipped roof with two pale
// strips of glazing, the glass-block stair with its balcony and the lower rooms
// below a line of windows. Geograph 7184144 (24 December 2021) and 7856945 (28
// July 2023) show the east end. The 1 m survey of 2019 gives the slopes. The south
// and west sides are estimates.
// https://www.cambridge2000.com/cambridge2000/html/0006/P6061143.html
// https://www.geograph.org.uk/photo/7184144
// https://www.geograph.org.uk/photo/7856945
const brick = 'stock:#f3d69a',
  pale = 'glass:#b8c0bf',
  rail = '#dfe2df'
const skin: Skin = { wall: brick, dress: white, bars: white }
const strip = (y: number, n: number): Light => ({ y, h: 1.2, w: 2.2, at: n, lights: 3, plain: true })

export default {
  id: 'w59278451',
  name: 'Leys Sports Centre',
  aliases: ['The Leys Sports Complex'],
  view: [247.6, 1028.8, 248.9, 1038.7, 4],
  wall: brick,
  eaves: 6.4,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 14 || !near(p[1], 279.6, 1072.9)) return false
    const r1: P3 = [235, 13.5, 1067.5],
      r2: P3 = [258, 13.3, 1063.8]
    // Corners of the big roof with their heights
    const sw: P3 = [p[0][0], 8.5, p[0][1]],
      se: P3 = [p[1][0], 6.4, p[1][1]],
      ne: P3 = [275.9, 6.6, 1045.2],
      n2: P3 = [254, 7.4, 1046.2],
      n1: P3 = [254, 5.1, 1038.6],
      n0: P3 = [232.8, 5.1, 1040.2],
      nw: P3 = [221.2, 7, 1047.6]
    const wall = (a: P3, b: P3, foot: number, piers: number, paint?: (w: number) => void) =>
      onSide(k, [a[0], a[2]], [b[0], b[2]], (w) => {
        const at = (x: number) => a[1] + ((b[1] - a[1]) * x) / w
        face(
          k,
          [
            [0, foot, 0],
            [w, foot, 0],
            [w, b[1], 0],
            [0, a[1], 0],
          ],
          brick
        )
        for (let i = 0; i <= piers; i++) {
          const x = Math.min(w - 0.25, Math.max(0.25, (w * i) / piers))
          if (piers) block(k, [x - 0.25, x + 0.25], [foot, at(x) - 0.3], [0, 0.32], brick, 'flrt')
        }
        k.rod(-0.3, a[1] - 0.02, 0.3, w + 0.3, b[1] - 0.02, 0.3, 0.13, white, 4)
        paint?.(w)
      })
    const lights = (w: number, n: number, y: number, h = 0.85) => {
      for (let i = 0; i < n; i++) {
        const x = (w * (i + 0.5)) / n
        rect(k, x - 1.3, x + 1.3, y, y + h, 0.012, white)
        for (const s of [-0.62, 0.62])
          rect(k, x + s - 0.55, x + s + 0.55, y + 0.09, y + h - 0.09, 0.026, 'glass:#3c4752')
      }
    }
    wall(sw, se, -0.6, 11, (w) => {
      lights(w, 11, 4.2)
      hallDoor(k, w * 0.682, 0.1, 1.7, 2.2, '#3a4f5c')
    })
    wall(se, ne, -0.6, 6, () => {
      hallDoor(k, 7, 0.1, 1.7, 2.2, '#3a4f5c')
      // Outside stair to the upper door
      for (let i = 0; i < 14; i++) k.box(12.5 + i * 0.28, 0.2 + i * 0.22, 0.75, 0.3, 0.05, 1, rail)
      k.box(17.4, 3.2, 0.75, 2.2, 0.1, 1, rail)
      k.rod(12.4, 1.1, 1.25, 16.3, 4.2, 1.25, 0.03, rail, 5)
      k.rod(16.3, 4.2, 1.25, 18.5, 4.2, 1.25, 0.03, rail, 5)
      for (const x of [16.4, 18.4]) k.rod(x, 0, 1.2, x, 4.2, 1.2, 0.04, rail, 5)
      rect(k, 16.9, 17.9, 3.25, 5.3, 0.015, '#3a4f5c')
    })
    wall(ne, n2, 2.6, 0, (w) => {
      rect(k, 0.6, w - 0.6, 4.6, 6, 0.012, white)
      for (let i = 0; i < 12; i++) {
        const x = 0.7 + ((w - 1.4) * (i + 0.5)) / 12
        rect(k, x - 0.72, x + 0.72, 4.72, 5.88, 0.026, 'glass:#4b5864')
      }
    })
    wall(nw, sw, -0.6, 8, (w) => lights(w, 8, 4.4))
    // Low side of the hall between the stair and the western block
    wall(n1, n0, -0.6, 5, (w) => {
      lights(w, 5, 3.3)
    })

    // Slopes of the roof, raised a little at the eaves
    const over = (q: P3, by: P3): P3 => {
      const t = 0.7 / Math.hypot(q[0] - by[0], q[2] - by[2])
      return [q[0] + (q[0] - by[0]) * t, q[1] + (q[1] - by[1]) * t, q[2] + (q[2] - by[2]) * t]
    }
    const [SW, SE, NE] = [over(sw, r1), over(se, r2), over(ne, r2)]
    const N1: P3 = [254, 4.9, 1038],
      N0: P3 = [232.5, 4.9, 1039.6],
      NW: P3 = [220.5, 6.9, 1047.5]
    for (const plane of [
      [SW, SE, r2, r1],
      [SE, NE, r2],
      [NE, [254, 7.35, 1045.6] as P3, r2],
      [N1, N0, r1, r2],
      [N0, NW, r1],
      [NW, SW, r1],
    ])
      pitch(
        k,
        plane.map(([x, y, z]): P3 => [x, y + 0.06, z]),
        slate
      )
    // Pale glazing in two strips on both long slopes
    const at = (a: P3, b: P3, t: number, lift: number): P3 => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t + lift,
      a[2] + (b[2] - a[2]) * t,
    ]
    for (const [a, b, c, d] of [
      [sw, se, r2, r1],
      [n1, n0, r1, r2],
    ])
      for (const [low, high] of [
        [0.34, 0.42],
        [0.9, 0.99],
      ]) {
        const line = (t: number) => [at(a, d, t, 0.16), at(b, c, t, 0.16)]
        const [e, f] = line(low),
          [g, h] = line(high)
        pitch(k, [at(e, f, 0.12, 0), at(e, f, 0.9, 0), at(g, h, 0.9, 0), at(g, h, 0.12, 0)], pale)
        for (let i = 0; i <= 24; i++) {
          const u = 0.12 + (0.78 * i) / 24,
            [m, n] = [at(e, f, u, 0.03), at(g, h, u, 0.03)]
          k.rod(...m, ...n, 0.03, white, 3)
        }
      }
    // Flat western block, low rooms on the east and the triangle beside them
    volume(
      k,
      site,
      [[221.2, 1047.6], [232.9, 1046.4], p[11], p[12], p[13]],
      6.9,
      [
        null,
        4.8,
        {},
        {
          rows: [{ ...strip(5.5, 4), h: 0.7, w: 2.5 }],
          paint(w, base) {
            for (let i = 0; i <= 4; i++) {
              const x = 0.25 + ((w - 0.5) * i) / 4
              block(k, [x - 0.25, x + 0.25], [base, 6.5], [0, 0.32], brick, 'flrt')
            }
          },
        },
        { rows: [strip(1.2, 2), strip(4.4, 2)] },
      ],
      skin,
      { cap: white }
    )
    volume(
      k,
      site,
      [[254, 1046.2], [275.9, 1045.2], p[2], p[3], [255, 1040]],
      2.9,
      [
        null,
        { rows: [strip(1.1, 2)] },
        { rows: [{ ...strip(0.9, 6), h: 1.5 }], paint: (w) => hallDoor(k, w / 2, 0.08, 1.9, 2.2, white) },
        {},
        null,
      ],
      skin,
      { cap: white }
    )
    // Glass-block stair under a slate cap, with its balcony
    const c: Vec2 = [254.9, 1039.3],
      ring = polygon(c[0], c[1], 2.65)
    prism(k, ring, [-0.6, 1], brick)
    prism(k, ring, [1, 6.2], 'glass:#8fa19f')
    ring.forEach((a, i) =>
      onSide(k, a, ring[(i + 1) % 8], (w) => {
        for (let y = 1; y <= 6.2; y += 0.65) rect(k, 0, w, y, y + 0.03, 0.012, rail)
        for (let j = 0; j <= 3; j++) rect(k, (w * j) / 3 - 0.02, (w * j) / 3 + 0.02, 1, 6.2, 0.014, rail)
      })
    )
    prism(k, polygon(c[0], c[1], 3), [6.2, 6.45], white)
    spire(k, polygon(c[0], c[1], 3.1), c, 6.45, 8.3, slate)
    onSide(k, p[8], mix(p[8], p[9], 0.95), (w) => {
      block(k, [0, w], [2.6, 2.78], [0, 1.3], rail, 'flrtu')
      k.rod(0, 3.75, 1.25, w, 3.75, 1.25, 0.03, white, 5)
      for (let i = 0; i <= 24; i++) k.rod((w * i) / 24, 2.75, 1.25, (w * i) / 24, 3.75, 1.25, 0.014, white, 4)
      for (const x of [0.2, w - 0.2]) k.rod(x, 0, 1.15, x, 2.65, 1.15, 0.06, white, 6)
      hallDoor(k, w / 2, 0.08, 1.7, 2.2, '#3a4f5c')
    })
    return true
  },
} satisfies BuildingDetail
