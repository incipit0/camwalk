import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  along,
  arms,
  bank,
  block,
  boxSash,
  coping,
  cornice,
  course,
  court,
  doorHole,
  downpipe,
  dress,
  edge,
  flatDormer,
  gableBack,
  gauged,
  inward,
  iron,
  lead,
  oldTile,
  pitch,
  plinth,
  prism,
  quoins,
  redTile,
  ridge,
  sheet,
  shafted,
  stoneDoor,
  up,
  weathered,
  windowWall,
  type Light,
  type Point,
} from '../regional/magdaleneCourt'
import { firstCourt, groundOver, riverCourt } from '../regional/magdaleneGrounds'
import { bollards } from '../regional/magdaleneKerb'
import { collegeKerb, collegeRow } from '../regional/magdalenePlan'
import { riverGates, wisteria } from '../regional/magdaleneRiverCourt'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// First Court, Magdalene College. F. C. Penrose restored the river front in
// 1873 and refaced the street in 1875. The stucco and battlements inside the
// court were stripped in 1955–6. The openings follow the 1959 survey, with
// their positions and all heights measured from photographs.
// https://www.british-history.ac.uk/rchme/cambs/pp137-147
// https://commons.wikimedia.org/wiki/File:Magdalene_Cambridge_street_front.jpg
// https://commons.wikimedia.org/wiki/File:1125500_I_MAGDALENE_COLLEGE,_THE_BUILDINGS_SURROUNDING_FIRST_COURT_Cambridge_20250614_0001.jpg
// https://commons.wikimedia.org/wiki/File:First_Court,_Magdalene_College_2024-03-14.jpg
// https://www.geograph.org.uk/photo/5894169
const rose = 'stock:#f6d0c3'
const sides = [-1, 1]
// The survey averages 9.2 m at the eaves. Penrose heightened just the river
// wall. The street and court walls stay a storey lower under the same ridge.
const eaves = 7.6,
  river = 9.25,
  top = 11.85

function square(x: number, sill: number, w: number, h: number, lights: number, transoms?: number[]): Light {
  return { x, sill, w, h, lights, hood: 'square', transoms }
}
const pair = (x: number, sill: number, h: number) => square(x, sill, 0.94, h, 2)
const slit = (x: number, sill: number, w: number, h: number): Light => ({
  x,
  sill,
  w,
  h,
  lights: 1,
  jamb: 0.17,
})

const upperRow = 4.55
const streetLights = [
  ...[1.8, 6.1, 9, 12.6, 16.2, 19.4, 28.9, 32.3, 34, 37.6].map((x) => pair(x, 1.55, 1.5)),
  square(22.75, 1.55, 0.44, 1.5, 1),
  ...[1.8, 6.1, 9, 12.6, 16.2, 19.4, 22.75, 25.5, 28.9, 32.3, 34, 37.6].map((x) => pair(x, upperRow, 1.32)),
]
const gate = 25.5

// The gateway of about 1585. A flat stone field, slim Doric pilasters on
// pedestals, triglyphs with roundels between them and a wide cornice.
function gateway(k: Kit, base: number) {
  k.at(gate, 0, 0, 0, () => {
    const r = 1.1,
      spring = 2.12,
      n = 18
    const field = 'portland:#d3c9ba'
    const point = (i: number, grow: number, z: number): Point => {
      const a = (Math.PI * i) / n
      return [-(r + grow) * Math.cos(a), spring + (r + grow) * Math.sin(a), z]
    }
    const face = 0.05
    for (const s of sides) {
      const foot: Point = [s * 1.32, spring, face],
        corner: Point = [s * 1.32, 3.52, face],
        crown: Point = [0, 3.52, face]
      const low = point(s < 0 ? 0 : n, 0.09, face),
        high = point(n / 2, 0.09, face)
      if (s < 0) {
        k.tri(corner, foot, low, field)
        k.tri(corner, high, crown, field)
      } else {
        k.tri(corner, low, foot, field)
        k.tri(corner, crown, high, field)
      }
    }
    for (let i = 0; i < n; i++) {
      const corner: Point = [i < n / 2 ? -1.32 : 1.32, 3.52, face]
      k.tri(corner, point(i, 0.09, face), point(i + 1, 0.09, face), field)
      // A narrow chamfer and a deep soffit under the arch.
      sheet(
        k,
        point(i, 0.09, face),
        point(i, 0, -0.03),
        point(i + 1, 0, -0.03),
        point(i + 1, 0.09, face),
        dress
      )
      const a = (i * Math.PI * r) / n,
        b = ((i + 1) * Math.PI * r) / n
      sheet(k, point(i, 0, -0.03), point(i, 0, -0.42), point(i + 1, 0, -0.42), point(i + 1, 0, -0.03), dress, [
        [a, 0],
        [a, 0.39],
        [b, 0.39],
        [b, 0],
      ])
    }
    for (const s of sides) {
      k.box(s * 1.21, (spring + base) / 2, -0.185, 0.22, spring - base, 0.47, field)
      k.box(s * 1.18, spring - 0.07, -0.16, 0.36, 0.13, 0.5, dress)
      k.box(s * 1.18, spring + 0.005, -0.15, 0.41, 0.045, 0.53, weathered)
      const x = s * 1.53
      k.box(x, (0.7 + base) / 2, 0.06, 0.56, 0.7 - base, 0.34, dress)
      k.box(x, 0.13, 0.075, 0.64, 0.25, 0.38, 'portland:#b9ac99')
      k.box(x, 0.76, 0.075, 0.66, 0.1, 0.39, weathered)
      k.box(x, 0.87, 0.045, 0.5, 0.12, 0.3, dress)
      k.box(x, 2.07, 0.03, 0.4, 2.35, 0.24, dress)
      for (const [y, w, h] of [
        [3.18, 0.45, 0.05],
        [3.31, 0.47, 0.08],
        [3.41, 0.54, 0.09],
        [3.49, 0.6, 0.07],
      ])
        k.box(x, y, 0.035 + (w - 0.4) / 3, w, h, 0.24 + (w - 0.4) / 2, dress)
      k.box(x, 3.73, 0.05, 0.46, 0.44, 0.3, dress)
      k.box(s * 1.28, 3.52, -0.12, 0.2, 0.1, 0.3, field)
    }
    k.box(0, 3.57, 0.02, 2.66, 0.1, 0.24, dress)
    k.box(0, 3.75, 0.0, 2.66, 0.28, 0.22, field)
    for (let i = 0; i <= 5; i++) {
      const x = (i - 2.5) * 0.47
      for (const t of [-0.045, 0, 0.045]) k.box(x + t, 3.75, 0.118, 0.022, 0.24, 0.025, dress)
      if (i < 5) {
        k.cyl(x + 0.235, 3.75, 0.118, 0.105, 0.105, 0.03, dress, 14, Math.PI / 2)
        k.cyl(x + 0.235, 3.75, 0.13, 0.066, 0.066, 0.03, weathered, 10, Math.PI / 2)
        k.ball(x + 0.235, 3.75, 0.143, 0.034, 0.034, 0.024, dress)
      }
    }
    k.box(0, 3.98, 0.075, 3.62, 0.08, 0.36, dress)
    k.box(0, 4.07, 0.12, 3.76, 0.11, 0.46, dress)
    k.box(0, 4.17, 0.165, 3.92, 0.1, 0.56, 'portland:#c4b8a6')
    k.box(0, 4.245, 0.18, 4.02, 0.06, 0.6, weathered)

    // Linenfold leaves of 1585, thirteen and twelve panels, with a wicket.
    k.box(0, 1.7, -0.45, 2.24, 3.42, 0.08, '#43352a')
    for (const s of sides) {
      for (const x of [0.06, 0.55, 1.04])
        k.box(s * x, spring / 2 + 0.05, -0.39, 0.1, spring - 0.1, 0.06, '#54443a')
      for (const y of [0.17, 0.86, 1.52, 2.17]) k.box(s * 0.55, y, -0.385, 1.08, 0.11, 0.065, '#54443a')
      for (let row = 0; row < 4; row++)
        for (const x of [0.3, 0.8]) {
          const h = row === 3 ? (x < 0.5 ? 0.78 : 0.36) : 0.56
          const y = row === 3 ? 2.24 + h / 2 : 0.515 + row * 0.665
          for (const t of [-0.15, -0.075, 0, 0.075, 0.15])
            k.box(s * x + t, y, -0.395, 0.034, h - Math.abs(t) * 0.7, 0.04, '#66554a')
        }
      k.box(s * 0.55, 2.36 + 0.27, -0.392, 0.07, 0.8, 0.05, '#54443a')
    }
    k.ball(-0.93, 1.12, -0.33, 0.045, 0.045, 0.04, '#2a2622')
    // A gilt shield hangs where the leaves meet, just above the springing.
    // Its quarters are too worn to read in the photograph.
    k.box(0, 2.4, -0.345, 0.3, 0.26, 0.04, '#c9a75c')
    k.box(0, 2.275, -0.345, 0.212, 0.212, 0.035, '#c9a75c', 0, 0, Math.PI / 4)
    k.box(0, 2.35, -0.322, 0.018, 0.36, 0.012, '#8d6c30')
    k.box(0, 2.38, -0.322, 0.29, 0.018, 0.012, '#8d6c30')
    k.box(0, 0.015, -0.2, 2.2, 0.09, 0.5, 'flags:#b8b0a2')
  })
}

function street(k: Kit, w: number, base: number, step: (x: number) => number) {
  windowWall(
    k,
    w,
    base,
    [
      [0, eaves],
      [w, eaves],
    ],
    rose,
    streetLights,
    [{ x: gate, w: 2.64, low: base, high: 3.52 }]
  )
  const gap: [number, number][] = [[gate - 1.6, gate + 1.6]]
  // Large, irregular blocks of old stone form the foot of the brick wall.
  course(k, w, (base + 0.78) / 2, 0.78 - base, 0.07, 'portland:#d0cbc2', gap)
  course(k, w, 0.82, 0.09, 0.1, 'portland:#b9b2a6', gap)
  course(k, w, 0.36, 0.012, 0.073, '#6d675d', gap)
  for (let i = 0; i < 40; i++)
    for (const [low, high, x] of [
      [base, 0.36, i + 0.3 + 0.2 * Math.sin(i * 7)],
      [0.36, 0.78, i + 0.75 + 0.2 * Math.sin(i * 5)],
    ])
      if (Math.abs(x - gate) > 1.75) k.box(x, (low + high) / 2, 0.066, 0.011, high - low, 0.014, '#6d675d')
  course(k, w, eaves - 0.26, 0.07, 0.045, rose)
  course(k, w, eaves - 0.13, 0.13, 0.08, 'portland:#c9bca8')
  course(k, w, eaves - 0.03, 0.08, 0.15, 'metal:#57534e')
  for (const x of [7.6, 27.95, 39.35]) downpipe(k, x, x === 27.95 ? 0.05 : base + 0.1, eaves)
  quoins(k, w, -1, 0.9, eaves - 0.25)
  gateway(k, base)
  // Penrose's tall group of shafts climbs from a stepped shoulder.
  k.at(36.9, 0, 0, 0, () => {
    const l = 1.18,
      r = 0.97
    block(k, -r, r, -1.15, 0.012, eaves - 0.2, 8.75, rose)
    for (const s of sides) {
      sheet(
        k,
        [s < 0 ? -l - 0.75 : r, eaves - 0.2, 0.012],
        [s < 0 ? -r : l + 0.75, eaves - 0.2, 0.012],
        s < 0 ? [-r, 8.35, 0.012] : [r, 8.35, 0.012],
        s < 0 ? [-r, 8.35, 0.012] : [r, 8.35, 0.012],
        rose
      )
      k.box(s * (r + 0.42), 7.96, -0.55, 1.24, 0.1, 1.2, weathered, 0, 0, -s * 0.72)
    }
    block(k, -r - 0.05, r + 0.05, -1.2, 0.06, 8.75, 8.86, weathered)
    k.box(0, 8.86, -0.57, 2.04, 0.05, 1.26, weathered)
  })
  shafted(k, 36.9, -0.5, { foot: 8.4, base: 8.9, top: 12.6, r: 0.34, front: -0.02, depth: 0.96, body: rose })
  for (let i = 0; i < 8; i++)
    flatDormer(k, 2.7 + i * 4.3, eaves + 0.5, -0.46, { w: 2.25, h: 0.9, depth: 1, lights: 4 })
}

// The oriel of 1873 stands on a moulded corbel. Three lights face the
// river, with one on each cant, below a stone parapet with four merlons.
function oriel(k: Kit) {
  const plan: Vec2[] = [
    [-1.26, 0],
    [-0.79, 0.62],
    [0.79, 0.62],
    [1.26, 0],
  ]
  k.at(3.65, 0, 0, 0, () => {
    const ring = (y: number, f: number, g = f): Point[] => plan.map(([x, z]) => [x * f, y, z * g])
    const levels: [number, number, number, string][] = [
      [2.7, 0.45, 0.05, dress],
      [2.95, 0.72, 0.45, dress],
      [3.02, 0.76, 0.55, dress],
      [3.22, 0.98, 0.93, dress],
      [3.3, 1.05, 1.08, weathered],
      [3.36, 1.05, 1.08, dress],
      [3.4, 1, 1, dress],
      [4.1, 1, 1, dress],
      [4.16, 1.04, 1.07, dress],
      [4.24, 1.04, 1.07, weathered],
      [4.28, 1, 1, dress],
    ]
    for (let j = 1; j < levels.length; j++) {
      const [y, f, g] = levels[j - 1],
        [v, p, q, tint] = levels[j]
      const a = ring(y, f, g),
        b = ring(v, p, q)
      for (let i = 1; i < 4; i++) sheet(k, a[i - 1], a[i], b[i], b[i - 1], tint)
    }
    for (let i = 1; i < 4; i++) {
      const [a, b] = [plan[i - 1], plan[i]]
      const w = Math.hypot(b[0] - a[0], b[1] - a[1])
      k.at(a[0], 0, a[1], yawOf(a, b), () => {
        const front = i === 2
        windowWall(
          k,
          w,
          4.28,
          [
            [0, 5.95],
            [w, 5.95],
          ],
          dress,
          [
            {
              x: w / 2,
              sill: 4.36,
              w: front ? 1.3 : 0.42,
              h: 1.34,
              lights: front ? 3 : 1,
              jamb: front ? 0.14 : 0.1,
              splay: 0.13,
            },
          ]
        )
        k.box(w / 2, 5.99, 0.03, w + 0.1, 0.1, 0.22, dress)
        k.box(w / 2, 6.09, 0.07, w + 0.18, 0.1, 0.3, dress)
        k.box(w / 2, 6.16, 0.09, w + 0.22, 0.05, 0.35, weathered)
        k.box(w / 2, 6.36, -0.05, w, 0.36, 0.2, dress)
        const merlons = front ? [0.15, w / 2 - 0.27, w / 2 + 0.27, w - 0.15] : [w / 2]
        k.box(w / 2, 6.555, -0.04, w, 0.06, 0.27, weathered)
        for (const x of merlons) {
          k.box(x, 6.72, -0.05, front ? 0.31 : 0.36, 0.38, 0.2, dress)
          k.box(x, 6.93, -0.05, front ? 0.37 : 0.42, 0.075, 0.3, weathered)
          k.box(x, 6.98, -0.05, front ? 0.29 : 0.34, 0.05, 0.2, weathered)
        }
        if (front)
          for (const x of [0.22, 0.6, w - 0.6, w - 0.22]) k.ball(x, 6.02, 0.15, 0.06, 0.05, 0.05, weathered)
      })
    }
    k.tri([-1.26, 6.3, 0], [-0.79, 6.3, 0.62], [0.79, 6.3, 0.62], lead)
    k.tri([-1.26, 6.3, 0], [0.79, 6.3, 0.62], [1.26, 6.3, 0], lead)
    k.box(0, 3.75, 0.632, 1.34, 0.64, 0.03, 'portland:#bdb09c')
    arms(k, 0, 3.78, 0.62, 0.9, '#2f5b86', '#d9a83c')
    k.sign(0, 3.465, 0.735, 0.74, 0.075, 'GARDE TA FOY', 'transparent', '#3d3022', 0, {
      font: 'Georgia,serif',
      border: false,
      height: 0.85,
    })
  })
}

// An eagle with raised wings on a ball above the gable.
function eagle(k: Kit, x: number, y: number) {
  const s = 'portland:#8d857a'
  k.at(x, y, -0.14, 0, () => {
    k.box(0, 0.1, 0, 0.44, 0.34, 0.44, dress)
    k.box(0, 0.3, 0, 0.56, 0.09, 0.54, weathered)
    k.cyl(0, 0.39, 0, 0.11, 0.17, 0.12, s, 8)
    k.ball(0, 0.54, 0, 0.17, 0.15, 0.17, s)
    k.ball(0, 0.88, 0, 0.17, 0.27, 0.19, s)
    for (const t of sides) {
      k.ball(t * 0.2, 0.95, -0.02, 0.07, 0.3, 0.17, s)
      k.box(t * 0.24, 1.14, -0.03, 0.06, 0.36, 0.23, s, 0, 0, -t * 0.22)
      k.rod(t * 0.06, 0.5, 0.05, t * 0.08, 0.72, 0.03, 0.035, s, 6)
    }
    k.rod(0, 1.05, 0.05, 0.02, 1.31, 0.09, 0.07, s, 7)
    k.ball(0.04, 1.35, 0.1, 0.1, 0.075, 0.075, s)
    k.rod(0.1, 1.35, 0.11, 0.21, 1.29, 0.12, 0.03, s, 6)
  })
}

const stacks = [14.5, 20.4, 28.4, 37.6]
const second = 4.62
function riverFront(k: Kit, w: number, base: number, step: (x: number) => number) {
  const line: Vec2[] = [
    [0, eaves],
    [3.6, 12],
    [5.85, river],
    [w, river],
  ]
  windowWall(k, w, base, line, bank, [
    square(3.6, 7.72, 1.38, 1.22, 3),
    slit(6.2, 5.05, 0.4, 0.6),
    // The upper storey, with small lights between the chimneys.
    pair(7.8, 7.28, 1.22),
    pair(11.2, 7.28, 1.22),
    slit(13, 7.3, 0.36, 1.15),
    slit(16.35, 7.3, 0.34, 1.08),
    slit(18.7, 7.72, 0.34, 0.56),
    slit(22.9, 7.3, 0.34, 1.08),
    square(26.2, 7.3, 1.38, 1.2, 3),
    pair(35.4, 7.24, 1.2),
    // First floor
    pair(7.8, second, 1.36),
    pair(11, second, 1.36),
    pair(16.45, second, 1.3),
    slit(18.35, 5, 0.34, 0.72),
    pair(22.2, second, 1.3),
    pair(24.15, second, 1.3),
    pair(26.2, second, 1.3),
    slit(30.8, 5.2, 0.3, 0.72),
    slit(31.9, 5.18, 0.3, 0.86),
    square(34.65, second, 2.0, 1.32, 4),
    square(39.6, 4.2, 0.46, 1.42, 1),
    // The wisteria hides most of the ground floor.
    square(3.65, 1.05, 0.94, 1.42, 2, [0.72]),
    pair(8.6, 1.15, 1.4),
    pair(14.4, 1.15, 1.4),
    pair(22.3, 1.15, 1.4),
    square(30.1, 1.35, 0.46, 1.5, 1),
    pair(32, 1.35, 1.5),
    pair(34.6, 1.35, 1.5),
  ])
  course(k, w, (base + 0.5) / 2, 0.5 - base, 0.06, bank)
  course(k, w, 0.54, 0.09, 0.04, 'portland:#c4b7a4')
  quoins(k, 0, 1, 0.7, eaves - 0.2)
  coping(k, line.slice(0, 3))
  gableBack(k, line.slice(0, 3), eaves, bank)
  k.box(-0.02, eaves - 0.1, -0.05, 0.6, 0.34, 0.44, dress)
  for (const [x, y] of [
    [1.38, 9.1],
    [4.62, 10.55],
  ])
    k.box(x, y, -0.04, 0.42, 0.3, 0.11, dress)
  eagle(k, 3.6, 12.05)
  oriel(k)

  let from = 5.95
  for (const x of [...stacks, w + 1]) {
    const to = Math.min(w, x - 1.16)
    if (to > from) {
      k.box((from + to) / 2, river - 0.07, 0.03, to - from, 0.1, 0.16, 'portland:#c4b7a4')
      k.box((from + to) / 2, river + 0.015, 0.05, to - from, 0.07, 0.24, weathered)
    }
    from = x + 1.16
  }
  for (const x of stacks) shafted(k, x, -0.38, { foot: base, base: river + 0.25, top: 12.95, body: bank })
  for (const x of [12.15, 19.6, 25.1, 36.95])
    downpipe(k, x, 0.1, river - 0.5, x === 25.1 ? '#5b3b30' : 'metal:#7d939d')
}

const courtPair = (x: number, sill: number, w = 0.94, h = 1.42) => square(x, sill, w, h, 2)
function southCourt(k: Kit, w: number, base: number, step: (x: number) => number) {
  const doors = [1.35, 11.2, 25.3]
  windowWall(
    k,
    w,
    base,
    [
      [0, eaves],
      [w, eaves],
    ],
    court,
    [
      ...[3.7, 6.7, 8.9, 13.5, 16, 18.5, 21.5, 28.4].map((x) => courtPair(x, 1.25, 0.96, 1.65)),
      ...[1.45, 3.7, 6.7, 8.9, 11.2, 13.5, 16, 18.5, 20.6, 22.45, 24.3, 28.4].map((x) => courtPair(x, 5)),
    ],
    doors.map((x) => doorHole(x, step(x), 1.02, 2.25, base))
  )
  const gaps = doors.map((x): [number, number] => [x - 0.8, x + 0.8])
  plinth(k, w, base, 0.5, court, gaps)
  for (const x of doors) stoneDoor(k, x, step(x), 1.02, 2.25, { rise: 0.42, crown: 0.25 }, 'square', court)
  cornice(k, eaves, 0, w)
  for (const x of [5.1, 14.8, 23.3]) downpipe(k, x, 0.05, eaves - 0.1)
  for (const x of [3.6, 8.2, 12.8, 17.4, 22, 26.8]) flatDormer(k, x, eaves + 0.74, -0.8, { depth: 1.15 })
}

function westCourt(k: Kit, w: number, base: number, step: (x: number) => number) {
  const doors = [9.95, 20.75],
    arch = 4.5
  const three = (x: number, sill: number, h: number) => square(x, sill, 1.45, h, 3)
  windowWall(
    k,
    w,
    base,
    [
      [0, eaves],
      [w, eaves],
    ],
    court,
    [
      three(1.45, 1.2, 1.8),
      three(7.9, 1.2, 1.8),
      courtPair(13.7, 1.2, 0.98, 1.75),
      three(17.8, 1.2, 1.8),
      three(1.45, 5, 1.42),
      courtPair(4.5, 5),
      three(7.9, 5, 1.42),
      courtPair(11, 5),
      courtPair(13.7, 5),
      courtPair(16.9, 5),
      three(20.2, 5, 1.42),
    ],
    [
      doorHole(arch, step(arch), 2.36, 3.3, base, 0.3),
      ...doors.map((x) => doorHole(x, step(x), 0.98, 2.2, base)),
    ]
  )
  plinth(k, w, base, 0.5, court, [
    [arch - 1.5, arch + 1.5],
    [doors[0] - 0.78, doors[0] + 0.78],
    [doors[1] - 0.78, doors[1] + 0.78],
  ])
  stoneDoor(k, arch, step(arch), 2.36, 3.3, { rise: 0.88, crown: 0.22 }, 'arch', court, {
    leaves: 2,
    jamb: 0.3,
  })
  // Lord Braybrooke's arms were added over the court arch in 1852–4.
  arms(k, arch, 4.3, 0.02, 1.05, '#8f3a2f', '#d8b04b')
  for (const s of sides) {
    k.box(arch + s * 1.95, 2.95, 0.16, 0.05, 0.05, 0.3, iron)
    k.cyl(arch + s * 1.95, 2.88, 0.29, 0.1, 0.14, 0.32, '#d8cda8', 6, Math.PI)
    k.cyl(arch + s * 1.95, 3.1, 0.29, 0.03, 0.17, 0.13, iron, 6)
  }
  stoneDoor(k, doors[0], step(doors[0]), 0.98, 2.2, { rise: 0.38, crown: 0.22 }, 'square', court, {
    wood: '#33433b',
  })
  stoneDoor(k, doors[1], step(doors[1]), 0.98, 2.2, { rise: 0.42, crown: 0.24 }, 'square', court)
  k.box(doors[1], 3.32, 0.03, 0.3, 0.46, 0.06, '#c9a24a')
  k.box(doors[1], 3.32, 0.065, 0.22, 0.38, 0.03, '#5f3026')
  cornice(k, eaves, 0, w)
  for (const x of [3, 12.35, 19.75]) downpipe(k, x, 0.05, x > 19 ? 4.1 : eaves - 0.1)
  for (const x of [1.35, 5.6, 9.9, 14.2, 18.9]) flatDormer(k, x, eaves + 0.76, -0.62, { depth: 0.85 })
}

// The Old Library. White sashes of the 1830s or 1840s below seven openings
// of the late fifteenth century, alternating between one and two lights.
function northCourt(k: Kit, w: number, base: number, step: (x: number) => number) {
  const door = 8.3,
    passage = 15.75
  const old = (x: number, lights: number): Light => ({
    x,
    sill: 4.95,
    w: lights === 2 ? 0.98 : 0.5,
    h: lights === 2 ? 1.62 : 1.5,
    lights,
    arch: lights === 2 ? { rise: 0.56, crown: 0.3 } : { rise: 0.38, crown: 0.36 },
    hood: 'arch',
    jamb: 0.3,
    splay: 0.27,
    tone: 'portland:#dfc697',
  })
  const sashes = [0.98, 3, 5.6, 10.7, 13.35]
  const lights = [2, 2, 1, 2, 1, 2, 1]
  windowWall(
    k,
    w,
    base,
    [
      [0, eaves],
      [w, eaves],
    ],
    court,
    [1.0, 3.05, 5.1, 7.4, 10.1, 13.05, 16.1].map((x, i) => old(x, lights[i])),
    [
      ...sashes.map((x) => ({ x, w: 1.2, low: 1.0, high: 3.3 })),
      doorHole(door, step(door), 0.96, 2.15, base, 0.32),
      doorHole(passage, step(passage), 0.96, 2.3, base),
    ]
  )
  for (const x of sashes) {
    for (const s of sides) k.box(x + s * 0.63, 2.15, -0.09, 0.06, 2.3, 0.18, 'brick:#b98d7f')
    boxSash(k, x, 1.02, 1.2, 2.27, 4, 3)
    k.box(x, 3.32, -0.09, 1.24, 0.05, 0.18, 'brick:#b98d7f')
    k.box(x, 0.98, -0.05, 1.26, 0.08, 0.26, dress)
    gauged(k, x, 3.32, 1.2, 0.36, 'brick:#d8b9ad')
  }
  stoneDoor(k, door, step(door), 0.96, 2.15, { rise: 0.42, crown: 0.24 }, 'arch', court, {
    glazed: true,
    jamb: 0.32,
    wood: '#4a3024',
  })
  stoneDoor(k, passage, step(passage), 0.96, 2.3, { rise: 0.36, crown: 0.24 }, 'square', court)
  plinth(k, w, base, 0.8, court, [
    [door - 0.8, door + 0.8],
    [passage - 0.78, passage + 0.78],
  ])
  cornice(k, eaves, 0, w)
  downpipe(k, 4.33, 0.05, eaves - 0.1, 'metal:#8f8576')
  for (const x of [1.5, 6.3, 11.2, 15.4]) flatDormer(k, x, eaves + 0.78, -0.82, { depth: 1.15 })
}

function meet(a: Vec2, b: Vec2, c: Vec2, d: Vec2): Vec2 {
  const u = b[0] - a[0],
    v = b[1] - a[1],
    p = d[0] - c[0],
    q = d[1] - c[1]
  const t = ((c[0] - a[0]) * q - (c[1] - a[1]) * p) / (u * q - v * p)
  return [a[0] + t * u, a[1] + t * v]
}
const middle = (a: Vec2, b: Vec2): Vec2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]

const model: BuildingDetail = {
  id: 'w137975134',
  name: 'Magdalene College',
  aliases: [
    'First Court, Magdalene College',
    'Magdalene College Porters’ Lodge',
    'Magdalene College gateway',
    'Magdalene College Hall',
    'Magdalene College Chapel',
    'Benson Hall',
    'Bright’s Building',
    'Ramsay Hall',
    'Pepys Library',
    'Pepys Building',
    'Magdalene College New Library',
  ],
  view: [-93.2, -671.3, -98.6, -687.2, 4.6],
  eaves,
  mass(k, site) {
    const p = site.points
    edge(k, site, p[11], p[0], (w, base, step) => street(k, w, base, step))
    edge(k, site, p[0], p[1], (w, base, step) => {
      riverFront(k, w, base, step)
      if (k.scope === 'district') wisteria(k, base)
    })
    edge(k, site, p[2], p[3], (w, base, step) => southCourt(k, w, base, step))
    edge(k, site, p[7], p[8], (w, base, step) => westCourt(k, w, base, step))
    edge(k, site, p[8], p[9], (w, base, step) => northCourt(k, w, base, step))
    // The Old Lodge covers most of the back wall. The gable of the street
    // range stands clear of it above the forecourt.
    const narrow = 6.3
    edge(k, site, p[10], p[11], (w, base, step) => {
      const line: Vec2[] = [
        [0, eaves],
        [w - narrow, eaves],
        [w - 3.4, 12],
        [w, eaves],
      ]
      windowWall(k, w, base, line, rose, [
        { x: 20.4, sill: 4.6, w: 1.4, h: 1.35, lights: 3, hood: 'square' },
        { x: 19.7, sill: 1.5, w: 1.9, h: 1.5, lights: 4, hood: 'square' },
        { x: 19.8, sill: 8.3, w: 0.9, h: 1, lights: 2 },
        {
          x: 18.05,
          sill: 4.7,
          w: 0.96,
          h: 1.4,
          lights: 2,
          arch: { rise: 0.45, crown: 0.24 },
          hood: 'arch',
          jamb: 0.24,
        },
      ])
      coping(k, line.slice(1))
      gableBack(k, line.slice(1), eaves, rose)
      k.box(w / 2 - 3, eaves - 0.07, 0.05, w - 6, 0.14, 0.22, dress)
      quoins(k, w, -1, 0.6, eaves - 0.2)
      // One of the rebuilt Tudor stacks behind the Library. Position estimated.
      shafted(k, 11.6, -0.42, { foot: eaves - 0.4, base: 9.4, top: 13.3, count: 2, r: 0.33, body: rose })
      for (const s of sides) {
        k.cyl(11.6 + s * 0.31, 13.56, -0.42, 0.13, 0.16, 0.55, s > 0 ? '#7c5a45' : '#b0523a', 8)
      }
    })

    // Four slopes around the court meet in valleys at the inner corners.
    const south = meet(p[7], p[8], p[0], p[1]),
      north = along(p[11], p[10], narrow),
      corner = meet(p[2], p[3], p[7], p[8])
    const west = [along(p[0], p[1], 3.6), along(p[11], p[10], 3.4)]
    const hall = along([-59.6, -705.3], [-52.3, -713], 5.3)
    const southWest = inward(p[0], p[1], west[0], 4.15),
      southEast = inward(p[0], p[1], hall, 4.15)
    const northEast = middle(p[9], p[10])
    const northWest = meet(west[0], west[1], northEast, [
      northEast[0] + p[8][0] - p[9][0],
      northEast[1] + p[8][1] - p[9][1],
    ])
    pitch(k, [up(p[11], eaves), up(p[0], eaves), up(west[0], top), up(west[1], top)], oldTile)
    pitch(k, [up(south, eaves), up(north, eaves), up(west[1], top), up(west[0], top)], oldTile)
    const tail = along([-59.6, -705.3], [-52.3, -713], 1.95)
    pitch(k, [up(west[0], river), up(tail, river), up(southEast, top), up(southWest, top)], redTile, 0.1)
    pitch(k, [up(p[2], eaves), up(corner, eaves), up(southWest, top), up(southEast, top)], oldTile)
    pitch(k, [up(p[8], eaves), up(p[9], eaves), up(northEast, top), up(northWest, top)], redTile)
    pitch(k, [up(p[10], eaves), up(north, eaves), up(northWest, top), up(northEast, top)], redTile)
    ridge(k, up(west[0], top), up(west[1], top))
    ridge(k, up(southWest, top), up(southEast, top))
    ridge(k, up(northWest, top), up(northEast, top))

    turret(k, site.points, corner)
    if (k.scope === 'district') {
      const ground = groundOver(foundationLevel(site))
      riverGates(k, foundationLevel(site))
      riverCourt(k, ground)
      firstCourt(k, ground)
      bollards(k, ground, collegeRow, collegeKerb)
    }
    return true
  },
}

// The stair turret in the south-west corner rises a stage above the eaves.
// A chimney-like prism would lose the quoins, so its three walls stay flat.
function turret(k: Kit, p: Vec2[], corner: Vec2) {
  const high = 10.95
  const back: Vec2 = [corner[0] - 0.08, corner[1] + 0.95]
  const ring = [p[3], p[4], p[6], p[7], back]
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    const w = Math.hypot(b[0] - a[0], b[1] - a[1])
    const rear = i > 2
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      const front = i === 1
      const door = 0.74
      windowWall(
        k,
        w,
        rear ? 7 : -0.3,
        [
          [0, high],
          [w, high],
        ],
        court,
        front
          ? [
              { x: w / 2, sill: 4.85, w: 0.46, h: 1.45, lights: 1, jamb: 0.18 },
              { x: w / 2, sill: 8.45, w: 0.46, h: 1.3, lights: 1, jamb: 0.18 },
            ]
          : [],
        front ? [doorHole(w / 2, 0.02, door, 2.05, -0.3, 0.2)] : []
      )
      if (front) {
        stoneDoor(k, w / 2, 0.02, door, 2.05, { rise: 0.32, crown: 0.24 }, 'none', court, {
          jamb: 0.2,
          wood: '#b9b3a4',
        })
        quoins(k, 0, 1, 2.6, high - 0.5)
        quoins(k, w, -1, 2.6, high - 0.5)
        k.box(w / 2, 3.1, 0.03, 0.24, 0.36, 0.06, '#b99a52')
      }
      for (const [y, h, d, tint] of [
        [7.95, 0.12, 0.17, dress],
        [high - 0.62, 0.11, 0.17, dress],
        [high + 0.04, 0.11, 0.21, weathered],
      ] as const)
        if (!rear || y > 8) k.box(w / 2, y, 0, w + 0.12, h, d, tint)
    })
  })
  const [a, ...rest] = ring.map((q) => up(q, high - 0.25))
  for (let i = 1; i < rest.length; i++) k.tri(a, rest[i - 1], rest[i], lead)
}
export default model
