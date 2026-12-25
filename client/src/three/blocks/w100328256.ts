import type { Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import {
  brick,
  brickFace,
  came,
  cope,
  coping,
  dress,
  eaves,
  frame,
  gableSky,
  iron,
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
  side,
  stack,
  string,
  weathered,
  type Gable,
  type Hole,
  type Light,
  type Point,
  type Skyline,
} from '../regional/westcottStone'
import { westcottEdge, westcottStair } from '../regional/jesusLanePlan'
import { westcottGate, westcottSide, westcottTerrace } from '../regional/jesusLaneWalls'
import { westcottGround } from '../regional/jesusLaneWork'
import type { BuildingDetail } from './types'

// Westcott House, Blocks A, B and C. Historic England 1331855.
// https://historicengland.org.uk/listing/the-list/list-entry/1331855
// Positions and heights along Jesus Lane were scaled together from three
// photographs of the front and one of the court, then fitted to the mapped
// outline and the 2019 lidar ridges.
// https://commons.wikimedia.org/wiki/File:Westcott_House_-_geograph.org.uk_-_8230854.jpg
// https://www.geograph.org.uk/photo/7906507
// https://www.geograph.org.uk/photo/5377190
// https://commons.wikimedia.org/wiki/File:Westcott_House_Old_Court_Lawn.JPG
const north = 'slate:#c4ae92',
  court = 'slate:#cf9d84',
  white = '#e9e6dc',
  renewed = 'portland:#ddd3bd'
const both = [-1, 1]

/** The gateway on w100328266, in metres along the front from its east end. */
export const gateway = westcottGate.at
const reach = 1.3,
  spring = 2

// Four-centred arch from the spring line to the point, and its outward side.
const curve: Vec2[] = Array.from({ length: 10 }, (_, i) => {
  const t = i / 9,
    q = 1 - t
  const mix = (a: number, b: number, c: number, d: number) =>
    q * q * q * a + 3 * q * q * t * b + 3 * q * t * t * c + t * t * t * d
  return [mix(reach, reach, 0.78, 0), mix(spring, 2.66, 2.93, 3.14)]
})
const swell = curve.map((_, i): Vec2 => {
  const [a, b] = [curve[Math.max(0, i - 1)], curve[Math.min(9, i + 1)]]
  const l = length(a, b)
  return i === 0 ? [1, 0] : i === 9 ? [0, 1.22] : [(b[1] - a[1]) / l, (a[0] - b[0]) / l]
})
const order = (s: number, off: number, z: number, foot: number): Point[] => [
  [s * (reach + off), foot, z],
  ...curve.map(([x, y], i): Point => [s * (x + swell[i][0] * off), y + swell[i][1] * off, z]),
]

function gate(k: Kit, foot: number) {
  // Moulded orders step in through the wall to the closed timber leaves.
  const orders: [number, number][] = [
    [0.36, 0.035],
    [0.19, 0.035],
    [0.13, -0.1],
    [0.06, -0.1],
    [0, -0.24],
    [0, -0.74],
  ]
  for (const s of both) {
    for (let i = 1; i < orders.length; i++) {
      const a = order(s, ...orders[i - 1], foot),
        b = order(s, ...orders[i], foot)
      const deep = i === orders.length - 1
      for (let j = 1; j < a.length; j++) {
        const uv = (p: Point): Vec2 => [deep ? p[2] : p[0], p[1]]
        const quad = s > 0 ? [b[j - 1], a[j - 1], a[j], b[j]] : [a[j - 1], b[j - 1], b[j], a[j]]
        const light: [number, number] = deep ? [0.82, 0.5] : [1, 1]
        const tone = quad.map((p) => (b.includes(p) ? light[1] : light[0]))
        for (const [u, v, w] of [
          [0, 1, 2],
          [0, 2, 3],
        ])
          k.tri(quad[u], quad[v], quad[w], dress, [quad[u], quad[v], quad[w]].map(uv), [
            tone[u],
            tone[v],
            tone[w],
          ])
      }
    }
    // Brick fills the square opening above the outer order.
    const outer = order(s, 0.36, 0, foot)
    const corner: Point = [s * 1.68, 3.6, 0]
    const rim: Point[] = [[s * 1.68, foot, 0], ...outer.slice(1), [0, 3.6, 0]]
    for (let j = 1; j < rim.length; j++)
      k.tri(corner, ...((s > 0 ? [rim[j], rim[j - 1]] : [rim[j - 1], rim[j]]) as [Point, Point]), brick)
    for (let j = 0; j < 3; j++) k.box(s * 1.72, 0.92 + j * 0.62, 0.006, 0.16, 0.31, 0.05, dress)
    // Two leaves of wide planks, held by plain rails.
    const leaf = order(s, 0, -0.72, foot)
    const hinge: Point = [0, foot, -0.72]
    for (let j = 1; j < leaf.length; j++)
      k.tri(hinge, ...((s > 0 ? [leaf[j - 1], leaf[j]] : [leaf[j], leaf[j - 1]]) as [Point, Point]), plank)
    for (let j = 0; j < 5; j++) {
      const x = 0.05 + j * 0.265
      const i = curve.findIndex(([u]) => u <= x)
      const top = i < 1 ? spring : curve[i][1]
      k.box(s * x, (foot + top) / 2, -0.713, 0.018, top - foot - 0.04, 0.02, '#121213')
    }
    k.box(s * 0.65, 1.98, -0.7, 1.28, 0.11, 0.05, '#232223')
    k.box(s * 0.65, 0.4, -0.7, 1.28, 0.16, 0.05, '#232223')
  }
  // The wicket stands in the west leaf.
  for (const x of [0.2, 1.02]) k.box(x, 1.14, -0.69, 0.035, 1.72, 0.05, '#101011')
  k.box(0.61, 1.99, -0.69, 0.85, 0.035, 0.05, '#101011')
  k.ball(0.3, 1.05, -0.655, 0.035, 0.035, 0.03, 'metal:#a98d58')
  // The string steps up over the carved name.
  k.box(0, 3.72, 0.012, 1.24, 0.42, 0.07, dress)
  k.box(0, 3.99, 0.03, 1.5, 0.12, 0.17, dress)
  for (const s of both) k.box(s * 0.69, 3.8, 0.03, 0.12, 0.34, 0.15, dress)
  for (const [text, y, w] of [
    ['WESTCOTT', 3.825, 1.06],
    ['HOUSE', 3.62, 0.68],
  ] as const)
    k.sign(0, y, 0.052, w, 0.17, text, 'transparent', '#5b4a34', 0, {
      height: 0.92,
      tracking: 0.03,
      border: false,
      weight: 500,
      pixelsPerMetre: 380,
      raised: true,
    })
}

// Canted stone oriel on a moulded corbel, over a slim shaft to the plinth.
function oriel(k: Kit, x: number) {
  const ring = (w: number, out: number, wing: number): Vec2[] => [
    [x - w / 2 - wing, 0],
    [x - w / 2, out],
    [x + w / 2, out],
    [x + w / 2 + wing, 0],
  ]
  const band = (lo: number, hi: number, a: Vec2[], b: Vec2[], tint: string) => {
    for (let i = 1; i < 4; i++) {
      const A: Point = [a[i - 1][0], lo, a[i - 1][1]],
        B: Point = [a[i][0], lo, a[i][1]],
        C: Point = [b[i][0], hi, b[i][1]],
        D: Point = [b[i - 1][0], hi, b[i - 1][1]]
      const l = length(a[i - 1], a[i])
      k.tri(A, B, C, tint, [
        [0, lo],
        [l, lo],
        [l, hi],
      ])
      k.tri(A, C, D, tint, [
        [0, lo],
        [l, hi],
        [0, hi],
      ])
    }
  }
  const body = ring(1.24, 0.6, 0.62)
  for (let i = 1; i < 4; i++)
    side(k, body[i - 1], body[i], (w) => {
      const front = i === 2
      const o = frame(0, w - (front ? 0.36 : 0.42), 5.02, 6.62)
      brickFace(
        k,
        -w / 2,
        w / 2,
        4.72,
        [
          [w / 2, 6.86],
          [-w / 2, 6.86],
        ],
        [o],
        dress
      )
      mullioned(k, o, { lights: front ? 2 : 1, cusped: true, quoins: false, sill: false })
    })
  const lip = ring(1.32, 0.68, 0.66)
  band(4.66, 4.78, lip, lip, weathered)
  band(4.78, 4.82, lip, body, weathered)
  band(4.36, 4.66, ring(1.08, 0.5, 0.5), lip, dress)
  band(4.04, 4.36, ring(0.8, 0.3, 0.3), ring(1.08, 0.5, 0.5), dress)
  band(3.74, 4.04, ring(0.52, 0.12, 0.12), ring(0.8, 0.3, 0.3), dress)
  const cap = ring(1.38, 0.74, 0.7)
  band(6.84, 6.98, cap, cap, weathered)
  const [a, b, c, d] = cap
  const head: [Point, Point] = [
    [x - 0.72, 7.56, 0],
    [x + 0.72, 7.56, 0],
  ]
  pitch(k, [[a[0], 6.98, 0], [b[0], 6.98, b[1]], head[0]], coping)
  pitch(k, [[b[0], 6.98, b[1]], [c[0], 6.98, c[1]], head[1], head[0]], coping)
  pitch(k, [[c[0], 6.98, c[1]], [d[0], 6.98, 0], head[1]], coping)
  // Single flat lights complete the row on the wall to either side.
  for (const s of both) mullioned(k, orielSide(x, s), { lights: 1, cusped: true, quoins: false })
  k.box(x, 2.1, 0.03, 1.02, 3.1, 0.07, dress)
  k.box(x, 2.12, 0.1, 0.36, 3.1, 0.15, dress)
  k.box(x, 3.66, 0.11, 0.6, 0.14, 0.24, weathered)
  k.box(x, 0.66, 0.1, 0.52, 0.2, 0.22, weathered)
}
const orielSide = (x: number, s: number) => frame(x + s * 1.52, 0.42, 4.98, 6.64)

type Wall = {
  sky?: Skyline
  height?: number
  gable?: Gable
  gap?: number
  windows?: [Hole, Light][]
  holes?: Hole[]
  paint?: (w: number, base: number) => void
  low?: number
  small?: boolean
  strings?: number[]
  foot?: boolean
}

const three: Light = { lights: 3 },
  four: Light = { lights: 4 }

const model: BuildingDetail = {
  id: 'w100328256',
  name: 'Westcott House',
  // Matches the core arrival at this gate, eastCourtGates in eastCourtStops.ts.
  view: [350.4, -505.5, 348.2, -493.79, 3.972],
  wall: brick,
  roof: north,
  eaves: 8.8,
  roofRise: 3.6,
  mass(k, site) {
    const p = site.points
    const [origin, end] = westcottEdge(p),
      along = yawOf(origin, end)
    const level = foundationLevel(site)
    westcottGround(k)
    const cos = Math.cos(along),
      sin = Math.sin(along)
    // Metres along Jesus Lane from the east corner, with the court at -Z.
    const map = ([x, z]: Vec2): Vec2 => [origin[0] + x * cos + z * sin, origin[1] - x * sin + z * cos]
    const local = ([x, z]: Vec2): Vec2 => {
      const u = x - origin[0],
        v = z - origin[1]
      return [u * cos - v * sin, u * sin + v * cos]
    }
    const [back, hallN, inner, courtS, , , , , eastSW, eastSE, , , west] = p.map(local)
    const foot = (a: Vec2, b: Vec2) =>
      k.scope === 'building' ? -0.12 : wallProfile(map(a), map(b), level, -0.12).base
    function wall(a: Vec2, b: Vec2, o: Wall) {
      side(k, a, b, (w) => {
        const base = o.low ?? foot(a, b)
        const top = o.height ?? 0
        const sky = o.sky ??
          (o.gable && gableSky(o.gable)) ?? [
            [w / 2, top],
            [-w / 2, top],
          ]
        brickFace(k, -w / 2, w / 2, base, sky, [...(o.windows?.map(([h]) => h) ?? []), ...(o.holes ?? [])])
        for (const [hole, light] of o.windows ?? []) mullioned(k, hole, light)
        if (o.gable) cope(k, o.gable, o.gap, o.small)
        for (const y of o.strings ?? []) string(k, -w / 2, w / 2, y)
        if (o.foot) plinth(k, -w / 2, w / 2, base)
        o.paint?.(w, base)
      })
    }

    k.at(origin[0], 0, origin[1], along, () => {
      eastBlock()
      linkRange()
      gatehouse()
      westRange()
      yard()
    })

    // Three storeys under one long roof, with a gable to street and court.
    function eastBlock() {
      const A: Vec2 = [0, 0],
        B: Vec2 = [8.7, 0]
      const g: Gable = { x: 0, half: 4.35, foot: 8.92, apex: 12.42, shoulder: 0.72 }
      const at = (x: number) => x - 4.35
      const low = { lights: 3, transom: 0.98 }
      wall(A, B, {
        gable: g,
        foot: true,
        windows: [
          [frame(at(2.6), 1.72, 1.36, 3.12), low],
          [frame(at(6.05), 1.72, 1.36, 3.12), low],
          [frame(at(2.58), 1.72, 7.82, 8.98), three],
          [frame(at(5.92), 1.72, 7.82, 8.98), three],
        ],
        holes: both.map((s) => orielSide(at(4.25), s)),
        paint(w) {
          for (const [a, b] of [
            [-w / 2, at(3.5)],
            [at(5), w / 2],
          ]) {
            string(k, a, b, 3.58)
            string(k, a - (a > 0 ? 0.03 : 0), b, 6.88)
          }
          oriel(k, at(4.25))
          // Shield in a square panel near the top of the gable.
          k.box(at(4.35), 10.45, 0.005, 0.86, 0.98, 0.06, dress)
          k.box(at(4.35), 10.45, 0.03, 0.56, 0.66, 0.04, weathered)
          k.box(at(4.35), 10.5, 0.058, 0.42, 0.36, 0.05, dress)
          k.cyl(at(4.35), 10.33, 0.058, 0.2, 0.2, 0.05, dress, 12, Math.PI / 2)
        },
      })
      // Court gable: the stack rises through it from a corbel.
      const cw = length(eastSW, eastSE)
      wall(eastSW, eastSE, {
        gable: { x: 0, half: cw / 2, foot: 8.98, apex: 12.42, shoulder: 0.6 },
        gap: 0.93,
        strings: [6.76],
        windows: [
          [frame(-2.02, 1.72, 7.86, 9.08), { lights: 3, tint: renewed }],
          [frame(1.95, 1.08, 7.86, 9.08), { lights: 2, tint: renewed }],
          [frame(-2.28, 1.82, 4.42, 6.12), { lights: 3, transom: 1.02 }],
          [frame(2.3, 1.14, 4.42, 6.12), { lights: 2, transom: 1.02 }],
          [frame(-2.0, 1.82, 0.72, 2.78), { lights: 3, transom: 1.1 }],
          [frame(2.36, 1.14, 0.72, 2.78), { lights: 2, transom: 1.1 }],
        ],
        paint() {
          stack(k, 0, -0.16, 1.85, 0.9, 6.86, 14.55)
          pots(k, 0, 14.6, -0.16, 4, 'x', 0.42)
          for (const [w, y, h, z] of [
            [1.96, 6.72, 0.3, 0.36],
            [1.7, 6.42, 0.32, 0.26],
            [1.3, 6.12, 0.3, 0.15],
          ])
            k.box(0, y, z / 2, w, h, z + 0.1, dress)
        },
      })
      const slope = 0.93,
        top = 12.24,
        edge = top - slope * 4.35
      const ridge: [Point, Point] = [
        [4.35, top, -0.05],
        [(eastSW[0] + eastSE[0]) / 2, top, eastSW[1] + 0.05],
      ]
      const over = 0.3,
        drop = slope * over
      pitch(
        k,
        [[-over, edge - drop, -0.05], [eastSE[0] - over, edge - drop, eastSE[1] + 0.05], ridge[1], ridge[0]],
        north
      )
      pitch(
        k,
        [
          [8.7 + over, edge - drop, -0.05],
          [eastSW[0] + over, edge - drop, eastSW[1] + 0.05],
          ridge[1],
          ridge[0],
        ],
        court
      )
      k.rod(...ridge[0], ...ridge[1], 0.1, 'slate:#8d7c6b', 6)
      // Flank to the church, from the court corner on the left.
      wall(eastSE, A, {
        height: edge + 0.02,
        strings: [3.6, 6.76],
        foot: true,
        windows: [
          [frame(-2.9, 1.1, 1.3, 2.7), { lights: 2 }],
          [frame(-0.35, 1.08, 4.42, 5.66), { lights: 2 }],
          [frame(-3.6, 1.1, 4.42, 5.66), { lights: 2 }],
        ],
        paint(w, base) {
          eaves(k, -w / 2, -1.45, edge - drop, over)
          eaves(k, 0.75, w / 2 - 0.05, edge - drop, over)
          // A gabled half-dormer continues the wall through the eaves.
          k.at(-0.35, 0, 0.02, 0, () => {
            const d: Gable = { x: 0, half: 1.02, foot: 8.62, apex: 9.72, shoulder: 0.24 }
            const o = frame(0, 1.12, 7.42, 8.5)
            brickFace(k, -1.02, 1.02, 7, gableSky(d), [o])
            mullioned(k, o, { lights: 2, sill: true })
            cope(k, d, 0, true)
            dormerRoof(k, 1.02, 8.5, 9.56, edge, slope, north)
          })
          pipe(k, -1.55, base, 6.7, 0)
          pipe(k, 0.86, base, 7.7, 0, false)
          pipe(k, 4.7, base, 7.8, 0, false)
          // The stack stands on a deep breast. The lower half widens into a
          // stone-framed bay under its own weathered cap.
          const x = 2.72
          k.at(x, 0, 0, 0, () => {
            const out = 0.82
            pier(k, 0.35, out / 2 - 0.1, 1.5, out + 0.2, base, 9.2)
            pier(k, -0.62, out / 2 - 0.12, 1.2, out + 0.2, base, 5.95)
            for (const y of [3.6]) {
              k.box(-0.06, y + 0.065, out / 2 + 0.02, 2.36, 0.13, out + 0.14, dress)
              k.box(-0.06, y - 0.045, out / 2 + 0.01, 2.32, 0.09, out + 0.08, weathered)
            }
            k.box(0, 0.5, out / 2 + 0.03, 2.5, 0.18, out + 0.12, weathered)
            // Stone shoulders gather the breast into the shaft.
            const cap: Point[] = [
              [-0.48, 9.2, out + 0.08],
              [1.18, 9.2, out + 0.08],
              [1.18, 9.2, -0.5],
              [-0.48, 9.2, -0.5],
            ]
            k.box(0.35, 9.16, 0.15, 1.72, 0.12, 1.44, weathered)
            const neck: Point[] = [
              [-0.24, 9.62, out - 0.1],
              [0.94, 9.62, out - 0.1],
              [0.94, 9.62, -0.24],
              [-0.24, 9.62, -0.24],
            ]
            for (let i = 0; i < 4; i++) {
              const j = (i + 1) % 4
              pitch(k, [cap[i], cap[j], neck[j], neck[i]], coping)
            }
            // Two shafts set cornerwise and joined at the head.
            for (const s of both) {
              prism(k, octagon(0.35 + s * 0.28, 0.24, 0.34), 9.4, 13.05, brick)
              for (const [y, r] of [
                [12.42, 0.4],
                [12.78, 0.42],
                [12.95, 0.47],
              ])
                prism(k, octagon(0.35 + s * 0.28, 0.24, r), y, y + 0.12, brick, weathered)
            }
            pots(k, 0.35, 13.06, 0.24, 2, 'x', 0.56)
            // The stone bay, renewed with paler blocks.
            const o = frame(-0.4, 1.5, 4.5, 5.72)
            k.at(0, 0, out + 0.045, 0, () => {
              k.box(-0.4, 5.02, -0.02, 2.06, 2.12, 0.05, renewed)
              k.box(-0.4, 4.05, 0.008, 1.3, 0.42, 0.012, brick)
              k.box(o.x, (o.sill + o.head) / 2, 0.006, o.w, o.head - o.sill, 0.012, 'glass:#2c3338')
              for (let i = 0; i <= 3; i++)
                k.box(o.x + (i / 3 - 0.5) * o.w, 5.11, 0.03, 0.11, 1.22, 0.06, renewed)
              for (let i = 0; i < 3; i++) {
                const u = o.x + ((i + 0.5) / 3 - 0.5) * o.w
                for (const s of both) k.box(u + s * 0.07, 5.11, 0.014, 0.014, 1.2, 0.012, came)
                for (let j = 1; j < 6; j++) k.box(u, 4.5 + j * 0.203, 0.014, 0.4, 0.014, 0.012, came)
              }
              for (const y of [4.44, 5.78]) k.box(o.x, y, 0.03, 1.74, 0.14, 0.08, renewed)
            })
            pitch(
              k,
              [
                [-1.5, 6.02, out + 0.16],
                [0.72, 6.02, out + 0.16],
                [0.72, 6.5, 0],
                [-1.5, 6.5, 0],
              ],
              coping
            )
            k.box(-0.39, 5.99, out / 2 + 0.03, 2.24, 0.08, out + 0.26, weathered)
            k.tri([-1.46, 6, out + 0.1], [-1.46, 6.5, 0], [-1.46, 6, 0], brick, [
              [0, 0],
              [0.92, 0.5],
              [0.92, 0],
            ])
          })
        },
      })
      // West flank, exposed above and behind the lower link.
      wall(B, eastSW, {
        height: edge + 0.02,
        strings: [6.76],
        windows: [
          [frame(3.7, 1.08, 4.42, 5.6), { lights: 2 }],
          [frame(3.7, 1.08, 1.1, 2.6), { lights: 2 }],
        ],
        paint(w, base) {
          eaves(k, -w / 2 + 0.05, w / 2, edge - drop, over)
          pipe(k, 2.2, base, 7.8, 0, false)
          // One plain flat-headed dormer looks west over the link.
          k.box(3.2, 9.05, -0.72, 0.92, 0.9, 1.2, '#b9bcbc')
          k.box(3.2, 9.52, -0.66, 1.06, 0.08, 1.4, lead)
          k.box(3.2, 9.02, -0.1, 0.94, 0.86, 0.05, white)
          for (const s of both) k.box(3.2 + s * 0.21, 9.02, -0.07, 0.35, 0.68, 0.03, 'glass:#2c3338')
        },
      })
    }

    // Two gabled bays stand forward of the low range beside the gate.
    function linkRange() {
      const from = 8.55,
        to = 17.2,
        recess = 0.62,
        gap = 0.36
      const ridge = 9.52,
        mid = -3.7,
        rear = courtLink()
      const rise = 0.93
      const y = (z: number) => ridge - rise * Math.abs(z - mid)
      wall([8.6, -recess], [9.9, -recess], {
        height: y(-recess) + 0.03,
        strings: [3.58],
        paint(w, base) {
          eaves(k, -w / 2, w / 2, y(-recess) - 0.22, 0.24)
          k.box(0.05, 0.92, 0.05, 0.3, 0.26, 0.12, '#8c4a3c')
          k.box(0.09, 0.92, 0.115, 0.2, 0.2, 0.02, '#1f1e1e')
          k.box(0.05, (base + 0.78) / 2, 0.05, 0.12, 0.78 - base, 0.1, iron)
          k.box(0.42, 2.8, 0.03, 0.11, 0.13, 0.06, white)
        },
      })
      wall([12.95, -gap], [14.3, -gap], {
        height: 7.02,
        strings: [3.58, 6.42],
        foot: true,
        paint(w, base) {
          k.box(0, 7.06, -0.12, w + 0.1, 0.1, 0.42, coping)
          pipe(k, 0.12, base, 6.4, 0)
        },
      })
      for (const [a, b] of [
        [9.9, 12.95],
        [14.3, 17.2],
      ]) {
        const c = (a + b) / 2,
          half = (b - a) / 2
        const g: Gable = { x: 0, half, foot: 7.5, apex: 8.62, shoulder: 0.42 }
        wall([a, 0], [b, 0], {
          gable: g,
          small: true,
          strings: [3.58],
          foot: true,
          windows: [
            [frame(0, 2.12, 4.94, 6.74), { lights: 4, cusped: true, quoins: false }],
            [frame(0, 2.12, 2.12, 3.3), four],
          ],
          paint(w) {
            // Stone runs out to the corners beside the lower half of the glass.
            for (const s of both) k.box(s * (half + 1.2) * 0.5, 5.42, 0.004, half - 1.2, 1.4, 0.05, dress)
            k.box(0, 4.6, 0.045, w + 0.04, 0.12, 0.15, weathered)
            k.box(0, 4.73, 0.012, w * 0.86, 0.16, 0.06, dress)
            k.box(0, 1.93, 0.014, 2.3, 0.3, 0.07, dress)
            k.box(0, 1.72, 0.035, w * 0.92, 0.11, 0.13, weathered)
          },
        })
        for (const [x, z, face] of [
          [a, a < 12 ? recess : gap, -1],
          [b, gap, 1],
        ] as const) {
          if (face > 0 && b > 17) continue
          const ends: [Vec2, Vec2] =
            face < 0
              ? [
                  [x, -z - 0.05],
                  [x, 0],
                ]
              : [
                  [x, 0],
                  [x, -z - 0.05],
                ]
          wall(...ends, {
            height: 7.5,
            paint: (w) => string(k, -w / 2, w / 2, 3.58),
          })
        }
        // The small roof runs back until it meets the main slope.
        const crest = 8.46,
          lip = 7.35,
          meet = mid + (ridge - crest) / rise
        for (const s of both) {
          const e = c + s * half
          pitch(
            k,
            [
              [c, crest, -0.05],
              [c, crest, meet],
              [e, lip, mid + (ridge - lip) / rise],
              [e, lip, -0.05],
            ],
            north
          )
          // Close the little brick cheek between the eaves and that roof.
          const lo = y(-0.4)
          side(
            k,
            s < 0 ? [e, mid + (ridge - lip) / rise] : [e, 0],
            s < 0 ? [e, 0] : [e, mid + (ridge - lip) / rise],
            (w) => {
              k.box(0, (lo + lip) / 2 - 0.15, -0.06, w, lip - lo + 0.3, 0.12, brick)
            }
          )
        }
      }
      const f = recess - 0.26
      pitch(
        k,
        [
          [from - 0.1, y(-f), -f],
          [to, y(-f), -f],
          [to, ridge, mid],
          [from - 0.1, ridge, mid],
        ],
        north
      )
      const back = rear - 0.3
      pitch(
        k,
        [
          [to, y(back), back],
          [from - 0.35, y(back), back],
          [from - 0.35, ridge, mid],
          [to, ridge, mid],
        ],
        court
      )
      k.rod(from - 0.2, ridge, mid, to, ridge, mid, 0.09, 'slate:#a9744f', 6)
      pipe(k, 12.86, -0.1, 8.3, 0, false)
      stack(k, 8.32, mid, 0.78, 0.78, 8, 11.6)
      k.cyl(8.32, 11.82, mid, 0.15, 0.17, 0.5, '#7d4a3a', 10)
      for (let i = 0; i < 3; i++) k.cyl(8.32, 11.72 + i * 0.14, mid, 0.2, 0.2, 0.05, '#7d4a3a', 10)

      function courtLink() {
        const z = westcottStair.wall
        const x = (u: number) => 12.85 - u
        const top = 9.52 - 0.93 * (7.26 - 3.7)
        wall([17.2, z], [8.5, z], {
          height: top + 0.03,
          strings: [4.2],
          windows: [[frame(x(14.92), 1.55, 4.58, 5.62), { lights: 3, quoins: false }]],
          paint(w, base) {
            eaves(k, -w / 2, x(12.43), top - 0.3, 0.3)
            eaves(k, x(9.27), w / 2, top - 0.3, 0.3)
            pipe(k, w / 2 - 0.72, base, 5.9, 0, false)
            // Plank door to the upper landing.
            k.box(x(16.55), 4.32, 0.03, 1.24, 2.46, 0.1, dress)
            k.box(x(16.55), 4.28, 0.07, 1, 2.3, 0.06, plank)
            for (let i = 0; i < 6; i++)
              k.box(x(16.55) - 0.42 + i * 0.168, 4.28, 0.105, 0.02, 2.2, 0.012, '#101011')
            landing(k, x(westcottStair.left), base)
          },
        })
        // Gabled bay with a traceried light over the low hall windows.
        const c = 10.85,
          half = 1.58,
          out = 0.24
        const g: Gable = { x: 0, half, foot: 7.4, apex: 8.66, shoulder: 0.3 }
        wall([c + half, z - out], [c - half, z - out], {
          gable: g,
          small: true,
          windows: [
            [frame(0, 2.16, 4.56, 6.62), { lights: 4, cusped: true }],
            [frame(0, 2.16, 0.66, 2.42), { lights: 4, transom: 0.94 }],
          ],
          paint(w) {
            k.box(0, 4.2, 0.03, w + 0.03, 0.12, 0.13, weathered)
            k.box(0, 3.06, 0.1, w + 0.06, 0.2, 0.28, dress)
            for (let i = 0; i < 7; i++) k.box((i / 6 - 0.5) * (w - 0.16), 2.86, 0.08, 0.13, 0.2, 0.17, dress)
          },
        })
        for (const s of both)
          wall(
            s > 0 ? [c + s * half, z] : [c + s * half, z - out],
            s > 0 ? [c + s * half, z - out] : [c + s * half, z],
            {
              height: 7.4,
            }
          )
        const crest = 8.5,
          lip = 7.25
        const hit = (v: number) => -3.7 - (9.52 - v) / 0.93
        for (const s of both) {
          pitch(
            k,
            [
              [c, crest, z - out + 0.05],
              [c, crest, hit(crest)],
              [c + s * half, lip, hit(lip)],
              [c + s * half, lip, z - out + 0.05],
            ],
            court
          )
          const e = c + s * half
          side(k, s < 0 ? [e, z] : [e, hit(lip)], s < 0 ? [e, hit(lip)] : [e, z], (w) =>
            k.box(0, 6.6, -0.06, w, 1.34, 0.12, brick)
          )
        }
        return z
      }
    }

    // Four equal gables over the gate, with stacks on three of them.
    function gatehouse() {
      const a = 17.2,
        b = 26.2,
        z = courtS[1] + 0.05,
        half = (b - a) / 2,
        c = (a + b) / 2
      const g: Gable = { x: 0, half, foot: 8.86, apex: 12.58, shoulder: 0.66 }
      const ground: Vec2 = [gateway - c, 0]
      const upper = { lights: 4, transom: 0.78 }
      wall([a, 0], [b, 0], {
        gable: g,
        windows: [
          [frame(-1.66, 1.84, 7.82, 9.0), three],
          [frame(2.36, 1.84, 7.82, 9.0), three],
          [frame(-1.66, 2.42, 4.7, 6.16), upper],
          [frame(2.36, 2.42, 4.7, 6.16), upper],
          [frame(-1.7, 1.68, 1.12, 2.36), three],
        ],
        holes: [
          { x: ground[0], w: 3.36, sill: -2, head: 3.6 },
          { x: 0.1, w: 0.26, sill: 10.5, head: 11.3 },
        ],
        paint(w, base) {
          plinth(k, -w / 2, ground[0] - 1.66, base)
          plinth(k, ground[0] + 1.66, w / 2, base)
          string(k, -w / 2, ground[0] - 0.63, 3.58)
          string(k, ground[0] + 0.63, w / 2, 3.58)
          for (const x of [-1.66, 2.36]) {
            // Stone apron below, triangular pediment above.
            k.box(x, 4.1, 0.004, 2.62, 0.96, 0.05, dress)
            k.box(x, 6.42, 0.05, 2.84, 0.12, 0.2, dress)
            for (const s of both) k.box(x + s * 1.36, 6.24, 0.04, 0.16, 0.24, 0.16, dress)
            k.tri([x - 1.3, 6.48, 0.03], [x + 1.3, 6.48, 0.03], [x, 7.02, 0.03], dress)
            k.box(x, 6.68, 0.045, 0.34, 0.34, 0.06, 'stone:#d3ab7a')
            for (const s of both)
              k.box(x + s * 0.72, 6.8, 0.075, 1.6, 0.13, 0.25, weathered, 0, 0, -s * Math.atan2(0.6, 1.46))
          }
          for (const y of [10.4, 11.4]) k.box(0.1, y, -0.03, 0.56, 0.2, 0.12, dress)
          for (const s of both) k.box(0.1 + s * 0.2, 10.9, -0.05, 0.14, 0.82, 0.14, dress)
          k.box(0.1, 10.9, -0.14, 0.26, 0.8, 0.04, '#231f1e')
          pipe(k, -w / 2 + 0.16, base, 6.42)
          pipe(k, -w / 2 + 0.16, 6.42, 8.2)
          pipe(k, w / 2 + 0.2, base, 8.1)
          // Name board to the left of the arch.
          k.box(ground[0] - 1.98, 1.44, 0.035, 0.54, 0.25, 0.05, '#17181a')
          for (const [text, y] of [
            ['WESTCOTT', 1.49],
            ['HOUSE', 1.39],
          ] as const)
            k.sign(ground[0] - 1.98, y, 0.063, 0.46, 0.088, text, 'transparent', '#efece2', 0, {
              height: 0.86,
              border: false,
              weight: 600,
              pixelsPerMetre: 420,
            })
          k.at(ground[0], 0, 0, 0, () => gate(k, base))
        },
      })
      // The mapped outline steps in and out here by under twenty centimetres.
      wall([b, z], [a, z], {
        gable: g,
        gap: 0.64,
        strings: [3.2],
        windows: [
          [frame(-2.22, 1.7, 7.66, 8.92), three],
          [frame(1.98, 1.7, 7.66, 8.92), three],
          [frame(-2.26, 1.72, 4.3, 5.98), { lights: 3, transom: 0.94 }],
          [frame(1.94, 1.72, 4.3, 5.98), { lights: 3, transom: 0.94 }],
          [frame(1.9, 1.72, 0.56, 2.26), { lights: 3, transom: 0.96 }],
        ],
        holes: [{ x: 0, w: 0.24, sill: 10.6, head: 11.3 }],
        paint(w, base) {
          stack(k, 0, -0.2, 1.24, 0.92, 12.02, 13.98)
          for (const s of both) pots(k, 0, 14.03, -0.2 + s * 0.2, 2, 'x', 0.46)
          for (const y of [10.5, 11.4]) k.box(0, y, -0.03, 0.54, 0.2, 0.12, dress)
          for (const s of both) k.box(s * 0.19, 10.95, -0.05, 0.14, 0.72, 0.14, dress)
          k.box(0, 10.95, -0.14, 0.24, 0.72, 0.04, '#231f1e')
          pipe(k, w / 2 - 0.12, base, 8.1)
          backDoor(k, -2.05, base)
        },
      })
      for (const x of [a, b]) {
        const east = x === a
        wall(east ? [a, z] : [b, 0], east ? [a, 0] : [b, z], {
          gable: { x: 0, half: -z / 2, foot: 8.86, apex: 12.58, shoulder: 0.6 },
          gap: 1.08,
          paint() {
            stack(k, 0, -0.3, 2.1, 0.86, 11.3, 13.7)
            pots(k, 0, 13.75, -0.3, 5, 'x', 0.4)
          },
        })
      }
      const top = 12.4,
        lip = 8.42,
        m: Point = [c, top, z / 2]
      const A: Point = [a, lip, -0.04],
        B: Point = [b, lip, -0.04],
        C: Point = [b, lip, z + 0.04],
        D: Point = [a, lip, z + 0.04]
      const N: Point = [c, top, -0.04],
        S: Point = [c, top, z + 0.04],
        E: Point = [a, top, z / 2],
        W: Point = [b, top, z / 2]
      for (const [p, q, tint] of [
        [A, N, north],
        [B, N, north],
        [A, E, north],
        [B, W, north],
        [C, S, court],
        [D, S, court],
        [C, W, court],
        [D, E, court],
      ] as const)
        pitch(k, [p, q, m], tint)
      for (const q of [N, S, E, W]) k.rod(...q, ...m, 0.09, 'slate:#a9846a', 6)
    }

    // Two low storeys west of the gate, then a single-storey end.
    function westRange() {
      const a = 26.2,
        b = 33.4,
        end = 38.12
      const ridge = 9.76,
        mid = -3.72,
        rise = 0.973
      const y = (z: number) => ridge - rise * Math.abs(z - mid)
      const at = (x: number) => x - (a + b) / 2
      const g: Gable = { x: at(30.66), half: 1.14, foot: 6.68, apex: 7.62, shoulder: 0.32 }
      const sky: Skyline = [
        [3.6, y(0)],
        [g.x + g.half, y(0) + 0.002],
        ...gableSky(g),
        [g.x - g.half, y(0) + 0.002],
        [-3.6, y(0)],
      ]
      wall([a, 0], [b, 0], {
        sky,
        strings: [3.58],
        foot: true,
        windows: [
          [frame(at(27.36), 1.42, 4.98, 5.66), { lights: 3, quoins: false }],
          [frame(at(27.2), 0.8, 1.2, 2.24), { lights: 2 }],
          [frame(g.x, 1.68, 4.72, 6.2), three],
          [frame(at(30.72), 2.24, 1.2, 2.4), four],
        ],
        paint(_, base) {
          cope(k, g, 0, true)
          eaves(k, -3.6, g.x - g.half, y(0) - 0.28, 0.3)
          eaves(k, g.x + g.half, 3.6, y(0) - 0.28, 0.3)
          pipe(k, at(28.45), base, 5.7, 0, false)
          k.box(at(28.45), 3.42, 0.14, 0.4, 0.2, 0.26, iron)
          pipe(k, at(32.5), base, 5.7, 0, false)
        },
      })
      const over = 0.3
      pitch(
        k,
        [
          [a, y(over), over],
          [g.x + (a + b) / 2 - g.half, y(over), over],
          [g.x + (a + b) / 2 - g.half, ridge, mid],
          [a, ridge, mid],
        ],
        north
      )
      pitch(
        k,
        [
          [g.x + (a + b) / 2 + g.half, y(over), over],
          [b - 0.04, y(over), over],
          [b - 0.04, ridge, mid],
          [g.x + (a + b) / 2 + g.half, ridge, mid],
        ],
        north
      )
      const c = g.x + (a + b) / 2,
        crest = 7.46,
        lip = 6.5
      const hit = (v: number) => mid + (ridge - v) / rise
      pitch(
        k,
        [
          [c - g.half, y(-0.02), -0.02],
          [c + g.half, y(-0.02), -0.02],
          [c + g.half, ridge, mid],
          [c - g.half, ridge, mid],
        ],
        north
      )
      for (const s of both)
        pitch(
          k,
          [
            [c, crest, -0.05],
            [c, crest, hit(crest)],
            [c + s * g.half, lip, hit(lip)],
            [c + s * g.half, lip, -0.05],
          ],
          north
        )
      // Small white timber dormer beside the gatehouse.
      k.at(27.5, 0, -1.02, 0, () => {
        const sill = y(-1.02) + 0.06
        const w = 1.02,
          h = 0.86
        k.box(0, sill + h / 2, 0, w, h, 0.1, white)
        for (const s of both) k.box(s * 0.235, sill + h / 2, 0.052, 0.37, h - 0.18, 0.02, 'glass:#2c3338')
        k.box(0, sill - 0.02, 0.05, w + 0.14, 0.07, 0.2, white)
        k.tri([-w / 2, sill + h, 0.05], [w / 2, sill + h, 0.05], [0, sill + h + 0.56, 0.05], '#5b4b3f')
        for (const s of both) {
          const t = Math.atan2(0.66, 0.72)
          k.box(s * 0.33, sill + h + 0.29, 0.16, 0.98, 0.12, 0.06, white, 0, 0, -s * t)
          // Lead cheeks die into the slope.
          const run = (h + 0.02) / rise
          const p: Point = [s * (w / 2), sill, -0.02],
            q: Point = [s * (w / 2), sill + h, -0.02],
            r: Point = [s * (w / 2), sill + h, -run]
          if (s > 0) k.tri(p, r, q, lead)
          else k.tri(p, q, r, lead)
          const e = 0.72,
            low = sill + h - 0.09,
            high = sill + h + 0.57
          const u = (v: number) => (y(-1.02) - v) / rise
          pitch(
            k,
            [
              [0, high, 0.2],
              [0, high, u(high)],
              [s * e, low, u(low)],
              [s * e, low, 0.2],
            ],
            north
          )
        }
      })
      // The rear slope stops against a strip of lead behind the hall.
      const flat = 7.08,
        stop = mid - (ridge - 7.3) / rise
      pitch(
        k,
        [
          [b - 0.04, 7.3, stop],
          [a, 7.3, stop],
          [a, ridge, mid],
          [b - 0.04, ridge, mid],
        ],
        court
      )
      k.rod(a, ridge, mid, b, ridge, mid, 0.09, 'slate:#a9744f', 6)
      const roof = (ring: Vec2[], y: number) =>
        pitch(
          k,
          ring.map(([x, z]): Point => [x, y, z]),
          lead
        )
      // The hall joint slants across the end of the taller part.
      const joint: Vec2 = [b, hallN[1] + ((back[1] - hallN[1]) * (b - hallN[0])) / (back[0] - hallN[0])]
      roof([inner, [a, courtS[1]], [a, stop], [b, stop], joint, hallN], flat)
      side(k, [b, stop], [a, stop], (w) => k.box(0, 7.2, -0.02, w, 0.28, 0.04, lead))
      // West gable over the lower roof.
      wall([b, 0], [b, 2 * mid], {
        gable: { x: 0, half: -mid, foot: 6.44, apex: 9.94, shoulder: 0.5 },
        windows: [[frame(-1.2, 1.1, 4.7, 6), { lights: 2 }]],
      })

      // Parapet walls around the lead flat.
      const rim = (p: Vec2, q: Vec2, windows: [Hole, Light][] = []) =>
        wall(p, q, {
          height: flat + 0.22,
          windows,
          paint: (w) => k.box(0, flat + 0.27, -0.12, w + 0.06, 0.12, 0.4, coping),
        })
      rim([b, 2 * mid], joint, [[frame(0.9, 1.1, 4.5, 5.66), { lights: 2 }]])
      rim(joint, hallN)
      rim(hallN, inner)
      rim(inner, [a, courtS[1]], [[frame(-0.1, 0.38, 5.16, 5.98), { lights: 1 }]])
      // Single-storey end beside the entry to No 37.
      const low = 3.14
      wall([b, 0], [end, 0], {
        height: low,
        foot: true,
        windows: [[frame(-1.18, 0.98, 1.58, 2.36), { lights: 2 }]],
        paint: (w) => k.box(0, low + 0.05, -0.1, w + 0.06, 0.13, 0.4, coping),
      })
      for (const [p, q] of [
        [[end, 0], west],
        [west, back],
      ] as [Vec2, Vec2][])
        wall(p, q, {
          height: low,
          paint: (w) => k.box(0, low + 0.05, -0.1, w + 0.06, 0.13, 0.4, coping),
        })
      roof([[b, -0.1], [end, -0.1], west, [b, west[1]]], low - 0.22)
      roof([[b, west[1]], west, back, joint], low - 0.22)
    }

    // Street and court walls stand on their own ground, outside the shell.
    function yard() {
      if (k.scope === 'building') return
      terrain(k, () => {
        // Carry the flags through the arch to the foot of the closed leaves.
        k.convexGround(
          [
            [gateway - 1.4, -0.78],
            [gateway - 1.4, 0.06],
            [gateway + 1.4, 0.06],
            [gateway + 1.4, -0.78],
          ],
          -0.03,
          'pavement:#cbc5b9'
        )
        const { out, from: near, to: far, w: thick } = westcottGate
        for (const x of [gateway - out, gateway + out]) {
          k.box(x, 0.16, (near + far) / 2, thick, 0.56, far - near, dress)
          k.box(x, 0.46, (near + far) / 2, thick + 0.08, 0.09, far - near + 0.08, weathered)
        }
        // Brick wall and side door closing the gap to 37 Jesus Lane.
        for (const [u, v] of [
          [westcottSide.from, 38.72],
          [39.62, westcottSide.to],
        ]) {
          k.box((u + v) / 2, 0.86, westcottSide.z, v - u, 2.1, westcottSide.d, brick)
        }
        k.box(39.17, 2.03, -0.18, 2, 0.24, 0.3, brick)
        k.box(39.16, 2.2, -0.18, 2.04, 0.1, 0.4, coping)
        k.box(39.17, 0.9, -0.16, 0.92, 2.04, 0.08, plank)
        for (let i = 0; i < 5; i++) k.box(38.85 + i * 0.16, 0.9, -0.112, 0.018, 1.96, 0.02, '#101011')
        k.box(39.17, 0, 0, 0.98, 0.08, 0.36, weathered)
        // Retaining wall between the paved terrace and the lawn.
        const [east, wing] = westcottTerrace.map(local)
        side(k, wing, east, (w) => {
          const n = Math.ceil(w / 5)
          for (let i = 0; i < n; i++) {
            const x = ((i + 0.5) / n - 0.5) * w
            k.box(x, -0.24, 0, w / n + 0.01, 1.2, 0.32, brick)
            k.box(x, 0.4, 0, w / n + 0.01, 0.1, 0.44, coping)
          }
        })
      })
    }
    return true
  },
}

// Close a short gabled roof against the main slope behind the wall.
function dormerRoof(
  k: Kit,
  half: number,
  lip: number,
  crest: number,
  edge: number,
  slope: number,
  tint: string
) {
  const back = (y: number) => Math.min(-0.02, -(y - edge) / slope)
  for (const s of both) {
    pitch(
      k,
      [
        [0, crest, -0.05],
        [0, crest, back(crest)],
        [s * half, lip, back(lip)],
        [s * half, lip, -0.05],
      ],
      tint
    )
    const p: Point = [s * half, edge - 0.3, 0],
      q: Point = [s * half, lip + 0.1, 0],
      r: Point = [s * half, lip + 0.1, back(lip + 0.1)]
    const uv = (v: Point): Vec2 => [v[2], v[1]]
    const face = (s > 0 ? [p, r, q] : [p, q, r]) as [Point, Point, Point]
    k.tri(...face, brick, face.map(uv))
  }
}

// Outside stair to the first floor, over an arched way into the range.
function landing(k: Kit, left: number, base: number) {
  const { w, out, top, steps, run } = westcottStair
  k.at(left + w / 2, 0, 0, 0, () => {
    k.box(0, top - 0.05, out / 2, w + 0.06, 0.14, out + 0.06, 'portland:#c9c0ae')
    for (const s of both) pier(k, s * (w / 2 - 0.12), out / 2, 0.24, out, base, 1)
    // Segmental stone arch under a brick spandrel.
    const span = w / 2 - 0.24,
      n = 6
    for (let i = 0; i < n; i++) {
      const at = (t: number): Vec2 => [
        (span * Math.sin((t * 2 - 1) * 1.1)) / Math.sin(1.1),
        1 + 0.82 * Math.cos((t * 2 - 1) * 1.45),
      ]
      const [x, y] = at(i / n),
        [u, v] = at((i + 1) / n)
      k.tri([x, y, out], [u, v, out], [u, top - 0.1, out], brick)
      k.tri([x, y, out], [u, top - 0.1, out], [x, top - 0.1, out], brick)
      k.box(
        (x + u) / 2,
        (y + v) / 2 + 0.07,
        out - 0.15,
        Math.hypot(u - x, v - y) + 0.03,
        0.18,
        0.34,
        dress,
        0,
        0,
        Math.atan2(v - y, u - x)
      )
    }
    for (const s of both) pier(k, s * (w / 2 - 0.12), out - 0.12, 0.24, 0.24, 1, 3.04)
    k.box(0, 1.1, 0.04, w - 0.4, 2.24, 0.05, 'matte:#6b2f28')
    k.box(0.42, 1.2, 0.07, 0.36, 0.24, 0.01, '#d9d6cc')
    // Lead canopy on slim posts, iron rail and flight.
    k.box(0, 5.98, out / 2, w + 0.1, 0.09, out + 0.2, lead)
    for (const s of both) k.box(s * (w / 2 - 0.06), 4.5, out - 0.06, 0.08, 2.9, 0.08, iron)
    const rail = (x: number, y: number, u: number, v: number) => {
      k.rod(x, y + 1.02, out - 0.04, u, v + 1.02, out - 0.04, 0.022, iron, 6)
      const count = Math.ceil(Math.hypot(u - x, v - y) / 0.36)
      for (let i = 0; i <= count; i++) {
        const t = i / count
        k.cyl(x + (u - x) * t, y + (v - y) * t + 0.51, out - 0.04, 0.011, 0.011, 1.02, iron, 5)
      }
    }
    rail(-w / 2 + 0.05, top, w / 2 - 0.1, top)
    rail(w / 2 + 0.05, top - 0.05, w / 2 + steps * run, 0.05)
    for (let i = 0; i < steps; i++) {
      const y = top * (1 - (i + 1) / (steps + 0.5))
      const x = w / 2 + (i + 0.5) * run
      pier(k, x, out / 2, run + 0.01, out - 0.06, base, Math.max(base + 0.05, y - 0.06))
      k.box(x + 0.02, y - 0.03, out / 2, run + 0.05, 0.07, out, 'portland:#c9c0ae')
    }
  })
}

// Creeper hides most of the court arch in photographs. Its shape is an estimate.
function backDoor(k: Kit, x: number, base: number) {
  const w = 1.9
  k.box(x, (base + 1.55) / 2, 0.01, w + 0.44, 1.55 - base, 0.08, dress)
  k.box(x, (base + 1.55) / 2, 0.055, w, 1.55 - base, 0.05, plank)
  const n = 8
  for (let i = 0; i < n; i++) {
    const at = (t: number, r: number, h: number): Vec2 => [
      x - r * Math.cos(t * Math.PI),
      1.55 + h * Math.sin(t * Math.PI),
    ]
    const [a, b] = [at(i / n, w / 2, 0.7), at((i + 1) / n, w / 2, 0.7)]
    const [c, d] = [at(i / n, w / 2 + 0.22, 0.94), at((i + 1) / n, w / 2 + 0.22, 0.94)]
    k.tri([x, 1.54, 0.08], [b[0], b[1], 0.08], [a[0], a[1], 0.08], plank)
    k.tri([a[0], a[1], 0.05], [b[0], b[1], 0.05], [d[0], d[1], 0.05], dress)
    k.tri([a[0], a[1], 0.05], [d[0], d[1], 0.05], [c[0], c[1], 0.05], dress)
  }
  for (let i = 0; i < 7; i++)
    k.box(x - 0.78 + i * 0.26, (base + 1.9) / 2, 0.084, 0.018, 1.9 - base, 0.012, '#101011')
}

export default model
