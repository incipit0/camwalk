import type { Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import {
  brick,
  brickFace,
  coping,
  dress,
  eaves,
  frame,
  kneeler,
  lead,
  mullioned,
  octagon,
  pier,
  pipe,
  pitch,
  plank,
  plinth,
  pots,
  prism,
  rake,
  side,
  stack,
  string,
  weathered,
  type Hole,
  type Light,
  type Point,
  type Skyline,
} from '../regional/westcottStone'
import type { BuildingDetail } from './types'

// Westcott House hall, in the west range of 1912. The court side follows the
// 2007 and 1992 views. The low east eaves, the taller west eaves and the
// ridge come from the 2019 lidar. The west side is not in any photograph.
// https://commons.wikimedia.org/wiki/File:Westcott_House_Old_Court_Lawn.JPG
// https://commons.wikimedia.org/wiki/File:Westcott_House_quad,_Cambridge.jpg
// https://www.geograph.org.uk/photo/524901
const tile = 'slate:#cf9d84'
const both = [-1, 1]
const ridge = 11.86,
  east = 7.02,
  west = 8.86

const model: BuildingDetail = {
  id: 'w100328277',
  // The gate already has a core arrival under the name of the house, so the
  // hall keeps its own stop in the court, as the ranges of Emmanuel do.
  name: 'Westcott House Hall',
  view: [350.4, -476.6, 341.7, -478.8, 5],
  wall: brick,
  roof: tile,
  eaves: east,
  roofRise: ridge - east,
  mass(k, site) {
    const [linkE, turn, corner, joint, back, south] = site.points
    const level = foundationLevel(site)
    const foot = (a: Vec2, b: Vec2) => (k.scope === 'building' ? -0.12 : wallProfile(a, b, level, -0.12).base)
    const wall = (
      a: Vec2,
      b: Vec2,
      height: number,
      windows: [Hole, Light][],
      paint?: (w: number, base: number) => void,
      o: { sky?: Skyline; low?: number } = {}
    ) =>
      side(k, a, b, (w) => {
        const base = o.low ?? foot(a, b)
        brickFace(
          k,
          -w / 2,
          w / 2,
          base,
          o.sky ?? [
            [w / 2, height],
            [-w / 2, height],
          ],
          windows.map(([h]) => h)
        )
        for (const [hole, light] of windows) mullioned(k, hole, light)
        paint?.(w, base)
      })
    const parapet = (w: number, y: number) => k.box(0, y + 0.05, -0.12, w + 0.14, 0.14, 0.42, coping)
    // Distance north along the court wall, measured from its south end.
    const court = (d: number, out = 0): Vec2 => {
      const t = d / 13.81
      return [corner[0] + (joint[0] - corner[0]) * t + out, corner[1] + (joint[1] - corner[1]) * t]
    }

    // Parapeted south end, two storeys of stone windows turning the corner.
    const high = 7.95
    wall(
      turn,
      corner,
      high,
      [
        [frame(0.1, 1.5, 1.05, 3.3), { lights: 3, transom: 1.35 }],
        [frame(0.1, 1.5, 4.7, 6.5), { lights: 3, transom: 1.05 }],
      ],
      (w, base) => {
        plinth(k, -w / 2, w / 2, base)
        string(k, -w / 2, w / 2, 3.86)
        string(k, -w / 2, w / 2, 7.1)
        parapet(w, high)
      }
    )
    wall(
      court(0),
      court(2.4),
      high,
      [
        [frame(-0.1, 0.96, 1.05, 3.3), { lights: 2, transom: 1.35 }],
        [frame(-0.1, 0.96, 4.7, 6.5), { lights: 2, transom: 1.05 }],
      ],
      (w, base) => {
        plinth(k, -w / 2, w / 2, base)
        string(k, -w / 2, w / 2, 3.86)
        string(k, -w / 2, w / 2, 7.1)
        parapet(w, high)
        pipe(k, w / 2 + 0.16, base, 6.7, 0)
      }
    )
    wall(court(2.4), [court(2.4)[0] - 1.1, court(2.4)[1]], high, [], (w) => parapet(w, high), { low: 6 })
    pitch(
      k,
      [turn, corner, court(2.4), [court(2.4)[0] - 2.8, court(2.4)[1]]].map(([x, z]): Point => [x, 7.68, z]),
      lead
    )

    // The hall wall sits low under the tiled slope between the two bays.
    wall(
      court(2.4),
      court(7.0),
      east + 0.03,
      [
        [frame(1.5, 1.04, 4.5, 5.86), { lights: 2 }],
        [frame(1.5, 1.04, 1.1, 3.1), { lights: 2, transom: 1.25 }],
        [frame(-1.86, 0.62, 4.5, 5.86), { lights: 1 }],
      ],
      (w, base) => {
        plinth(k, -w / 2, w / 2, base)
        eaves(k, 0.42, w / 2, east - 0.3, 0.28)
        eaves(k, -w / 2, -1.42, east - 0.3, 0.28)
        pipe(k, w / 2 - 0.2, base, east - 0.3, 0, false)
        // Three octagonal shafts joined on a tall breast.
        const x = -0.5
        pier(k, x, 0, 1.78, 0.96, base, 9.35)
        for (const s of [-1, 0, 1]) {
          prism(k, octagon(x + s * 0.53, 0.04, 0.36), 9.3, 13.1, brick)
          for (const [y, r] of [
            [10.2, 0.4],
            [12.2, 0.41],
            [12.5, 0.43],
            [12.92, 0.49],
          ])
            prism(k, octagon(x + s * 0.53, 0.04, r), y, y + (y < 11 ? 0.1 : 0.17), brick, brick)
        }
        pots(k, x, 13.08, 0.04, 3, 'x', 0.53)
        const at = (u: number, y: number, z: number): Point => [x + u, y, z]
        const a = 0.93,
          b = 0.52,
          c = 0.84,
          d = 0.36
        const low = [at(-a, 9.35, b), at(a, 9.35, b), at(a, 9.35, -b), at(-a, 9.35, -b)]
        const top = [at(-c, 9.86, d), at(c, 9.86, d), at(c, 9.86, -d), at(-c, 9.86, -d)]
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4
          pitch(k, [low[i], low[j], top[j], top[i]], coping)
        }
        k.box(x, 9.32, 0, 1.92, 0.1, 1.1, weathered)
      }
    )

    // Two-storey canted bay beside the terrace steps.
    const from = 7.0,
      to = 12.4,
      out = 0.62,
      crest = 7.0
    const bay = [court(from), court(from + 0.72, out), court(to - 0.72, out), court(to)]
    for (let i = 1; i < 4; i++) {
      const front = i === 2
      const span = front ? 3.2 : 0.46
      const lights = front ? 6 : 1
      wall(
        bay[i - 1],
        bay[i],
        crest,
        [
          [frame(0, span, 1.42, 3.56), { lights, transom: 1.24, cusped: true, quoins: front }],
          [frame(0, span, 4.72, 6.16), { lights, cusped: true, quoins: front }],
        ],
        (w, base) => {
          string(k, -w / 2 - 0.02, w / 2 + 0.02, 6.44)
          k.box(0, 1.2, 0.03, w + 0.06, 0.2, 0.16, weathered)
          k.box(0, (base + 0.3) / 2, 0.02, w + 0.03, 0.3 - base, 0.08, weathered)
          k.box(0, 3.86, 0.006, w, 0.24, 0.05, dress)
          parapet(w, crest)
        }
      )
    }
    pitch(
      k,
      [...bay, [bay[3][0] - 0.3, bay[3][1]] as Vec2, [bay[0][0] - 0.3, bay[0][1]] as Vec2].map(
        ([x, z]): Point => [x, 6.86, z]
      ),
      lead
    )

    // Garden doorway where the terrace path meets the hall.
    wall(court(to), joint, east + 0.03, [], (w, base) => {
      const step = k.scope === 'building' ? 0 : 0.48
      k.box(0, (step + 2.34) / 2 + 0.05, 0.02, 1.26, 2.34 - step + 0.1, 0.1, dress)
      k.box(0, (step + 2.3) / 2, 0.075, 0.94, 2.3 - step, 0.05, plank)
      for (let i = 0; i < 5; i++)
        k.box(-0.36 + i * 0.18, (step + 2.3) / 2, 0.103, 0.016, 2.2 - step, 0.01, '#101011')
      k.box(0, (base + step) / 2, 0.16, 1.2, step - base + 0.02, 0.5, 'portland:#c9c0ae')
      k.box(0, 2.5, 0.05, 1.44, 0.14, 0.18, weathered)
      eaves(k, -w / 2, w / 2, east - 0.3, 0.28)
    })

    // Tiled roof between coped gables, steeper and lower on the court side.
    const crown: Vec2 = [337.36, 0]
    const zN = joint[1],
      zS = corner[1]
    const over = 0.28,
      dropE = (over * (ridge - east)) / (corner[0] - crown[0]),
      dropW = (over * (ridge - west)) / (crown[0] - back[0])
    const plane = (points: [number, number, number][]) => pitch(k, points, tile)
    plane([
      [corner[0] + over, east - dropE, zS - 2.4],
      [joint[0] + over, east - dropE, zN + 0.04],
      [crown[0], ridge, zN + 0.04],
      [crown[0], ridge, zS - 2.4],
    ])
    plane([
      [corner[0] - 0.02, east + 0.03, zS - 0.04],
      [corner[0] - 0.02, east + 0.03, zS - 2.4],
      [crown[0], ridge, zS - 2.4],
      [crown[0], ridge, zS - 0.04],
    ])
    plane([
      [back[0] - over, west - dropW, zN + 0.04],
      [south[0] - over, west - dropW, zS - 0.04],
      [crown[0], ridge, zS - 0.04],
      [crown[0], ridge, zN + 0.04],
    ])
    k.rod(crown[0], ridge, zN, crown[0], ridge, zS, 0.09, 'slate:#a9744f', 6)
    const gable = (z: number, s: number) => {
      const a: Vec2 = [s > 0 ? south[0] : joint[0], z],
        b: Vec2 = [s > 0 ? corner[0] : back[0], z]
      const w = Math.abs(b[0] - a[0]),
        m = (a[0] + b[0]) / 2
      const x = (v: number) => s * (v - m)
      const e: Vec2 = [x(corner[0]), east + 0.42],
        t: Vec2 = [x(crown[0]), ridge + 0.24],
        l: Vec2 = [x(back[0]), west + 0.3]
      const inE: Vec2 = [e[0] - s * 0.4, e[1] + 0.001],
        inW: Vec2 = [l[0] + s * 0.45, l[1] + 0.001]
      const sky: Skyline = s > 0 ? [e, inE, t, inW, l] : [l, inW, t, inE, e]
      wall(
        a,
        b,
        0,
        [],
        () => {
          rake(k, inE, t)
          rake(k, inW, t)
          kneeler(k, e[0], e[1], 0.4, s)
          kneeler(k, l[0], l[1], 0.45, -s)
          k.box(t[0], t[1] + 0.05, -0.15, 0.24, 0.24, 0.46, coping, 0, 0, Math.PI / 4)
          for (const y of [9.4, 10.3]) k.box(t[0], y, 0.01, 0.54, 0.18, 0.07, dress)
          for (const q of both) k.box(t[0] + q * 0.2, 9.85, 0.01, 0.14, 0.74, 0.07, dress)
          k.box(t[0], 9.85, 0.005, 0.27, 0.74, 0.03, '#231f1e')
        },
        { sky, low: 5 }
      )
      return w
    }
    gable(zS, 1)
    gable(zN, -1)
    // Broad stack beside the joint with the gate range.
    stack(k, 340.2, -482.75, 1.5, 0.82, 7.4, 11.4)
    pots(k, 340.2, 11.45, -482.75, 4, 'x', 0.36)

    // West side, with estimated openings, and the lower link to Block H.
    wall(
      back,
      [south[0] + (0.2 * 3.3) / 17.1, zS],
      west + 0.03,
      [-5, -1.7, 1.7, 5].flatMap((x): [Hole, Light][] => [
        [frame(x, 1.6, 1.5, 3.4), { lights: 3, transom: 1.15 }],
        [frame(x, 1.1, 5.7, 7.1), { lights: 2 }],
      ]),
      (w, base) => {
        plinth(k, -w / 2, w / 2, base)
        string(k, -w / 2, w / 2, 4.3)
        eaves(k, -w / 2, w / 2, west - 0.24, over)
        for (const x of [-3.4, 3.4]) pipe(k, x, base, west - 0.2, 0, false)
      }
    )
    const flat = 8.5
    const w0: Vec2 = [south[0] + 0.04, zS]
    wall(w0, south, flat, [[frame(0, 1.1, 5.4, 6.8), { lights: 2 }]], (w) => parapet(w, flat))
    wall(south, linkE, flat, [], (w) => parapet(w, flat))
    wall(
      linkE,
      turn,
      flat,
      [
        [frame(0, 1.1, 1.1, 2.9), { lights: 2, transom: 1.1 }],
        [frame(0, 1.1, 4.9, 6.5), { lights: 2 }],
      ],
      (w, base) => {
        plinth(k, -w / 2, w / 2, base)
        parapet(w, flat)
      }
    )
    pitch(
      k,
      [w0, south, linkE, turn, [turn[0], zS] as Vec2].map(([x, z]): Point => [x, flat - 0.2, z]),
      lead
    )
    return true
  },
}
export default model
