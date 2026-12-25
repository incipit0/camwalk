import type { Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import {
  archLine,
  archRing,
  ashlarFace,
  block,
  buttress,
  decorated,
  foil,
  gablet,
  intersecting,
  light,
  plate,
  pointedWindow,
  reveal,
  ribbon,
  tileSlope,
  weathering,
  windowHole,
  type Arch,
  type Dressing,
  type Pt,
} from '../regional/bodleyMasonry'
import { churchShrubs } from '../regional/jesusLanePlan'
import {
  churchAxis,
  churchCorner,
  churchCurve,
  churchLane,
  churchPiers,
  churchReturn,
  letterBox,
  noticeBoards,
  vestryPlan,
} from '../regional/jesusLaneWalls'
import { wallFaces } from '../regional/laneMasonry'
import { walkHeight } from '../walkHeight'
import type { BuildingDetail } from './types'

// All Saints’ Church, G. F. Bodley, 1863–64, with the spire and the north
// tracery of 1869–71. Grade I, list entry 1126204. The map outline supplies
// the plan and the 2019 surface the roof levels. Heights on the tower and
// spire are scaled from photographs, with the published 175 ft for the tip.
// https://britishlistedbuildings.co.uk/101126204-church-of-all-saints-cambridge
// https://en.wikipedia.org/wiki/All_Saints%27_Church,_Cambridge
// https://victorianweb.org/art/architecture/bodley/10.html
// https://www.geograph.org.uk/photo/7284195 (east end, September 2022)
// https://www.geograph.org.uk/photo/7906508 (north-west, July 2023)
// https://www.geograph.org.uk/photo/3821504 (north side, October 2013)
// The south wall is an estimate. It is mostly hidden from public ground.
const ashlar = 'portland:#dfd9ca',
  ochre = 'portland:#cbba9b',
  mould = 'portland:#cfc7b6',
  coping = 'portland:#b5ab9a'
const tile = 'slate:#c69a7a',
  redTile = 'slate:#d98765',
  crest = '#875040'
const lead = 'metal:#8b8c8a',
  iron = 'metal:#2c2b2a',
  dark = '#1b1917',
  oak = 'matte:#4a3527'
const dressed: Dressing = { stone: ashlar, mould, glass: 'leaded:#59626b' }
// The street side is darker and older-looking than the ashlar above it.
const weathered: Dressing = { ...dressed, stone: 'portland:#cdc3ae', mould: 'portland:#bfb49e' }
const both = [-1, 1]
type Point = [number, number, number]

// The plan is drawn on the axis of the church: X runs east along the street
// wall and Z south, from the outer north-west corner of the nave.
export const corner = churchCorner
export const axis = churchAxis
const north = (k: Kit, z: number, paint: () => void) => k.at(0, 0, z, Math.PI, paint)
const south = (k: Kit, z: number, paint: () => void) => k.at(0, 0, z, 0, paint)
const east = (k: Kit, x: number, paint: () => void) => k.at(x, 0, 0, Math.PI / 2, paint)
const west = (k: Kit, x: number, paint: () => void) => k.at(x, 0, 0, -Math.PI / 2, paint)

const pitch = 1.4
const nave = { from: 0.15, wall: 0.45, ridge: 5, top: 15 }
const aisle = { to: 34, wall: 15.6, ridge: 12.25, top: 13.8 }
const chancel = { to: 38.55, from: 33.6, north: 0.7, south: 9.3 }
const gutter = 9.8
export const tower = { x: 29.2, z: 5, half: 4.4 }
const naveAt = (z: number) => nave.top - pitch * Math.abs(z - nave.ridge)
const aisleAt = (z: number) => aisle.top - pitch * Math.abs(z - aisle.ridge)

function ridgeCrest(k: Kit, a: number, b: number, z: number, y: number) {
  k.box((a + b) / 2, y - 0.01, z, b - a, 0.13, 0.27, 'matte:' + crest)
  const n = Math.round((b - a) / 0.42)
  for (let i = 0; i < n; i++)
    k.box(a + ((i + 0.5) * (b - a)) / n, y + 0.075, z, 0.17, 0.17, 0.055, 'matte:' + crest, 0, 0, Math.PI / 4)
}

function cross(k: Kit, x: number, y: number, z: number, h: number, yaw = 0) {
  k.at(x, y, z, yaw, () => {
    k.box(0, 0.06, 0, 0.26, 0.2, 0.26, mould)
    k.box(0, h / 2, 0, 0.09, h, 0.09, mould)
    k.box(0, h * 0.66, 0, h * 0.62, 0.09, 0.09, mould)
    for (const [u, v] of [
      [0, h],
      [-h * 0.31, h * 0.66],
      [h * 0.31, h * 0.66],
    ])
      k.box(u, v, 0, 0.16, 0.16, 0.1, mould, 0, 0, Math.PI / 4)
  })
}

// Parapet stones on a gable. The two rakes run up to a saddle at the apex.
function rake(k: Kit, a: Pt, b: Pt, z = -0.16, depth = 0.46) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  k.box(
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2 + 0.03,
    z,
    l + 0.1,
    0.15,
    depth,
    coping,
    0,
    0,
    Math.atan2(b[1] - a[1], b[0] - a[0])
  )
}
// The back of a raised gable is only seen above the roof behind it.
function parapet(k: Kit, a: Pt, b: Pt, tint: string) {
  const d = 0.62
  k.tri([a[0], a[1], -0.36], [a[0], a[1] - d, -0.36], [b[0], b[1] - d, -0.36], tint)
  k.tri([a[0], a[1], -0.36], [b[0], b[1] - d, -0.36], [b[0], b[1], -0.36], tint)
}

function string(k: Kit, a: number, b: number, y: number, out = 0.12, h = 0.13) {
  k.box((a + b) / 2, y, out / 2 - 0.03, Math.abs(b - a), h, out + 0.06, mould)
}

function downpipe(k: Kit, u: number, low: number, high: number, z = 0.12) {
  k.cyl(u, (low + high) / 2, z, 0.05, 0.05, high - low, iron, 7)
  k.box(u, high + 0.1, z + 0.01, 0.24, 0.24, 0.2, iron)
}

// From the tower west: a narrow light, a pair and two larger triples. The
// string course rises over each head as a hood.
export const naveWindows: { arch: Arch; lights: number }[] = [
  { arch: { x: 21.9, w: 1.16, sill: 3.45, spring: 6.0, apex: 7.1 }, lights: 2 },
  { arch: { x: 17.2, w: 1.74, sill: 3.45, spring: 5.9, apex: 7.35 }, lights: 2 },
  { arch: { x: 12.4, w: 2.12, sill: 3.45, spring: 5.8, apex: 7.5 }, lights: 3 },
  { arch: { x: 7.65, w: 2.5, sill: 3.45, spring: 5.75, apex: 7.7 }, lights: 3 },
]
const flip = (a: Arch): Arch => ({ ...a, x: -a.x })

function northSide(k: Kit, low: number) {
  north(k, nave.wall, () => {
    const holes = naveWindows.map(({ arch }) => windowHole(flip(arch)))
    plate(
      k,
      [
        [-24.9, low],
        [-nave.from, low],
        [-nave.from, 8.63],
        [-24.9, 8.63],
      ],
      holes,
      0,
      ochre
    )
    for (const { arch, lights } of naveWindows)
      pointedWindow(k, flip(arch), decorated(flip(arch), lights), weathered)
    // Plinth, sill course and the string between the hoods.
    block(k, -12.5, low, 0.62, 24.7, -0.05, 0.11, ochre)
    weathering(k, -12.5, 24.7, 0.62, 0.11, 0, 0.13, mould)
    string(k, -24, -nave.from, 2.93)
    const stops = [
      24,
      ...naveWindows.flatMap(({ arch: { x, w } }) => [x + w / 2 + 0.29, x - w / 2 - 0.29]),
      0.15,
    ]
    const levels = [5.83, 5.73, 5.63, 5.58, 5.58]
    for (let i = 0; i < stops.length; i += 2) string(k, -stops[i], -stops[i + 1], levels[i / 2], 0.1, 0.12)
    for (const [x, top] of [
      [19.7, 6.1],
      [14.8, 6.25],
      [10.02, 6.55],
    ]) {
      buttress(
        k,
        -x,
        0.72,
        low,
        [
          [3.02, 0.44],
          [top, 0.34],
        ],
        ashlar,
        coping,
        0.6
      )
      downpipe(k, -x, top + 0.5, 8.0, 0.13)
    }
    // The corner is thickened below the string course.
    block(k, -0.58, low, 5.55, 0.86, -0.05, 0.16, ashlar)
  })
}

function westEnd(k: Kit, low: number) {
  const n: Arch = { x: 4.85, w: 2.3, sill: 6.15, spring: 9.15, apex: 11.2 }
  const s: Arch = { x: aisle.ridge, w: 1.6, sill: 6.15, spring: 8.95, apex: 10.45 }
  west(k, nave.from, () => {
    const outline: Pt[] = [
      [nave.wall, low],
      [aisle.wall, low],
      [aisle.wall, 9.35],
      [aisle.ridge, 14.35],
      [9.05, 10],
      [nave.ridge, 15.55],
      [nave.wall, 9.15],
    ]
    plate(k, outline, [windowHole(n), windowHole(s), foilPanel(nave.ridge, 13.3)], 0, ashlar)
    for (const [a, count] of [
      [n, 3],
      [s, 2],
    ] as const) {
      pointedWindow(k, a, undefined, { ...dressed, glass: dark }, { depth: 0.36 })
      intersecting(k, a, count, -0.31, dressed)
    }
    quatrefoil(k, nave.ridge, 13.3)
    plate(k, slit(aisle.ridge, 12.45, 0.13, 0.85), [], 0.014, dark)
    block(k, (nave.wall + aisle.wall) / 2, low, 5.72, aisle.wall - nave.wall + 0.2, -0.05, 0.13, ochre)
    weathering(k, (nave.wall + aisle.wall) / 2, aisle.wall - nave.wall + 0.2, 5.72, 0.13, 0, 0.16, mould)
    string(k, 2.35, 7.65, 12.0, 0.09)
    string(k, 10.35, 14.15, 11.6, 0.09)
    for (const [a, b] of [
      [outline[6], outline[5]],
      [outline[5], outline[4]],
      [outline[4], outline[3]],
      [outline[3], outline[2]],
    ]) {
      rake(k, a, b)
      if (a[0] > 9 || b[0] < 9.1) parapet(k, b, a, ashlar)
    }
    for (const [u, v] of [outline[6], outline[2]]) k.box(u, v - 0.12, -0.13, 0.34, 0.3, 0.52, coping)
    cross(k, nave.ridge, 15.6, -0.14, 1.05)
  })
}

function foilPanel(x: number, y: number): Pt[] {
  return [
    [x - 0.33, y - 0.33],
    [x + 0.33, y - 0.33],
    [x + 0.33, y + 0.33],
    [x - 0.33, y + 0.33],
  ]
}
function quatrefoil(k: Kit, x: number, y: number) {
  const ring = foilPanel(x, y)
  reveal(k, ring, ring, 0, 0.09, ashlar)
  const hole = foil(x, y, 0.27, 4, Math.PI / 4)
  plate(k, ring, [hole], -0.09, ashlar)
  reveal(k, hole, hole, -0.09, 0.2, ashlar)
  plate(k, ring, [], -0.29, dark)
}
function slit(x: number, y: number, w: number, h: number): Pt[] {
  return light(x, w, y - h / 2, y + h / 2 - w, y + h / 2, 0)
}

// Low on the south side the ground falls away. The order of windows here is
// not recorded in the photographs. Two pairs match the interior view.
export const southWindows = [7.4, 9.6, 17.2, 19.4, 26.4]
function southSide(k: Kit, low: number) {
  const archAt = (x: number): Arch => ({ x, w: 1.45, sill: 3.9, spring: 6.35, apex: 7.75 })
  south(k, aisle.wall, () => {
    plate(
      k,
      [
        [nave.from, low],
        [aisle.to, low],
        [aisle.to, 9.1],
        [nave.from, 9.1],
      ],
      southWindows.map((x) => windowHole(archAt(x), 0.3)),
      0,
      ochre
    )
    for (const x of southWindows) pointedWindow(k, archAt(x), decorated(archAt(x), 2), dressed, { drop: 0.3 })
    string(k, nave.from, aisle.to, 3.45)
    for (const x of [0.65, 5.2, 13.4, 22.6, 29.4, 33.5])
      buttress(
        k,
        x,
        0.78,
        low,
        [
          [3.4, 0.4],
          [7.4, 0.3],
        ],
        ashlar,
        coping
      )
    for (const x of [11.6, 31.4]) {
      const a = { x, w: 1.05, sill: -0.35, spring: 1.4, apex: 2.35 }
      plate(k, archRing(a), [], 0.02, oak)
      ribbon(k, [[x + 0.525, a.sill], ...archLine(a), [x - 0.525, a.sill]], 0.16, -0.02, 0.07, mould)
    }
    // Both pipes run down into the grass, which lies below the church floor.
    downpipe(k, 15.6, low, 8.3)
    downpipe(k, 24.4, low, 8.3)
  })
}

function roofs(k: Kit) {
  const drip = 0.15
  const [w, e] = [nave.from + 0.3, tower.x - tower.half]
  const nz = nave.ridge + (nave.top - gutter) / pitch,
    az = aisle.ridge - (aisle.top - gutter) / pitch
  tileSlope(k, [e, naveAt(drip), drip], [w, naveAt(drip), drip], [w, nave.top, 5], [e, nave.top, 5], tile)
  tileSlope(k, [w, gutter, nz], [e, gutter, nz], [e, nave.top, 5], [w, nave.top, 5], tile)
  const A = aisle.to - 0.3
  const out = aisle.wall + 0.27
  tileSlope(
    k,
    [w, aisleAt(out), out],
    [A, aisleAt(out), out],
    [A, aisle.top, aisle.ridge],
    [w, aisle.top, aisle.ridge],
    tile
  )
  tileSlope(k, [A, gutter, az], [w, gutter, az], [w, aisle.top, aisle.ridge], [A, aisle.top, aisle.ridge], tile)
  // A lead-lined valley runs between the ranges and round the tower.
  tileSlope(
    k,
    [w, gutter + 0.012, az],
    [e, gutter + 0.012, az],
    [e, gutter + 0.012, nz],
    [w, gutter + 0.012, nz],
    lead
  )
  tileSlope(
    k,
    [e, gutter + 0.012, az],
    [A, gutter + 0.012, az],
    [A, gutter + 0.012, nz],
    [e, gutter + 0.012, nz],
    lead
  )
  // Sanctuary, east of the tower.
  const cx = chancel.from - 0.1,
    end = chancel.to - 0.3
  const n = chancel.north - 0.3,
    s = chancel.south + 0.28
  tileSlope(k, [end, naveAt(n), n], [cx, naveAt(n), n], [cx, nave.top, 5], [end, nave.top, 5], tile)
  tileSlope(k, [cx, naveAt(s), s], [end, naveAt(s), s], [end, nave.top, 5], [cx, nave.top, 5], tile)
  ridgeCrest(k, w, e, nave.ridge, nave.top + 0.04)
  ridgeCrest(k, w, A, aisle.ridge, aisle.top + 0.04)
  ridgeCrest(k, cx, end, nave.ridge, nave.top + 0.04)
  // Eaves boards and gutters close the overhang from below.
  for (const [a, b, z, y] of [
    [w, e - 0.1, 0.3, naveAt(drip) - 0.1],
    [chancel.from, end, chancel.north - 0.15, naveAt(n) - 0.1],
    [aisle.to, end, chancel.south + 0.14, naveAt(s) - 0.1],
    [w, A, aisle.wall + 0.14, aisleAt(out) - 0.1],
  ]) {
    k.box((a + b) / 2, y, z, b - a, 0.17, 0.34, 'metal:#3b3734')
  }
}

// Five lights and three foiled circles, as drawn from the 2022 east view.
export const eastWindow: Arch = { x: -nave.ridge, w: 3.95, sill: 3.65, spring: 8.2, apex: 10.9 }
const spandrel: Pt[] = [
  [1.673, 9.3],
  [1.521, 9.6],
  [1.314, 9.9],
  [1.044, 10.2],
  [0.809, 10.4],
  [0.678, 10.5],
  [0.52, 10.42],
  [0.51, 10.2],
  [0.585, 9.983],
  [0.745, 9.924],
  [0.875, 9.815],
  [0.96, 9.668],
  [0.99, 9.5],
  [0.96, 9.33],
  [1.05, 9.17],
  [1.2, 9.06],
  [1.345, 9.15],
  [1.46, 9.17],
  [1.6, 9.14],
]
function eastTracery(): Pt[][] {
  const at = (u: number, y: number): Pt => [eastWindow.x + u, y]
  const holes: Pt[][] = []
  for (let i = -2; i <= 2; i++) {
    const outer = Math.abs(i) === 2
    holes.push(light(eastWindow.x + i * 0.785, 0.685, 3.65, 7.62, outer ? 8.4 : 8.98, 0.12))
  }
  for (const s of both) {
    holes.push(foil(...at(s * 0.5, 9.5), 0.42, 6, 0, 3))
    holes.push(foil(...at(s * 1.46, 8.84), 0.26, 4, 0, 4))
    // A long glazed spandrel fills the space between the circles and arch.
    holes.push(spandrel.map(([u, y]) => at(s * u, y)))
  }
  holes.push(foil(...at(0, 10.29), 0.41, 6, Math.PI / 6, 3))
  return holes
}

function eastEnd(k: Kit, low: number) {
  const { north: n, south: s, to } = chancel
  east(k, to, () => {
    const outline: Pt[] = [
      [-s, low],
      [-n, low],
      [-n, 9.25],
      [-nave.ridge, 15.55],
      [-s, 9.25],
    ]
    plate(k, outline, [windowHole(eastWindow, 0.5)], 0, ashlar)
    pointedWindow(k, eastWindow, eastTracery(), dressed, { depth: 0.42, drop: 0.5, thick: 0.17 })
    // Saddle bars and the darker older-looking stone beside the window.
    for (let y = 4.4; y < 8.4; y += 0.86) k.box(-5, y, -0.5, 3.85, 0.035, 0.03, iron)
    for (const u of [-7.92, -2.08]) block(k, u, 3.1, 8, 0.78, 0, 0.035, ochre)
    block(k, -5, low, 3.02, 6.9, 0, 0.1, 'portland:#bbab8e')
    string(k, -8.3, -1.7, 3.06, 0.14)
    for (const [a, b] of [
      [-8.4, -7.24],
      [-2.76, -1.6],
    ])
      string(k, a, b, 8.03, 0.1, 0.12)
    for (const u of [-8.72, -1.28])
      buttress(
        k,
        u,
        0.8,
        low,
        [
          [4.45, 0.64],
          [5.6, 0.56],
          [7.3, 0.46],
        ],
        ashlar,
        coping,
        0.85
      )
    string(k, -6.7, -3.3, 12.75, 0.08)
    for (const u of [-5.13, -4.87]) plate(k, slit(u, 13.42, 0.14, 0.72), [], 0.014, dark)
    rake(k, outline[4], outline[3])
    rake(k, outline[3], outline[2])
    parapet(k, outline[3], outline[4], ashlar)
    parapet(k, outline[2], outline[3], ashlar)
    for (const u of [-s, -n]) k.box(u, 9.14, -0.13, 0.36, 0.32, 0.52, coping)
    cross(k, -5, 15.6, -0.14, 1.1)
  })
  // Both side walls of the sanctuary are blind.
  north(k, n, () => {
    plate(
      k,
      [
        [-to, low],
        [-chancel.from, low],
        [-chancel.from, 8.96],
        [-to, 8.96],
      ],
      [],
      0,
      ashlar
    )
    string(k, -to, -chancel.from, 3.06)
    downpipe(k, -34.5, 0.1, 8.1)
  })
  south(k, s, () => {
    plate(
      k,
      [
        [chancel.from, low],
        [to, low],
        [to, 8.96],
        [chancel.from, 8.96],
      ],
      [],
      0,
      ashlar
    )
  })
}

// Five stepped, uncusped lights look out above the vestry roof.
function aisleEast(k: Kit, low: number) {
  const a: Arch = { x: -12.25, w: 2.7, sill: 6.75, spring: 8.55, apex: 10.5 }
  east(k, aisle.to, () => {
    const outline: Pt[] = [
      [-aisle.wall, low],
      [-chancel.south, low],
      [-chancel.south, 9.02],
      [-8.85, 10.1],
      [-9.15, 10.1],
      [-aisle.ridge, 14.35],
      [-aisle.wall, 9.35],
    ]
    plate(k, outline, [windowHole(a, 0.2)], 0, ashlar)
    const holes: Pt[][] = []
    for (let i = -2; i <= 2; i++) {
      const top = [10.24, 9.92, 9.12][Math.abs(i)]
      holes.push(light(a.x + i * 0.532, 0.43, a.sill, top - 0.44, top, 0))
    }
    pointedWindow(k, a, holes, dressed, { drop: 0.2 })
    for (const u of [-12.36, -12.14]) plate(k, slit(u, 12.55, 0.11, 0.62), [], 0.014, dark)
    string(k, -aisle.wall, -9.35, 6.2)
    rake(k, outline[6], outline[5])
    rake(k, outline[5], outline[4])
    parapet(k, outline[5], outline[6], ashlar)
    parapet(k, outline[4], outline[5], ashlar)
    k.box(-aisle.wall, 9.24, -0.13, 0.34, 0.3, 0.52, coping)
  })
  // The stack rises from the south wall just behind the gable.
  block(k, 31.9, 4.65, 14.55, 1.02, aisle.wall - 0.79, aisle.wall + 0.07, ashlar, true)
  k.box(31.9, 13.4, aisle.wall - 0.36, 1.12, 0.12, 0.96, mould)
  k.box(31.9, 14.62, aisle.wall - 0.36, 1.16, 0.19, 1, coping)
}

// A tiled lean-to in the angle of the aisle and the sanctuary.
function vestry(k: Kit, low: number) {
  const { to: w, south: s, north: n } = vestryPlan
  const high = 6.05,
    eaves = 2.5
  const at = (x: number) => high + ((eaves - high) * (x - aisle.to)) / (w - aisle.to)
  tileSlope(
    k,
    [w + 0.24, at(w + 0.24), s + 0.12],
    [w + 0.24, at(w + 0.24), n],
    [aisle.to, high, n],
    [aisle.to, high, s + 0.12],
    redTile
  )
  k.box(w + 0.11, at(w + 0.24) - 0.09, (s + n) / 2 + 0.06, 0.26, 0.13, s - n + 0.12, 'metal:#3b3734')
  k.box(aisle.to + 0.05, high + 0.02, (s + n) / 2, 0.14, 0.1, s - n, lead)
  east(k, w, () => {
    plate(
      k,
      [
        [-s, low],
        [-n, low],
        [-n, eaves],
        [-s, eaves],
      ],
      [],
      0,
      ochre
    )
    for (let i = 0; i < 8; i++) k.box(-n - 0.55 - i * 0.68, 2.22, 0.06, 0.18, 0.2, 0.18, mould)
    for (const u of [-13.6, -11.4]) {
      plate(k, light(u, 0.5, 0.75, 1.45, 1.8), [], 0.02, 'glass:#2c3338')
      ribbon(
        k,
        [
          [u + 0.28, 0.7],
          ...archLine({ x: u, w: 0.5, sill: 0.75, spring: 1.45, apex: 1.8 }, 0.03),
          [u - 0.28, 0.7],
        ],
        0.12,
        -0.02,
        0.06,
        mould
      )
      k.box(u, 0.66, 0.05, 0.76, 0.12, 0.16, mould)
    }
  })
  south(k, s, () => {
    plate(
      k,
      [
        [aisle.to, low],
        [w, low],
        [w, eaves],
        [aisle.to, high],
      ],
      [],
      0,
      ochre
    )
    const a: Arch = { x: 35.6, w: 0.95, sill: -0.35, spring: 1.35, apex: 2.1 }
    plate(k, light(a.x, a.w, a.sill, a.spring, a.apex), [], 0.02, oak)
    ribbon(k, [[a.x + 0.53, a.sill], ...archLine(a, 0.05), [a.x - 0.53, a.sill]], 0.17, -0.02, 0.09, mould)
    for (const y of [0.25, 1.2]) k.box(a.x - 0.12, y, 0.035, 0.6, 0.05, 0.03, iron)
  })
}

// The body of the tower, from the ground on the street side and from below
// the roofs elsewhere.
function towerBase(k: Kit, low: number) {
  const { x, z, half } = tower
  const top = 16.6
  const a: Arch = { x: -28.1, w: 2.2, sill: 3.45, spring: 5.85, apex: 7.75 }
  north(k, z - half, () => {
    plate(
      k,
      [
        [-x - half, low],
        [-x + half, low],
        [-x + half, top],
        [-x - half, top],
      ],
      [windowHole(a)],
      0,
      ashlar
    )
    pointedWindow(k, a, undefined, { ...dressed, glass: dark }, { depth: 0.4 })
    intersecting(k, a, 3, -0.35, dressed)
    string(k, -29.8, -25.9, 2.93)
    string(k, -31.4, -25.7, 11.55, 0.1)
    block(k, -28.1, low, 0.62, 6.4, 0, 0.11, ashlar)
    buttress(
      k,
      -25.32,
      1.04,
      low,
      [
        [2.95, 0.98],
        [7.9, 0.84],
        [12.2, 0.6],
        [15.75, 0.44],
      ],
      ashlar,
      coping
    )
    buttress(
      k,
      -30.62,
      0.92,
      low,
      [
        [2.95, 0.98],
        [6.7, 0.84],
      ],
      ashlar,
      coping,
      0.75
    )
    buttress(
      k,
      -30.62,
      0.92,
      6.4,
      [
        [11.4, 0.6],
        [15.75, 0.42],
      ],
      ashlar,
      coping
    )
    // The recess over the window climbs between the buttresses.
    plate(k, slit(-28.1, 9.4, 0.3, 1.1), [], 0.014, dark)
  })
  const wall = (from: number, lancet?: number) => {
    plate(
      k,
      [
        [-half, from],
        [half, from],
        [half, top],
        [-half, top],
      ],
      [],
      0,
      ashlar
    )
    if (lancet !== undefined) {
      const l: Arch = { x: lancet, w: 0.34, sill: 13.1, spring: 14.15, apex: 14.55 }
      plate(k, archRing(l), [], 0.014, dark)
      ribbon(k, [[l.x + 0.22, 13], ...archLine(l, 0.05), [l.x - 0.22, 13]], 0.1, -0.02, 0.035, mould)
    }
  }
  const strut = (u: number) =>
    buttress(
      k,
      u,
      0.95,
      7,
      [
        [12.2, 0.7],
        [15.75, 0.46],
      ],
      ashlar,
      coping
    )
  k.at(x + half, 0, z, Math.PI / 2, () => {
    wall(7, 2.05)
    strut(-3.75)
    strut(2.82)
  })
  k.at(x - half, 0, z, -Math.PI / 2, () => {
    wall(7)
    strut(-3.78)
    strut(3.78)
  })
  k.at(x, 0, z + half, 0, () => {
    wall(7, -1.9)
    strut(-3.78)
    strut(3.78)
  })
}

// Bell openings, a pierced stone screen and the carved string below the
// battlements. All four faces are alike apart from the stair at the
// north-east corner.
export const belfry: Arch = { x: 0, w: 1.3, sill: 17.15, spring: 19.75, apex: 21.05 }
function belfryLights(x: number): Pt[][] {
  const holes: Pt[][] = []
  for (const s of both) {
    const u = x + s * 0.32
    holes.push([
      [u - 0.26, 17.15],
      [u + 0.26, 17.15],
      [u + 0.26, 18.32],
      [u - 0.26, 18.32],
    ])
    holes.push(light(u, 0.52, 18.45, 19.65, 20.12))
  }
  holes.push(foil(x, 20.4, 0.25))
  return holes
}
function belfryFace(k: Kit, half: number, trim: number) {
  const at = (s: number): Arch => ({ ...belfry, x: s * 1.32 })
  plate(
    k,
    [
      [-half, 16.6],
      [half, 16.6],
      [half, 22.6],
      [-half, 22.6],
    ],
    both.map((s) => windowHole(at(s), 0.36)),
    0,
    ashlar
  )
  k.box(0, 16.62, 0.055, 2 * half + 0.26, 0.17, 0.26, mould)
  weathering(k, 0, 2 * half + 0.12, 16.7, 0.09, 0, 0.13, mould)
  for (const s of both) {
    const a = at(s)
    pointedWindow(
      k,
      a,
      belfryLights(a.x),
      { ...dressed, glass: dark },
      { depth: 0.36, drop: 0.36, thick: 0.34 }
    )
    const screen: Pt[][] = []
    for (const t of both)
      for (const y of [17.45, 17.93, 18.75, 19.23, 19.7]) screen.push(foil(a.x + t * 0.32, y, 0.2, 4, 0, 4))
    plate(
      k,
      [
        [a.x - 0.62, 17.15],
        [a.x + 0.62, 17.15],
        [a.x + 0.62, 19.95],
        [a.x - 0.62, 19.95],
      ],
      screen,
      -0.56,
      'portland:#c3ae88'
    )
  }
  // The parapet stands on the string. Five merlons, four embrasures.
  k.box(0, 22.14, 0.04, 2 * half + 0.3, 0.19, 0.3, mould)
  for (const u of [-2.55, -0.72, 1.1, 2.75]) k.box(u, 22.05, 0.17, 0.3, 0.3, 0.3, mould, 0.62, 0.3, 0.24)
  const t = 0.36
  block(k, 0, 22.2, 22.91, 2 * half - trim, -t, 0, ashlar, true)
  let u = -half
  for (const [i, w] of [1.35, 0.6, 1.2, 0.6, 1.2, 0.6, 1.2, 0.6, 1.35].entries()) {
    const l = Math.max(u, -half + trim / 2),
      r = Math.min(u + w, half - trim / 2)
    if (i % 2) k.box((l + r) / 2, 22.95, -t / 2, r - l - 0.02, 0.12, t + 0.13, coping)
    else {
      block(k, (l + r) / 2, 22.9, 23.74, r - l, -t, 0, ashlar, true)
      k.box((l + r) / 2, 23.8, -t / 2, r - l + (trim ? 0.06 : 0.12), 0.16, t + 0.15, coping)
    }
    u += w
  }
}

const ringYaw = (i: number) => (i * Math.PI) / 4
const eighth = Math.tan(Math.PI / 8)
/** Eight plane faces between two radii, measured to the flats. */
function octagon(k: Kit, x: number, z: number, y: number, r: number, Y: number, R: number, tint: string) {
  for (let i = 0; i < 8; i++)
    k.at(x, 0, z, ringYaw(i), () => {
      const a = r * eighth,
        b = R * eighth
      ashlarFace(k, [-a, y, r], [a, y, r], [b, Y, R], tint, [
        [-a, y],
        [a, y],
        [b, Y],
      ])
      ashlarFace(k, [-a, y, r], [b, Y, R], [-b, Y, R], tint, [
        [-a, y],
        [b, Y],
        [-b, Y],
      ])
    })
}

/** Distance from the axis of the spire to its flat faces. */
export function spireAt(y: number) {
  return y < 30.3 ? 3.2 - ((y - 22.3) / 8) * 0.44 : 2.76 - ((y - 30.3) / 22.7) * 2.64
}

type Tier = { y: number; top: number; w: number; lights: number; yaw: 0 | 1 }
export const lucarnes: Tier[] = [
  { y: 24.35, top: 29.2, w: 1.75, lights: 4, yaw: 0 },
  { y: 30.75, top: 33.3, w: 1.02, lights: 2, yaw: 1 },
  { y: 36.75, top: 38.5, w: 0.72, lights: 1, yaw: 0 },
  { y: 41.6, top: 42.95, w: 0.5, lights: 1, yaw: 1 },
  { y: 48.05, top: 48.95, w: 0.32, lights: 1, yaw: 0 },
]
function lucarne(k: Kit, { y, top, w, lights }: Tier) {
  const h = top - y,
    eave = y + h * (lights === 4 ? 0.58 : 0.6)
  const front = spireAt(y) + (lights === 4 ? 0.1 : 0.06)
  const back = spireAt(top) - 0.12
  const half = w / 2
  const holes: Pt[][] = []
  if (lights === 4) {
    for (const s of both) {
      const u = s * 0.325
      holes.push([
        [u - 0.255, y + 0.4],
        [u + 0.255, y + 0.4],
        [u + 0.255, y + 1.32],
        [u - 0.255, y + 1.32],
      ])
      holes.push(light(u, 0.51, y + 1.45, y + 2.3, y + 2.72))
      holes.push(foil(s * 0.27, y + 3.12, 0.21, 3, Math.PI / 2 + s * 0.5))
    }
    holes.push(foil(0, y + 3.68, 0.24, 4, Math.PI / 4))
  } else if (lights === 2) {
    for (const s of both) holes.push(light(s * 0.19, 0.29, y + 0.32, y + 1.12, y + 1.42))
    holes.push(foil(0, y + 1.72, 0.14, 3, Math.PI / 2))
  } else holes.push(light(0, w * 0.46, y + h * 0.16, y + h * 0.5, y + h * 0.68, 0.1))
  const outline: Pt[] = [
    [-half, y - 0.4],
    [half, y - 0.4],
    [half, eave],
    [0, top],
    [-half, eave],
  ]
  plate(k, outline, holes, front, ashlar)
  const thick = Math.min(0.2, w * 0.2)
  for (const hole of holes) reveal(k, hole, hole, front, thick, ashlar, 0.55)
  plate(
    k,
    [
      [-half, y],
      [half, y],
      [half, eave],
      [0, top],
      [-half, eave],
    ],
    [],
    front - thick,
    dark
  )
  const run = Math.hypot(half, top - eave)
  for (const s of both) {
    const x = s * half
    const a: Point = [x, y - 0.4, front],
      b: Point = [x, y - 0.4, back],
      c: Point = [x, eave, back],
      d: Point = [x, eave, front],
      e: Point = [0, top, back],
      f: Point = [0, top, front]
    const side: Pt[] = [
      [front, y],
      [back, y],
      [back, eave],
      [front, eave],
    ]
    const deep = front - back
    if (s > 0) {
      ashlarFace(k, a, b, c, ashlar, [side[0], side[1], side[2]])
      ashlarFace(k, a, c, d, ashlar, [side[0], side[2], side[3]])
      ashlarFace(k, d, c, e, ashlar, [
        [0, 0],
        [deep, 0],
        [deep, run],
      ])
      ashlarFace(k, d, e, f, ashlar, [
        [0, 0],
        [deep, run],
        [0, run],
      ])
    } else {
      ashlarFace(k, b, a, d, ashlar, [side[1], side[0], side[3]])
      ashlarFace(k, b, d, c, ashlar, [side[1], side[3], side[2]])
      ashlarFace(k, c, d, f, ashlar, [
        [deep, 0],
        [0, 0],
        [0, run],
      ])
      ashlarFace(k, c, f, e, ashlar, [
        [deep, 0],
        [0, run],
        [deep, run],
      ])
    }
    // Coping stones oversail the steep gable.
    const size = Math.max(0.055, w * 0.075)
    k.box(
      (s * (half + 0.04)) / 2,
      (eave + top) / 2,
      front - 0.02,
      run + size,
      size,
      0.2 + size,
      coping,
      0,
      0,
      -s * Math.atan2(top - eave, half)
    )
    if (lights === 4) {
      // Attached shafts carry the two beasts beside each head.
      k.cyl(s * (half + 0.06), (y + eave - 0.65) / 2, front - 0.03, 0.075, 0.075, eave - y - 0.05, ashlar, 7)
      k.box(s * (half + 0.1), eave - 0.18, front + 0.14, 0.18, 0.24, 0.5, mould, 0.35, s * 0.35)
    }
  }
  k.box(0, top + 0.05, front - 0.04, 0.12, w * 0.16 + 0.06, 0.12, coping)
}

function crocketed(k: Kit, sides: number, y: number, r: number, top: number, rows: number, size: number) {
  for (let i = 0; i < sides; i++)
    k.at(0, 0, 0, ((i + 0.5) * 2 * Math.PI) / sides, () => {
      const c = r / Math.cos(Math.PI / sides)
      for (let j = 0; j < rows; j++) {
        const t = (j + 0.35) / (rows + 0.4)
        k.box(0, y + (top - y) * t, c * (1 - t) + size * 0.34, size, size, size, mould, 0.7, 0, Math.PI / 4)
      }
    })
}

// The parapet hides the foot of the spire. The diagonal faces carry long
// buttress shafts that flare towards the corners of the tower.
function spire(k: Kit) {
  const string = 30.3,
    tip = 53
  octagon(k, 0, 0, 22.3, spireAt(22.3), string, spireAt(string), ashlar)
  octagon(k, 0, 0, string, spireAt(string), tip, spireAt(tip), ashlar)
  for (let i = 0; i < 8; i++) {
    k.at(0, 0, 0, ringYaw(i) + Math.PI / 8, () => {
      const v = (y: number) => spireAt(y) / Math.cos(Math.PI / 8)
      k.rod(0, 22.8, v(22.8), 0, string, v(string), 0.075, mould, 6)
      k.rod(0, string, v(string), 0, tip, v(tip), 0.06, mould, 6)
    })
    k.at(0, 0, 0, ringYaw(i), () => {
      const r = spireAt(string),
        w = 2 * r * eighth
      k.box(0, string, r + 0.015, w + 0.07, 0.13, 0.17, mould)
      for (let j = 0; j < 4; j++)
        k.box(((j + 0.5) / 4 - 0.5) * w, string + 0.12, r - 0.01, w * 0.13, 0.13, 0.13, mould)
    })
  }
  for (const tier of lucarnes)
    for (let i = 0; i < 4; i++) k.at(0, 0, 0, ringYaw(2 * i + tier.yaw), () => lucarne(k, tier))
  for (let i = 0; i < 4; i++)
    k.at(0, 0, 0, ringYaw(2 * i + 1), () => {
      const front = 3.4
      block(k, 0, 25.9, 30.2, 0.52, 2.5, front, ashlar)
      for (const s of both) k.box(s * 0.17, 28.6, front + 0.005, 0.06, 2.6, 0.05, mould)
      // The foot sweeps outwards in three straight lengths of masonry.
      const foot: [number, number, number][] = [
        [25.95, front, 0.26],
        [25.1, 3.62, 0.35],
        [24.1, 4.02, 0.52],
        [22.6, 4.85, 0.92],
      ]
      for (let j = 1; j < foot.length; j++) {
        const [a, b, c] = foot[j - 1],
          [d, e, f] = foot[j]
        ashlarFace(k, [-f, d, e], [f, d, e], [c, a, b], ashlar, [
          [-f, d],
          [f, d],
          [c, a],
        ])
        ashlarFace(k, [-f, d, e], [c, a, b], [-c, a, b], ashlar, [
          [-f, d],
          [c, a],
          [-c, a],
        ])
        for (const s of both) {
          const p: Point = [s * f, d, e],
            q: Point = [s * f, d, 2.6],
            r: Point = [s * c, a, 2.6],
            t: Point = [s * c, a, b]
          const uv: Pt[] = [
            [e, d],
            [2.6, d],
            [2.6, a],
            [b, a],
          ]
          if (s > 0) {
            ashlarFace(k, p, q, r, ashlar, [uv[0], uv[1], uv[2]])
            ashlarFace(k, p, r, t, ashlar, [uv[0], uv[2], uv[3]])
          } else {
            ashlarFace(k, p, r, q, ashlar, [uv[0], uv[2], uv[1]])
            ashlarFace(k, p, t, r, ashlar, [uv[0], uv[3], uv[2]])
          }
        }
      }
      k.at(0, 0, front - 0.32, 0, () => {
        k.box(0, 30.2, 0, 0.62, 0.12, 0.7, mould)
        for (let j = 0; j < 4; j++)
          k.at(0, 0, 0, (j * Math.PI) / 2, () => {
            k.tri([-0.29, 30.24, 0.29], [0.29, 30.24, 0.29], [0, 31.85, 0], ashlar)
          })
        crocketed(k, 4, 30.24, 0.29, 31.85, 4, 0.13)
        k.box(0, 31.88, 0, 0.17, 0.2, 0.17, mould, 0, 0.78)
      })
    })
  k.cyl(0, tip + 0.1, 0, 0.2, 0.14, 0.3, mould, 8)
  k.cyl(0, tip + 1, 0, 0.028, 0.035, 1.7, iron, 6)
  k.ball(0, tip + 0.62, 0, 0.13, 0.13, 0.13, 'metal:#b79547')
  // A plain gilt cock, turned to the prevailing wind.
  k.at(0, tip + 1.95, 0, 0.6, () => {
    k.box(0, 0, 0, 0.52, 0.2, 0.05, 'metal:#b79547')
    k.box(0.3, 0.16, 0, 0.17, 0.24, 0.05, 'metal:#b79547', 0, 0, -0.4)
    k.box(-0.33, 0.14, 0, 0.16, 0.4, 0.04, 'metal:#b79547', 0, 0, 0.6)
  })
}

// The stair climbs outside the north-east angle and ends in a traceried
// lantern with a crocketed spirelet. It is the only one on the tower.
export const stair = { x: 32.45, z: 0.72, r: 1.05, tip: 30.1 }
function stairTurret(k: Kit, low: number) {
  const { x, z, r, tip } = stair
  k.at(x, 0, z, 0, () => {
    octagon(k, 0, 0, low, 1.3, 7.9, 1.3, ashlar)
    octagon(k, 0, 0, 7.9, 1.3, 8.35, 1.16, mould)
    octagon(k, 0, 0, 8.35, 1.16, 12.5, 1.16, ashlar)
    octagon(k, 0, 0, 12.5, 1.16, 12.85, r, mould)
    octagon(k, 0, 0, 12.85, r, 22.9, r, ashlar)
    for (const y of [2.95, 16.62, 22.14])
      for (let i = 0; i < 8; i++)
        k.at(0, 0, 0, ringYaw(i), () => {
          const d = y < 3 ? 1.3 : r
          k.box(0, y, d + 0.03, 2 * d * eighth + 0.1, 0.17, 0.17, mould)
        })
    for (const [turn, y] of [
      [3, 14.6],
      [3, 19.4],
      [3, 22.55],
      [4, 10.4],
      [2, 14.6],
    ])
      k.at(0, 0, 0, ringYaw(turn), () =>
        plate(k, slit(0, y, 0.16, y > 22 ? 0.42 : 0.95), [], (y < 12 ? 1.16 : r) + 0.014, dark)
      )
    // Its own door faces the street from the side away from the porch.
    k.at(0, 0, 0, ringYaw(3), () => {
      const a: Arch = { x: 0, w: 0.72, sill: 0, spring: 1.5, apex: 2.15 }
      plate(k, archRing(a), [], 1.32, oak)
      ribbon(k, [[0.4, 0], ...archLine(a, 0.04), [-0.4, 0]], 0.13, 1.28, 1.37, mould)
    })
    const inner = 0.9
    for (let i = 0; i < 8; i++)
      k.at(0, 0, 0, ringYaw(i), () => {
        const w = 2 * r * eighth
        const face: Pt[] = [
          [-w / 2, 22.9],
          [w / 2, 22.9],
          [w / 2, 25.05],
          [0, 26.25],
          [-w / 2, 25.05],
        ]
        const holes = both.flatMap((s) => [
          light(s * 0.185, 0.27, 23.05, 23.75, 23.98),
          light(s * 0.185, 0.27, 24.12, 24.72, 24.98),
        ])
        holes.push(foil(0, 25.36, 0.15, 3, Math.PI / 2, 3))
        plate(k, face, holes, r - 0.02, ashlar)
        for (const h of holes) reveal(k, h, h, r - 0.02, 0.1, ashlar, 0.5)
        plate(k, face, [], r - 0.12, '#5d5447')
        for (const s of both) {
          const a: Point = [(s * w) / 2, 25.05, r - 0.02],
            b: Point = [0, 26.25, r - 0.02],
            c: Point = [(s * w) / 2, 25.05, 0.3],
            d: Point = [0, 26.25, 0.3]
          const uv: Pt[] = [
            [0, 0],
            [0, 1.28],
            [0.75, 0],
            [0.75, 1.28],
          ]
          if (s > 0) {
            ashlarFace(k, a, c, d, ashlar, [uv[0], uv[2], uv[3]])
            ashlarFace(k, a, d, b, ashlar, [uv[0], uv[3], uv[1]])
          } else {
            ashlarFace(k, a, d, c, ashlar, [uv[0], uv[3], uv[2]])
            ashlarFace(k, a, b, d, ashlar, [uv[0], uv[1], uv[3]])
          }
          k.box((s * w) / 4, 25.67, r - 0.01, 1.3, 0.075, 0.13, coping, 0, 0, -s * Math.atan2(1.2, w / 2))
        }
      })
    for (let i = 0; i < 8; i++)
      k.at(0, 0, 0, ringYaw(i) + Math.PI / 8, () => {
        const c = r / Math.cos(Math.PI / 8)
        k.box(0, 24.05, c - 0.02, 0.13, 2.3, 0.13, mould, 0, Math.PI / 4)
        k.box(0, 25.35, c + 0.02, 0.14, 0.36, 0.14, mould, 0, Math.PI / 4)
      })
    octagon(k, 0, 0, 25, inner, tip - 0.35, 0.05, ashlar)
    crocketed(k, 8, 25.7, inner * 0.86, tip - 0.35, 8, 0.12)
    k.box(0, tip - 0.3, 0, 0.2, 0.16, 0.2, mould, 0, Math.PI / 4)
    k.box(0, tip - 0.06, 0, 0.14, 0.2, 0.14, mould)
  })
}

function gargoyle(k: Kit, x: number, z: number, yaw: number) {
  k.at(x, 21.98, z, yaw, () => {
    k.box(0, 0.02, 0.32, 0.27, 0.32, 0.78, mould, 0.12)
    k.box(0, 0.13, 0.76, 0.24, 0.27, 0.3, mould, -0.25, 0, 0.5)
    k.cyl(0, 0.05, 1.02, 0.035, 0.035, 0.34, lead, 6, Math.PI / 2)
  })
}

function upperTower(k: Kit) {
  const { x, z } = tower
  const half = 4.35
  k.at(x, 0, z, 0, () => {
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, (i * Math.PI) / 2, () => k.at(0, 0, half, 0, () => belfryFace(k, half, i % 2 ? 0.72 : 0)))
    tileSlope(k, [-half, 22.45, half], [half, 22.45, half], [half, 22.45, -half], [-half, 22.45, -half], lead)
    spire(k)
    const c = half - 0.05
    gargoyle(k, -c, -c, (-3 * Math.PI) / 4)
    gargoyle(k, -c, c, -Math.PI / 4)
    gargoyle(k, c, c, Math.PI / 4)
    gargoyle(k, c - 0.05, -3.05, Math.PI / 2)
    gargoyle(k, 1.95, -c, Math.PI)
  })
}

export const porch = { from: 1, to: 5.38, front: -3.1, ridge: 5.15, eaves: 2.35 }
function porchRange(k: Kit, low: number, floor: number) {
  const { from, to, front, ridge, eaves } = porch
  const mid = (from + to) / 2,
    half = (to - from) / 2
  const a: Arch = { x: -mid, w: 1.86, sill: floor, spring: 1.78 + floor * 0.6, apex: 3.32 }
  const deep = 1.5
  north(k, front, () => {
    const outline: Pt[] = [
      [-to, low],
      [-from, low],
      [-from, eaves + 0.32],
      [-mid, ridge + 0.42],
      [-to, eaves + 0.32],
    ]
    const orders = [archRing(a, 0.3, 0), archRing(a, 0.16, 0), archRing(a, 0, 0)]
    plate(k, outline, [orders[0]], 0, ashlar)
    reveal(k, orders[0], orders[1], 0, 0.16, mould, 0.85)
    reveal(k, orders[1], orders[1], -0.16, 0.12, ashlar, 0.8)
    plate(k, orders[1], [orders[2]], -0.28, ashlar)
    reveal(k, orders[2], orders[2], -0.28, deep, ashlar, 0.42)
    const hood = archLine(a, 0.38)
    ribbon(
      k,
      [[hood[0][0], hood[0][1] - 0.12], ...hood, [2 * a.x - hood[0][0], hood[0][1] - 0.12]],
      0.13,
      -0.02,
      0.11,
      mould
    )
    // Plank doors stand at the back, closed.
    const back = -0.28 - deep
    plate(k, archRing(a, 0.01, 0.01), [], back, oak)
    k.box(a.x, floor + 1.2, back + 0.02, 0.035, 2.4, 0.03, dark)
    for (let i = -3; i <= 3; i++)
      if (i) k.box(a.x + i * 0.235, floor + 1.02, back + 0.012, 0.016, 2.04, 0.02, dark)
    for (const y of [0.45, 1.55]) k.box(a.x, floor + y, back + 0.03, 1.62, 0.055, 0.025, iron)
    k.cyl(a.x + 0.13, floor + 1.05, back + 0.05, 0.055, 0.055, 0.03, iron, 10, Math.PI / 2)
    rake(k, outline[2], outline[3], -0.12, 0.42)
    rake(k, outline[3], outline[4], -0.12, 0.42)
    parapet(k, outline[3], outline[2], ashlar)
    parapet(k, outline[4], outline[3], ashlar)
    for (const u of [-from, -to]) k.box(u, eaves + 0.24, -0.1, 0.36, 0.3, 0.5, coping)
    cross(k, -mid, ridge + 0.48, -0.1, 0.72)
    for (const u of [-from - 0.27, -to + 0.27])
      buttress(
        k,
        u,
        0.5,
        low,
        [
          [0.72, 0.1],
          [2.05, 0.07],
        ],
        ashlar,
        coping,
        0.42
      )
  })
  for (const side of both) {
    const x = side > 0 ? to : from
    const paint = () => {
      const sign = side > 0 ? -1 : 1
      const z = [front, nave.wall].map((v) => v * sign)
      plate(
        k,
        [
          [z[0], low],
          [z[1], low],
          [z[1], eaves],
          [z[0], eaves],
        ],
        [],
        0,
        ashlar
      )
    }
    if (side > 0) east(k, x, paint)
    else west(k, x, paint)
    const steep = (ridge - eaves) / half
    const drip = x + side * 0.2,
      y = eaves - 0.2 * steep
    const A: Point = [drip, y, front + 0.3],
      B: Point = [drip, y, nave.wall],
      C: Point = [mid, ridge, nave.wall],
      D: Point = [mid, ridge, front + 0.3]
    if (side > 0) tileSlope(k, B, A, D, C, redTile)
    else tileSlope(k, A, B, C, D, redTile)
    k.box(
      x + side * 0.1,
      y - 0.06,
      (front + 0.3 + nave.wall) / 2,
      0.24,
      0.12,
      nave.wall - front - 0.3,
      'metal:#3b3734'
    )
  }
  k.box(mid, ridge + 0.02, (front + 0.3 + nave.wall) / 2, 0.25, 0.12, nave.wall - front - 0.3, 'matte:#a8573f')
}

// Everything on the ground between the wall and the pavement. None of it is
// mapped. Its walls, piers and boards are solid through jesusLaneWalls.
const lane = churchLane,
  curve = churchCurve
export const boundary = { lane, curve }
function run(k: Kit, line: Vec2[], h: number, d: number, tint: string, cap: string, over: number) {
  const turn = line.map(([x, y], i) => {
    if (!i || i === line.length - 1) return 0
    const [a, b] = line[i - 1],
      [c, e] = line[i + 1]
    return Math.abs(Math.atan2((x - a) * (e - y) - (y - b) * (c - x), (x - a) * (c - x) + (y - b) * (e - y)))
  })
  // The same bond carries on round the corner.
  let along = 0
  for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1],
      [c, e] = line[i]
    const l = Math.hypot(c - a, e - b)
    const n = Math.ceil(l / 3.2)
    for (let j = 0; j < n; j++) {
      // Lengths meet at their outer corners, without standing proud.
      const lap = (end: number, wide: number) => (end ? (wide / 2) * Math.tan(end / 2) : 0)
      const start = j ? 0 : turn[i - 1],
        stop = j < n - 1 ? 0 : turn[i]
      const piece = (y: number, tall: number, wide: number, finish: string) => {
        const from = (l * j) / n - lap(start, wide),
          to = (l * (j + 1)) / n + lap(stop, wide)
        const t = (from + to) / 2 / l
        const brick = finish === tint
        k.at(a + (c - a) * t, 0, b + (e - b) * t, -Math.atan2(e - b, c - a), () => {
          k.box(0, y, 0, to - from, tall, brick ? wide - 0.012 : wide, finish)
          if (brick) wallFaces(k, to - from, -0.4, h, wide, finish, along + from)
        })
      }
      piece(h / 2 - 0.2, h + 0.4, d, tint)
      piece(h + over / 2, over, d + 0.09, cap)
    }
    along += l
  }
}

function pier(k: Kit, x: number, z: number) {
  k.box(x, 0.55, z, 0.5, 1.5, 0.5, ashlar)
  k.box(x, 1.33, z, 0.62, 0.12, 0.62, coping)
  for (let i = 0; i < 4; i++)
    k.at(x, 0, z, (i * Math.PI) / 2, () => k.tri([-0.29, 1.39, 0.29], [0.29, 1.39, 0.29], [0, 1.66, 0], coping))
}

// Pale sheets behind glass, with no lettering. Present notices are not known.
function notices(k: Kit, x: number, z: number, yaw: number, w: number, frame: string) {
  k.at(x, 0, z, yaw, () => {
    for (const s of both) k.box(s * (w / 2 + 0.02), 0.85, 0, 0.075, 2, 0.075, frame)
    k.box(0, 1.35, 0, w, 0.98, 0.08, frame)
    k.box(0, 1.35, 0.042, w - 0.12, 0.86, 0.012, '#4a443d')
    const n = Math.round(w / 0.36)
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n - 0.5) * (w - 0.18)
      k.box(
        u,
        1.37 + (i % 2 ? 0.05 : -0.02),
        0.051,
        0.24,
        0.35 + 0.12 * (i % 2),
        0.007,
        ['#e6e2d5', '#d7dde0', '#e4d9bd'][i % 3]
      )
    }
    k.box(0, 1.89, 0, w + 0.16, 0.07, 0.17, frame)
  })
}

function pillarBox(k: Kit, x: number, z: number) {
  const red = 'enamel:#b3211c'
  k.at(x, 0.02, z, Math.PI, () => {
    k.cyl(0, 0.11, 0, 0.27, 0.28, 0.26, 'enamel:#1d1c1c', 20)
    k.cyl(0, 0.79, 0, letterBox.r, letterBox.r, 1.12, red, 20)
    k.cyl(0, 1.38, 0, 0.27, 0.255, 0.08, red, 20)
    k.cyl(0, 1.47, 0, 0.17, 0.265, 0.11, red, 20)
    k.cyl(0, 1.54, 0, 0.05, 0.17, 0.04, red, 20)
    k.box(0, 1.17, 0.205, 0.3, 0.075, 0.07, red)
    k.box(0, 1.155, 0.23, 0.24, 0.035, 0.028, dark)
    k.box(0, 0.93, 0.218, 0.15, 0.2, 0.03, '#ece8dc')
    k.box(0, 0.6, 0.212, 0.3, 0.78, 0.03, red)
  })
}

function setting(k: Kit) {
  run(k, curve, 2.35, 0.3, 'stock:#f0e8d6', 'stock:#c2b8a4', 0.09)
  run(k, lane, 0.72, 0.36, ochre, coping, 0.13)
  run(k, churchReturn, 0.72, 0.36, ochre, coping, 0.13)
  for (const x of churchPiers.at) pier(k, x, churchPiers.z)
  for (const [i, [x, z, w]] of noticeBoards.entries()) notices(k, x, z, Math.PI, w, i ? '#7e4530' : '#3f2f26')
  pillarBox(k, letterBox.x, letterBox.z)
  // Loose shrubs fill the strip in front of the north windows. Small
  // tilted leaves break up the outline of each clump.
  const greens = ['#41552f', '#53683a', '#384a29', '#62743f', '#4a5e34']
  const { from, gap, count, sway } = churchShrubs
  for (let i = 0; i < count; i++) {
    const t = i * 2.4
    const x = from + i * gap + 0.3 * Math.sin(t * 1.7),
      z = churchShrubs.z + sway * Math.sin(t)
    const h = 0.62 + 0.4 * Math.abs(Math.sin(i * 0.53 + 0.6)),
      r = 0.62 + 0.12 * Math.sin(t * 2.3)
    k.ball(x, h * 0.8, z, r * 1.15, h, r, 'grass:' + ['#5d7440', '#76884a', '#4f6538'][i % 3])
    for (let j = 0; j < 44; j++) {
      const a = j * 2.39996,
        y = 0.05 + (0.95 * (j + 0.5)) / 44
      const f = Math.sqrt(1 - y * y) * (1.03 + 0.09 * Math.sin(j * 4.1 + i))
      k.box(
        x + r * 1.15 * f * Math.cos(a),
        h * (0.8 + y * (1.04 + 0.1 * Math.sin(j * 7.3 + i))),
        z + r * f * Math.sin(a),
        0.14,
        0.014,
        0.09,
        greens[(i + j) % 5],
        0.9 * Math.sin(a) + 0.3,
        a,
        0.8 * Math.cos(j * 1.7)
      )
    }
  }
  // Two slabs lead from the gate to the porch.
  k.convexGround(
    [
      [2.15, -6.95],
      [2.15, porch.front - 0.02],
      [4.25, porch.front - 0.02],
      [4.25, -6.95],
    ],
    0.012,
    'flags:#c9c0ae'
  )
}

const model: BuildingDetail = {
  id: 'w93900071',
  name: 'All Saints’ Church',
  aliases: ['All Saints Jesus Lane', 'Church of All Saints'],
  view: [375.2, -498.9, 386.4, -479.6, 9.5],
  wall: ashlar,
  roof: tile,
  mass(k, site) {
    const level = foundationLevel(site)
    const inStreet = k.scope !== 'building'
    let low = -0.12
    if (inStreet)
      site.points.forEach((a, i) => {
        low = Math.min(low, wallProfile(a, site.points[(i + 1) % site.points.length], level, -0.12).base)
      })
    k.at(corner[0], 0, corner[1], axis, () => {
      const mid = (porch.from + porch.to) / 2
      const c = Math.cos(axis),
        s = Math.sin(axis)
      const door: Vec2 = [
        corner[0] + mid * c + (porch.front - 0.25) * s,
        corner[1] - mid * s + (porch.front - 0.25) * c,
      ]
      const floor = inStreet ? walkHeight(...door) - level + 0.03 : 0
      northSide(k, low)
      westEnd(k, low)
      southSide(k, low)
      eastEnd(k, low)
      aisleEast(k, low)
      vestry(k, low)
      roofs(k)
      towerBase(k, low)
      upperTower(k)
      stairTurret(k, low)
      porchRange(k, low, floor)
      if (inStreet) terrain(k, () => setting(k))
    })
    return true
  },
}
export default model
