import { rng } from '../../../art/pixel'
import type { Feature, Vec2 } from '../../../geo'
import { absolute, rigid, terrain, type Kit } from '../../kit'
import { clump, leafCard } from '../../plants'
import { bench } from '../girtonGarden'
import { hipped, leafDrift, on, pane, pierced, sash, type Hole, type Rect } from '../groveParts'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, hedge, pave, sheet, shrub, type P3 } from '../placeParts'
import { strip } from '../ruralParts'
import plan, {
  balustrade,
  beds,
  beech,
  benches,
  boards,
  boundary,
  box,
  cars,
  dial,
  iron,
  lamps,
  mesh,
  park,
  pierced as screens,
  pyramid,
  seats,
  shed,
  tables,
  villa,
  yew,
} from './plans/groveGardens'

// Grounds of The Grove and Wilson Court, Fitzwilliam College, with the garden
// house and the car park beside them.
// Gravel, yew, box and iron fence by the villa, verandah lawn, palms and tables:
// photographs by Chris, 6 August 2023, geograph.org.uk/photo/7565757, 7565767,
// 7565770 and 7565777. Parterre, sundial and red brick of the garden house:
// 7565813, same day. Its painted sundial and greenhouse: 3694817, 2013.
// Court paving, white benches, pyramid and pierced walls: photographs of the new
// building, about 1994, https://vhh.co.uk/project/wilson-court-fitzwilliam-college/
// Trees and roof levels: Environment Agency 1 m lidar.
// Estimated: positions of the benches, lamps and planting, rear and side windows
// of the garden house, bays and cars.

const gravel = 'aggregate:#c9ae89',
  edging = 'stone:#cbc0ab',
  slabs = 'flags:#e2dccf',
  soil = 'aggregate:#76604d',
  tar = 'asphalt:#c6c1b7',
  concrete = '#efede5',
  iron_ = 'metal:#2c2f30'

const court: Vec2[] = [
  [-788.2, -1148.6],
  [-795.4, -1152.8],
  [-795.3, -1153],
  [-791.7, -1159.35],
  [-793.9, -1160.5],
  [-797.3, -1154.3],
  [-799.1, -1153.8],
  [-803, -1152.8],
  [-804.2, -1150.6],
  [-802.6, -1146.5],
  [-803.7, -1144.5],
  [-795.7, -1140.2],
  [-795.8, -1140.8],
  [-792.7, -1141.1],
  [-792.6, -1140.5],
]

/** Gravel between the bow of the villa and the path round it. */
const sweep: Vec2[] = [
  ...[
    [17.85, 0.3],
    [17.85, -5.4],
    [19.7, -5.95],
    [20.9, -8.3],
    [19.7, -10.8],
    [17.85, -11.3],
    [17.9, -16.7],
    [15.7, -18.9],
    [16.4, -20.3],
  ].map(([u, v]) => villa(u, v)),
  [-788.4, -1204.1],
  [-789.2, -1206.8],
  [-787.3, -1211.6],
  [-784.9, -1215.9],
  [-781.1, -1219],
  [-775, -1221.6],
]

const onSweep = (x: number, z: number) =>
  sweep.filter(([px, pz], i) => {
    const [qx, qz] = sweep[(i + sweep.length - 1) % sweep.length]
    return pz > z !== qz > z && x < ((qx - px) * (z - pz)) / (qz - pz) + px
  }).length %
    2 ===
  1

/** Fan palm with a short trunk. */
function palm(k: Kit, u: number, v: number, seed: number) {
  const [x, z] = villa(u, v)
  absolute(k, () => {
    const y = k.ground(x, z)
    k.cyl(x, y + 0.35, z, 0.13, 0.17, 0.8, 'matte:#6b5a42', 7)
    for (let i = 0; i < 34; i++) {
      const a = seed + i * 2.4,
        lift = 1.25 - (i / 34) * 1.6,
        [c, s] = [Math.cos(a), Math.sin(a)],
        r = 0.95 * Math.cos(lift * 0.8),
        tip: P3 = [x + c * r, y + 0.85 + lift * 0.75, z + s * r]
      // Each leaf is a pleated fan of five blades.
      for (let j = -2; j < 3; j++) {
        const b = a + j * 0.42,
          e: P3 = [
            tip[0] + 0.55 * Math.cos(b),
            tip[1] - 0.12 - 0.05 * Math.abs(j),
            tip[2] + 0.55 * Math.sin(b),
          ],
          w: P3 = [-Math.sin(b) * 0.12, 0, Math.cos(b) * 0.12]
        k.tri(
          tip,
          [e[0] - w[0], e[1], e[2] - w[2]],
          [e[0] + w[0], e[1], e[2] + w[2]],
          j ? 'matte:#5f7a42' : 'matte:#6c8850'
        )
      }
      k.tri(
        [x, y + 0.7, z],
        [tip[0] - s * 0.02, tip[1], tip[2] + c * 0.02],
        [tip[0] + s * 0.02, tip[1], tip[2] - c * 0.02],
        'matte:#68803f'
      )
    }
  })
}

/** Low bedding plants scattered over a rectangle of the given frame. */
function bedding(k: Kit, at: (u: number, v: number) => Vec2, [l, b, r, f]: Rect, n: number, bloom: string) {
  const rand = rng(Math.round(l * 100 + b * 10 + 9000))
  absolute(k, () => {
    for (let i = 0; i < n; i++) {
      const [x, z] = at(l + rand() * (r - l), b + rand() * (f - b)),
        y = k.ground(x, z),
        turn = rand(6)
      for (let j = 0; j < 4; j++) {
        const a = turn + j * 1.6,
          [c, s] = [Math.cos(a), Math.sin(a)],
          size = j < 2 ? 0.34 : 0.24
        leafCard(
          k,
          (u, v) => [
            x + c * v * 0.18 - s * u * 0.12,
            y + (j < 2 ? 0 : 0.14) + v * size,
            z + s * v * 0.18 + c * u * 0.12,
          ],
          j < 2 ? '#8fb06a' : bloom,
          [0.75, 1.05]
        )
      }
    }
  })
}

function parterre(k: Kit) {
  for (const [i, [u, v]] of beds.entries()) {
    const ring = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([s, t]) => shed(u + s, v + t))
    pave(k, ring, -0.02, soil)
    hedge(k, [...ring, ring[0]], 0.45, 0.36, '#a9d169')
    bedding(k, shed, [u - 0.7, v - 0.7, u + 0.7, v + 0.7], 26, i === 1 ? '#f4f1e2' : '#e0332f')
  }
  pave(k, [shed(-7, -12.6), shed(-0.05, -12.6), shed(-0.05, -5.9), shed(-7, -5.9)], -0.036, 'aggregate:#b3a288')
  const [x, z] = dial
  rigid(k, k.ground(x, z), () => {
    const stone = 'stone:#ece4d4'
    k.box(x, 0.06, z, 0.46, 0.16, 0.46, stone, 0, -0.488)
    k.cyl(x, 0.24, z, 0.11, 0.2, 0.22, stone, 10)
    k.cyl(x, 0.5, z, 0.2, 0.12, 0.34, stone, 10)
    k.cyl(x, 0.8, z, 0.11, 0.2, 0.3, stone, 10)
    k.cyl(x, 1, z, 0.27, 0.15, 0.12, stone, 14)
    k.cyl(x, 1.075, z, 0.16, 0.16, 0.02, 'metal:#5d7466', 12)
  })
}

/** Garden house of brick with a slated upper storey set inside a lower roof. */
function gardenHouse(k: Kit, site: Feature) {
  if (site.points.length !== 8) return
  const red = 'brick:#f7ead8',
    buff = 'stock:#f0e6cb',
    slate = 'slate:#8f9193',
    timber = 'matte:#4b3a2d',
    gutter = 'metal:#26282a',
    foot = -0.4,
    low = 3.86,
    eaves = 5
  const small = (x: number, y = 1.5): Hole => ({ x, y, w: 0.85, h: 1.05, deep: 0.1 })
  const wall = (
    a: Vec2,
    b: Vec2,
    from: number,
    top: number,
    finish: string,
    list: Hole[] = [],
    doors: Hole[] = []
  ) =>
    on(k, a, b, (w) => {
      pierced(k, [0, w], [from, top], finish, [...list, ...doors])
      for (const { x, y, w, h } of list) {
        sash(k, x, y, w, h, -0.1, { cols: 3, rows: 4, frame: 0.055 })
        k.box(x, y - 0.05, 0.02, w + 0.2, 0.1, 0.12, finish)
        for (let i = 0; i < 5; i++)
          k.box(x + (i - 2) * 0.2, y + h + 0.11, 0.004, 0.17, 0.22, 0.02, 'brick:#fff0dc', 0, 0, (2 - i) * 0.05)
      }
      for (const { x, y, w, h } of doors) {
        k.box(x, y + h / 2, -0.11, w, h, 0.05, '#3e5a4e')
        k.box(x, y - 0.04, 0.12, w + 0.2, 0.12, 0.4, 'stone:#bdb5a6')
      }
    })
  k.at(-753.2, 0, -1181.2, -0.4877, () => {
    const [l, b, r, f] = [-0.1, -9, 13.05, -3.02],
      upper: Rect = [1.05, -7.9, 12, f]
    // Lower storey: north-west, rear and south-east, then the sunny side.
    wall([l, b], [l, f], foot, low, red, [small(2.35), small(3.85)])
    wall([r, b], [l, b], foot, low, red, [small(1.7), small(11.7)])
    wall([r, f], [r, b], foot, low, red, [small(4.3)], [{ x: 1.7, y: 0.08, w: 1, h: 2.1, deep: 0.12 }])
    wall([l, f], [r, f], foot, low, buff)
    wall([upper[0], f], [upper[2], f], low, eaves, buff)
    wall([upper[0], upper[1]], [upper[0], f], low, eaves, red)
    wall([upper[2], f], [upper[2], upper[1]], low, eaves, red, [
      { x: 2.4, y: 4.15, w: 0.8, h: 0.65, deep: 0.1 },
    ])
    wall([upper[2], upper[1]], [upper[0], upper[1]], low, eaves, red)
    k.box(l + 0.2, 0.7, b + 0.02, 0.42, 1.5, 0.1, 'stone:#c5b9a2')

    // The lower roof runs round three sides of the upper storey.
    const o = 0.32,
      [y, Y] = [low - 0.05, 4.4]
    const out: P3[] = [
        [l - o, y, f + 0.05],
        [l - o, y, b - o],
        [r + o, y, b - o],
        [r + o, y, f + 0.05],
      ],
      inner: P3[] = [
        [upper[0], Y, f + 0.05],
        [upper[0], Y, upper[1]],
        [upper[2], Y, upper[1]],
        [upper[2], Y, f + 0.05],
      ]
    for (let i = 0; i < 3; i++) {
      sheet(k, [out[i + 1], out[i], inner[i], inner[i + 1]], slate)
      on(k, [out[i + 1][0], out[i + 1][2]], [out[i][0], out[i][2]], (w) => {
        k.box(w / 2, y - 0.04, 0.04, w + 0.1, 0.12, 0.1, gutter)
        k.box(w / 2, y - 0.12, -o / 2, w, 0.03, o, '#5b5a57')
      })
    }
    for (const [x, u] of [
      [l - o, upper[0]],
      [upper[2], r + o],
    ])
      on(k, [x, f], [u, f], (w) =>
        sheet(
          k,
          x < 0
            ? [
                [0, y - 0.1, 0],
                [w, y - 0.1, 0],
                [w, Y, 0],
              ]
            : [
                [0, y - 0.1, 0],
                [w, y - 0.1, 0],
                [0, Y, 0],
              ],
          buff
        )
      )
    hipped(k, upper, [eaves, 6.56], slate, { over: 0.42, trim: '#4d4b48', gutter })
    k.box(9.4, 6.5, -5.4, 0.9, 1.5, 0.6, red)

    // Low range at the back.
    wall([9.91, -10.35], [2.61, -10.44], foot, 2.5, red, [small(1.8, 1.05), small(5.4, 1.05)])
    for (const [u, side] of [
      [9.91, 1],
      [2.61, -1],
    ])
      on(k, side > 0 ? [u, b] : [u, -10.4], side > 0 ? [u, -10.4] : [u, b], (w) =>
        sheet(
          k,
          [
            [0, foot, 0],
            [w, foot, 0],
            [w, side > 0 ? 2.5 : 3.3, 0],
            [0, side > 0 ? 3.3 : 2.5, 0],
          ],
          red
        )
      )
    sheet(
      k,
      [
        [10.1, 2.42, -10.65],
        [2.4, 2.42, -10.65],
        [2.4, 3.3, b],
        [10.1, 3.3, b],
      ],
      slate
    )

    // Painted sundial with its gnomon, over the greenhouse.
    const blue = '#1d49b4',
      [cu, sill] = [6.5, 2.85]
    k.at(cu, sill, f, 0, () => {
      k.box(0, 0.95, 0.03, 1.5, 1.9, 0.06, blue)
      k.box(0, 1.69, 0.065, 1.5, 0.42, 0.012, '#f3f1ea')
      k.box(0, 0.85, 0.065, 1.06, 1.22, 0.012, '#f3f1ea')
      k.box(0, 1.66, 0.08, 0.5, 0.18, 0.012, blue)
      for (const s of [-1, 1]) k.box(s * 0.45, 1.7, 0.08, 0.5, 0.18, 0.012, blue, 0, 0, -s * 0.16)
      for (let i = -5; i <= 5; i++) {
        const a = i * 0.24,
          h = Math.min(1.1 / Math.cos(a), 0.5 / Math.max(0.01, Math.abs(Math.sin(a))))
        k.box((Math.sin(a) * h) / 2, 1.38 - (Math.cos(a) * h) / 2, 0.076, 0.012, h, 0.006, '#3a4a78', 0, 0, a)
      }
      for (let i = -4; i <= 4; i++) {
        const a = i * 0.36
        k.box(Math.sin(a) * 0.17, 1.4 - Math.cos(a) * 0.17, 0.084, 0.05, 0.24, 0.006, '#8c6b35', 0, 0, a)
      }
      k.sign(0, 0.12, 0.066, 1.02, 0.15, 'X XI XII I II', 'transparent', '#e9d9a4', 0, {
        border: false,
        height: 0.85,
      })
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) k.box(s * 0.64, 0.42 + i * 0.27, 0.066, 0.13, 0.12, 0.012, '#c9b069')
      k.rod(0, 1.42, 0.06, 0, 0.95, 0.42, 0.012, gutter, 5)
      k.rod(0, 0.9, 0.06, 0, 0.95, 0.42, 0.01, gutter, 5)
    })

    // Lean-to greenhouse in dark timber, with a gabled porch in its middle.
    const [gl, gr, face, head, top] = [0.5, 12.5, -0.75, 1.75, 2.5]
    const light = 'plateGlass:#9fb3b0'
    k.box((gl + gr) / 2, 0.1, face, gr - gl, 1, 0.18, buff)
    pane(k, gl, gr, 0.6, head, face, light)
    sheet(
      k,
      [
        [gl, head, face],
        [gr, head, face],
        [gr, top, f],
        [gl, top, f],
      ],
      light
    )
    for (const [u, side] of [
      [gl, -1],
      [gr, 1],
    ])
      on(k, side > 0 ? [u, face] : [u, f], side > 0 ? [u, f] : [u, face], (w) => {
        sheet(
          k,
          [
            [0, 0.6, 0],
            [w, 0.6, 0],
            [w, side > 0 ? top : head, 0],
            [0, side > 0 ? head : top, 0],
          ],
          light
        )
        pane(k, 0, w, foot, 0.6, 0, buff)
      })
    const run = Math.hypot(top - head, f - face),
      pitch = Math.atan2(top - head, face - f)
    for (let i = 0; i <= 16; i++) {
      const u = gl + ((gr - gl) * i) / 16
      k.box(u, (0.6 + head) / 2, face, 0.05, head - 0.6, 0.07, timber)
      k.box(u, (head + top) / 2 + 0.02, (face + f) / 2, 0.045, 0.06, run, timber, pitch)
    }
    for (const [y, z] of [
      [0.63, face],
      [head, face],
      [top, f + 0.05],
    ])
      k.box((gl + gr) / 2, y, z, gr - gl + 0.06, 0.09, 0.1, timber)
    // Staging and plants fill the inside.
    k.box((gl + gr) / 2, 0.75, -2.3, gr - gl - 0.6, 0.06, 1, 'matte:#8a7558')
    for (let i = 0; i < 9; i++) {
      const [x, z] = [1.2 + i * 1.3, -2.3 + (i % 2) * 0.2]
      k.cyl(x, 0.92, z, 0.15, 0.11, 0.28, '#a8674a', 8)
      k.ball(x, 1.2, z, 0.24, 0.2 + (i % 3) * 0.05, 0.24, ['#6f8a4a', '#87975a', '#5c7a44'][i % 3])
    }
    const wide = 1.15,
      peak = 2.75,
      out_ = -0.02
    for (const s of [-1, 1]) {
      const slope = Math.atan2(peak - 1.85, wide)
      k.box(
        cu + (s * wide) / 2,
        (peak + 1.85) / 2,
        out_,
        Math.hypot(wide, peak - 1.85) + 0.2,
        0.14,
        0.07,
        timber,
        0,
        0,
        -s * slope
      )
      k.box(cu + s * (wide - 0.12), 0.9, out_, 0.09, 1.9, 0.09, timber)
      const roof: P3[] = [
        [cu + s * wide, 1.85, out_],
        [cu + s * wide, 1.85, -1.1],
        [cu, peak, -2.6],
        [cu, peak, out_],
      ]
      sheet(k, s > 0 ? roof : roof.reverse(), light)
      k.box(cu + s * 0.36, 1, out_, 0.06, 2, 0.05, timber)
    }
    for (const y of [0.95, 1.85]) k.box(cu, y, out_, 2 * wide - 0.2, 0.07, 0.06, timber)
    pane(k, cu - wide + 0.12, cu + wide - 0.12, 0.05, 1.85, out_ - 0.02, light)
    k.box(cu, peak + 0.1, out_ + 0.03, 0.09, 0.62, 0.09, timber)
  })
}

const place: Place = {
  *paint(k) {
    // Wilson Court: one pale floor, a lawn on its open side and white furniture.
    pave(k, court, -0.03, slabs)
    // The paving runs on into the two recessed stair doors.
    for (const [x, z, u, v] of [
      [-801.8, -1143.5, 0.881, 0.474],
      [-789.1, -1147, 0.477, -0.879],
    ])
      terrain(k, () =>
        k.at(x, 0, z, Math.atan2(-v, u), () =>
          k.convexGround(
            [
              [-1.3, -0.35],
              [-1.3, 1.3],
              [1.3, 1.3],
              [1.3, -0.35],
            ],
            -0.028,
            slabs
          )
        )
      )
    pave(
      k,
      [
        [-784.4, -1155.8],
        [-788.2, -1148.6],
        [-795.3, -1152.85],
        [-791.7, -1159.3],
      ],
      -0.044,
      'grass:#87a057'
    )
    pave(
      k,
      [
        [-803.7, -1144.5],
        [-802.6, -1146.5],
        [-804.2, -1150.6],
        [-803, -1152.8],
        [-804.8, -1156.7],
        [-810.7, -1148.3],
      ],
      -0.044,
      'grass:#87a057'
    )
    yield
    for (const [[x, z], yaw] of seats)
      terrain(k, () =>
        k.at(x, 0, z, yaw, () => {
          k.box(0, 0.38, 0, 2.4, 0.14, 0.5, concrete)
          for (const s of [-1, 1]) k.box(s * 1.08, 0.16, 0, 0.24, 0.34, 0.5, concrete)
        })
      )
    terrain(k, () =>
      k.at(pyramid[0], 0, pyramid[1], 1.075, () =>
        k.cyl(0, 0.62, 0, 0.001, 1.02, 1.3, concrete, 4, 0, Math.PI / 4)
      )
    )
    yield
    for (const line of screens)
      along(k, line, 2.3, (w) => {
        const brick = 'stock:#e2c6b2'
        k.box(0, 0.06, 0, w + 0.01, 0.44, 0.22, brick)
        k.box(0, 0.7, 0, w + 0.01, 0.2, 0.24, 'stock:#a99a90')
        k.box(-w / 4 - 0.02, 0.44, 0, w / 2 - 0.04, 0.34, 0.22, brick)
        for (let i = 1; i < 5; i++) k.box((i * w) / 10 - 0.02, 0.44, 0, 0.1, 0.34, 0.22, brick)
      })
    yield
    for (const [x, z] of lamps)
      terrain(k, () => {
        k.cyl(x, 1.7, z, 0.035, 0.05, 3.5, iron_, 8)
        k.cyl(x, 3.52, z, 0.06, 0.38, 0.12, iron_, 14)
        k.cyl(x, 3.44, z, 0.14, 0.14, 0.05, '#eee9d6', 10)
      })
    yield

    // Gravel runs up to the walls on the bow side, and beds line the other fronts.
    pave(k, sweep, -0.034, gravel)
    yield
    const bed = (flat: number[], finish = soil, y = -0.03) =>
      pave(
        k,
        Array.from({ length: flat.length / 2 }, (_, i) => villa(flat[2 * i], flat[2 * i + 1])),
        y,
        finish
      )
    bed([0.3, 0.05, 9.3, 0.05, 9.3, 1.6, 0.3, 1.6])
    bed([12.3, 0.05, 17.6, 0.05, 17.6, 1.6, 12.3, 1.6])
    bed([9.3, 0.05, 12.3, 0.05, 12.3, 4.2, 9.3, 4.2], gravel, -0.034)
    bed([-2.2, -17.1, 3.6, -17.1, 5.4, -18.9, 9.6, -18.9, 9.6, -19.4, -2.2, -18.4])
    bed(
      [-8.6, -10.7, -0.2, -10.7, -0.2, -13, -2.2, -14, -2.2, -16.8, -4, -16.8, -4, -8, -8.6, -8]
        .slice(0, 4)
        .concat([-0.2, -8, -8.6, -8]),
      'flags:#cbc4b5'
    )
    pave(
      k,
      [
        [-763.4, -1187.5],
        [-770.3, -1192.2],
        [-766.2, -1197],
        [-760.6, -1191.8],
      ],
      -0.034,
      soil
    )
    yield
    for (const line of box) hedge(k, line, 0.5, 0.42, '#9cc46c')
    hedge(k, yew, 3, 2.2, '#9dbd80')
    yield
    hedge(k, boundary, 1.7, 0.9, '#a3b878')
    yield
    parterre(k)
    yield
    // A blue-green gate beside the house, then plain boards.
    for (const [i, line] of boards.entries())
      along(k, line, 0.15, (w, j) =>
        k.box(
          0,
          0.9 + (j % 3) * 0.008,
          0,
          w - 0.012,
          1.84,
          0.04,
          (i ? ['matte:#a0957d', 'matte:#968b75'] : ['matte:#5b7b78', 'matte:#547370'])[j % 2]
        )
      )
    yield
    for (const line of iron)
      along(k, line, 5, (w) => {
        for (const y of [0.15, 1]) k.box(0, y, 0, w, 0.035, 0.03, iron_)
        for (let i = 0; i <= Math.round(w / 0.13); i++)
          k.box(i * 0.13 - w / 2, 0.55, 0, 0.018, 1.1, 0.018, iron_)
        for (const s of [-1, 1]) k.box((s * w) / 2, 0.6, 0, 0.05, 1.3, 0.05, iron_)
      })
    along(k, balustrade, 5, (w) => {
      const stone = 'stone:#efe6d2'
      k.box(0, 0.08, 0, w, 0.18, 0.3, stone)
      k.box(0, 0.74, 0, w + 0.06, 0.13, 0.32, stone)
      for (let i = 0; i < 4; i++) k.cyl((i - 1.5) * 0.25, 0.42, 0, 0.055, 0.09, 0.52, stone, 8)
      for (const s of [-1, 1]) k.box((s * w) / 2, 0.4, 0, 0.2, 0.8, 0.28, stone)
    })
    yield

    // Conical shrubs each side of the porch and mixed planting along the walls.
    for (const [u, v, size, tint] of [
      [8.3, 0.85, 1.5, '#48683f'],
      [12.8, 0.85, 1.4, '#48683f'],
      [3.4, 0.9, 0.8, '#6f8a4a'],
      [5.4, 0.8, 0.7, '#81934f'],
      [13.9, 0.8, 0.9, '#6d8a48'],
      [16.4, 0.8, 1.2, '#5f7e44'],
      [2.9, -17.75, 1.15, '#4b7038'],
      [-0.5, -17.7, 0.7, '#6d8a48'],
      [9.9, -19.2, 0.8, '#4b7038'],
      [18.7, -16.4, 1.2, '#6a8748'],
      [18.4, -11.9, 0.9, '#6a8748'],
      [18.5, -4.7, 0.8, '#5f7e44'],
    ] as [number, number, number, string][])
      shrub(k, ...villa(u, v), size, tint)
    yield
    palm(k, 7.3, -19.25, 0.4)
    palm(k, -1.4, -17.75, 1.9)
    bedding(k, villa, [0.1, -18.2, 2.2, -17.2], 20, '#df3b34')
    yield
    for (let i = 0; i < 12; i++) {
      const s = (i % 4) / 3,
        t = (Math.floor(i / 4) + 0.5) / 3
      const [x, z] = [-763.2 - 6.2 * s + 2.4 * t, -1188.4 - 3.8 * s - 3.4 * t]
      if (i % 3 === 1)
        for (let j = 0; j < 3; j++) {
          const [u, v] = [x + 0.3 * Math.cos(i + j * 2.1), z + 0.3 * Math.sin(i + j * 2.1)]
          rigid(k, k.ground(u, v), () =>
            clump(k, [u, -0.04, v], 0.72 + j * 0.08, 0.42, i % 2 ? '#a795b4' : '#9cb072', {
              spikes: j > 0,
              seed: i + j,
            })
          )
        }
      else shrub(k, x, z, 0.8 + (i % 4) * 0.14, ['#6b8747', '#7c8f55', '#587a42', '#8c9455'][i % 4])
    }
    yield
    for (const [x, z] of tables)
      terrain(k, () =>
        k.at(x, 0, z, 2.4, () => {
          const slate = 'matte:#5c5a56'
          k.box(0, 0.72, 0, 1.6, 0.05, 0.8, slate)
          for (const s of [-1, 1])
            for (const t of [-1, 1]) k.box(s * 0.72, 0.35, t * 0.34, 0.07, 0.72, 0.07, slate)
          // Four stacked chairs stand at one end.
          for (let i = 0; i < 4; i++) {
            k.box(1.25 + i * 0.03, 0.44 + i * 0.12, 0, 0.5, 0.05, 0.52, slate)
            k.box(1.5 + i * 0.05, 0.68 + i * 0.12, 0, 0.05, 0.44, 0.52, slate)
          }
          for (const s of [-1, 1])
            for (const t of [-1, 1]) k.box(1.25 + s * 0.21, 0.21, t * 0.23, 0.05, 0.44, 0.05, slate)
        })
      )
    for (const [[x, z], yaw] of benches) terrain(k, () => k.at(x, 0, z, yaw, () => bench(k, 'matte:#8b7860')))
    yield

    // Leaves gather under the limes and planes.
    terrain(k, () => {
      for (const line of [
        [
          [-798.9, -1166.6],
          [-793.6, -1157],
        ].reverse(),
        [
          [-789.1, -1163.5],
          [-795.3, -1152.5],
        ].reverse(),
        [
          [-784.5, -1168.4],
          [-776, -1168.1],
        ].reverse(),
      ] as Vec2[][])
        leafDrift(k, line, 1.8, -0.012, '#c9b27f')
    })
    yield

    // Car park off Storey's Way: tarmac bays each side of a clipped beech hedge.
    const lot = (s: number, S: number, o: number, O: number) =>
      pave(k, [park(s, o), park(S, o), park(S, O), park(s, O)], -0.022, tar)
    lot(7, 30.4, 1.7, 8.9)
    lot(8, 30.4, 10.35, 17.2)
    lot(6, 23.4, 19.9, 26.9)
    yield
    terrain(k, () => {
      for (const [from, n, o, O] of [
        [9, 8, 2.9, 7.5],
        [9, 8, 11.1, 15.7],
        [7, 6, 21.9, 26.5],
      ])
        for (let i = 0; i <= n; i++) {
          const [x, z] = park(from + i * 2.6, (o + O) / 2)
          k.at(x, 0, z, 1.1095, () => k.box(0, -0.014, 0, 0.1, 0.008, O - o, 'marking:#e9e7e0'))
        }
    })
    yield
    for (const line of beech) {
      hedge(k, line, 1.6, 1, '#a9aa66')
      yield
    }
    for (const [s, o, paint] of cars)
      parkedCar(k, {
        way: 'w139485559',
        segment: 0,
        centre: park(s, o),
        yaw: 1.1095,
        paint,
        scale: 1,
        height: 1,
      })
    yield
    along(k, mesh, 2.6, (w, _, last) => {
      const wire = 'metal:#5f6f64'
      for (const x of last ? [-w / 2, w / 2] : [-w / 2]) k.box(x, 0.9, 0, 0.06, 1.95, 0.06, wire)
      for (const y of [0.06, 0.6, 1.2, 1.78]) k.box(0, y, 0, w, 0.018, 0.018, wire)
      for (let i = 1; i < 6; i++) k.box((i * w) / 6 - w / 2, 0.92, 0, 0.012, 1.75, 0.012, wire)
    })
  },
  ribbon(k, f, i, s) {
    // The closed way round the court lies under its paving.
    if (f.id === plan.ways[2]) return
    const laid = f.id === plan.ways[1] && !i
    strip(k, s, -1, 1, laid ? 'flags:#c9c6bd' : gravel, laid ? -0.018 : -0.02)
    if (laid) return
    for (const side of [-1, 1]) {
      const [x, , z] = s.point(0.5, side * 1.3, 0)
      if (!onSweep(x, z)) strip(k, s, side * 1, side * 1.1, edging, -0.012)
    }
  },
  homes: { w155165983: gardenHouse },
}
export default place
