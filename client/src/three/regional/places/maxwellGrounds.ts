import { rng } from '../../../art/pixel'
import { terrain, type Kit } from '../../kit'
import type { Place } from '../placePainters'
import { along, cycleStand } from '../placeParts'
import { facing, lay } from './jjThomson'
import { at, type UV } from './plans/jjThomson'
import { bin, bowls, longTables, smallTables, stands } from './plans/maxwellGrounds'

// Ground around the Maxwell Centre and the William Gates cycle park, and the
// West Hub forecourt across the road, set out on the avenue grid. Paths, the
// timber approach and its steps are mapped (OpenStreetMap, 2026, surface
// "wood"). The access guide describes the west ramp and the 0.92 m rear door.
// https://www.accessable.co.uk/university-of-cambridge/west-cambridge-site/access-guides/department-of-physics-maxwell-centre
// https://www.cl.cam.ac.uk/local/committees/buildings-environment/papers/2018-04-30-agenda.pdf#page=6
// The forecourt's buff blocks, red tables and shallow planters were seen in
// Geograph 7300118 (3 October 2022) and on Cambridge 2000 (24 March 2023).
// https://www.geograph.org.uk/photo/7300118
// https://www.cambridge2000.com/cambridge2000/html/2023/P3242451o.html
// Deck width, rails, board size, paved margins, planting and the exact places of
// the furniture are estimates.
const lawn = 'grass:#78a556',
  blocks = 'pavement:#b4b0a7',
  buff = 'pavement:#cfc6b4',
  timber = 'pavement:#b9a48c',
  beam = 'matte:#6b5b4b',
  steel = 'metal:#8f9696'

/** Offsets of the approach from the mapped line, kept clear of the folded sills. */
const outer = (u: number) => -30.5 + 0.1256 * (u + 64.4),
  inner = (u: number) => Math.max(-35.1, outer(u) - 2.3)
const top = -65,
  landing = -95.4,
  end = -102.9

// Pull the joint free width of one paving scan along the boards. Its three
// rows then give boards of about 15 cm across the walking line.
const boards = ([u, v]: UV): UV => [0.19 + (0.35 * (v + 36)) / 6, (u * 1.74) / 0.45]

function deck(k: Kit) {
  lay(
    k,
    [
      [top, outer(top)],
      [landing, outer(landing)],
      [landing, -30.6],
      [end, -30.6],
      [end, -36],
      [landing, -36],
      [landing, inner(landing)],
      [-87.6, inner(-87.6)],
      [top, inner(top)],
    ],
    -0.003,
    timber,
    boards
  )
  const sides: UV[][] = [
    [
      [-66.6, outer(-66.6)],
      [landing, outer(landing)],
      [landing, -32],
    ],
    [
      [-66.6, inner(-66.6)],
      [-87.6, inner(-87.6)],
      [landing, inner(landing)],
    ],
    [
      [end, -31.6],
      [end, -35.6],
    ],
  ]
  for (const side of sides)
    along(k, side.map(at), 1.5, (size, _, last) => {
      k.box(0, -0.05, 0, size + 0.02, 0.2, 0.12, beam)
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 0.53, 0, 0.05, 1.1, 0.05, steel)
      for (const y of [0.24, 0.42, 0.6, 0.78]) k.box(0, y, 0, size, 0.014, 0.014, steel)
      k.box(0, 1.09, 0, size + 0.02, 0.05, 0.08, 'matte:#8d6f52')
    })
}

const red = 'metal:#a8352c'
const placed = (k: Kit, [u, v, turn]: [number, number, number], paint: () => void) => {
  const [x, z] = at([u, v])
  terrain(k, () => k.at(x, 0, z, facing + turn, paint))
}

/** Pale concrete dish on a narrow foot, pointed at both ends. */
function bowl(k: Kit) {
  const top: UV[] = [
    [-1.4, 0],
    [-0.6, 0.45],
    [0.6, 0.45],
    [1.4, 0],
    [0.6, -0.45],
    [-0.6, -0.45],
  ]
  top.forEach(([x, z], i) => {
    const [u, w] = top[(i + 1) % 6]
    const foot = (a: number, b: number): [number, number, number] => [a * 0.42, -0.03, b * 0.5]
    k.tri(foot(x, z), foot(u, w), [u, 0.42, w], 'plaster:#d2ccc0')
    k.tri(foot(x, z), [u, 0.42, w], [x, 0.42, z], 'plaster:#d2ccc0')
    k.tri([0, 0.4, 0], [x, 0.42, z], [u, 0.42, w], i % 2 ? 'plaster:#dcd7cc' : 'plaster:#d8d2c6')
  })
}
function table(k: Kit, length: number) {
  const n = 5,
    long = length > 1
  for (let i = 0; i < n; i++) k.box(0, 0.73, (i - 2) * 0.148, length, 0.035, 0.125, red)
  for (const x of [-length / 2 + 0.1, length / 2 - 0.1]) {
    for (const z of [-0.3, 0.3]) k.box(x, 0.36, z, 0.05, 0.72, 0.05, red)
    k.box(x, 0.69, 0, 0.05, 0.05, 0.6, red)
  }
  for (const s of [-1, 1]) {
    // Benches at the long tables, single stools at the small ones.
    const w = long ? length : 0.42
    for (const d of [-0.09, 0.09]) k.box(0, 0.45, s * 0.68 + d, w, 0.035, 0.15, red)
    for (const x of [-w / 2 + 0.05, w / 2 - 0.05])
      for (const d of [-0.12, 0.12]) k.box(x, 0.21, s * 0.68 + d, 0.04, 0.46, 0.04, red)
  }
}
function forecourt(k: Kit) {
  // The blocks run on under the kerb of the avenue bed and the edge of The Green.
  lay(
    k,
    [
      [-97, -3.9],
      [-96.6, -3.8],
      [-96.1, -2.3],
      [-85.45, 6.87],
      [-84.9, 6.5],
      [-84.57, 7.98],
      [-86.38, 9.46],
      [-87.57, 13.94],
      [-88.3, 13.75],
      [-113.8, 10.25],
      [-115.7, 24.1],
      [-123.6, 36.1],
      [-124.2, 38],
      [-132.7, 37],
      [-127.2, -3.9],
    ],
    -0.034,
    buff
  )
  // Mapped bed beside the south entrance, with grasses in two heights.
  lay(
    k,
    [
      [-122.2, 8.5],
      [-120.7, 14],
      [-121.8, 22.4],
      [-124.1, 22.1],
    ],
    -0.012,
    'aggregate:#77654f'
  )
  const r = rng(1064052673)
  for (let i = 0; i < 58; i++) {
    const t = (i + 0.5) / 58,
      v = 9 + 12.8 * t,
      left = -122.2 - 1.9 * t + 0.35,
      right = (v < 14 ? -122.2 + ((v - 8.5) * 1.5) / 5.5 : -120.7 - ((v - 14) * 1.1) / 8.4) - 0.35
    const u = left + Math.max(0, right - left) * r(1),
      h = 0.4 + r(0.6),
      tint = ['#8b9a58', '#a2985f', '#6f8a4c', '#b19a66'][i % 4]
    placed(k, [u, v, r(6.28)], () => {
      for (let j = 0; j < 7; j++) {
        const a = j * 0.9,
          s = Math.sin(a),
          c = Math.cos(a),
          spread = 0.16 + ((j * 3) % 4) * 0.07
        const base = (d: number): [number, number, number] => [s * 0.05 + c * d, 0, c * 0.05 - s * d]
        const tip: [number, number, number] = [s * spread, h * (1 - (j % 3) * 0.14), c * spread]
        k.tri(base(0.05), base(-0.05), tip, tint)
        k.tri(base(-0.05), base(0.05), tip, tint)
      }
    })
  }
  for (const p of bowls) placed(k, p, () => bowl(k))
  for (const p of longTables) placed(k, p, () => table(k, 2.4))
  for (const p of smallTables) placed(k, p, () => table(k, 0.8))
  placed(k, bin, () => {
    k.box(0, 0.55, 0, 1.3, 1.14, 0.6, 'metal:#7c8389')
    for (const [x, tint] of [
      [-0.31, 'enamel:#eef0ea'],
      [0.31, 'enamel:#a9d3bd'],
    ] as const)
      k.box(x, 0.54, 0, 0.54, 0.86, 0.63, tint)
  })
  for (const p of stands) placed(k, p, () => cycleStand(k, 0, 0))
}

const place: Place = {
  at: [-1812, -715],
  reach: 95,
  *paint(k) {
    // One lawn runs from the shared path to the building and around its north side.
    lay(
      k,
      [
        [-63.9, -30.9],
        [-103.6, -30.4],
        [-106, -36],
        [-70.4, -36],
        [-70.4, -88],
        [-63, -88],
        [-62.9, -64],
        [-63.9, -47],
      ],
      -0.036,
      lawn
    )
    for (const [a, b] of [
      [0.5, 14.3],
      [20.2, 32],
    ])
      lay(
        k,
        [
          [a, -31.3],
          [b, -31.4],
          [b, -45.8],
          [a - 0.8, -45.8],
        ],
        -0.036,
        lawn
      )
    // The mapped grass south of the Gates forecourt stops short of the paths.
    lay(
      k,
      [
        [-57.2, -30.8],
        [-61.4, -31.4],
        [-61.4, -46],
        [-53, -46],
        [-53, -34.8],
      ],
      -0.03,
      lawn
    )
    yield
    // Footway beside the canopies, the Gates forecourt and the passage behind.
    lay(
      k,
      [
        [4.6, -31.3],
        [0.3, -35.3],
        [-39.7, -34.8],
        [-53, -34.8],
        [-57.2, -30.8],
      ],
      -0.014,
      blocks
    )
    lay(
      k,
      [
        [-39.75, -34.8],
        [-53, -34.8],
        [-53, -46],
        [-39.75, -46],
      ],
      -0.014,
      buff
    )
    lay(
      k,
      [
        [-62.4, -46],
        [-39.7, -46],
        [-0.5, -45.4],
        [20, -45.7],
        [33.4, -45.7],
        [33.4, -49.4],
        [-57.3, -48.8],
        [-62.4, -48.8],
      ],
      -0.014,
      blocks
    )
    yield
    // Paved margin under the north sills, then the service apron and rear door.
    lay(
      k,
      [
        [-69.3, -35.9],
        [-70.4, -35.9],
        [-70.4, -87.2],
        [-69.3, -87.2],
      ],
      -0.02,
      buff
    )
    lay(
      k,
      [
        [-69.3, -87.2],
        [-91.6, -87.2],
        [-91.7, -84.5],
        [-97.6, -84.5],
        [-97.6, -90.6],
        [-69.3, -90.6],
      ],
      -0.027,
      'asphalt:#9a9995'
    )
    // Paved steps down the south side of the landing.
    lay(
      k,
      [
        [-103, -30.5],
        [-104.9, -30.5],
        [-106.4, -35.9],
        [-103, -35.9],
      ],
      -0.012,
      buff
    )
    for (let i = 0; i < 5; i++) {
      const v = -31.4 - i * 0.8
      lay(
        k,
        [
          [-103.2, v],
          [-105 + (v + 31.4) * 0.28, v],
          [-105 + (v + 31.4) * 0.28, v - 0.07],
          [-103.2, v - 0.07],
        ],
        -0.005,
        'stone:#8f897e'
      )
    }
    yield
    deck(k)
    yield
    forecourt(k)
  },
}
export default place
