import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  arc,
  archedWindow,
  balustrade,
  carved,
  fanlight,
  finial,
  inFrame,
  iron,
  lead,
  leadFlat,
  panes,
  plane,
  red,
  ribbon,
  roundDormer,
  rubbed,
  shapedWall,
  side,
  sides,
  stack,
  tile,
  volute,
  wall,
  white,
  type Point,
} from '../regional/newnhamLibrary'
import { sidgwickClimbers } from '../regional/newnhamClimbers'
import { sidgwickGrounds } from '../regional/newnhamGrounds'
import { walkHeight } from '../walkHeight'
import { plainSash } from './sashWindow'
import type { BuildingDetail } from './types'

// Sidgwick Hall, Newnham College. Basil Champneys, 1879–80, opened as
// North Hall. The garden front follows the views below. Heights of the
// ridges, the lead flat and the stacks come from the 1 m surface model.
// The surface sits a few metres off the mapped outline, so the roofs are
// fitted to the outline. The west side, the inner court and the north gable
// of the west wing are estimates.
// https://commons.wikimedia.org/wiki/File:Sidgwick.JPG
// https://www.geograph.org.uk/photo/787408
// https://www.geograph.org.uk/photo/787412
// https://britishlistedbuildings.co.uk/101145889
const eaves = 7.35,
  flat = 12,
  block = 8.55, // side walls behind the two garden gables
  wing = 7.35, // the garden gables, and each end of the outline
  recess = -0.9 // the main range stands back between them
const court = 'brick:#dfb8a3'
const gutter = 'enamel:#4d565c'

// Concave shoulder from (a, y) up and in to (b, v).
function sweep(a: number, y: number, b: number, v: number, steps = 7): Vec2[] {
  return arc(a, v, a - b, v - y, -Math.PI / 2, -Math.PI, steps)
}
function coping(k: Kit, line: Vec2[], z: number, depth: number, finish = lead, lift = 0.045) {
  for (const s of sides)
    ribbon(
      k,
      line.map(([x, y]): Vec2 => [s * x, y + lift]),
      z,
      0.09,
      depth,
      finish
    )
}

// Rubbed-brick scroll pediment with a carved cartouche.
function pediment(k: Kit, y: number, half: number, rise: number, z: number) {
  for (const s of sides) {
    const line = Array.from({ length: 7 }, (_, i): Vec2 => {
      const t = i / 6
      return [s * half * (1 - 0.8 * t), y + rise * (0.5 - 0.5 * Math.cos(Math.PI * t))]
    })
    ribbon(k, line, z, 0.11, 0.24, carved)
    k.cyl(s * half * 0.17, y + rise * 0.93, z, 0.11, 0.11, 0.26, carved, 10, Math.PI / 2)
  }
}

// The two garden gables are the same. The wall stands on z = 0.
function gardenGable(k: Kit, base: number) {
  const half = wing / 2
  const shoulder = sweep(2.92, 8.5, 1.92, 9.62)
  const dome = arc(0, 11.3, 0.96, 0.84, 0, Math.PI / 2, 8)
  shapedWall(
    k,
    [
      [half, base],
      [half, 8.32],
      [2.92, 8.36],
      ...shoulder,
      [1.92, 10.02],
      [1.6, 10.04],
      ...sweep(1.6, 10.16, 0.94, 10.95, 4),
      [0.92, 11.3],
      ...dome,
    ],
    0,
    -0.38,
    red
  )
  coping(k, shoulder, -0.19, 0.5)
  coping(k, dome, -0.14, 0.56)
  ribbon(k, arc(0, 11.27, 0.84, 0.72, 0, Math.PI, 12), 0.05, 0.13, 0.16, carved)
  // Broad corner pilasters, capped by a small upper pier and lead.
  for (const s of sides) {
    const x = s * (half - 0.41)
    k.box(x, (6.56 + base) / 2, 0.02, 0.82, 6.56 - base, 0.2, rubbed)
    k.box(x, 0.36, 0.05, 0.92, 0.5, 0.24, rubbed)
    k.box(x, 6.63, 0.05, 0.98, 0.17, 0.36, carved)
    k.box(x, 6.74, 0.04, 1.02, 0.05, 0.42, lead)
    k.box(x, 7.52, -0.03, 0.72, 1.52, 0.24, rubbed)
    k.box(x, 8.32, -0.08, 0.9, 0.13, 0.5, carved)
    k.box(x, 8.41, -0.08, 0.94, 0.05, 0.54, lead)
  }
  // String and plinth across the plain brick on each side of the centre.
  for (const s of sides) {
    k.box(s * 2.38, 6.63, 0.03, 0.96, 0.12, 0.13, carved)
    k.box(s * 2.38, 0.36, 0.02, 0.96, 0.44, 0.08, rubbed)
  }
  // Centrepiece in finer brick, one sheet behind both sets of windows.
  k.box(0, (10 + base) / 2, 0.02, 3.8, 10 - base, 0.08, rubbed)
  const lower = 1.12,
    upper = 5.86
  for (const [low, spring, side] of [
    [lower, 3.0, 2.92],
    [upper, 7.94, 7.82],
  ]) {
    k.at(0, 0, 0.06, 0, () => {
      archedWindow(k, 0, low, spring, 1.24, 4, low === lower ? 5 : 6)
      for (const s of sides) panes(k, s * 1.27, low, 0.62, side - low, 2, low === lower ? 5 : 6, { mid: false })
    })
    // Slim pilasters between the lights, a moulded arch and its keystone.
    for (const x of [-1.77, -0.79, 0.79, 1.77]) {
      const w = Math.abs(x) > 1 ? 0.24 : 0.2
      k.box(x, (low + side) / 2, 0.1, w, side - low, 0.12, rubbed)
      k.box(x, side + 0.02, 0.13, w + 0.12, 0.13, 0.2, carved)
    }
    for (const s of sides) k.box(s * 1.28, side + 0.06, 0.1, 0.9, 0.1, 0.14, carved)
    ribbon(k, arc(0, spring, 0.71, 0.71, 0, Math.PI, 12), 0.09, 0.14, 0.12, carved)
    k.box(0, spring + 0.86, 0.14, 0.2, 0.42, 0.2, carved)
    k.box(0, low - 0.09, 0.1, 3.86, 0.12, 0.2, carved)
  }
  // Sunk panels over the side lights.
  for (const [y, h] of [
    [3.62, 0.86],
    [8.72, 1.24],
  ])
    for (const s of sides) {
      for (const d of [-0.36, 0.36]) k.box(s * 1.32 + d, y, 0.08, 0.06, h, 0.06, carved)
      for (const d of [-h / 2, h / 2]) k.box(s * 1.32, y + d, 0.08, 0.78, 0.06, 0.06, carved)
    }
  k.box(0, 4.3, 0.1, 3.94, 0.14, 0.26, carved)
  pediment(k, 4.42, 1.24, 0.42, 0.16)
  k.ball(0, 5.02, 0.13, 0.3, 0.36, 0.13, carved)
  for (const s of sides) {
    k.ball(s * 0.24, 5.3, 0.13, 0.17, 0.14, 0.1, carved)
    k.ball(s * 0.42, 4.68, 0.13, 0.2, 0.12, 0.1, carved)
  }
  for (const s of sides)
    for (let i = 0; i < 4; i++) k.box(s * 1.4, 4.62 + i * 0.29, 0.08, 0.92, 0.23, 0.06, rubbed)
  // Carved swags each side of the upper keystone.
  for (const s of sides) {
    const drop = Array.from({ length: 6 }, (_, i): Vec2 => {
      const t = i / 5
      return [s * (0.2 + 0.62 * t), 9.34 - 0.34 * Math.sin(Math.PI * t) + 0.12 * t]
    })
    ribbon(k, drop, 0.12, 0.13, 0.11, carved)
    k.box(s * 0.83, 9.2, 0.11, 0.13, 0.48, 0.1, carved)
  }
  k.box(0, 9.83, 0.05, 3.94, 0.1, 0.22, rubbed)
  k.box(0, 9.99, 0.0, 4.16, 0.17, 0.62, carved)
  k.box(0, 10.09, 0.0, 4.22, 0.05, 0.68, lead)
  // The little upper stage. Two blind niches between short pilasters.
  for (const s of sides) {
    volute(k, s * 1.24, 10.4, -0.06, 0.28)
    k.box(s * 0.78, 10.68, 0.03, 0.22, 1.1, 0.12, rubbed)
    k.box(s * 0.27, 10.5, 0.01, 0.2, 0.42, 0.03, '#372a28')
    k.cyl(s * 0.27, 10.71, 0.01, 0.1, 0.1, 0.03, '#372a28', 12, Math.PI / 2)
  }
  k.box(0, 10.68, 0.03, 0.14, 1.1, 0.12, rubbed)
  k.box(0, 11.26, 0.02, 2.02, 0.12, 0.24, carved)
  k.box(0, 11.7, 0.02, 0.12, 0.76, 0.08, rubbed)
  finial(k, 0, 12.18, -0.12, 0.82)
}

function consoles(k: Kit) {
  // Four long brackets carry the porch roof.
  for (const x of [-1.77, -1.17, 1.17, 1.77]) {
    k.box(x, 1.95, 0.05, 0.4, 0.16, 0.24, carved)
    k.box(x, 2.12, 0.04, 0.32, 0.2, 0.2, rubbed)
    for (const [y, h, d] of [
      [2.4, 0.4, 0.16],
      [2.76, 0.34, 0.25],
      [3.06, 0.28, 0.4],
      [3.32, 0.26, 0.58],
      [3.56, 0.24, 0.78],
    ]) {
      k.box(x, y, d / 2, 0.29, h, d, rubbed)
      for (const s of [-0.08, 0, 0.08]) k.box(x + s, y, d + 0.012, 0.035, h, 0.028, carved)
    }
    k.box(x, 3.71, 0.44, 0.35, 0.08, 0.9, carved)
  }
}

function porch(k: Kit, step: number) {
  const w = 1.86,
    spring = 2.12
  // White doors under a radial fanlight, both set in one arch.
  k.box(0, (step + spring) / 2, 0.03, w, spring - step, 0.06, white)
  fanlight(k, 0, spring, w, 8, 0.13, 0.02)
  k.box(0, spring + 0.42, 0.075, 0.13, 0.86, 0.07, white)
  for (const s of sides) {
    const x = s * 0.45
    panes(k, x, 1.18, 0.7, 0.86, 3, 3, { frame: 0.055, cill: false, z: 0.03 })
    k.box(x, 0.64, 0.075, 0.6, 0.72, 0.03, '#d3cfc3')
    k.box(x, 0.64, 0.085, 0.48, 0.6, 0.03, white)
    k.ball(s * 0.12, 1.06, 0.13, 0.04, 0.04, 0.04, 'metal:#5b4a32')
    k.box(s * 0.045, 1.12, 0.07, 0.03, 1.98, 0.03, '#cfcbc0')
  }
  ribbon(k, arc(0, spring, w / 2 + 0.09, w / 2 + 0.09, 0, Math.PI, 14), 0.05, 0.19, 0.14, rubbed)
  for (const s of sides) k.box(s * (w / 2 + 0.09), (step + spring) / 2, 0.05, 0.19, spring - step, 0.14, rubbed)
  k.box(0, step - 0.03, 0.3, w + 0.5, 0.18, 0.72, 'stone:#d5c7a6')
  consoles(k)
  k.box(0, 3.8, 0.52, 4.86, 0.09, 1.1, white)
  k.box(0, 3.9, 0.53, 4.98, 0.13, 1.16, white)
  k.box(0, 3.985, 0.52, 5.04, 0.05, 1.2, lead)
  // Lantern under the porch roof.
  k.rod(0, 3.76, 0.5, 0, 3.5, 0.5, 0.012, iron, 5)
  k.cyl(0, 3.4, 0.5, 0.08, 0.11, 0.2, '#d9dcd2', 8)
  k.cyl(0, 3.53, 0.5, 0.03, 0.12, 0.07, iron, 8)
}

// The entrance tower, front on z = 0.
function tower(k: Kit, base: number, step: number) {
  const half = 2.14
  const foot = sweep(2.02, 9.96, 1.34, 10.9)
  const dome = arc(0, 12.2, 0.84, 0.78, 0, Math.PI / 2, 8)
  shapedWall(
    k,
    [
      [half, base],
      [half, 9.84],
      [2.02, 9.86],
      ...foot,
      [1.32, 11.22],
      [1.22, 11.24],
      ...sweep(1.22, 11.34, 0.82, 11.95, 4),
      [0.8, 12.2],
      ...dome,
    ],
    0,
    -0.4,
    red
  )
  coping(k, foot, -0.2, 0.5)
  coping(k, dome, -0.15, 0.56, carved)
  ribbon(k, arc(0, 12.2, 0.72, 0.66, 0, Math.PI, 12), 0.05, 0.13, 0.16, carved)
  k.at(0, 0, 0.02, 0, () => porch(k, step))
  k.box(0, (3.7 + base) / 2, 0.005, 4.28, 3.7 - base, 0.04, rubbed)
  for (const s of sides) k.box(s * 1.56, 0.5, 0.05, 1.18, 1.0, 0.1, rubbed)
  // Rusticated quoins beside each sash and fluted pilasters at the corners.
  for (const [low, high] of [
    [4.1, 6.68],
    [6.98, 9.62],
  ]) {
    for (const s of sides) {
      k.box(s * 1.88, (low + high) / 2, 0.05, 0.5, high - low, 0.16, rubbed)
      if (low > 6) for (const d of [-0.12, 0, 0.12]) k.box(s * 1.88 + d, 8.3, 0.135, 0.05, 2.1, 0.03, carved)
      const n = 7
      for (let i = 0; i < n; i++)
        k.box(s * 1.0, low + ((i + 0.5) * (high - low)) / n, 0.04, 0.46, (high - low) / n - 0.05, 0.12, rubbed)
    }
  }
  k.at(0, 0, 0.03, 0, () => {
    panes(k, 0, 4.36, 1.24, 2.24, 3, 4, { frame: 0.12, rail: 0.5 })
    panes(k, 0, 7.8, 1.18, 1.72, 3, 4, { frame: 0.12, rail: 0.5 })
  })
  k.box(0, 7.32, 0.04, 1.42, 0.66, 0.1, rubbed)
  k.box(0, 4.18, 0.06, 4.3, 0.16, 0.18, rubbed)
  k.box(0, 6.81, 0.03, 4.5, 0.18, 0.46, carved)
  pediment(k, 6.88, 0.8, 0.36, 0.2)
  k.ball(0, 7.2, 0.2, 0.17, 0.12, 0.08, carved)
  k.box(0, 9.68, 0.04, 4.4, 0.12, 0.3, rubbed)
  k.box(0, 9.86, 0.02, 4.66, 0.18, 0.62, carved)
  k.box(0, 9.96, 0.02, 4.72, 0.05, 0.68, lead)
  for (const s of sides) k.cyl(s * 1.98, 10.13, -0.14, 0.17, 0.17, 0.34, carved, 12, Math.PI / 2)
  // Carved panel with a swag, then the domed top stage between scrolls.
  k.box(0, 10.56, 0.02, 1.24, 0.86, 0.07, carved)
  k.box(0, 10.56, 0.04, 1.08, 0.7, 0.07, rubbed)
  const swag = Array.from(
    { length: 7 },
    (_, i): Vec2 => [-0.4 + (i * 0.8) / 6, 10.72 - 0.22 * Math.sin((Math.PI * i) / 6)]
  )
  ribbon(k, swag, 0.1, 0.16, 0.1, carved)
  for (const s of sides) {
    k.box(s * 0.42, 10.6, 0.1, 0.14, 0.48, 0.1, carved)
    for (let i = 0; i < 4; i++) k.box(s * 0.98, 10.2 + i * 0.25, 0.02, 0.5, 0.2, 0.08, rubbed)
  }
  k.box(0, 11.18, 0.0, 2.84, 0.16, 0.56, carved)
  for (const s of sides) {
    volute(k, s * 1.04, 11.5, -0.06, 0.24)
    k.box(s * 0.7, 11.72, 0.03, 0.2, 0.92, 0.12, rubbed)
  }
  k.box(0, 11.72, 0.03, 0.16, 0.92, 0.12, rubbed)
  k.box(0, 12.18, 0.02, 1.78, 0.11, 0.22, carved)
  k.box(0, 12.56, 0.02, 0.14, 0.7, 0.1, rubbed)
  finial(k, 0, 12.98, -0.14, 0.88)
}

// One half of the main garden front, two storeys of three sashes.
function range(k: Kit, w: number, columns: number[], base: number) {
  k.box(0, (6.6 + base) / 2, -0.15, w, 6.6 - base, 0.3, red)
  k.box(0, 0.3, 0.02, w, 0.36, 0.07, rubbed)
  // White plaster frieze under the eaves with a swag over each window.
  k.box(0, 6.93, -0.13, w, 0.7, 0.3, white)
  k.box(0, 6.61, 0.03, w, 0.07, 0.08, white)
  k.box(0, 7.2, 0.07, w, 0.1, 0.2, white)
  k.box(0, 7.32, 0.1, w, 0.13, 0.32, gutter)
  for (const x of columns) {
    panes(k, x, 1.12, 1.24, 2.12, 3, 4, { frame: 0.12, rail: 0.5 })
    k.box(x, 3.3, 0.07, 1.42, 0.1, 0.2, white)
    panes(k, x, 4.36, 1.24, 2.22, 3, 4, { frame: 0.12, rail: 0.5 })
    k.box(x, 6.88, 0.035, 1.3, 0.42, 0.03, '#e6e3da')
    const swag = Array.from(
      { length: 6 },
      (_, i): Vec2 => [x - 0.46 + i * 0.184, 7.0 - 0.16 * Math.sin((Math.PI * i) / 5)]
    )
    ribbon(k, swag, 0.06, 0.1, 0.06, white)
    for (const u of [-0.48, 0, 0.48]) k.box(x + u, u ? 6.93 : 6.88, 0.06, 0.12, u ? 0.26 : 0.16, 0.07, white)
    k.box(x, 3.92, 0.02, 1.24, 0.5, 0.05, rubbed)
  }
}

// Panelled gable with a round cap, used where the rear wings meet the
// library roofs. The clip keeps a neighbour's coping out of the valley.
const cap: Vec2[] = [
  [4.45, 7.8],
  [4, 8.2],
  [3, 9.12],
  [2.1, 10.04],
  [1.3, 11],
  [0.86, 11.66],
]
function capped(k: Kit, base: number, shift: number, clip: number[]) {
  const round = arc(0, 12.02, 0.86, 0.86, 0, Math.PI / 2, 7)
  shapedWall(k, [[4.45, base], ...cap, [0.74, 11.7], [0.74, 12], ...round], shift, shift - 0.34, red)
  sides.forEach((s, i) => {
    const line = [...cap].reverse().filter(([x]) => x <= clip[i] + 0.01)
    ribbon(
      k,
      line.map(([x, y]): Vec2 => [s * x, y + 0.05]),
      shift - 0.17,
      0.1,
      0.46,
      lead
    )
  })
  ribbon(k, arc(0, 12.02, 0.88, 0.88, 0, Math.PI, 12), shift - 0.17, 0.1, 0.5, lead)
  k.box(0, 11.98, shift - 0.1, 1.9, 0.12, 0.4, carved)
}

// White timber dormers over the east and west walls.
function boxDormer(k: Kit, x: number, z: number, w: number, lights: number, depth: number) {
  k.at(x, 0, z, 0, () => {
    const low = eaves + 0.1,
      top = 9.2
    k.box(0, (low + top) / 2, -depth / 2 - 0.04, w - 0.08, top - low, depth, lead)
    const pitch = w / lights
    for (let i = 0; i < lights; i++)
      panes(k, (i + 0.5) * pitch - w / 2, low, pitch + 0.02, top - low, 3, 4, {
        frame: 0.08,
        rail: 0.5,
        z: 0.01,
      })
    k.box(0, top + 0.05, 0.02, w + 0.3, 0.12, 0.42, white)
    plane(
      k,
      [
        [-w / 2 - 0.15, top + 0.11, 0.22],
        [w / 2 + 0.15, top + 0.11, 0.22],
        [w / 2 + 0.15, top + 0.24, -depth],
        [-w / 2 - 0.15, top + 0.24, -depth],
      ],
      lead
    )
    // Little central pediment on the cornice.
    k.tri([-0.62, top + 0.1, 0.23], [0.62, top + 0.1, 0.23], [0, top + 0.42, 0.23], white)
    for (const s of sides)
      plane(
        k,
        [
          [s * 0.66, top + 0.1, 0.26],
          [0, top + 0.46, 0.26],
          [0, top + 0.46, -0.6],
          [s * 0.66, top + 0.1, -0.6],
        ],
        lead
      )
  })
}

function downpipe(k: Kit, x: number, top: number) {
  k.cyl(x, top / 2, 0.11, 0.055, 0.055, top, gutter, 8)
  k.box(x, top + 0.12, 0.13, 0.26, 0.3, 0.22, gutter)
}

// The east side to the Garrod court. Large ground-floor lights, bull’s eyes
// under a string that rises over them, and a single plain bay by Fawcett.
function eastWing(k: Kit, w: number) {
  k.box(0, 0.3, 0.02, w, 0.36, 0.07, rubbed)
  k.box(0, eaves - 0.02, 0.05, w, 0.12, 0.3, gutter)
  const at = (x: number) => x - w / 2
  for (const x of [1.75, 5.45]) {
    const u = at(x)
    for (const s of [-1, 0, 1]) panes(k, u + s * 0.83, 0.98, 0.86, 2.56, 3, 6, { frame: 0.07, rail: 0.5 })
    k.box(u, 3.66, 0.08, 2.78, 0.13, 0.22, carved)
    k.cyl(u, 5.18, 0.03, 0.58, 0.58, 0.12, white, 24, Math.PI / 2)
    k.cyl(u, 5.18, 0.05, 0.47, 0.47, 0.12, 'glass:#354153', 24, Math.PI / 2)
    k.cyl(u, 5.18, 0.06, 0.17, 0.17, 0.13, white, 12, Math.PI / 2)
    k.cyl(u, 5.18, 0.07, 0.12, 0.12, 0.13, 'glass:#354153', 12, Math.PI / 2)
    for (let i = 0; i < 8; i++) {
      const t = (Math.PI * i) / 4
      k.box(u + 0.32 * Math.cos(t), 5.18 + 0.32 * Math.sin(t), 0.115, 0.32, 0.035, 0.03, white, 0, 0, t)
    }
    ribbon(k, arc(u, 5.5, 0.92, 0.62, Math.PI, 0, 9), 0.05, 0.11, 0.18, carved)
    boxDormer(k, u, -0.35, 2.7, 3, 2)
  }
  const n = at(9.75)
  panes(k, n, 1.18, 1.3, 1.78, 4, 4, { mid: true, rail: 0.5 })
  k.box(n, 3.03, 0.07, 1.5, 0.1, 0.2, white)
  panes(k, n, 4.02, 1.16, 1.72, 4, 4, { mid: true, rail: 0.5 })
  k.box(n, 6.62, 0.02, 1.14, 0.78, 0.06, carved)
  boxDormer(k, n, -0.35, 1.16, 1, 2)
  // String between the bull’s eyes.
  for (const [a, b] of [
    [0, 0.83],
    [2.67, 4.53],
    [6.37, w],
  ])
    k.box(at((a + b) / 2), 5.55, 0.05, b - a, 0.11, 0.18, carved)
  downpipe(k, at(3.6), 5.9)
  downpipe(k, at(7.72), 5.9)
}

// East return of the garden gable. One big light on each floor under a
// second, smaller shaped gable.
function gableReturn(k: Kit, w: number, base: number, detailed: boolean) {
  k.box(0, 0.36, 0.02, w, 0.44, 0.07, rubbed)
  k.box(0, 6.63, 0.03, w, 0.12, 0.13, carved)
  k.box(0, block - 0.03, 0.05, w, 0.12, 0.3, gutter)
  const near = detailed ? -w / 2 + 0.41 : w / 2 - 0.41
  k.box(near, (6.56 + base) / 2, 0.02, 0.82, 6.56 - base, 0.2, rubbed)
  k.box(near, 7.52, -0.03, 0.72, 1.52, 0.24, rubbed)
  if (!detailed) {
    for (const x of [-w / 2 + 1.7, -w / 2 + 4.4]) {
      panes(k, x, 1.12, 1.24, 2.12, 3, 4, { frame: 0.12, rail: 0.5 })
      panes(k, x, 4.3, 1.24, 2.12, 3, 4, { frame: 0.12, rail: 0.5 })
    }
    return
  }
  const u = -w / 2 + 3.9
  k.at(u, 0, 0, 0, () => {
    const foot = sweep(1.72, 8.62, 1.05, 9.5, 5)
    const round = arc(0, 9.86, 1.02, 0.66, 0, Math.PI / 2, 7)
    shapedWall(k, [[1.72, 6.7], [1.72, 8.6], ...foot, [0.94, 9.52], [0.94, 9.84], ...round], 0.03, -0.34, red)
    coping(k, foot, -0.15, 0.46)
    coping(k, round, -0.15, 0.5)
    k.box(0, 9.84, -0.05, 2.14, 0.12, 0.4, carved)
    for (const s of [-1, 0, 1]) {
      panes(k, s * 0.75, 1.02, 0.78, 2.6, 3, 6, { frame: 0.07, rail: 0.5, z: 0.02 })
      panes(k, s * 0.68, 5.5, 0.7, 2.7, 2, 6, { frame: 0.07, rail: 0.5, z: 0.05 })
    }
    k.box(0, 3.72, 0.1, 2.6, 0.13, 0.26, carved)
    pediment(k, 3.8, 1.2, 0.44, 0.14)
    k.box(0, 8.3, 0.1, 2.4, 0.13, 0.26, carved)
    for (const s of sides) k.box(s * 1.34, 6.86, 0.06, 0.2, 2.76, 0.12, rubbed)
  })
  panes(k, w / 2 - 2.2, 1.12, 1.24, 2.12, 3, 4, { frame: 0.12, rail: 0.5 })
  panes(k, w / 2 - 2.2, 4.3, 1.24, 2.12, 3, 4, { frame: 0.12, rail: 0.5 })
  downpipe(k, w / 2 - 0.3, 5.9)
}

// Low bays with a run of white lights under a cornice and a lead flat. A
// glazed door takes the middle light of one side, where a path ends.
function lowBay(k: Kit, ring: Vec2[], base: number, top: number, door = -1) {
  for (let i = 1; i < ring.length; i++)
    side(k, ring[i - 1], ring[i], (w) => {
      k.box(0, (0.82 + base) / 2, -0.14, w, 0.82 - base, 0.28, red)
      k.box(0, 0.8, 0, w + 0.05, 0.1, 0.36, carved)
      k.box(0, (top + 3.38) / 2, -0.14, w, top - 3.38, 0.28, white)
      k.box(0, top - 0.06, 0.03, w + 0.1, 0.14, 0.44, white)
      k.box(0, top + 0.03, 0.03, w + 0.12, 0.05, 0.5, lead)
      k.box(0, 2.1, -0.16, w, 2.58, 0.12, white)
      const n = Math.max(1, Math.round(w / 0.8))
      if (w > 0.5)
        for (let j = 0; j < n; j++)
          panes(k, w * ((j + 0.5) / n - 0.5), 0.86, w / n, 2.54, 2, 5, { frame: 0.07, cill: false, z: -0.08 })
      if (i !== door) return
      const d = w / n + 0.06
      k.box(0, (3.4 + base) / 2, 0.02, d, 3.4 - base, 0.1, white)
      k.box(0, 0.5, 0.075, d - 0.3, 0.5, 0.02, '#dedbd1')
      for (const s of sides)
        for (let j = 0; j < 4; j++)
          k.box((s * (d - 0.24)) / 4, 1.12 + j * 0.42, 0.075, (d - 0.36) / 2, 0.36, 0.02, 'glass:#354153')
      k.box(0, 2.98, 0.075, d - 0.24, 0.5, 0.02, 'glass:#354153')
      k.box(d / 2 - 0.1, 1.02, 0.1, 0.05, 0.14, 0.05, '#8f7a4c')
      k.box(0, 0.02, 0.24, d + 0.2, 0.16, 0.4, 'stone:#c9bda8')
    })
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length,
    cz = ring.reduce((s, p) => s + p[1], 0) / ring.length
  for (let i = 1; i <= ring.length; i++) {
    const a = ring[i - 1],
      b = ring[i % ring.length]
    plane(
      k,
      [
        [cx, top + 0.04, cz],
        [a[0], top + 0.04, a[1]],
        [b[0], top + 0.04, b[1]],
      ],
      leadFlat
    )
  }
}

// Plain brick with one-over-one sashes, for walls only seen from above.
function plainWall(k: Kit, w: number, bays: number, top: number) {
  k.box(0, top - 0.04, 0.05, w, 0.12, 0.28, gutter)
  for (let i = 0; i < bays; i++)
    for (const y of [2.1, 5.3]) plainSash(k, w * ((i + 0.5) / bays - 0.5), y, 0, 1.12, 1.96)
}

const model: BuildingDetail = {
  id: 'w121541418',
  name: 'Sidgwick Hall',
  partOf: 'w628604790',
  view: [-643, 474, -643, 458.6, 6],
  wall: red,
  roof: tile,
  eaves,
  roofRise: 4.65,
  mass(k, site) {
    const level = foundationLevel(site)
    inFrame(k, site, 6, 7, (p, base) => {
      const w = p[7][0],
        mid = w / 2
      const x0 = wing,
        x1 = w - wing
      const tz = 0.1
      const step =
        k.scope === 'building'
          ? 0.12
          : walkHeight(
              site.points[6][0] + (site.points[7][0] - site.points[6][0]) / 2,
              site.points[6][1] + (site.points[7][1] - site.points[6][1]) / 2 + 0.6
            ) -
            level +
            0.13

      // Garden front.
      for (const x of [x0 / 2, w - x0 / 2]) k.at(x, 0, 0, 0, () => gardenGable(k, base))
      sidgwickClimbers(k, mid, recess)
      k.at(mid, 0, tz, 0, () => tower(k, base, step))
      const half = 2.14
      for (const s of sides) {
        const a = s < 0 ? x0 : mid + half,
          b = s < 0 ? mid - half : x1
        const c = (a + b) / 2
        k.at(c, 0, recess, 0, () =>
          range(
            k,
            b - a,
            [4.25, 7.1, 9.95].map((d) => mid + s * d - c),
            base
          )
        )
        k.at(mid + s * (half + 0.4), 0, recess, 0, () => downpipe(k, 0, 6.3))
        for (const d of [4.25, 7.05, 9.85])
          roundDormer(k, mid + s * d, recess - 0.36, eaves + 0.5, 9.62, 1.5, 2.4)
      }

      // Main roof, its lead flat and the parapet gables at each end.
      const front = -4.7,
        back = -8.2,
        rear = p[20][1]
      const high = flat - 0.04
      plane(
        k,
        [
          [x0, eaves, recess + 0.12],
          [x1, eaves, recess + 0.12],
          [x1, high, front],
          [x0, high, front],
        ],
        tile
      )
      plane(
        k,
        [
          [x1, eaves, rear - 0.12],
          [x0, eaves, rear - 0.12],
          [x0, high, back],
          [x1, high, back],
        ],
        tile
      )
      k.box(mid, flat - 0.06, (front + back) / 2, x1 - x0, 0.1, front - back, leadFlat)
      for (const [z, s] of [
        [front, 1],
        [back, -1],
      ]) {
        k.box(mid, flat - 0.06, z + s * 0.05, x1 - x0, 0.36, 0.12, white)
        k.box(mid, flat + 0.12, z + s * 0.1, x1 - x0, 0.07, 0.26, white)
      }
      const chimneys = [-11.72, -7, -1.86, 1.86, 7, 11.72].map((d) => mid + d)
      for (const z of [front - 0.2, back + 0.2])
        for (let i = 1; i < chimneys.length; i++) {
          if (i === 3 && z > -6) continue
          const a: Vec2 = [chimneys[i - 1] + 0.56, z],
            b: Vec2 = [chimneys[i] - 0.56, z]
          balustrade(k, a, b, flat, z > -6)
        }
      for (const x of chimneys) {
        stack(k, x, front - 0.12, 9.7, 14.35)
        stack(k, x, back + 0.12, 9.7, 14.05, 1.12, 0.84)
      }
      for (const [x, s] of [
        [x0 + 0.17, 1],
        [x1 - 0.17, -1],
      ])
        k.at(x, 0, (recess + rear) / 2, (s * Math.PI) / 2, () => {
          const reach = (recess - rear) / 2
          // The party wall climbs the slope in two hollow steps, each under
          // a cap of lead, as far as the foot of the end stack.
          const line = (
            [
              [-0.02, 8],
              [0.14, 8.04],
              [0.36, 8.2],
              [0.56, 8.5],
              [0.7, 8.9],
              [0.79, 9.35],
              [0.83, 9.82],
              [1.08, 9.86],
              [1.3, 9.98],
              [1.5, 10.24],
              [1.66, 10.6],
              [1.8, 11.02],
              [1.98, 11.42],
              [2.26, 11.76],
              [2.7, 11.98],
              [3.5, 12.06],
            ] as Vec2[]
          ).map(([t, y]): Vec2 => [reach - t, y])
          shapedWall(k, [[reach, 6.9], ...line, [reach - 3.52, 12.34], [0, 12.35]], 0.17, -0.17, red)
          coping(k, line, 0, 0.42)
          k.box(0, 12.39, 0, 2 * (reach - 3.5), 0.1, 0.44, lead)
        })

      // Tower roof, running back into the main slope.
      {
        const slope = (high - eaves) / (recess + 0.12 - front)
        const reach = (y: number) => recess + 0.12 - (y - eaves) / slope
        for (const s of sides) {
          const x = mid + s * half
          plane(
            k,
            [
              [x + s * 0.12, 9.66, tz - 0.3],
              [mid, 11.2, tz - 0.3],
              [mid, 11.2, reach(11.2)],
              [x + s * 0.12, 9.66, reach(9.66)],
            ],
            tile
          )
          const f: Vec2 = [x, tz - 0.39],
            r: Vec2 = [x, reach(9.66) - 0.3]
          side(k, s > 0 ? f : r, s > 0 ? r : f, (d) => {
            k.box(0, (9.7 + base) / 2, -0.15, d, 9.7 - base, 0.3, red)
            k.box(0, 9.62, 0.05, d, 0.12, 0.24, carved)
          })
        }
      }

      // The blocks behind the garden gables, one ridge each.
      const south = -16.9
      const blocks: [number, number, number, number][] = [
        [0, x0, 0, south],
        [x1, w, 1, p[8][1]],
      ]
      for (const [a, b, east, end] of blocks) {
        const ridge = (a + b) / 2,
          top = 10.72,
          eave = block - 0.06
        // The front slopes back from the shoulders of the gable.
        const peak: Point = [ridge, top, -2.3]
        plane(k, [[a - 0.1, eave, -0.34], [b + 0.1, eave, -0.34], peak], tile)
        for (const x of [a, b]) {
          const e = x + (x === a ? -0.16 : 0.16)
          plane(k, [[e, eave, -0.34], peak, [ridge, top, end - 0.1], [e, eave, end - 0.1]], tile)
        }
        k.rod(...peak, ridge, top, end, 0.1, 'slate:#a86a52', 6)
        // Inner wall towards the main range, standing proud of the recess.
        const inner = east ? a : b
        const n: Vec2 = [inner, 0],
          m: Vec2 = [inner, end]
        wall(k, east ? m : n, east ? n : m, base, block, red)
        k.at(inner, 0, -0.45, 0, () => k.box(0, 6.63, 0, 0.36, 0.12, 0.94, carved))
      }
      wall(k, [0, south], [0, p[5][1]], base, block, red, (d) => plainWall(k, d, 0, block))
      wall(k, [0, p[5][1]], p[6], base, block, red, (d) => gableReturn(k, d, base, false))
      wall(k, p[7], p[8], base, block, red, (d) => gableReturn(k, d, base, true))

      westWing(k, p, base, south)
      eastRange(k, p, base)

      // The rear of the main range and its low projection in the court.
      wall(k, [x1, p[15][1]], [x0, p[20][1]], base, eaves, court, (d) => plainWall(k, d, 7, eaves))
      for (const i of [15, 16, 17, 18]) if (i !== 15) wall(k, p[i], p[i + 1], base, 5.1, court)
      k.box(
        (p[17][0] + p[18][0]) / 2,
        5.08,
        (p[17][1] + p[16][1]) / 2,
        p[17][0] - p[18][0],
        0.1,
        p[16][1] - p[17][1],
        leadFlat
      )
    })
    sidgwickGrounds(k)
    return true
  },
}

// West wing over the low canted bay. A north range with a cross gable to
// the west and a lean-to in the corner.
function westWing(k: Kit, p: Vec2[], base: number, south: number) {
  const eave = 8,
    top = 11.9,
    ridge = 2.05
  const north = p[26][1]
  const right = p[20][0]
  const west: Vec2[] = [
    [-3.88, south],
    [p[27][0], p[27][1]],
    [p[26][0], north],
  ]
  for (let i = 1; i < west.length; i++) {
    const [a, y] = west[i - 1],
      [b, v] = west[i]
    plane(
      k,
      [
        [a - 0.12, eave, y],
        [b - 0.12, eave, v],
        [ridge, top, v],
        [ridge, top, y],
      ],
      tile
    )
  }
  plane(
    k,
    [
      [right + 0.12, eave, south],
      [right + 0.12, eave, north],
      [ridge, top, north],
      [ridge, top, south],
    ],
    tile
  )
  k.rod(ridge, top, south, ridge, top, north, 0.1, 'slate:#a86a52', 6)
  // Brick end over the lower roof to the south.
  plane(
    k,
    [
      [-3.88, base, south],
      [right, base, south],
      [right, eave, south],
      [ridge, top + 0.02, south],
      [-3.88, eave, south],
    ],
    red
  )
  for (const s of sides) {
    const e = s < 0 ? -3.88 : right
    ribbon(
      k,
      [
        [e, eave + 0.06],
        [ridge, top + 0.1],
      ],
      south + 0.02,
      0.12,
      0.4,
      'slate:#a86a52'
    )
  }
  wall(k, p[26], p[27], base, eave, red)
  wall(k, p[27], [-3.88, south], base, eave, red, (d) => {
    k.box(0, eave - 0.04, 0.05, d, 0.12, 0.3, gutter)
    k.box(0, 0.36, 0.02, d, 0.44, 0.07, rubbed)
    k.box(0, 4, 0.03, d, 0.12, 0.13, carved)
    for (const x of [-d / 2 + 1.7, -d / 2 + 4.4]) {
      panes(k, x, 1.12, 1.24, 2.12, 3, 4, { frame: 0.12, rail: 0.5 })
      panes(k, x, 4.7, 1.24, 2.12, 3, 4, { frame: 0.12, rail: 0.5 })
    }
  })
  // Cross gable on the projecting bay.
  const n = -22.06,
    c = (n + south) / 2,
    reach = (south - n) / 2
  const x = p[29][0]
  side(k, [x, n], [x, south], (d) => {
    const shoulder = sweep(reach - 0.4, 8.5, 1.05, 10.3)
    const round = arc(0, 10.7, 0.98, 0.72, 0, Math.PI / 2, 7)
    shapedWall(
      k,
      [[reach, base], [reach, 8.36], [reach - 0.4, 8.38], ...shoulder, [0.9, 10.32], [0.9, 10.68], ...round],
      0,
      -0.36,
      red
    )
    coping(k, shoulder, -0.18, 0.48)
    coping(k, round, -0.18, 0.5)
    k.box(0, 10.68, -0.1, 2.06, 0.12, 0.42, carved)
    k.box(0, 0.36, 0.02, d, 0.44, 0.07, rubbed)
    k.box(0, 4, 0.03, d, 0.12, 0.13, carved)
    k.box(0, 8.3, 0.03, d, 0.14, 0.16, carved)
    for (const s of sides) {
      panes(k, s * 1.15, 1.12, 1.24, 2.12, 3, 4, { frame: 0.12, rail: 0.5 })
      panes(k, s * 1.15, 4.7, 1.24, 2.12, 3, 4, { frame: 0.12, rail: 0.5 })
    }
  })
  const run = (top - eave) / (ridge + 3.88)
  for (const s of sides) {
    const z = c + s * reach
    plane(
      k,
      [
        [x + 0.3, 8.3, z],
        [x + 0.3, 10.7, c],
        [ridge - (top - 10.7) / run, 10.7, c],
        [ridge - (top - 8.3) / run, 8.3, z],
      ],
      tile
    )
  }
  wall(k, [x, south], [-3.6, south], base, 8.36, red, undefined, 0.34)
  wall(k, [-3.6, n], [x, n], base, 8.36, red, undefined, 0.34)

  // Lean-to in the corner. The low bay continues round to the gable.
  const low = 4.9
  const corner = p[30],
    end = p[0]
  wall(k, [x, south], corner, base, low, red, (d) => {
    k.box(0, low - 0.04, 0.05, d, 0.12, 0.3, gutter)
    for (const u of [-d / 4, d / 4]) panes(k, u, 1.12, 1.24, 2.12, 3, 4, { frame: 0.12, rail: 0.5 })
  })
  wall(k, corner, end, base, low, red)
  const head: Vec2 = [0, p[0][1]]
  wall(k, end, head, base, low, red)
  plane(
    k,
    [
      [x - 0.1, low, south],
      [corner[0] - 0.1, low, corner[1]],
      [0, 7.5, head[1]],
      [0, 7.5, south],
    ],
    tile
  )
  plane(
    k,
    [
      [corner[0], low - 0.05, corner[1]],
      [end[0], low - 0.05, end[1]],
      [0, 7.46, head[1]],
    ],
    red
  )
  plane(
    k,
    [
      [end[0], low - 0.05, end[1]],
      [0, low - 0.05, head[1]],
      [0, 7.46, head[1]],
    ],
    red
  )
  lowBay(
    k,
    [[-0.02, p[0][1] + 0.02], ...p.slice(0, 5).map(([u, v]): Vec2 => [u, v + 0.02]), [0, p[5][1]]],
    base,
    4.3,
    2
  )

  // Court side, with a flat gutter beside the narrower south block.
  const inner: Vec2 = [right, south]
  wall(k, p[20], inner, base, block, court, (d) => plainWall(k, d, 1, block))
  k.box(
    (right + wing) / 2,
    block - 0.06,
    (p[20][1] + south) / 2,
    right - wing + 0.2,
    0.08,
    p[20][1] - south,
    leadFlat
  )
  wall(k, inner, p[25], base, eave, court, (d) => plainWall(k, d, 4, eave))
  wall(k, p[21], p[22], base, 2.7, court)
  wall(k, p[22], p[23], base, 2.7, court)
  wall(k, p[23], p[24], base, 2.7, court)
  k.box(
    (p[21][0] + p[22][0]) / 2,
    2.72,
    (p[22][1] + p[23][1]) / 2,
    p[22][0] - p[21][0] + 0.12,
    0.1,
    p[22][1] - p[23][1] + 0.12,
    leadFlat
  )
  // North wall and gable over the library.
  side(k, p[25], p[26], (d) => {
    k.box(0, (eave + base) / 2, -0.17, d, eave - base, 0.34, red)
    k.at(d / 2 - (ridge - p[26][0]), 0, 0, 0, () => capped(k, 6, 0.01, [4.45, 4.45]))
  })
  for (const [u, v, t, s] of [
    [0.2, -26.6, 13.6, 1],
    [3.6, -25.2, 13.2, 1],
    [0, -17.5, 13.8, 1.1],
    [4.1, -17.5, 13.8, 1.1],
  ])
    stack(k, u, v, 9, t, 1.05 * s, 0.86)
}

// The east wing has a pair of ridges with a shallow valley between them.
// The western one hips down behind the main range.
function eastRange(k: Kit, p: Vec2[], base: number) {
  const south = p[15][1],
    north = p[14][1]
  const top = 11.5,
    dip = 10.4
  const west = p[15][0],
    r1 = 30.3,
    r2 = 34.6,
    valley = (r1 + r2) / 2
  const rate = (top - eaves) / (r1 - west)
  const hip = south - (r1 - west)
  const fall = (top - dip) / (r2 - valley)
  // Where the hip, the valley and the foot of the wall meet.
  const vz = south - (dip - eaves) / rate,
    vx = r2 - (top - eaves) / fall
  const foot: Point = [vx, eaves, south],
    mitre: Point = [valley, dip, vz]
  plane(
    k,
    [
      [west - 0.12, eaves - 0.08, south],
      [r1, top, hip],
      [r1, top, north],
      [west - 0.12, eaves - 0.08, north],
    ],
    tile
  )
  plane(k, [[west - 0.12, eaves - 0.08, south], foot, mitre, [r1, top, hip]], tile)
  plane(k, [[r1, top, hip], mitre, [valley, dip, north], [r1, top, north]], tile)
  plane(k, [foot, [r2, top, south], [r2, top, vz], mitre], tile)
  plane(k, [mitre, [r2, top, vz], [r2, top, north], [valley, dip, north]], tile)
  const e = [p[8], p[12], p[13]]
  for (let i = 1; i < e.length; i++)
    plane(
      k,
      [
        [r2, top, i === 1 ? south : e[i - 1][1]],
        [e[i - 1][0] + 0.12, eaves - 0.08, i === 1 ? south : e[i - 1][1]],
        [e[i][0] + 0.12, eaves - 0.08, e[i][1]],
        [r2, top, e[i][1]],
      ],
      tile
    )
  k.rod(r1, top, hip, r1, top, north, 0.1, 'slate:#a86a52', 6)
  k.rod(r2, top, south, r2, top, north, 0.1, 'slate:#a86a52', 6)
  // South end over the garden block.
  plane(
    k,
    [
      [vx, eaves - 0.05, south + 0.01],
      [e[0][0], eaves - 0.05, south + 0.01],
      [r2, top + 0.02, south + 0.01],
    ],
    red
  )
  ribbon(
    k,
    [
      [vx, eaves + 0.06],
      [r2, top + 0.1],
      [e[0][0], eaves + 0.06],
    ],
    south + 0.02,
    0.12,
    0.36,
    'slate:#a86a52'
  )
  wall(k, p[8], p[11], base, eaves, red)
  wall(k, p[11], p[12], base, eaves, red, (w) => eastWing(k, w))
  wall(k, p[12], p[13], base, eaves, red)
  wall(k, p[14], p[15], base, eaves, court, (w) => plainWall(k, w, 6, eaves))
  side(k, p[13], p[14], (w) => {
    k.box(0, (eaves + base) / 2, -0.17, w, eaves - base, 0.34, red)
    // Seen from the north, so the eastern ridge is on the left.
    k.at(w / 2 - (r2 - p[14][0]), 0, 0, 0, () => capped(k, 6, 0.03, [4.45, (r2 - r1) / 2]))
    k.at(w / 2 - (r1 - p[14][0]), 0, 0, 0, () => capped(k, 6, 0.01, [(r2 - r1) / 2, 4.45]))
  })
  // A bowed garden room fills most of the mapped rectangle.
  const x = p[8][0],
    cz = (p[8][1] + p[10][1]) / 2,
    r = (p[8][1] - p[10][1]) / 2
  const bow = arc(0, 0, 1, 1, Math.PI / 2, -Math.PI / 2, 8).map(
    ([u, v]): Vec2 => [x + 0.9 + (p[9][0] - x - 0.9) * u, cz + r * v]
  )
  lowBay(k, [[x - 0.05, cz + r], ...bow, [x - 0.05, cz - r]], base, 4.1)
  for (const [u, v, t] of [
    [30.1, -22.9, 13],
    [34.1, -19.6, 13.9],
    [30.3, -17.6, 13.4],
    [32.6, -12.6, 13.6],
  ])
    stack(k, u, v, 9.2, t, 1.02, 0.86)
}
export default model
