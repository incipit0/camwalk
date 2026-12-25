import type { Feature, Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { beam, slope, type Plan } from '../conduitShell'
import { coat } from '../homeFinish'
import { framed, on, step, windows } from '../huntingdonShell'
import type { Place } from '../placePainters'
import { boardFence, hedge, lampColumn, pave, sheet, type P3 } from '../placeParts'
import plan, { houses, lamp, put, rightward } from './plans/spens'

// Four detached houses at the north-east end of Spens Avenue, built 2011 to 2013.
//
// Seen: front, side, rear and frontage in the photographs of the architects and of
// the maker of the windows, both of 2013. Their texts name the finishes: weathered
// buff brick, bronze zinc, dark grey frames, and garages in blue engineering brick
// behind silver birches.
//   https://www.nparchitects.co.uk/portfolios/design-four-detached-family-houses/
//   https://news.velfac.co.uk/commercial/commercial/spens-avenue-cambridge
// Measured: all roofs, the stair turrets and the garages, from the Environment
// Agency 1 m height survey flown on 11 December 2019. The turrets and garages stand
// in front of the outline on the map.
// Estimated: window sizes to about 0.2 m, the wall between garage and porch, the
// width of the drives, and the planting as it is today.
const buff = 'stock:#fff6e6',
  blue = coat('brick:#4e4c4c').tint,
  zinc = 'matte:#624a44',
  seam = 'matte:#503c37',
  frame = '#353b3f',
  soffit = 'matte:#4a3937',
  glass = 'glass:#46505a',
  paving = 'pavers:#b4c8d2',
  timber = '#98835f'

// The house in the frame of its front wall: X from its left end, Z towards the street.
const low: Plan = [0, 4.75, -9.9, 0],
  mid: Plan = [4.75, 7.2, -9.9, 0],
  stair: Plan = [7.2, 9.8, -11.5, 2.2]
const foot = -0.9
/** Slope of the tall roof behind its ridge, down to the terrace. */
const behind: Vec2[] = [
  [-4.75, 9.3],
  [-9.9, 6.85],
  [-11.5, 6.35],
]

/** Upright wall across X, or along Z where it faces left or right. Points are [z, y] there. */
const front = (k: Kit, x: number, X: number, z: number, top: number, finish: string, base = foot) =>
  sheet(
    k,
    [
      [x, base, z],
      [X, base, z],
      [X, top, z],
      [x, top, z],
    ],
    finish
  )
function flank(k: Kit, x: number, out: 1 | -1, base: number, top: Vec2[], finish: string) {
  // From the left as seen from outside. The top runs back from the front.
  const ring = [[top[0][0], base] as Vec2, [top[top.length - 1][0], base] as Vec2, ...[...top].reverse()]
  k.at(x, 0, 0, (out * Math.PI) / 2, () => {
    const turned = ring.map(([z, y]): P3 => [-out * z, y, 0])
    if (out < 0) turned.reverse()
    sheet(k, turned, finish)
  })
}
/** Metal roof between an eave and a ridge, with its standing seams and a fascia. */
function metal(k: Kit, [x, X]: Vec2, [z, y]: Vec2, [Z, Y]: Vec2) {
  slope(
    k,
    [
      [x, y, z],
      [X, y, z],
      [X, Y, Z],
      [x, Y, Z],
    ],
    zinc,
    soffit
  )
  const n = Math.round((X - x) / 0.55)
  for (let i = 0; i <= n; i++) {
    const at = x + 0.015 + ((X - x - 0.03) * i) / n
    beam(k, [at, y + 0.015, z], [at, Y + 0.015, Z], 0.05, 0.03, seam)
  }
  k.box((x + X) / 2, y - 0.05, z + Math.sign(z - Z) * 0.02, X - x, 0.14, 0.05, seam)
}
/** Window of the stairs round the front corner, through both floors. */
function corner(k: Kit) {
  const [, x, , z] = stair
  for (const turn of [0, Math.PI / 2])
    k.at(x, 0, z, turn, () => {
      const at = turn ? 0.42 : -0.42
      k.box(at, 3.4, 0.01, 0.84, 4.3, 0.05, frame)
      for (const [y, h] of [
        [1.32, 1],
        [2.4, 0.95],
        [4.03, 0.7],
        [4.8, 0.65],
      ])
        k.box(at, y + h / 2, 0.03, 0.68, h, 0.03, glass)
    })
}
/** Blue brick garage. Its roof falls from the far side to the drive. */
function garage(k: Kit, [x, X]: Vec2, right: boolean) {
  const [z, Z] = [2.3, 8],
    [l, r] = right ? [2.95, 2.62] : [2.62, 2.95],
    s = right ? 1 : -1,
    door = right ? X : x
  for (const back of [false, true])
    k.at((x + X) / 2, 0, back ? z : Z, back ? Math.PI : 0, () => {
      const half = (X - x) / 2,
        [a, b] = back ? [r, l] : [l, r]
      sheet(
        k,
        [
          [-half, foot, 0],
          [half, foot, 0],
          [half, b, 0],
          [-half, a, 0],
        ],
        blue
      )
      if (!back)
        for (const y of [a + 0.03])
          beam(k, [-half - 0.04, y, 0.02], [half + 0.04, b + 0.03, 0.02], 0.14, 0.1, seam)
    })
  for (const out of [-1, 1] as const)
    flank(
      k,
      out < 0 ? x : X,
      out,
      foot,
      [
        [Z, out < 0 ? l : r],
        [z, out < 0 ? l : r],
      ],
      blue
    )
  sheet(
    k,
    [
      [x, l, Z],
      [X, r, Z],
      [X, r, z],
      [x, l, z],
    ],
    zinc
  )
  k.box(door + s * 0.03, 2.62, (z + Z) / 2, 0.1, 0.14, Z - z, seam)
  // Roller door towards the drive, and a strip of glass to the street.
  k.at(door, 0, 5.9, (s * Math.PI) / 2, () => {
    k.box(0, 1.1, 0.01, 2.9, 2.3, 0.05, frame)
    k.box(0, 1.08, 0.03, 2.76, 2.16, 0.03, '#2b2f32')
    for (let i = 1; i < 5; i++) k.box(0, i * 0.43, 0.047, 2.74, 0.02, 0.01, frame)
  })
  k.at(right ? x + 1.75 : X - 1.75, 0, Z, 0, () => {
    k.box(0, 2.12, 0.01, 2.5, 0.52, 0.05, frame)
    for (const [at, w] of [
      [-0.4, 1.56],
      [0.8, 0.72],
    ])
      k.box(at, 2.12, 0.03, w, 0.4, 0.03, glass)
  })
}

function house(k: Kit, site: Feature, h: (typeof houses)[number]) {
  const right = rightward(h)
  const [[x, z], [X, Z]] = h.front,
    wide = Math.hypot(X - x, Z - z)
  framed(k, [h.front[0], [(X - x) / wide, (Z - z) / wide]], () => {
    // Walls of the low part, the middle and the stairs
    front(k, low[0], low[1], 0, 5.1, buff)
    front(k, mid[0], mid[1], 0, 7.05, buff)
    front(k, stair[0], stair[1], 2.2, 5.75, buff)
    flank(
      k,
      low[0],
      -1,
      foot,
      [
        [0, 5.1],
        [-4.95, 7.6],
        [-9.9, 5.15],
      ],
      buff
    )
    flank(k, stair[1], 1, foot, [[2.2, 5.75], ...behind], buff)
    flank(
      k,
      stair[0],
      -1,
      foot,
      [
        [2.2, 5.75],
        [0, 6.87],
      ],
      buff
    )
    flank(k, mid[0], -1, 4.8, [[0, 7.05], ...behind], buff)
    flank(
      k,
      mid[0],
      -1,
      foot,
      [
        [-9.8, 5.2],
        [-11.5, 5.2],
      ],
      buff
    )
    k.at(0, 0, -9.9, Math.PI, () => front(k, -low[1], -low[0], 0, 5.15, buff))
    k.at(0, 0, -11.5, Math.PI, () => {
      front(k, -stair[1], -mid[0], 0, 5.65, buff)
      front(k, -stair[1] + 0.1, -mid[0] - 0.1, 0, 6.5, 'glass:#8fa5a8', 5.65)
    })
    // Roofs
    metal(k, [-0.1, low[1]], [0.3, 4.95], [-4.95, 7.65])
    metal(k, [-0.1, low[1]], [-10.15, 5.05], [-4.95, 7.65])
    metal(k, [mid[0] - 0.1, mid[1] + 0.04], [0.25, 6.97], [-4.75, 9.36])
    metal(k, [stair[0], stair[1] + 0.1], [2.45, 5.63], [-4.75, 9.32])
    flank(
      k,
      mid[1] + 0.03,
      1,
      6.7,
      [
        [0.2, 6.99],
        [-4.6, 9.28],
      ],
      zinc
    )
    slope(
      k,
      [
        [stair[1] + 0.1, 6.87, -9.9],
        [mid[0] - 0.1, 6.87, -9.9],
        [mid[0] - 0.1, 9.34, -4.75],
        [stair[1] + 0.1, 9.34, -4.75],
      ],
      zinc,
      soffit
    )
    // Top room towards the terrace at the back
    k.box(7.27, 6.8, -8.55, 3.6, 2.5, 2.9, zinc)
    k.box(7.27, 6.65, -10.01, 3.3, 2.1, 0.03, glass)
    k.box(7.27, 5.35, -10.7, 5, 0.12, 1.6, 'flags:#b4b0a6')

    // Porch roof from the left end to the stairs
    metal(k, [-0.1, stair[0]], [2.05, 2.8], [0, 3.5])
    for (const at of right ? [4.95] : [0.05, 4.95]) k.box(at, 1.05, 1.9, 0.13, 3.5, 0.13, frame)

    const style = { frame, sill: '' }
    windows(k, low, 'front', style, [1.05, 3.8, 2.1, 1.15, 2])
    windows(k, low, 'left', style, [-0.38, 3.8, 0.76, 1.15, 1])
    windows(k, mid, 'front', style, [5.95, 3.95, 2, 1.25, 2], [5.95, 6.2, 2, 0.68, 2])
    windows(k, stair, 'right', style, [-7.4, 6.3, 0.5, 1.05, 1])
    k.at(0, 0, 0, 0, () => corner(k))
    if (right) {
      // The garage runs on under the porch as far as the house.
      front(k, h.garage[0], 3.3, 2.28, 2.8, blue)
      flank(
        k,
        3.3,
        1,
        foot,
        [
          [2.3, 2.8],
          [0, 2.8],
        ],
        blue
      )
      k.box(3.33, 1.03, 1.2, 0.05, 2.1, 0.95, frame)
      windows(k, low, 'front', style, [4.02, 1, 1.15, 1.35, 1])
    } else {
      windows(k, low, 'front', style, [1.4, 1, 2.5, 1.35, 3])
      windows(k, low, 'left', style, [-0.38, 1, 0.76, 1.35, 1])
    }
    // Front door with a sheet of glass beside it
    on(k, mid, 'front', 6.15, () => {
      const y = step(k, site)
      k.box(-0.3, y + 1.1, 0.01, 1.75, 2.24, 0.05, frame)
      k.box(-0.84, y + 1.08, 0.03, 0.5, 2.08, 0.03, glass)
      k.box(0, y + 1.06, 0.04, 1, 2.1, 0.04, '#272c30')
      k.box(-0.36, y + 1.1, 0.075, 0.035, 0.9, 0.04, 'metal:#b5b7b6')
      k.box(0, y + 0.16, 0.063, 0.92, 0.2, 0.01, 'metal:#b5b7b6')
      k.box(-0.3, y - 0.1, 0.3, 1.9, 0.2, 0.6, 'stone:#a9a8a4')
    })
    // Rear windows of the living rooms
    windows(k, stair, 'back', style, [7.3, 0.1, 3.9, 2.15, 4], [7.3, 2.95, 3.9, 2.2, 4])
    windows(k, low, 'back', style, [2.4, 0.1, 2.4, 2.1, 3], [2.4, 3.6, 1.8, 1.1, 2])
    garage(k, h.garage, right)
  })
}

/** Hard ground from the end of the road to the garages at the head of it. Its edges are an estimate. */
const head: Vec2[] = [
  [-1232.4, 512.3],
  [-1226, 513.6],
  [-1214.4, 519.4],
  [-1215.2, 523.2],
  [-1219.1, 522.4],
  [-1218.6, 521.6],
  [-1223.4, 520.4],
  [-1234.6, 518.4],
  [-1234.2, 517.2],
  [-1231.6, 516.9],
]

const place: Place = {
  homes: Object.fromEntries(houses.map((h) => [h.id, (k: Kit, site: Feature) => house(k, site, h)])),
  *paint(k) {
    for (const h of houses) {
      const [u, U] = h.drive
      const edge = (v: number): [Vec2, Vec2] => [put(h, u, v), put(h, U, v)]
      const [[a, b], [c, d]] = [edge(-0.1), edge(h.reach)]
      pave(k, [a, b, d, c], -0.034, paving)
      yield
    }
    for (const [name, line, depth, height] of plan.walls) {
      if (name.startsWith('hedge')) hedge(k, line, height, depth)
      else boardFence(k, line, height, timber)
      yield
    }
    lampColumn(k, ...lamp, -0.17, 5.5)
    pave(k, head, -0.026, 'asphalt:#8f8c88')
  },
}
export default place
