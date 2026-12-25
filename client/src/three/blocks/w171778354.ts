import type { Vec2 } from '../../geo'
import { terrain } from '../kit'
import { coat, flat, panel } from '../regional/homeFinish'
import type { Hole } from '../regional/homeFronts'
import type { Plane } from '../regional/homePlan'
import { alongEdge } from '../regional/homeRoof'
import {
  bay,
  crest,
  door,
  eaves,
  house,
  level,
  opening,
  roof,
  wall,
  window,
  type House,
  type Light,
} from '../regional/perneHouses'
import type { BuildingDetail } from './types'

// A pair of villas in white roughcast, joined into one building. A tiled
// veranda on dark posts runs the whole length of the front below two bays with
// brown joinery. The occupier named on the 2016 board is left out, since
// nothing later confirms it.
// https://www.geograph.org.uk/photo/4942411 (19 February 2016)
// The camera stands about 12 m from the wall, level with a point 18 m along
// it. Bays, posts, porch and openings are placed from that bearing. The ridge,
// both hips and the flat extension come from the 2022 survey. The west side
// and the back are not in any photograph.
const long = 14.3,
  deep = 7.4,
  back = 8.57
const eave = 5.2,
  high = 8.25,
  ridge = 3.7,
  pitch = (high - eave) / ridge
const planes: Plane[] = [
  [0, pitch, eave],
  [0, -pitch, eave + pitch * deep],
  [0.74, 0, eave],
  [-0.9, 0, eave + 0.9 * long],
]
const tiles = 'plain:#51443b',
  cap = '#47392f'
const white = coat('render:#e6e2d6'),
  brown = '#33211b',
  post = '#1f1b1a',
  gutter = '#e9e7e0'
// Veranda: front edge of the tiles, slope and the line of the posts.
const lip = 1.78,
  low = 2.33,
  rise = 0.61,
  line = 1.55
const posts = [1.05, 3.12, 4.7, 6.45, 9, 10.9, 13.5, 14.55]
const annex = { from: -3.9, front: -1, high: 2.72 }

function upperFloor(h: House) {
  const { k } = h
  const base = h.foot([0, 0], [long, 0])
  const small = { w: 1.08, lights: 2, glazing: 'top', frame: brown, deep: 0.08 } as const
  const lights: Light[] = [
    { ...small, x: 1.77, low: 3.7, h: 1.3 },
    { ...small, x: 12.75, low: 3.7, h: 1.3 },
  ]
  const entry: Hole = { kind: 'door', x: 12.62, w: 1.02, low: 0.12, top: 2.2, deep: 0.1, lights: 0 }
  wall(h, [0, 0], [long, 0], planes, white, [...lights.map(opening), entry], base)
  for (const o of lights) window(k, o)
  door(k, entry.x, 0.12, 1.02, 2.08, -0.1, { paint: '#efefec', frame: '#f4f4f1', glass: [0.12, 1.86] })
  k.box(11.62, 1.5, 0.03, 0.17, 0.08, 0.03, '#26211e')
  const splay = 0.38,
    out = 0.55
  for (const [a, b] of [
    [3.6, 6.36],
    [8.16, 10.92],
  ]) {
    const outline: Vec2[] = [
      [a, 0],
      [a + splay, out],
      [b - splay, out],
      [b, 0],
    ]
    bay(
      k,
      outline,
      [
        [0.98, 2.24],
        [3.66, 4.82],
      ],
      {
        base,
        top: 4.98,
        lower: white,
        apron: white,
        head: flat(brown),
        frame: brown,
        lights: 2,
        glazing: 'top',
      }
    )
    // Stepped brown cornice, with the main tiles carried out over it.
    for (const [y, o, d] of [
      [4.92, 0.09, 0.1],
      [5.02, 0.17, 0.1],
    ]) {
      const ring: [number, number][] = [
        [a - o, 0],
        [a + splay - o * 0.6, out + o],
        [b - splay + o * 0.6, out + o],
        [b + o, 0],
      ]
      for (let i = 1; i < ring.length; i++) {
        const [p, q] = [ring[i - 1], ring[i]]
        k.at(p[0], 0, p[1], Math.atan2(p[1] - q[1], q[0] - p[0]), () =>
          panel(k, 0, Math.hypot(q[0] - p[0], q[1] - p[1]), y - d / 2, y + d / 2, 0, flat('#2c1d18'))
        )
      }
      for (let i = 2; i < 4; i++)
        k.tri(
          [ring[0][0], y - d / 2, ring[0][1]],
          [ring[i][0], y - d / 2, ring[i][1]],
          [ring[i - 1][0], y - d / 2, ring[i - 1][1]],
          '#221612'
        )
    }
    // Every slope starts at the edge of the cornice, so the cap closes on it.
    const o = 0.18,
      reach = out + o
    const ring: Vec2[] = [
      [a - o, 0],
      [a + splay - o * 0.6, -reach],
      [b - splay + o * 0.6, -reach],
      [b + o, 0],
    ]
    const slopes = [1.3, 0.27, 1.3].map((tilt, n): Plane => {
      const [p, q] = [ring[n], ring[n + 1]]
      const run = Math.hypot(q[0] - p[0], q[1] - p[1])
      const [nu, nv] = [(p[1] - q[1]) / run, (q[0] - p[0]) / run]
      return [tilt * nu, tilt * nv, 5.075 - tilt * (nu * p[0] + nv * p[1])]
    })
    roof(k, slopes, [...ring, [b + o, 0.35], [a - o, 0.35]], tiles, 4.6)
  }
  for (const [a, b] of [
    [-0.32, 3.36],
    [6.6, 7.92],
    [11.16, long + 0.32],
  ])
    eaves(k, [a, -0.32], [b, -0.32], eave - 0.32 * pitch, 0.32, gutter, gutter)
}

function mainRoof(h: House) {
  const { k } = h
  const o = 0.34
  roof(
    k,
    planes,
    [
      [-o, -o],
      [long + o, -o],
      [long + o, deep + o],
      [-o, deep + o],
    ],
    tiles,
    4.6
  )
  const [a, b] = [(high - eave) / 0.74, long - (high - eave) / 0.9]
  crest(k, [a, high, ridge], [b, high, ridge], cap)
  const drop = eave - o * pitch
  for (const v of [-o, deep + o]) {
    crest(k, [(drop - eave) / 0.74, drop, v], [a, high, ridge], cap, 0.08)
    crest(k, [long - (drop - eave) / 0.9, drop, v], [b, high, ridge], cap, 0.08)
  }
  eaves(k, [long + 0.3, -0.34], [long + 0.3, deep + 0.34], eave - 0.27, 0.3, gutter, gutter)
  eaves(k, [-0.34, deep + 0.34], [-0.34, -0.34], eave - 0.25, 0.34, gutter, gutter)
  eaves(k, [long + 0.3, deep + 0.32], [-0.3, deep + 0.32], eave - 0.26, 0.32, gutter, gutter)
}

// Diagonal lattice hangs between the posts and curls down each of them.
function trellis(h: House, a: number, b: number) {
  const { k } = h
  const y = low - 0.08,
    drop = 0.3
  k.box((a + b) / 2, y - drop, line, b - a, 0.035, 0.04, post)
  const gap = 0.17
  const n = Math.max(2, Math.round((b - a) / gap))
  for (let i = 0; i < n; i++)
    for (const s of [-1, 1])
      k.box(
        a + ((i + 0.5) * (b - a)) / n,
        y - drop / 2,
        line + s * 0.006,
        0.014,
        drop * 1.38,
        0.012,
        post,
        0,
        0,
        s * 0.76
      )
  for (const s of [-1, 1]) {
    const x = s < 0 ? a : b
    for (const [u, v, l, t] of [
      [0.1, 0.52, 0.3, 0.25],
      [0.24, 0.4, 0.3, 0.8],
      [0.4, 0.33, 0.24, 1.3],
    ])
      k.box(x - s * u, y - v, line, 0.05, l, 0.05, post, 0, 0, s * t)
  }
}

function veranda(h: House) {
  const { k } = h
  const slope = rise
  const front: Plane = [0, slope, low + slope * lip]
  const from = annex.from - 0.35,
    to = long + 0.35
  const end: Plane = [slope, 0, low - slope * from],
    other: Plane = [-1.1, 0, low + 1.1 * to]
  // Low part in front of the extension, with a short slope behind its ridge.
  const crown = 3.12,
    behind = -(lip - (crown - low) / slope)
  roof(
    k,
    [front, end, [0, -slope, crown + slope * behind]],
    [
      [from, -lip],
      [0, -lip],
      [0, 0.6],
      [from, 0.6],
    ],
    tiles,
    1.6
  )
  crest(k, [from + (crown - low) / slope, crown, behind], [0, crown, behind], cap, 0.07)
  crest(k, [from, low, -lip], [from + (crown - low) / slope, crown, behind], cap, 0.07)
  roof(
    k,
    [front, other],
    [
      [0, -lip],
      [to, -lip],
      [to, 0],
      [0, 0],
    ],
    tiles,
    1.6
  )
  crest(k, [to, low, -lip], [to - (slope * lip) / 1.1, low + slope * lip, 0], cap, 0.06)
  eaves(k, [from, -lip], [to, -lip], low, 0.12, post, post)
  k.box((from + to) / 2, low - 0.06, (lip + 0.05) / 2, to - from - 0.1, 0.03, lip - 0.1, '#5a5048')
  // Lead along the wall and over the feet of the bays.
  for (const [a, b] of [
    [0, 3.6],
    [6.36, 8.16],
    [10.92, long],
  ])
    k.box((a + b) / 2, low + slope * lip + 0.06, 0.02, b - a, 0.17, 0.05, '#83898f')
  for (const [a, b] of [
    [3.98, 5.98],
    [8.54, 10.54],
  ])
    k.box((a + b) / 2, low + slope * (lip - 0.55) + 0.06, 0.57, b - a + 0.05, 0.15, 0.05, '#83898f')
  for (const x of [annex.from - 0.15, -2.2, -0.4, ...posts]) {
    k.box(x, low / 2 - 0.05, line, 0.13, low, 0.13, post)
  }
  const stops = [3.12, 4.7, 6.45, 9, 10.9, 13.5]
  for (let i = 1; i < stops.length; i++) trellis(h, stops[i - 1] + 0.06, stops[i] - 0.06)

  // White gabled porch with glazed double doors, flush with the posts.
  k.at(2.08, 0, line + 0.06, 0, () => {
    const half = 1.12,
      foot = 2.3,
      up = 1.18
    for (const s of [-1, 1]) {
      const plane: Plane = [(-s * up) / half, 0, foot + up]
      const inner = -0.12,
        outer = 1.75
      roof(
        k,
        [plane],
        s < 0
          ? [
              [-half, inner],
              [0, inner],
              [0, outer],
              [-half, outer],
            ]
          : [
              [0, inner],
              [half, inner],
              [half, outer],
              [0, outer],
            ],
        tiles,
        2
      )
      k.box(
        (s * half) / 2,
        foot + up / 2 - 0.05,
        0.12,
        Math.hypot(half, up),
        0.1,
        0.05,
        post,
        0,
        0,
        -s * Math.atan(up / half)
      )
    }
    crest(k, [0, foot + up, -0.12], [0, foot + up, 1.75], cap, 0.06)
    k.tri([-1, foot, 0.04], [1, foot, 0.04], [0, foot + up - 0.12, 0.04], '#edede9')
    k.box(0, foot - 0.03, 0.03, 2.1, 0.13, 0.1, post)
    for (const s of [-1, 1]) {
      k.box(s * 0.43, 1.13, -0.02, 0.84, 2.1, 0.07, '#f1f1ee')
      k.box(s * 0.43, 1.2, 0, 0.58, 1.75, 0.07, 'glass:#4c5a62')
    }
  })
}

function extension(h: House) {
  const { k } = h
  const { from, front, high: top } = annex
  const lights: Light[] = [-2.45, -0.62].map((x) => ({
    x: x - from,
    low: 0.95,
    w: 1.05,
    h: 1.15,
    lights: 0,
    glazing: 'plain',
    frame: brown,
    deep: 0.07,
  }))
  const flatTop = level(top)
  const end = 12.4
  wall(h, [from, front], [0, front], flatTop, white, lights.map(opening))
  k.at(from, 0, -front, 0, () => lights.forEach((o) => window(k, o)))
  wall(h, [0, end], [from, end], flatTop, white)
  wall(h, [from, end], [from, front], flatTop, white)
  wall(h, [long - 0.6, deep], [long - 0.6, end], flatTop, white)
  wall(h, [long - 0.6, end], [0, end], flatTop, white)
  for (const [a, b, c, d] of [
    [from, 0.02, front, end],
    [0.02, long - 0.6, deep - 0.1, end],
  ])
    k.box((a + b) / 2, top + 0.04, -(c + d) / 2, b - a + 0.16, 0.14, d - c + 0.16, '#6e7072')
}

function sides(h: House) {
  const { k } = h
  const [p, q]: [Vec2, Vec2] = [
    [long, 0],
    [long, deep],
  ]
  const landing: Light = { x: 3.6, low: 3.75, w: 0.8, h: 1.2, lights: 1, glazing: 'top', frame: brown }
  wall(h, p, q, planes, white, [opening(landing)])
  alongEdge(k, p, q, () => window(k, landing))
  wall(h, [0, deep], [0, 0], planes, white)
  const rear: Light[] = [2, 5.4, 8.9, 12.3].map((x) => ({
    x,
    low: 3.7,
    w: 1.3,
    h: 1.15,
    lights: 2,
    glazing: 'top',
    frame: brown,
  }))
  wall(h, [long, deep], [0, deep], planes, white, rear.map(opening))
  alongEdge(k, [long, deep], [0, deep], () => rear.forEach((o) => window(k, o)))
  // The surveyed outline runs on past the two-storey part.
  wall(h, [long, deep], [long, back], level(annex.high), white)
  wall(h, [long, back], [long - 0.6, back], level(annex.high), white)
  k.box(long - 0.3, annex.high, -(deep + back) / 2, 0.7, 0.14, back - deep, '#6e7072')
}

// Tarmac forecourt behind a low buff wall with a red band.
function forecourt(h: House) {
  const { k } = h
  const pave = (x0: number, x1: number, z0: number, z1: number, tint: string) =>
    k.convexGround(
      [
        [x0, z0],
        [x0, z1],
        [x1, z1],
        [x1, z0],
      ],
      0.012,
      tint
    )
  const edge = 7.9
  terrain(k, () => {
    pave(annex.from - 0.4, long + 0.6, 1.92, edge - 0.15, 'asphalt:#7f7c79')
    pave(annex.from - 0.2, long + 0.4, 0, 1.92, 'flags:#b3aa98')
    pave(-3.2, 2.6, edge - 0.15, edge + 0.75, 'asphalt:#7f7c79')
  })
  const buff = coat('gault:#c4a56d').tint,
    coping = '#857a69'
  const pier = (x: number) => {
    k.box(x, 0.58, edge, 0.36, 1.16, 0.36, buff)
    k.box(x, 0.62, edge, 0.37, 0.09, 0.37, coat('brick:#a9603f').tint)
    k.box(x, 1.18, edge, 0.46, 0.08, 0.46, coping)
    k.cyl(x, 1.27, edge, 0.02, 0.3, 0.1, coping, 4, 0, Math.PI / 4)
  }
  const stops = [2.8, 5.8, 8.8, 11.8, 14.8]
  const drop = k.scope === 'building' ? 0 : k.ground(8.8, edge) - k.ground(8.8, 0)
  k.at(0, Math.max(-0.5, Math.min(0.5, drop)), 0, 0, () => {
    for (let i = 0; i < stops.length; i++) {
      pier(stops[i])
      if (!i) continue
      const w = stops[i] - stops[i - 1] - 0.36,
        x = (stops[i] + stops[i - 1]) / 2
      k.box(x, 0.38, edge, w, 0.9, 0.22, buff)
      k.box(x, 0.62, edge, w, 0.075, 0.23, coat('brick:#a9603f').tint)
      k.box(x, 0.86, edge, w, 0.075, 0.27, coping)
    }
    pier(-3.6)
  })
}

const model: BuildingDetail = {
  id: 'w171778354',
  name: 'Veranda villas, Cherry Hinton Road',
  view: [2327.5, 1887.2, 2333.7, 1912.4, 3.2],
  mass: (k, b) => {
    house(k, b, 1, 2, (h) => {
      upperFloor(h)
      mainRoof(h)
      veranda(h)
      extension(h)
      sides(h)
      forecourt(h)
    })
    return true
  },
}

export default model
