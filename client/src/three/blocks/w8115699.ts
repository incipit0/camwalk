import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { plane } from '../regional/conduitShell'
import {
  arc,
  archway,
  band,
  deck,
  downpipe,
  face,
  fronted,
  hipped,
  leaf,
  sash,
  strip,
  wall,
} from '../regional/trumpingtonRowParts'
import { dark, even, light, like, part, ranks } from '../regional/unionRoadParts'
import { panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The Scott Polar Research Institute. Herbert Baker built the block at the street in
// 1933 to 1934, listed at Grade II. The brick block behind it is of 1966 to 1968 and the
// round library tower beside it of 1998.
// https://historicengland.org.uk/listing/the-list/list-entry/1268369
// Seen: the front in https://www.geograph.org.uk/photo/4982798 of 13 June 2016 and
// https://www.cambridge2000.com/cambridge2000/html/0004/P4090678.html of 9 April 2000, the
// west entrance in https://www.geograph.org.uk/photo/8315105 of May 2026.
// Measured: roofs and parts from the Environment Agency 1 m height survey flown on 11
// December 2019. The front was scaled from the photographs between its surveyed ends.
// Estimated: the backs, the windows of the rear block and the glazing of the tower.
const brick = like('gault:#a08c68'),
  brown = like('gault:#a98f6e'),
  stone = 'portland:#e0cfa8',
  white = '#eeebe2',
  course = like('gault:#a3845e'),
  tiles = 'slate:#6d6056'
const cornice = 7,
  rail = 8.15

/** Turned balusters between a plinth and a coping. */
function balustrade(k: Kit, l: number, r: number) {
  band(k, [l, r], [7.22, 7.4], 0.06, stone, 0.22)
  band(k, [l, r], [rail - 0.16, rail], 0.1, stone, 0.26)
  const n = Math.max(1, Math.round((r - l) / 0.36))
  for (const x of even(l, r, n)) k.cyl(x, 7.7, -0.08, 0.055, 0.1, 0.6, stone, 6)
}
const post = (k: Kit, x: number, w = 0.6) =>
  k.box(x, (7.2 + rail) / 2 + 0.02, -0.08, w, rail - 7.2, 0.36, stone)

/** Long and short stones up a corner. */
function quoins(k: Kit, x: number, inward: number) {
  for (let i = 0; i < 14; i++) {
    const w = i % 2 ? 0.42 : 0.72
    panel(k, x + (inward * w) / 2, 0.28 + i * 0.48, 0.016, w, 0.46, stone)
  }
}
const tall = { across: 4, up: 3, frame: white, sill: stone }
const pair = (xs: number[], w = 1.15) =>
  ranks(xs, w, [
    [1.05, 3.45],
    [4.75, 6.65],
  ])

/** Large window under a round head, with a deep stone frame and a carved keystone. */
function arched(k: Kit, x: number) {
  const { hole, draw } = archway(x, 2, 0.95, 3.95, 0.24)
  draw(k, brick, stone, undefined, stone, 0.34)
  const z = -hole.depth
  panel(k, x, 2.45, z, 2, 3, 'glass:#46535c', 0.86, 1)
  for (let i = 1; i < 5; i++) panel(k, x + (i / 5 - 0.5) * 1.9, 2.45, z + 0.03, 0.035, 3, white)
  for (let i = 1; i < 6; i++) panel(k, x, 0.95 + i * 0.5, z + 0.032, 1.9, 0.032, white)
  for (const s of [-1, 1]) band(k, [x + s * 1.17 - 0.17, x + s * 1.17 + 0.17], [0.2, 3.95], 0.02, stone)
  band(k, [x - 1.4, x + 1.4], [0.8, 0.95], 0.1, stone)
  k.box(x, 5.2, 0.08, 0.3, 0.62, 0.2, stone)
  k.ball(x, 5.52, 0.12, 0.17, 0.24, 0.15, stone)
}

function entrance(k: Kit, x: number, step: number) {
  k.box(x, 1.7, -0.02, 1.95, 3.1, 0.2, stone)
  k.box(x, 3.36, 0.12, 2.3, 0.2, 0.42, stone)
  k.box(x, 1.62, 0.085, 1.42, 2.6, 0.02, dark)
  for (const s of [-1, 1]) leaf(k, x + s * 0.33, 0.34, 0.1, 0.62, 2.4, '#4a3427', [0.3, 0.4, 0.3])
  // Bust in a round frame over the door
  const round = (r: number, z: number, finish: string) => {
    const curve = arc(x, 5, r, r, 0, 12)
    const low = arc(x, 5, r, r, 0, 12).map(([u, v]): Vec2 => [u, 10 - v])
    strip(k, low, curve, z, finish)
  }
  round(0.66, 0.02, stone)
  round(0.48, 0.032, '#5d5645')
  k.ball(x, 5.08, 0.06, 0.19, 0.25, 0.14, 'metal:#4b4a41')
  k.box(x, 4.75, 0.06, 0.5, 0.26, 0.12, 'metal:#4b4a41')
  // Three stone steps with a steel rail on both sides
  for (let i = 0; i < 3; i++) {
    const top = 0.32 - i * 0.14
    k.box(
      x,
      (top + step - 0.2) / 2,
      0.5 + i * 0.36,
      3 + i * 0.5,
      top - step + 0.2,
      1 - i * 0.02,
      'portland:#dcd0b6'
    )
  }
  for (const s of [-1, 1]) {
    const u = x + s * 1.35
    k.rod(u, 1.25, 0.25, u, 0.95, 1.6, 0.022, 'metal:#a9adad', 6)
    for (const [z, y] of [
      [0.25, 1.25],
      [1.6, 0.95],
    ])
      k.rod(u, 0, z, u, y, z, 0.02, 'metal:#a9adad', 6)
  }
}

/** Small window with a hipped roof of its own on the main slope. */
function dormer(k: Kit, x: number) {
  k.at(x, 0, -1.15, 0, () => {
    k.box(0, 8.75, -0.9, 1.5, 1.4, 1.8, tiles)
    panel(k, 0, 8.8, 0.012, 1.3, 1.2, white)
    panel(k, 0, 8.8, 0.02, 1.14, 1.04, 'glass:#46535c')
    for (const u of [-0.28, 0, 0.28]) panel(k, u, 8.8, 0.03, 0.04, 1.04, white)
    panel(k, 0, 8.95, 0.032, 1.14, 0.04, white)
    const [l, r, z, y] = [-0.95, 0.95, 0.24, 9.42]
    plane(
      k,
      [
        [l, y, z],
        [r, y, z],
        [0, 10.35, -0.9],
      ],
      tiles
    )
    plane(
      k,
      [
        [r, y, z],
        [r, y, -2],
        [0, 10.35, -2],
        [0, 10.35, -0.9],
      ],
      tiles
    )
    plane(
      k,
      [
        [l, y, -2],
        [l, y, z],
        [0, 10.35, -0.9],
        [0, 10.35, -2],
      ],
      tiles
    )
    k.box(0, y - 0.03, -0.35, 1.86, 0.06, 1.2, white)
  })
}

const model: BuildingDetail = {
  id: 'w8115699',
  name: 'Scott Polar Research Institute',
  view: [588, 603.5, 597, 613.5, 5],
  wall: brick,
  roof: tiles,
  eaves: cornice,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 26) return false
    fronted(k, site, 24, (ring, grade) => {
      const w = ring[25][0],
        deep = 12,
        mid = w / 2
      const front: Vec2 = [0, 0],
        far: Vec2 = [w, 0]
      // The street front
      const side = [2.9, w - 2.9]
      const windows = pair(side, 1.4)
      const lights = [mid - 3.35, mid + 3.35]
      wall(
        k,
        [0, w],
        [-0.6, cornice + 0.2],
        brick,
        [...windows, ...lights.map((x) => archway(x, 2, 0.95, 3.95, 0.24).hole)],
        stone
      )
      for (const o of windows) sash(k, o, tall)
      for (const x of lights) arched(k, x)
      entrance(k, mid, Math.min(0, grade(mid, 1.2)))
      for (const [l, r] of [
        [0, 5.6],
        [w - 5.6, w],
      ])
        band(k, [l, r], [3.95, 4.2], 0.06, stone)
      for (const x of [5.6, w - 5.6]) quoins(k, x, x < mid ? 1 : -1)
      band(k, [5.6, w - 5.6], [7.2, rail], 0.1, stone, 0.26)
      k.sign(mid, 7.68, 0.108, 10.4, 0.52, 'QVAESIVIT ARCANA POLI VIDET DEI', '#dccba4', '#8d7a55', 0, {
        font: 'Georgia, serif',
        weight: 400,
        height: 0.62,
        border: false,
        tracking: 0.12,
      })
      balustrade(k, 0.5, 5.4)
      balustrade(k, w - 5.4, w - 0.5)
      for (const x of [0.2, w - 0.2]) post(k, x)
      for (const [l, r] of [[-0.08, w + 0.08]]) {
        band(k, [l, r], [-0.6, 0.62], 0.07, stone)
        band(k, [l, r], [cornice - 0.12, 7.22], 0.24, stone)
      }
      for (const x of [0, w]) quoins(k, x, x ? -1 : 1)
      // Its two ends, alike
      for (const [p, q, seen] of [
        [far, [w, -deep], 0],
        [[0, -deep], front, 1],
      ] as [Vec2, Vec2, number][])
        face(k, p, q, (d) => {
          const holes = pair([2.2, 5.1, 8.2], 1.1)
          wall(k, [0, d], [-0.6, cornice + 0.2], brick, holes, stone)
          for (const o of holes) sash(k, o, tall)
          band(k, [0, d], [-0.6, 0.62], 0.07, stone)
          band(k, [0, d], [3.95, 4.2], 0.06, stone)
          band(k, [0, d], [cornice - 0.12, 7.22], 0.24, stone)
          quoins(k, seen ? d : 0, seen ? -1 : 1)
          quoins(k, seen ? 0 : d, seen ? 1 : -1)
          balustrade(k, 0.4, d - 0.4)
          for (const x of [0.2, d - 0.2]) post(k, x)
          downpipe(k, seen ? 0.95 : d - 0.95, [0, 6.8])
          downpipe(k, seen ? 6.7 : d - 6.7, [0, 6.8])
        })
      face(k, [w, -deep], [0, -deep], (d) => wall(k, [0, d], [-0.6, rail], brick))
      deck(k, [front, [0, -deep], [w, -deep], far], 7.2, 'metal:#8c9092')
      const [l, r, a, b] = [0.75, w - 0.75, -0.75, 0.75 - deep]
      hipped(
        k,
        [
          [l, b],
          [l, a],
          [r, a],
          [r, b],
        ],
        [
          [l + 4.4, -deep / 2],
          [r - 4.4, -deep / 2],
        ],
        [7.25, 11.4],
        tiles
      )
      for (const x of even(2.6, w - 2.6, 4)) dormer(k, x)
      for (const [x, z, yaw] of [
        [w, -deep / 2, Math.PI / 2],
        [0, -deep / 2, -Math.PI / 2],
      ])
        k.at(x, 0, z, yaw, () => [-1.6, 1.6].forEach((u) => dormer(k, u)))
      k.box(w - 6.5, 11.3, -deep / 2, 1.5, 1.5, 0.8, brick)

      // The link behind it with the way in from the west
      const link = 23
      part(k, {
        at: [1.4, 13.2, deep, link],
        top: 10.5,
        wall: 'metal:#d6d2bf',
        roof: 'matte:#777a79',
        coping: 'metal:#d8d5c6',
        front: false,
        back: false,
        right: (n) => ({ holes: ranks(even(0.3, n - 0.3, 5), 1.9, [[7.9, 9.9]], 0.06), look: { across: 1 } }),
        left: (n) => ({
          holes: ranks(even(0.6, n - 0.6, 3), 2.4, [
            [1, 3.2],
            [4.6, 6.8],
            [8, 9.8],
          ]),
        }),
      })
      face(k, [17.1, -deep], [17.1, -link], (n) => {
        wall(k, [0, n], [-0.7, 3.5], '#ddd6bd')
        // Doors at the head of the steps, in clear glass
        k.box(8.1, 1.62, 0.02, 2.9, 3.1, 0.08, dark)
        panel(k, 8.1, 1.62, 0.07, 2.7, 2.9, 'glass:#56636a')
        for (const x of [7.2, 8.1, 9]) panel(k, x, 1.62, 0.08, 0.06, 2.9, dark)
        panel(k, 8.1, 2.5, 0.082, 2.7, 0.07, dark)
        for (const x of [0.2, 3.3, 6.4, 9.8]) k.box(x, 1.4, 0.06, 0.28, 4.2, 0.22, 'aggregate:#c9c2ae')
        k.box(n / 2, 3.72, 0.1, n, 0.62, 0.4, 'aggregate:#cdc7b4')
        k.sign(5.1, 3.72, 0.31, 7.4, 0.36, 'SCOTT POLAR RESEARCH INSTITUTE', '#cdc7b4', '#4b4d4d', 0, {
          border: false,
          weight: 500,
          tracking: 0.08,
        })
        // Two large frames of three by three lights
        wall(k, [0, n], [4, 7.5], 'metal:#dedac8')
        for (const x of [n * 0.27, n * 0.75])
          light(
            k,
            { x, w: n * 0.44, sill: 4.4, head: 6.7, depth: -0.03 },
            { across: 3, bars: [0.34, 0.68], frame: 'metal:#dedac8', glass: 'glass:#3b4346' }
          )
        k.box(n / 2, 7.5, 0, n, 0.14, 0.3, 'metal:#dedac8')
      })
      deck(
        k,
        [
          [13.2, -deep],
          [13.2, -link],
          [17.1, -link],
          [17.1, -deep],
        ],
        7.45,
        'metal:#a5a9a8'
      )

      // Rear block of brown brick
      const plain = { across: 1, bars: [0.3], frame: '#5c5f5d', glass: 'glass:#3f494f' }
      const small = [
        [1.1, 2.6],
        [4.4, 6],
        [7.8, 9.4],
      ] as Vec2[]
      part(k, {
        at: [-8.1, 25.3, 22.9, 35.2],
        foot: -1.4,
        top: 10.9,
        wall: brown,
        coping: 'metal:#b9b3a2',
        front: (n) => ({
          holes: ranks([26.8, 31], 0.75, small),
          look: plain,
          more: () => downpipe(k, n - 5, [0, 10.4]),
        }),
        right: (n) => ({
          holes: ranks(even(1.4, n - 1.4, 3), 2.6, [
            [0.9, 3.4],
            [4.3, 6.6],
            [7.5, 9.8],
          ]),
          look: { ...plain, across: 2 },
        }),
        back: (n) => ({ holes: ranks(even(1.2, n - 1.2, 9), 1.8, small), look: { ...plain, across: 2 } }),
        left: (n) => ({ holes: ranks(even(1.2, n - 1.2, 3), 1.8, small), look: { ...plain, across: 2 } }),
      })

      // Library tower: a drum in bands of two bricks with one tall curved window
      const [cx, cz, r0, high] = [-2.9, -17.6, 4.25, 10.9]
      const n = 24
      const at = (i: number, y: number, out = 0): [number, number, number] => {
        const t = (i / n) * 2 * Math.PI
        return [cx + (r0 + out) * Math.sin(t), y, cz + (r0 + out) * Math.cos(t)]
      }
      const lift = 0.78,
        run = (2 * Math.PI * r0) / n
      for (let i = 0; i < n; i++) {
        const glazed = i === 21 || i === 22 || i === 23 || i === 0
        for (let j = -1; j < 14; j++) {
          const [low, top] = [j * lift, Math.min(high, (j + 1) * lift)]
          const finish = glazed && j > 1 && j < 12 ? 'glass:#4a5961' : j % 2 ? course : 'portland:#d6c6a2'
          const uv: Vec2[] = [
            [i * run, low],
            [(i + 1) * run, low],
            [(i + 1) * run, top],
            [i * run, top],
          ]
          const [a, b, c, d] = [at(i, low), at(i + 1, low), at(i + 1, top), at(i, top)]
          k.tri(a, b, c, finish, [uv[0], uv[1], uv[2]])
          k.tri(a, c, d, finish, [uv[0], uv[2], uv[3]])
        }
        const [p, q] = [at(i, high, 0.25), at(i + 1, high, 0.25)]
        k.rod(...p, ...q, 0.11, 'metal:#a4a8a8', 6)
        k.tri([cx, high + 0.7, cz], p, q, 'metal:#a4a8a8')
      }
      for (const i of [21, 22, 23, 24, 25])
        k.rod(...at(i, 2 * lift, 0.03), ...at(i, 12 * lift, 0.03), 0.03, white, 4)
      for (const y of [4.7, 7.8])
        for (const i of [21, 22, 23, 24]) k.rod(...at(i, y, 0.03), ...at(i + 1, y, 0.03), 0.03, white, 4)
      // Glazed neck between the tower and the link
      part(k, {
        at: [0.6, 1.5, 15.6, 19.4],
        top: 9.6,
        wall: 'glass:#5b6b72',
        roof: 'metal:#a4a8a8',
        right: false,
        left: false,
      })
    })
    return true
  },
}
export default model
