import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  chapelDoor,
  chapelStone,
  chapelWindow,
  cutFace,
  doorReveal,
  porchDoor,
  prism,
  rainPipe,
  reveal,
  wheelCross,
  type Opening,
} from '../regional/stEdmundsChapelStone'
import { axis, chapelTerrace, floor, porchFace, porchPlanters } from '../regional/stEdmundsChapelTerrace'
import { collegeYaw, panel } from '../regional/stEdmundsShell'
import type { BuildingDetail } from './types'

// St Edmund's College Chapel, opened and blessed in 1916. Red brick with stone
// dressings: a tall nave between lean-to aisles, with a gabled porch facing
// the lawn. The plan is drawn in college grid metres from its north-west
// corner. Heights follow the 1 m survey and the south front is scaled from
// the photographs in tools/buildings/sites/w147318813.json.
const origin: Vec2 = [-605.3, -1010]
const west = 0.02,
  east = 11.35,
  aisleNorth = 2.62,
  aisleSouth = 16.2
const naveNorth = 0.1,
  naveSouth = 16.9,
  half = 2.9
const eaves = 7.12,
  ridge = 9.8,
  pitch = 0.95
const coping = 10.08 // brick apex beneath the gable coping
const brick = 'brick:#e6c5bd',
  paler = 'brick:#f0cec5', // cleaner brick of the later porch
  tile = 'slate:#a07b68',
  lead = 'metal:#7d868d',
  cope = 'portland:#7b766a',
  gutter = 'enamel:#25272a'
const S = 0,
  N = Math.PI,
  W = -Math.PI / 2,
  E = Math.PI / 2

const small = { lights: 2, frame: 0.15, splay: 0.1, tooth: 0.12 }
const southWindow: Opening = {
  x: 0,
  w: 2.1,
  sill: 4.5,
  spring: 5.58,
  rise: 0.6,
  slope: 0.42,
  lights: 4,
  frame: 0.16,
  splay: 0.1,
  tooth: 0.13,
  panes: 4,
  glass: 'glass:#5d6a73',
}
const aisleWindow: Opening = { ...small, x: 0, w: 1, sill: 2.3, spring: 2.92, rise: 0.4, slope: 0.42 }
const porchWindow: Opening = {
  ...small,
  x: 0,
  w: 0.58,
  sill: 1.42,
  spring: 2.02,
  rise: 0.33,
  slope: 0.6,
  panes: 3,
  glass: 'glass:#343a3b',
  lit: 1,
}
const clerestory: Opening = {
  ...small,
  x: 0,
  w: 0.52,
  sill: 5.3,
  spring: 5.78,
  rise: 0.36,
  slope: 0.75,
  frame: 0.12,
  tooth: 0.06,
  steps: 4,
}
const squareLight: Opening = { ...small, x: 0, w: 0.6, sill: 2.72, spring: 3.62, rise: 0, slope: 0 }
// Positions along the west side, scaled from the oblique college photograph.
const aisleLights = [7.7, 10.6, 13.4],
  upperLights = [4.7, 8.7, 12.2],
  vestry = 5.6 // the parapet steps up over the last bay to the north

/** Coping along a line in the wall plane, drawn left to right and mitred at each bend. */
function strip(k: Kit, line: Vec2[], thickness: number, depth: number, finish: string, z: number) {
  const way = line.slice(1).map(([x, y], i): Vec2 => {
    const [a, b] = line[i],
      d = Math.hypot(x - a, y - b)
    return [(x - a) / d, (y - b) / d]
  })
  const upper = line.map(([x, y], i): Vec2 => {
    const [a, b] = way[Math.max(0, i - 1)],
      [c, d] = way[Math.min(way.length - 1, i)]
    const t = thickness / (1 + a * c + b * d)
    return [x - (b + d) * t, y + (a + c) * t]
  })
  prism(k, [...line, ...upper.reverse()], z - depth / 2, z + depth / 2, finish)
}

// Coped parapet, shaped kneelers and cross at either end of the nave.
function gable(k: Kit, window: Opening, low: number) {
  const run = 2.74,
    foot = coping - run * pitch,
    shoulder = coping - half * pitch
  cutFace(
    k,
    [
      [-half, low],
      [half, low],
      [half, shoulder],
      [0, coping],
      [-half, shoulder],
    ],
    [reveal(window)],
    brick
  )
  chapelWindow(k, window)
  strip(
    k,
    [
      [-run, foot],
      [0, coping],
      [run, foot],
    ],
    0.13,
    0.5,
    cope,
    -0.17
  )
  // Pale stone under the point of the coping.
  k.tri(
    [-0.19, coping - 0.19 * pitch, 0.006],
    [0.19, coping - 0.19 * pitch, 0.006],
    [0, coping, 0.006],
    chapelStone
  )
  for (const s of [-1, 1]) {
    // Inner face of the parapet, visible above the tiles.
    const x = s * half
    const ring: [number, number, number][] = [
      [0, ridge - 0.1, -0.36],
      [x, eaves - 0.1, -0.36],
      [x, shoulder, -0.36],
      [0, coping, -0.36],
    ]
    k.tri(ring[0], ring[1], ring[2], brick)
    k.tri(ring[0], ring[2], ring[3], brick)
    k.tri([x, eaves - 0.3, 0], [x, eaves - 0.3, -0.36], [x, shoulder, -0.36], brick, [
      [0, 0],
      [0.36, 0],
      [0.36, 0.7],
    ])
    k.tri([x, eaves - 0.3, 0], [x, shoulder, -0.36], [x, shoulder, 0], brick, [
      [0, 0],
      [0.36, 0.7],
      [0, 0.7],
    ])
    const block = (points: Vec2[], back: number, front: number, finish: string) =>
      prism(
        k,
        points.map(([u, y]): Vec2 => [s * u, y]),
        back,
        front,
        finish
      )
    const y = foot
    block(
      [
        [2.52, y - 0.78],
        [2.97, y - 0.78],
        [3.02, y - 0.62],
        [3.16, y - 0.5],
        [3.23, y - 0.34],
        [3.23, y - 0.04],
        [2.52, y - 0.04],
      ],
      -0.38,
      0.026,
      chapelStone
    )
    // Toothing of the lower stone into the gable.
    k.box(s * 2.44, y - 0.62, 0.005, 0.2, 0.32, 0.034, chapelStone)
    block(
      [
        [2.6, y - 0.04],
        [3.36, y - 0.04],
        [3.36, y + 0.07],
        [2.7, y + 0.13],
        [2.6, y + 0.13],
      ],
      -0.43,
      0.09,
      cope
    )
  }
  k.at(0, coping + 0.12, -0.17, 0, () => wheelCross(k))
}

function naveRoof(k: Kit) {
  const over = 0.27,
    y = ridge - (half + over) * pitch
  const n = naveNorth + 0.34,
    s = naveSouth - 0.34
  panel(
    k,
    [
      [axis - half - over, y, n],
      [axis - half - over, y, s],
      [axis, ridge, s],
      [axis, ridge, n],
    ],
    tile
  )
  panel(
    k,
    [
      [axis + half + over, y, s],
      [axis + half + over, y, n],
      [axis, ridge, n],
      [axis, ridge, s],
    ],
    tile
  )
  k.box(axis, ridge + 0.01, (n + s) / 2, 0.2, 0.1, s - n, 'slate:#6d5347')
  for (const side of [-1, 1]) {
    const x = axis + side * (half + over)
    k.box(x - side * 0.13, y - 0.03, (n + s) / 2, 0.26, 0.05, s - n, '#3b332e')
    k.rod(x + side * 0.05, y - 0.02, n, x + side * 0.05, y - 0.02, s, 0.065, gutter, 6)
  }
}

// Lean-to aisle. The end walls sweep up to the nave under a stone coping.
const top = 4.38
const sweep = (width: number): Vec2[] => [
  [0, top],
  [0.42, top],
  [1.05, top + 0.11],
  [width, 5.02],
]
function aisle(k: Kit, side: -1 | 1, low: number) {
  const outer = side < 0 ? west : east,
    inner = axis + side * half
  const width = Math.abs(inner - outer)
  const line = sweep(width).map(([d, y]): Vec2 => [outer - side * d, y])
  const outline: Vec2[] = [[outer, low], ...line, [inner, low]]
  // The coping laps the return at the corner and dies into the nave wall.
  const lap = [[outer + side * 0.08, top], ...line.slice(1, -1), [inner - side * 0.06, 5.045]] as Vec2[]
  const lit: Opening = { ...aisleWindow, x: axis + side * 4.24 }
  k.at(0, 0, aisleSouth, S, () => {
    cutFace(k, outline, [reveal(lit)], brick)
    chapelWindow(k, lit)
    strip(k, side < 0 ? lap : lap.slice().reverse(), 0.1, 0.42, cope, -0.13)
  })
  k.at(0, 0, aisleNorth, N, () => {
    const back = (ring: Vec2[]) => ring.map(([x, y]): Vec2 => [-x, y])
    cutFace(k, back(outline), [], brick)
    strip(k, side < 0 ? back(lap).reverse() : back(lap), 0.1, 0.42, cope, -0.13)
  })
  k.at(outer, 0, 0, side < 0 ? W : E, () => {
    // Wall space: north to south on the west side, south to north on the east.
    const at = (v: number) => -side * v
    const lights = side < 0 ? aisleLights.map((v): Opening => ({ ...squareLight, x: at(v) })) : []
    const [a, b] = [at(aisleNorth), at(aisleSouth)]
    cutFace(
      k,
      [
        [a, low],
        [b, low],
        [b, top],
        [a, top],
      ],
      lights.map(reveal),
      brick
    )
    for (const o of lights) chapelWindow(k, o)
    k.box((a + b) / 2, top + 0.05, -0.13, Math.abs(b - a) + 0.06, 0.1, 0.42, cope)
    k.box((a + b) / 2, top - 0.2, -0.3, Math.abs(b - a), 0.5, 0.02, brick)
    if (side < 0) {
      // Two brick courses project at the foot, above the falling ground.
      k.box((a + b) / 2, (low + 0.08) / 2, 0.02, Math.abs(b - a) + 0.05, 0.08 - low, 0.1, brick)
      for (const v of [14.5, 8.9]) rainPipe(k, at(v), 4.02, v > 10 ? -0.3 : 0)
      const mid = (at(aisleNorth) + at(vestry)) / 2,
        run = vestry - aisleNorth
      k.box(mid, top + 0.2, -0.13, run, 0.2, 0.36, brick)
      k.box(mid, top + 0.35, -0.13, run + 0.06, 0.1, 0.42, cope)
      for (const v of [3.4, 4.7]) {
        k.box(at(v), 2.95, 0.012, 0.5, 0.66, 0.025, '#4b4a46')
        k.box(at(v), 2.95, 0.02, 0.4, 0.56, 0.02, 'glass:#4c565e')
        k.box(at(v), 2.58, 0.03, 0.56, 0.07, 0.1, cope)
      }
    }
  })
  const gutterLine = outer - side * 0.3,
    y0 = 4.12,
    y1 = 4.86
  const n = aisleNorth + 0.05,
    s = aisleSouth - 0.05
  panel(
    k,
    side < 0
      ? [
          [gutterLine, y0, n],
          [gutterLine, y0, s],
          [inner, y1, s],
          [inner, y1, n],
        ]
      : [
          [gutterLine, y0, s],
          [gutterLine, y0, n],
          [inner, y1, n],
          [inner, y1, s],
        ],
    lead
  )
  for (let i = 1; i < 19; i++) {
    const v = n + ((s - n) * i) / 19
    k.rod(gutterLine, y0 + 0.02, v, inner, y1 + 0.02, v, 0.022, lead, 4)
  }
  k.box(inner + side * 0.02, y1 + 0.07, (n + s) / 2, 0.03, 0.17, s - n, lead)
}

function naveSides(k: Kit, low: number) {
  for (const side of [-1, 1] as const)
    k.at(axis + side * half, 0, 0, side < 0 ? W : E, () => {
      const at = (v: number) => -side * v
      const lights = upperLights.map((v): Opening => ({ ...clerestory, x: at(v) }))
      const [a, b] = [at(naveNorth), at(naveSouth)]
      cutFace(
        k,
        [
          [a, low],
          [b, low],
          [b, eaves],
          [a, eaves],
        ],
        lights.map(reveal),
        brick
      )
      for (const o of lights) chapelWindow(k, o)
      // Hoppers under the kneelers, in the angle with the aisle front.
      rainPipe(k, at(naveSouth - 0.33), 6.72, low)
    })
}

function porchLantern(k: Kit, x: number, y: number) {
  const z = 0.17,
    glow = 'light:#f0dcae'
  // Glazed body tapering down to a drop finial, under a pyramid cap.
  const pane = (i: number, r: number, v: number): [number, number, number] => {
    const t = ((i + 0.5) * Math.PI) / 2
    return [x + r * Math.sin(t), y + v, z + r * Math.cos(t)]
  }
  for (let i = 0; i < 4; i++) {
    k.tri(pane(i, 0.07, 0), pane(i + 1, 0.07, 0), pane(i + 1, 0.105, 0.18), glow)
    k.tri(pane(i, 0.07, 0), pane(i + 1, 0.105, 0.18), pane(i, 0.105, 0.18), glow)
    k.rod(...pane(i, 0.074, -0.01), ...pane(i, 0.11, 0.19), 0.009, gutter, 6)
  }
  k.cyl(x, y + 0.235, z, 0.03, 0.15, 0.1, gutter, 4, 0, Math.PI / 4)
  k.box(x, y - 0.015, z, 0.11, 0.025, 0.11, gutter)
  k.rod(x, y - 0.1, z, x, y - 0.02, z, 0.016, gutter, 6)
  k.box(x, y + 0.31, z / 2, 0.07, 0.07, z + 0.06, gutter)
  k.box(x, y + 0.3, 0.015, 0.1, 0.2, 0.03, gutter)
}

function porch(k: Kit, low: number) {
  const w = 2.2,
    top = 3.16,
    peak = 4.08
  const [l, r] = [axis - w, axis + w]
  const line: Vec2[] = [
    [-w, top],
    [-w + 0.3, top + 0.02],
    [0, peak],
    [w - 0.3, top + 0.02],
    [w, top],
  ]
  const door = porchDoor(floor)
  k.at(axis, 0, porchFace, S, () => {
    cutFace(k, [[-w, low], ...line, [w, low]], [doorReveal(door)], paler)
    chapelDoor(k, door)
    strip(k, [[-w - 0.07, top], ...line.slice(1, -1), [w + 0.07, top]], 0.1, 0.4, cope, -0.13)
    // Back of the parapet, above the lead.
    cutFace(k, [[-w, 3], ...line, [w, 3]], [], paler, -0.3)
    // Notice case, and the black lantern that replaced a white lamp after 2019.
    k.box(1.39, floor + 1.38, 0.035, 0.5, 0.72, 0.07, '#33261e')
    k.box(1.39, floor + 1.38, 0.074, 0.4, 0.61, 0.012, '#cfd3d2')
    k.box(1.39, floor + 1.42, 0.083, 0.29, 0.43, 0.006, '#f2f0e8')
    k.box(1.39, floor + 1.755, 0.055, 0.56, 0.035, 0.12, '#33261e')
    porchLantern(k, 0, 2.95)
    porchPlanters(k)
  })
  for (const side of [-1, 1] as const)
    k.at(side < 0 ? l : r, 0, 0, side < 0 ? W : E, () => {
      const at = (v: number) => -side * v
      const o: Opening = { ...porchWindow, x: at(18.6) }
      const [a, b] = [at(naveSouth), at(porchFace)]
      cutFace(
        k,
        [
          [a, low],
          [b, low],
          [b, top],
          [a, top],
        ],
        [reveal(o)],
        paler
      )
      chapelWindow(k, o)
      k.box((a + b) / 2, top + 0.05, -0.13, Math.abs(b - a) + 0.04, 0.1, 0.4, cope)
      rainPipe(k, at(naveSouth + 0.22), 2.86, low)
    })
  const n = naveSouth,
    s = porchFace - 0.28
  panel(
    k,
    [
      [l + 0.28, 3.06, n],
      [l + 0.28, 3.06, s],
      [axis, 3.88, s],
      [axis, 3.88, n],
    ],
    lead
  )
  panel(
    k,
    [
      [r - 0.28, 3.06, s],
      [r - 0.28, 3.06, n],
      [axis, 3.88, n],
      [axis, 3.88, s],
    ],
    lead
  )
  for (let i = 1; i < 5; i++)
    for (const x of [l + 0.28, r - 0.28]) {
      const v = n + ((s - n) * i) / 5
      k.rod(x, 3.08, v, axis, 3.9, v, 0.02, lead, 4)
    }
  k.rod(axis, 3.9, n, axis, 3.9, s, 0.04, lead, 6)
}

const model: BuildingDetail = {
  id: 'w147318813',
  name: 'St Edmund’s College Chapel',
  aliases: ['St Edmund’s Chapel'],
  view: [-610.6, -976.4, -605.9, -990.6, 4.1],
  wall: brick,
  roof: tile,
  roofRise: ridge - eaves,
  eaves,
  mass(k) {
    // The lawn falls away from the porch while the ground behind rises
    // above the floor. Take every wall below the lowest corner.
    const low = k.scope === 'building' ? -0.12 : -0.62
    k.at(origin[0], 0, origin[1], collegeYaw, () => {
      k.at(axis, 0, naveSouth, S, () => gable(k, southWindow, low))
      k.at(axis, 0, naveNorth, N, () => gable(k, { ...southWindow, sill: 5, spring: 6.08 }, low))
      naveSides(k, low)
      naveRoof(k)
      aisle(k, -1, low)
      aisle(k, 1, low)
      porch(k, low)
      chapelTerrace(k, low)
    })
    return true
  },
}
export default model
