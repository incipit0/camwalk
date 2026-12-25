import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { rigid, terrain, type Kit } from '../../kit'
import { brick, stone } from '../burrellsParts'
import type { Place } from '../placePainters'
import { gardenWall, hedge, pave, shrub } from '../placeParts'
import { bench } from '../wychfieldParts'
import { boxes, lowWalls, yews } from './plans/burrells'

// Courts of Burrell's Field, Trinity College, laid out by MacCormac Jamieson Prichard in 1995.
//   Crossing with four clipped yews, 10 November 2011: https://www.geograph.org.uk/photo/3024665
//   The same from the other side, October 2018:
//   https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_Trinity_College_Burrells_Field_axis.jpg
//   Terrace, steps and pool, 4 March 2000: https://www.cambridge2000.com/cambridge2000/html/0003/P3040219.html
//   Front of staircase V, 4 March 2000: https://www.cambridge2000.com/cambridge2000/html/0003/P3040220.html
// The map draws both courts as closed lines, which the standard ribbon leaves hollow.
// Estimated: sizes of the hedges and walls, the bands in the paving, the benches and the shrubs.
const flags = 'flags:#d8ccb4',
  band = 'flags:#c2b59b',
  yew = 'foliage:#4a6440'

/** Straight band of darker paving on the ground. */
function stripe(k: Kit, a: Vec2, b: Vec2, w: number, y: number, finish: string) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [x, z] = [((b[1] - a[1]) / d) * (w / 2), ((b[0] - a[0]) / d) * (w / 2)]
  pave(
    k,
    [
      [a[0] - x, a[1] + z],
      [b[0] - x, b[1] + z],
      [b[0] + x, b[1] - z],
      [a[0] + x, a[1] - z],
    ],
    y,
    finish
  )
}

/** Clipped yew. Its leaves keep their size up to the point. */
function cone(k: Kit, x: number, z: number) {
  const rings: Vec2[] = [
    [-0.05, 1.02],
    [0.25, 1.1],
    [1.5, 0.8],
    [2.7, 0.36],
    [3.3, 0.02],
  ]
  const n = 14
  const at = ([y, r]: Vec2, i: number): [number, number, number] => {
    const t = (i / n) * Math.PI * 2
    return [x + r * Math.sin(t), y, z + r * Math.cos(t)]
  }
  rings.slice(1).forEach((top, j) => {
    const low = rings[j]
    for (let i = 0; i < n; i++) {
      const u = i * 0.48,
        uv: Vec2[] = [
          [u, low[0]],
          [u + 0.48, low[0]],
          [u + 0.48, top[0]],
          [u, top[0]],
        ]
      const [p, q, r, s] = [at(low, i), at(low, i + 1), at(top, i + 1), at(top, i)]
      k.tri(p, q, r, yew, [uv[0], uv[1], uv[2]])
      k.tri(p, r, s, yew, [uv[0], uv[2], uv[3]])
    }
  })
}

const place: Place = {
  // Paved in one piece below.
  ribbon() {},
  *paint(k) {
    for (const [id, y] of [
      ['w166233547', -0.008],
      ['w166233596', -0.012],
    ] as const) {
      pave(k, region.roads.find((f) => f.id === id)!.points.slice(0, -1), y, flags)
      yield
    }
    // Yard of the works department, mapped as a closed line too
    pave(k, region.roads.find((f) => f.id === 'w166233603')!.points.slice(0, -1), -0.014, 'asphalt:#a9a6a0')
    yield
    // Bands mark both axes and a square at the crossing.
    for (const [a, b] of [
      [-690.7, -297.8, -671.8, -314.2],
      [-689.7, -296.6, -670.8, -313],
      [-682.9, -316.7, -671.8, -302.6],
      [-684.1, -315.7, -673, -301.7],
    ].map(([x, z, X, Z]): [Vec2, Vec2] => [
      [x, z],
      [X, Z],
    ]))
      stripe(k, a, b, 0.22, -0.003, band)
    yield
    for (const [i, [x, z]] of yews.entries()) {
      rigid(k, k.ground(x, z), () => cone(k, x, z))
      hedge(k, boxes[i], 0.62, 0.62, '#5f7d40')
      yield
    }
    for (const [, line, height] of lowWalls) gardenWall(k, line, height, brick, stone, 0.3)
    yield
    // Broad steps from the terrace down to the pool
    const edge = (t: number): [Vec2, Vec2] => [
      [-707.8 + 2.1 * t, -272.3 + 0.5 * t],
      [-717.3 + 0.1 * t, -264.2 + 2 * t],
    ]
    pave(k, [...edge(0), ...edge(1).reverse()], -0.012, 'stone:#b9b19b')
    for (let i = 0; i <= 5; i++) {
      stripe(k, ...edge(i / 5), 0.07, -0.004, 'stone:#8f8674')
    }
    yield
    for (const [x, z, yaw] of [
      [-711.8, -287.2, 0.7],
      [-745, -285.5, -1.6],
    ])
      terrain(k, () => k.at(x, 0, z, yaw, () => bench(k)))
    yield
    for (const [x, z, size] of [
      [-673.4, -321.4, 1.3],
      [-671.6, -319.8, 1.1],
      [-675, -322.8, 1],
      [-690.6, -303.8, 1.3],
      [-688.4, -305.6, 1],
      [-693.4, -316, 0.7],
      [-690.6, -318.5, 0.7],
      [-684.6, -323.7, 0.7],
      [-682.2, -325.8, 0.7],
      [-669.8, -306.6, 1.1],
      [-668.5, -309.9, 1.2],
      [-721, -257, 1.2],
      [-702.6, -261.6, 0.8],
      [-698, -267, 0.9],
    ]) {
      shrub(k, x, z, size, ['#4f7038', '#5d7f45', '#6a8247'][Math.round(Math.abs(x)) % 3])
      yield
    }
  },
}
export default place
