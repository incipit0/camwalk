import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { paved, york } from '../regional/selwynCourt'
import { fleche } from '../regional/selwynFleche'
import { hedge } from '../regional/selwynIvy'
import {
  archHead,
  archRing,
  ballFinial,
  both,
  brick,
  coping,
  downpipe,
  dress,
  dressing,
  face,
  footing,
  gable,
  gloom,
  inHall,
  iron,
  lantern,
  lead,
  lights,
  oak,
  obelisk,
  pane,
  prism,
  quoins,
  roofPlane,
  shade,
  stack,
  tile,
  wall,
  worn,
  type Hole,
  type P3,
} from '../regional/selwynHall'
import { spray } from './planting'
import type { BuildingDetail } from './types'

// Selwyn College Hall by Grayson and Ould, opened in 1909, with the Bursary
// range to the east, the Old Senior Combination Room to the west and the
// kitchens behind. The court front follows David Iliff's photograph of
// 22 July 2014, the avenue side N Chadwick's of 2014 to 2018.
// https://britishlistedbuildings.co.uk/101325987
// https://commons.wikimedia.org/wiki/File:Selwyn_College_Old_Court,_Cambridge,_UK_-_Diliff_(crop_Hall).jpg
// https://www.geograph.org.uk/photo/1435190
// https://www.geograph.org.uk/photo/4055399
// https://www.geograph.org.uk/photo/6433913
const bay = 4.262,
  hallEnd = 17.1,
  west = 23.87,
  back = -11.1,
  ridge = 14.65,
  ridgeZ = -5.52
const band = 8.72,
  crown = 11
const brown = 'stone:#cbc0ac',
  brass = '#b59a5a'

// Sloping top of a buttress stage, from the wall line out.
function weathering(
  k: Kit,
  x: number,
  w: number,
  lo: number,
  hi: number,
  d0: number,
  d1: number,
  tint: string
) {
  const l = x - w / 2,
    r = x + w / 2
  k.tri([l, lo, d0], [r, lo, d0], [r, hi, d1], tint)
  k.tri([l, lo, d0], [r, hi, d1], [l, hi, d1], tint)
  k.tri([r, lo, 0], [r, hi, 0], [r, hi, d1], tint, [
    [0, lo],
    [0, hi],
    [d1, hi],
  ])
  k.tri([r, lo, 0], [r, hi, d1], [r, lo, d0], tint, [
    [0, lo],
    [d1, hi],
    [d0, lo],
  ])
  k.tri([l, lo, 0], [l, hi, d1], [l, hi, 0], tint, [
    [0, lo],
    [d1, hi],
    [0, hi],
  ])
  k.tri([l, lo, 0], [l, lo, d0], [l, hi, d1], tint, [
    [0, lo],
    [d0, lo],
    [d1, hi],
  ])
}
function block(k: Kit, x: number, w: number, lo: number, hi: number, d: number, tint: string) {
  k.box(x, (lo + hi) / 2, d / 2, w, hi - lo, d, tint)
}

// Vine scroll in low relief between two mouldings.
function frieze(k: Kit, l: number, r: number, z = 0, mitre = 0) {
  const w = r - l,
    x = (l + r) / 2
  k.box(x, band + 0.3, z + 0.03, w + mitre * 0.12, 0.6, 0.14, brown)
  k.box(x, band - 0.02, z + 0.06, w + mitre * 0.2, 0.09, 0.2, dress)
  k.box(x, band + 0.67, z + 0.09, w + mitre * 0.3, 0.16, 0.3, worn)
  k.box(x, band + 0.57, z + 0.07, w + mitre * 0.24, 0.05, 0.24, shade)
  // A running stem with a leaf in each bend, in nearly the ground colour.
  const n = Math.max(2, Math.round(w / 0.4)),
    pitch = w / n
  const stem = 'stone:#dcd3c1'
  const wave = (u: number) => band + 0.27 + 0.1 * Math.sin((u * Math.PI) / pitch)
  for (let i = 0; i < n * 3; i++) {
    const u = (i * pitch) / 3,
      v = u + pitch / 3
    const a = wave(u),
      b = wave(v)
    k.box(
      l + (u + v) / 2,
      (a + b) / 2,
      z + 0.108,
      Math.hypot(v - u, b - a) + 0.02,
      0.036,
      0.045,
      stem,
      0,
      0,
      Math.atan2(b - a, v - u)
    )
  }
  for (let i = 0; i < n; i++) {
    const u = l + (i + 0.5) * pitch,
      s = i % 2 ? 1 : -1
    k.box(u - pitch * 0.12, band + 0.27 + s * 0.05, z + 0.106, 0.13, 0.055, 0.04, stem, 0, 0, s * 0.7)
    k.box(u + pitch * 0.12, band + 0.27 + s * 0.08, z + 0.106, 0.09, 0.07, 0.04, stem, 0, 0, -s * 0.9)
  }
}

// Strapwork cut right through the parapet: a ring, four diagonal ties and
// a round loop turned in from each side.
function strapwork(k: Kit, x: number, y: number, w: number, h: number, z: number) {
  const bar = ([u, v]: Vec2, [a, b]: Vec2, t = 0.055) =>
    k.box(
      x + ((u + a) / 2) * w,
      y + ((v + b) / 2) * h,
      z,
      Math.hypot((a - u) * w, (b - v) * h) + 0.03,
      t,
      0.11,
      worn,
      0,
      0,
      Math.atan2((b - v) * h, (a - u) * w)
    )
  const arc = (cx: number, cy: number, r: number, from: number, turn: number, n: number) => {
    const p = (i: number): Vec2 => {
      const t = from + (turn * i) / n
      return [cx + r * Math.cos(t), cy + r * Math.sin(t)]
    }
    for (let i = 0; i < n; i++) bar(p(i), p(i + 1))
  }
  arc(0, 0, 0.155, Math.PI / 8, 2 * Math.PI, 8)
  for (let i = 0; i < 4; i++) {
    const t = (i * Math.PI) / 2
    arc(0.56 * Math.cos(t), 0.56 * Math.sin(t), 0.25, t + Math.PI * 0.57, Math.PI * 0.86, 5)
    const s = t + Math.PI / 4
    bar(
      [0.15 * Math.cos(s), 0.15 * Math.sin(s)],
      [0.47 * Math.cos(s) * Math.SQRT2, 0.47 * Math.sin(s) * Math.SQRT2],
      0.05
    )
  }
}

// Solid stone below, pierced panels between bracketed blocks and a coping.
function parapet(k: Kit, l: number, r: number, panels: number[], pw: number, z = 0, mitre = 0) {
  const w = r - l,
    x = (l + r) / 2,
    m = z - 0.14
  const lo = 9.98,
    hi = 10.8
  k.box(x, 9.72, m, w + mitre * 0.12, 0.56, 0.3, worn)
  k.box(x, crown - 0.1, m, w + mitre * 0.22, 0.2, 0.4, worn)
  k.box(x, crown - 0.23, m, w + mitre * 0.12, 0.06, 0.3, shade)
  const edges = [l, ...panels.flatMap((c) => [c - pw / 2, c + pw / 2]), r]
  for (let i = 0; i < edges.length; i += 2) {
    const a = edges[i],
      b = edges[i + 1]
    if (b - a < 0.02) continue
    k.box((a + b) / 2, (lo + hi) / 2, m, b - a, hi - lo, 0.29, worn)
    if (i && i < edges.length - 2) {
      k.box((a + b) / 2, hi - 0.16, z + 0.05, 0.2, 0.3, 0.1, shade)
      k.box((a + b) / 2, hi - 0.36, z + 0.03, 0.13, 0.13, 0.07, shade)
    }
  }
  for (const c of panels) strapwork(k, c, (lo + hi) / 2, pw, hi - lo, m)
}

const footStone = 'stone:#bfb299'
function basementLight(k: Kit, x: number, door: boolean, z: number) {
  const o: Hole = { x, w: 1.42, sill: door ? 0.03 : 0.86, head: 2.62, depth: 0.2, rise: 0 }
  const trim = footStone
  const { w, sill, head } = o
  k.at(0, 0, z, 0, () => {
    for (const s of both) k.box(x + s * (w / 2 + 0.11), (sill + head) / 2, 0.01, 0.22, head - sill, 0.1, trim)
    k.box(x, head + 0.09, 0.01, w + 0.44, 0.2, 0.1, trim)
    k.box(x, head + 0.21, 0.04, w + 0.6, 0.07, 0.16, trim)
    k.box(x, 1.98, -0.19, w, head - 1.32, 0.02, pane)
    // Two four-centred lights under a square head.
    for (const s of both) {
      archHead(k, x + (s * w) / 4, w / 2 - 0.09, 2.18, 0.34, head, -0.06, trim, 0.12)
      k.box(x + s * (w / 2 - 0.02), (1.5 + head) / 2, -0.12, 0.05, head - 1.5, 0.12, trim)
      k.box(x + (s * w) / 4, 1.86, -0.165, w / 2 - 0.12, 0.03, 0.03, '#d8d6cc')
    }
    k.box(x, (1.5 + head) / 2, -0.12, 0.1, head - 1.5, 0.13, trim)
    k.box(x, 1.5, -0.1, w, 0.12, 0.18, trim)
    if (door) {
      // Grey glazed doors in the second and fourth arches in 2014.
      k.box(x, 0.74, -0.17, w, 1.42, 0.03, 'glass:#46544c')
      for (const u of [-0.5, -0.02, 0.02, 0.5])
        k.box(x + u * (w - 0.07), 0.74, -0.145, 0.075, 1.42, 0.06, 'enamel:#59636b')
      for (const y of [0.09, 0.78, 1.4]) k.box(x, y, -0.146, w, y < 0.5 ? 0.14 : 0.055, 0.055, 'enamel:#59636b')
      k.box(x + 0.06, 0.72, -0.1, 0.02, 0.2, 0.03, '#d5d8d6')
      k.box(x, 0, 0.06, w + 0.1, 0.1, 0.5, worn)
    } else {
      k.box(x, 1.17, -0.19, w, 0.62, 0.02, pane)
      k.box(x, 1.17, -0.12, 0.1, 0.62, 0.13, trim)
      k.box(x, 0.8, 0.03, w + 0.4, 0.12, 0.2, trim)
    }
  })
}

function hallFront(k: Kit, low: number) {
  const centres = [0, 1, 2, 3].map((i) => (i + 0.5) * bay)
  const windows = centres.map((x): Hole => ({ x, w: 1.66, sill: 5.3, head: 8.55, depth: 0.24 }))
  const arches = centres.map(
    (x): Hole => ({ x, w: 3.36, sill: low, head: 3.12, rise: 0.68, depth: 0.16, lining: brick })
  )
  wall(
    k,
    [
      [low, 0, hallEnd],
      [9.45, 0, hallEnd],
    ],
    brick,
    [...windows, ...arches]
  )
  windows.forEach((o) => {
    lights(k, o, 3, [6.43, 7.54])
    dressing(k, o)
  })
  centres.forEach((x, i) => {
    const door = i % 2 === 1
    const o: Hole = { x, w: 1.42, sill: door ? 0 : 0.86, head: 2.62, depth: 0.05 }
    wall(
      k,
      [
        [low, x - 1.7, x + 1.7],
        [3.14, x - 1.7, x + 1.7],
      ],
      'brick:#94796f',
      [o],
      -0.16,
      shade
    )
    archRing(k, x, 3.36, 2.44, 0.68, 0.16, 0.03, 0.2, worn, 14)
    archRing(k, x, 3.62, 2.46, 0.78, 0.1, 0.06, 0.28, shade, 14)
    k.box(x, 3.52, 0.01, 0.28, 0.16, 0.06, 'brick:#7b4a3e')
    basementLight(k, x, door, -0.16)
  })
  for (let i = 1; i < 4; i++) {
    const x = i * bay
    block(k, x, 0.98, low, 0.68, 0.78, 'brick:#a08479')
    k.box(x, 0.1, 0.39, 1.02, 0.2, 0.82, worn)
    weathering(k, x, 0.98, 0.68, 0.8, 0.78, 0.7, worn)
    block(k, x, 0.86, 0.8, 1.2, 0.7, brick)
    k.box(x, 1.24, 0.37, 0.98, 0.1, 0.78, worn)
    weathering(k, x, 0.94, 1.28, 1.5, 0.74, 0.54, worn)
    block(k, x, 0.66, 1.4, 3.1, 0.54, brick)
    weathering(k, x, 0.66, 3.1, 3.62, 0.56, 0.37, worn)
    k.box(x, 3.1, 0.29, 0.7, 0.06, 0.6, shade)
    block(k, x, 0.6, 3.5, 6.86, 0.36, brick)
    k.box(x, 6.86, 0.19, 0.64, 0.06, 0.4, shade)
    weathering(k, x, 0.6, 6.88, 7.5, 0.37, 0.22, worn)
    block(k, x, 0.42, 7.3, band, 0.21, dress)
    k.box(x, band + 0.34, 0.12, 0.54, 0.82, 0.32, worn)
    k.box(x, 10.24, -0.02, 0.42, 1.72, 0.48, worn)
    k.box(x, 11.2, -0.02, 0.54, 0.2, 0.58, worn)
    obelisk(k, x, 11.3, -0.02, 1.95, 0.4)
  }
  for (const [a, b] of [
    [0, bay],
    [bay, 2 * bay],
    [2 * bay, 3 * bay],
    [3 * bay, hallEnd],
  ] as Vec2[]) {
    const l = a + (a ? 0.25 : 0),
      r = b - (b === hallEnd ? 0 : 0.25),
      c = (l + r) / 2
    frieze(k, l, r)
    parapet(k, l, r, [c - 1.27, c, c + 1.27], 0.87)
  }
  downpipe(k, 0.3, 0.05, 8.35)
  downpipe(k, hallEnd - 0.35, 0.05, 8.35)
  lantern(k, 3.5 * bay, 4.35, 0, 0.32)
  // Summer baskets on the lower buttress stages.
  for (let i = 1; i < 4; i++) {
    k.rod(i * bay, 3.0, 0.5, i * bay, 2.92, 0.82, 0.012, iron, 6)
    basket(k, i * bay, 2.6, 0.72, i)
  }
}

function basket(k: Kit, x: number, y: number, z: number, n: number) {
  const bloom = ['#d7b63f', '#8056a8', '#e6e2da', '#c23a56'][n % 4]
  spray(k, x, y, z, 0.3, bloom)
  spray(k, x + 0.1, y - 0.14, z + 0.04, 0.25, ['#8056a8', '#d7b63f', '#c23a56', '#e6e2da'][n % 4])
}

// The mapped canted bay lights the west end of the high table.
const bow: Vec2[] = [
  [17.13, 0],
  [17.16, 1.4],
  [18.79, 3.08],
  [21.7, 3.06],
  [23.25, 1.13],
  [23.27, 0],
]
function greatBay(k: Kit, low: number) {
  for (let i = 1; i < bow.length; i++) {
    const main = i > 1 && i < 5
    face(k, bow[i - 1], bow[i], (w) => {
      const h = w / 2
      const strip = (lo: number, hi: number, tint: string, holes: Hole[] = []) =>
        wall(
          k,
          [
            [lo, -h, h],
            [hi, -h, h],
          ],
          tint,
          holes
        )
      const o: Hole = { x: 0, w: w - 0.56, sill: 4.36, head: 8.55, depth: 0.22 }
      const small = both.map((s): Hole => ({ x: s * w * 0.23, w: 0.6, sill: 0.86, head: 2.34, depth: 0.14 }))
      strip(low, 0.5, 'brick:#a08479')
      strip(0.5, 2.62, brown, main ? small : [])
      strip(2.62, 4.2, brick)
      strip(4.2, 9.5, dress, main ? [o] : [])
      k.box(0, 0.52, 0.03, w + 0.08, 0.1, 0.14, worn)
      k.box(0, 2.66, 0.05, w + 0.1, 0.13, 0.2, shade)
      k.box(0, 4.24, 0.045, w + 0.09, 0.11, 0.18, worn)
      k.box(0, 2.76, 0.03, w + 0.06, 0.08, 0.1, dress)
      for (const s of both) {
        k.box(s * (h - 0.13), 3.0, -0.012, 0.26, 0.42, 0.07, dress)
        k.box(s * (h - 0.21), 3.48, -0.012, 0.42, 0.5, 0.07, dress)
        k.box(s * (h - 0.13), 3.95, -0.012, 0.26, 0.42, 0.07, dress)
      }
      if (main) {
        lights(k, o, 3, [5.62, 6.78, 7.78], 0, dress, 4)
        for (const s of both) k.box(s * (h - 0.13), 6.45, 0.012, 0.07, 4.2, 0.05, dress)
        for (const p of small) {
          k.box(p.x, 1.6, -0.13, 0.6, 1.48, 0.02, pane)
          archHead(k, p.x, 0.42, 1.98, 0.21, 2.34, -0.06, brown, 0.07)
          for (const s of both) k.box(p.x + s * 0.255, 1.6, -0.09, 0.09, 1.48, 0.07, brown)
          k.box(p.x, 1.62, -0.105, 0.42, 0.03, 0.03, '#d8d6cc')
          k.box(p.x, 0.83, 0.03, 0.78, 0.09, 0.2, worn, 0.2)
          k.box(p.x, 2.4, 0.03, 0.74, 0.06, 0.09, worn)
        }
      }
      frieze(k, -h, h, 0, main ? 1 : 0.4)
      parapet(k, -h, h, main ? [-w * 0.21, w * 0.21] : [], Math.min(0.78, w * 0.31), 0, main ? 1 : 0.4)
    })
  }
  roofPlane(
    k,
    [...bow.slice(1, 5), [23.27, -1] as Vec2, [17.13, -1] as Vec2].map(([x, z]): P3 => [x, 9.46, z]),
    lead
  )
  k.at((bow[2][0] + bow[3][0]) / 2, 0, 3.07, 0, () => basket(k, 0, 3.0, 0.22, 3))
}

// Buttress and pier that end the parapet, each carrying an obelisk.
function piers(k: Kit, low: number) {
  wall(
    k,
    [
      [low, 23.27, west],
      [9.45, 23.27, west],
    ],
    brick,
    [],
    0.02
  )
  quoins(k, west, -1, 2.7, band, 0.02)
  k.box(23.57, 2.66, 0.05, 0.62, 0.13, 0.16, shade)
  frieze(k, 23.27, west + 0.06, 0.02)
  k.box(23.55, 10.7, -0.26, 0.66, 2.5, 0.62, worn)
  k.box(23.55, 12, -0.26, 0.8, 0.14, 0.74, worn)
  obelisk(k, 23.55, 12.07, -0.26, 1.95, 0.44)
  face(k, [west, 0.02], [west, -1.31], (w) => {
    wall(
      k,
      [
        [low, -w / 2, w / 2],
        [9.45, -w / 2, w / 2],
      ],
      brick
    )
    quoins(k, -w / 2, 1, 2.7, band, 0, 1)
    k.box(0, band + 0.37, 0.05, w, 0.76, 0.18, worn)
  })
  k.box(-0.16, 10.5, -0.2, 0.6, 2.1, 0.6, worn)
  k.box(-0.16, 11.6, -0.2, 0.74, 0.14, 0.72, worn)
  obelisk(k, -0.16, 11.67, -0.2, 1.95, 0.42)
}

function hallRoof(k: Kit) {
  const n = -0.5,
    eave = 9.1,
    rear = 8.7
  roofPlane(
    k,
    [
      [0, eave, n],
      [west, eave, n],
      [west, ridge, ridgeZ],
      [0, ridge, ridgeZ],
    ],
    tile
  )
  roofPlane(
    k,
    [
      [0, rear, back - 0.2],
      [west, rear, back - 0.2],
      [west, ridge, ridgeZ],
      [0, ridge, ridgeZ],
    ],
    tile
  )
  k.rod(0.2, ridge + 0.03, ridgeZ, west - 0.2, ridge + 0.03, ridgeZ, 0.11, 'slate:#8d7468', 6)
  // Lead gutter behind the pierced stone.
  roofPlane(
    k,
    [
      [0, eave + 0.02, 0],
      [west, eave + 0.02, 0],
      [west, eave + 0.02, n - 0.1],
      [0, eave + 0.02, n - 0.1],
    ],
    lead
  )
  face(k, [west, -0.2], [west, back], (w) => {
    const apex: Vec2 = [-w / 2 + (-0.2 - ridgeZ), ridge + 0.3]
    wall(
      k,
      [
        [6, -w / 2, w / 2],
        [9.2, -w / 2, w / 2],
        [apex[1], apex[0], apex[0]],
      ],
      brick
    )
    coping(k, [-w / 2 + 0.2, 9.5], apex)
    coping(k, [w / 2, 9.1], apex)
  })
  face(k, [0, back], [0, -0.2], (w) => {
    const apex: Vec2 = [-w / 2 + (ridgeZ - back), ridge + 0.3]
    wall(
      k,
      [
        [6, -w / 2, w / 2],
        [9.2, -w / 2, w / 2],
        [apex[1], apex[0], apex[0]],
      ],
      brick
    )
    coping(k, [-w / 2, 9.1], apex)
    coping(k, [w / 2 - 0.2, 9.5], apex)
    ballFinial(k, apex[0], apex[1] + 0.1, -0.13, 1.25)
  })
  // The interior shows matching windows on both long walls. Only their
  // upper tiers can clear the later kitchen roof.
  face(k, [west, back], [0, back], (w) => {
    const windows = [0, 1, 2, 3].map(
      (i): Hole => ({ x: w / 2 - (i + 0.5) * bay, w: 1.66, sill: 6.95, head: 8.4 })
    )
    wall(
      k,
      [
        [5.9, -w / 2, w / 2],
        [8.75, -w / 2, w / 2],
      ],
      brick,
      windows
    )
    windows.forEach((o) => {
      lights(k, o, 3, [7.62])
      dressing(k, o, { top: 0.12 })
    })
    k.box(0, 8.66, 0.17, w, 0.12, 0.16, iron)
  })
}

// Oak doors stand in the round arch at the head of the outside stair.
function doorcase(k: Kit) {
  const stone = dress,
    leaf = 'stone:#e4dccb',
    spring = 5.58,
    arch: Hole = { x: 0, w: 1.46, sill: 3.06, head: 6.31, rise: 0.73, depth: 0.5 }
  // Rusticated piers and spandrels stand proud of the brick.
  k.at(0, 0, 0.14, 0, () => {
    wall(
      k,
      [
        [3.06, -1.72, 1.72],
        [6.8, -1.72, 1.72],
      ],
      stone,
      [arch],
      0,
      stone
    )
    archRing(k, 0, 1.46, spring, 0.73, 0.24, 0.01, 0.1, 'stone:#efe9dd', 14)
    k.box(0, 6.47, 0.05, 0.24, 0.42, 0.2, stone)
    k.ball(0, 6.42, 0.16, 0.08, 0.13, 0.05, worn)
    for (const s of both) {
      k.box(s * 0.85, spring - 0.05, 0.02, 0.26, 0.14, 0.13, stone)
      k.box(s * 0.85, 3.2, 0.02, 0.26, 0.3, 0.12, stone)
      // Scrolling foliage fills the corner over the arch.
      for (const [cx, cy, r, turn] of [
        [0.88, 6.51, 0.2, 1],
        [0.47, 6.65, 0.125, -1],
        [1.0, 6.13, 0.1, -1],
      ]) {
        const n = 15
        const at = (i: number): Vec2 => {
          const t = 0.6 + (turn * i * 9.6) / n,
            q = r * (1 - (0.72 * i) / n)
          return [s * (cx + q * Math.cos(t)), cy + q * Math.sin(t)]
        }
        for (let i = 0; i < n; i++) {
          const [u, v] = at(i),
            [m, h] = at(i + 1)
          k.box(
            (u + m) / 2,
            (v + h) / 2,
            0.012,
            Math.hypot(m - u, h - v) + 0.012,
            0.026,
            0.03,
            leaf,
            0,
            0,
            Math.atan2(h - v, m - u)
          )
          if (i % 3 === 0 && i < 9)
            k.box(
              s * cx + (u - s * cx) * 1.16,
              cy + (v - cy) * 1.16,
              0.008,
              0.075,
              0.045,
              0.024,
              leaf,
              0,
              0,
              Math.atan2(v - cy, u - s * cx) + 0.8
            )
        }
        k.ball(s * cx, cy, 0.012, r * 0.2, r * 0.2, 0.022, leaf)
      }
    }
    archHead(k, 0, 1.98, spring, 0.98, 6.79, 0.004, brown, 0.003)
  })
  for (const s of both) k.box(s * 1.72, 4.93, 0.07, 0.02, 3.74, 0.14, stone)
  for (const s of both) {
    const x = s * 1.31,
      z = 0.4
    k.box(x, 3.5, z - 0.06, 0.58, 0.9, 0.56, stone)
    k.box(x, 3.12, z - 0.05, 0.66, 0.14, 0.64, stone)
    k.box(x, 3.94, z - 0.05, 0.66, 0.1, 0.64, stone)
    k.cyl(x, 4.06, z, 0.2, 0.23, 0.14, stone, 12)
    k.cyl(x, 5.3, z, 0.155, 0.18, 2.36, stone, 12)
    k.cyl(x, 6.5, z, 0.2, 0.16, 0.12, stone, 12)
    k.box(x, 6.64, z, 0.44, 0.13, 0.42, stone)
    for (const t of both) k.cyl(x + t * 0.18, 6.55, z, 0.075, 0.075, 0.36, stone, 8, Math.PI / 2)
    k.box(x, 6.95, z - 0.08, 0.5, 0.5, 0.6, stone)
  }
  k.box(0, 6.98, 0.22, 3.2, 0.36, 0.44, stone)
  k.box(0, 7.25, 0.36, 3.68, 0.1, 0.72, stone)
  k.box(0, 7.36, 0.4, 3.86, 0.12, 0.82, worn)
  for (let i = 0; i < 25; i++) k.box((i - 12) * 0.146, 7.17, 0.62, 0.075, 0.07, 0.1, stone)
  // Attic with an inscribed tablet, left blank here, and small obelisks.
  k.box(0, 8.06, 0.08, 2.7, 1.32, 0.16, stone)
  k.box(0, 8.06, 0.17, 1.98, 0.98, 0.03, 'stone:#d8d2c5')
  for (const s of both) {
    k.box(0, 8.06 + s * 0.55, 0.19, 2.24, 0.12, 0.1, stone)
    k.box(s * 1.06, 8.06, 0.19, 0.12, 1.2, 0.1, stone)
    k.box(s * 1.36, 7.66, 0.3, 0.42, 0.5, 0.4, stone)
    k.box(s * 1.36, 7.93, 0.3, 0.5, 0.07, 0.48, stone)
    obelisk(k, s * 1.36, 7.96, 0.3, 0.86, 0.3)
    for (let i = 0; i < 7; i++) {
      const t = i / 6
      k.box(
        s * (1.88 - 0.24 * t + 0.07 * Math.sin(t * 6.3)),
        7.5 + t * 0.92,
        0.1,
        0.13,
        0.2,
        0.18,
        stone,
        0,
        0,
        s * 0.35 * Math.cos(t * 6.3)
      )
    }
  }
  // The date lines up with the carved frieze of the Hall.
  k.box(0, 8.98, 0.09, 3.0, 0.56, 0.22, stone)
  k.sign(0, 8.99, 0.212, 2.3, 0.3, 'AN·DOM  MCMIX', 'transparent', '#7d6d55', 0, {
    height: 0.86,
    weight: 400,
    tracking: 0.12,
    border: false,
    pixelsPerMetre: 220,
  })
  k.box(0, 9.37, 0.16, 3.3, 0.18, 0.42, worn)
  archHead(k, 0, 3.02, 9.46, 0.62, 9.46, 0.12, stone, 0.1)
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * i) / 12,
      b = (Math.PI * (i + 1)) / 12
    k.tri(
      [0, 9.46, 0.12],
      [1.5 * Math.cos(a), 9.46 + 0.64 * Math.sin(a), 0.12],
      [1.5 * Math.cos(b), 9.46 + 0.64 * Math.sin(b), 0.12],
      stone
    )
  }
  archRing(k, 0, 3.0, 9.42, 0.64, 0.14, 0.17, 0.44, worn, 16)
  // Arms and swags in the pediment, without a legible charge.
  k.ball(0, 9.86, 0.16, 0.24, 0.29, 0.09, stone)
  k.box(0, 9.85, 0.235, 0.27, 0.32, 0.05, 'stone:#efe9dd')
  k.ball(0, 10.2, 0.2, 0.16, 0.12, 0.1, stone)
  for (const s of both)
    for (let i = 0; i < 6; i++)
      k.ball(
        s * (0.32 + i * 0.14),
        9.66 - 0.05 * Math.sin(i * 1.1) + 0.02 * (i % 2),
        0.15,
        0.1,
        0.085 - i * 0.006,
        0.06,
        i % 2 ? worn : stone
      )
  // Doors, oak fanlight and the wrought lantern.
  k.at(0, 0, -0.28, 0, () => {
    k.box(0, 4.66, -0.05, 1.46, 3.3, 0.06, gloom)
    k.box(0, 5.42, 0.04, 1.46, 0.16, 0.14, oak)
    k.box(0, 4.22, 0.05, 0.05, 2.3, 0.1, 'matte:#5b3f2b')
    for (const s of both) {
      k.box(s * 0.365, 4.2, 0.01, 0.71, 2.28, 0.06, oak)
      for (let i = 0; i < 4; i++)
        for (const t of both) {
          k.box(s * 0.365 + t * 0.165, 3.4 + i * 0.54, 0.05, 0.26, 0.44, 0.03, 'matte:#7f5c40')
          k.box(s * 0.365 + t * 0.165, 3.4 + i * 0.54, 0.066, 0.18, 0.35, 0.02, 'matte:#694a33')
        }
      k.box(s * 0.09, 4.2, 0.09, 0.03, 0.2, 0.06, brass)
    }
    k.cyl(0, 5.5, 0, 0.72, 0.72, 0.03, pane, 24, Math.PI / 2)
    for (let i = 1; i < 7; i++) {
      const a = (Math.PI * i) / 7
      k.rod(
        0.17 * Math.cos(a),
        5.5 + 0.17 * Math.sin(a),
        0.04,
        0.7 * Math.cos(a),
        5.5 + 0.7 * Math.sin(a),
        0.04,
        0.022,
        oak,
        6
      )
    }
    archRing(k, 0, 0.36, 5.5, 0.18, 0.05, 0.04, 0.05, oak, 8)
    archRing(k, 0, 0.94, 5.5, 0.47, 0.04, 0.04, 0.05, oak, 12)
  })
  k.rod(0, 7.02, 0.3, 0, 7.02, 1.3, 0.022, iron, 6)
  k.rod(-0.5, 7.02, 0.75, 0.5, 7.02, 0.75, 0.016, iron, 6)
  for (const s of both) {
    for (let i = 0; i < 5; i++)
      k.box(
        s * (0.1 + 0.08 * i),
        7.02 + 0.09 * Math.sin(i * 1.5),
        0.75,
        0.11,
        0.02,
        0.02,
        iron,
        0,
        0,
        s * Math.cos(i * 1.5)
      )
    k.cyl(s * 0.55, 7.02, 0.75, 0.001, 0.05, 0.12, iron, 4, 0, 0, (-s * Math.PI) / 2)
  }
  k.rod(0, 7.02, 1.2, 0, 6.8, 1.2, 0.012, iron, 6)
  k.at(0, 0, 1.2, 0, () => lantern(k, 0, 6.4, 0, 0.001))
}

function entrance(k: Kit, low: number) {
  const w = 4.62,
    h = w / 2
  k.at(-h, 0, 1.2, 0, () => {
    const hole: Hole = { x: 0, w: 1.5, sill: 3.0, head: 6.34, depth: 0.5 }
    wall(
      k,
      [
        [low, -h, h],
        [10.35, -h, h],
        [12.3, 0, 0],
      ],
      brick,
      [hole]
    )
    quoins(k, -h, 1, 0.1, band)
    quoins(k, h, -1, 0.1, band)
    quoins(k, -h, 1, 9.5, 10.3)
    quoins(k, h, -1, 9.5, 10.3)
    for (const s of both) k.at(0, 0, 0, 0, () => frieze(k, s < 0 ? -h : 1.5, s < 0 ? -1.5 : h))
    gable(k, [-h, 10.35], [0, 12.3], [h, 10.35])
    obelisk(k, 0, 12.45, -0.13, 1.5, 0.36, dress)
    doorcase(k)
  })
  face(k, [0, 1.2], [0, 0], (d) => {
    wall(
      k,
      [
        [low, -d / 2, d / 2],
        [10.4, -d / 2, d / 2],
      ],
      brick
    )
    quoins(k, -d / 2, 1, 0.1, 10.3, 0, 1)
    k.box(0, band + 0.37, 0.05, d, 0.76, 0.16, worn)
    k.box(0, 10.42, -0.1, d, 0.2, 0.4, dress)
  })
  face(k, [-w, -0.2], [-w, 1.2], (d) => {
    wall(
      k,
      [
        [low, -d / 2, d / 2],
        [10.4, -d / 2, d / 2],
      ],
      brick
    )
    quoins(k, d / 2, -1, 0.1, 10.3, 0, 1)
    k.box(0, band + 0.37, 0.05, d, 0.76, 0.16, worn)
    k.box(0, 10.42, -0.1, d, 0.2, 0.4, dress)
  })
  // Tiled roof running back between the Bursary and the Hall gable.
  const top = 12.05
  for (const x of [0, -w])
    roofPlane(
      k,
      [
        [x, 10.2, 1.1],
        [x, 10.2, back],
        [-h, top, back],
        [-h, top, 1.1],
      ],
      tile
    )
  k.rod(-h, top + 0.03, 1, -h, top + 0.03, back, 0.1, 'slate:#8d7468', 6)
  face(k, [-w, back], [-w, -0.2], (d) =>
    wall(
      k,
      [
        [8.6, -d / 2, d / 2],
        [10.22, -d / 2, d / 2],
      ],
      brick
    )
  )
  face(k, [0, back], [-w, back], (d) => {
    wall(
      k,
      [
        [5.9, -d / 2, d / 2],
        [10.3, -d / 2, d / 2],
        [12.2, 0, 0],
      ],
      brick
    )
    coping(k, [-d / 2, 10.3], [0, 12.2])
    coping(k, [d / 2, 10.3], [0, 12.2])
  })
}

// Bursary and former servants' rooms in one long range beside the drive.
const range = {
  ne: [-11.65, -0.21] as Vec2,
  nw: [-4.62, -0.15] as Vec2,
  se: [-11.76, -22.67] as Vec2,
  sw: [-2.92, -22.44] as Vec2,
  eave: 9.05,
  ridge: 13.15,
}
function rangeRoof(k: Kit) {
  const { ne, se, sw, eave } = range,
    y = range.ridge
  const n: P3 = [-7.77, y, -0.1],
    s: P3 = [-7.34, y, -22.5]
  const over = 0.24
  roofPlane(
    k,
    [[ne[0] - over, eave - 0.2, ne[1] + 0.05], [se[0] - over, eave - 0.2, se[1] + 0.05], s, n],
    'slate:#97837a'
  )
  roofPlane(k, [n, s, [sw[0] + 0.1, eave - 0.05, sw[1]], [-4.5, 10.2, -0.1]], 'slate:#97837a')
  k.rod(n[0], y + 0.03, n[2], s[0], y + 0.03, s[2], 0.1, 'slate:#8d7468', 6)
}

function bursary(k: Kit, low: number) {
  face(k, range.ne, range.nw, (w) => {
    const h = w / 2,
      apex: Vec2 = [0.36, 13.4]
    const slope = (y: number) => -h + ((h + apex[0]) * (y - 9)) / (apex[1] - 9)
    const right = 10.35
    const upper: Hole = { x: 0.36, w: 2.5, sill: 7.62, head: 8.68 }
    const lower: Hole[] = [
      { x: -1.85, w: 1.1, sill: 4.62, head: 5.72 },
      { x: 0.36, w: 1.66, sill: 4.62, head: 5.72 },
      { x: 2.72, w: 1.1, sill: 4.62, head: 5.72 },
    ]
    const foot: Hole = { x: -1.85, w: 1.02, sill: 1.2, head: 2.2 }
    wall(
      k,
      [
        [low, -h, h],
        [9, -h, h],
        [right, slope(right), h],
        [apex[1], apex[0], apex[0]],
      ],
      brick,
      [upper, foot, ...lower]
    )
    lights(k, upper, 4, [], 0, dress, 3)
    dressing(k, upper, { label: true })
    // Carved panel raising the middle of the hood mould.
    k.box(0.36, 9.13, 0.02, 0.78, 0.6, 0.14, dress)
    k.box(0.36, 9.45, 0.06, 0.92, 0.08, 0.2, shade)
    for (const s of both) k.box(0.36 + s * 0.43, 9.2, 0.06, 0.08, 0.5, 0.18, shade)
    k.ball(0.36, 9.11, 0.1, 0.19, 0.2, 0.07, worn)
    for (const s of both) k.ball(0.36 + s * 0.22, 9.07, 0.09, 0.08, 0.13, 0.05, worn)
    lower.forEach((o, i) => {
      lights(k, o, i === 1 ? 3 : 2)
      dressing(k, o, i === 2 ? { long: 0.2 } : {})
    })
    lights(k, foot, 2)
    dressing(k, foot)
    k.box(0, 6.72, 0.03, w, 0.13, 0.15, 'stone:#7f6d5a')
    k.box(0, 3.16, 0.03, w, 0.16, 0.16, 'stone:#7f6d5a')
    quoins(k, -h, 1, 0.1, 9)
    k.box(0.36, 12.2, 0.0, 0.3, 0.28, 0.05, 'brick:#7b4a3e')
    gable(k, [-h, 9], apex, [h - 0.42, right])
    ballFinial(k, apex[0], apex[1] + 0.12, -0.13, 1.25)
    downpipe(k, h - 0.22, 0.05, 9)
  })
}

function avenueSide(k: Kit, low: number) {
  const { ne, se, sw, eave } = range
  const strings = (x: number, w: number) => {
    k.box(x, 6.75, 0.035, w, 0.13, 0.16, 'stone:#7f6d5a')
    k.box(x, 3.22, 0.05, w, 0.14, 0.2, 'stone:#7f6d5a')
    k.box(x, 3.1, 0.03, w, 0.14, 0.12, dress)
  }
  face(k, se, ne, (w) => {
    const u = (t: number) => t - w / 2
    const door: Hole = { x: u(2.15), w: 1.15, sill: -0.27, head: 1.98, rise: 0.4, depth: 0.28 }
    const gableAt = u(10.3)
    const four: Hole = { x: gableAt, w: 2.12, sill: 7.3, head: 8.95 }
    const windows: [Hole, number, number[]][] = [
      [{ x: u(8.9), w: 1.05, sill: 0.95, head: 2.2 }, 2, []],
      [{ x: u(9.05), w: 1.05, sill: 4.72, head: 5.95 }, 2, []],
      [{ x: u(15.2), w: 1.15, sill: 3.95, head: 5.55 }, 2, [4.85]],
      [{ x: u(19.9), w: 1.05, sill: 4.72, head: 5.75 }, 2, []],
      [{ x: u(19.9), w: 1.05, sill: 0.95, head: 2.2 }, 2, []],
      [{ x: u(8.05), w: 0.52, sill: 7.45, head: 8.6 }, 1, []],
      [{ x: u(12.55), w: 0.52, sill: 7.45, head: 8.6 }, 1, []],
      [{ x: u(15), w: 1.62, sill: 7.15, head: 8.55 }, 3, [7.95]],
    ]
    wall(
      k,
      [
        [low, -w / 2, w / 2],
        [eave, -w / 2, w / 2],
      ],
      brick,
      [door, four, ...windows.map((o) => o[0])]
    )
    for (const [o, n, t] of windows) {
      lights(k, o, n, t)
      dressing(k, o, { top: o.sill > 7 ? 0.14 : 0.17 })
    }
    lights(k, four, 4, [8.24])
    dressing(k, four, { top: 0.12 })
    // The gabled half-dormer rises straight off the wall face.
    wall(
      k,
      [
        [eave, gableAt - 1.5, gableAt + 1.5],
        [9.62, gableAt - 1.5, gableAt + 1.5],
        [11.45, gableAt, gableAt],
      ],
      brick
    )
    for (const s of both) {
      quoins(k, gableAt + s * 1.5, -s, 6.85, 9.6)
      k.box(gableAt + s * 1.49, 9.3, -0.42, 0.05, 0.7, 0.86, brick)
    }
    gable(k, [gableAt - 1.5, 9.62], [gableAt, 11.45], [gableAt + 1.5, 9.62])
    ballFinial(k, gableAt, 11.55, -0.13, 1.05)
    for (const s of both)
      roofPlane(
        k,
        [
          [gableAt, 11.3, -0.1],
          [gableAt, 11.3, -2.24],
          [gableAt + s * 1.62, 9.42, -0.44],
          [gableAt + s * 1.62, 9.42, -0.1],
        ],
        'slate:#97837a'
      )
    // Boarded oak door with a four-centred head at the avenue end.
    k.box(door.x, 0.86, -0.27, 1.2, 2.3, 0.05, 'matte:#3a2c24')
    for (let i = -2; i < 3; i++) k.box(door.x + i * 0.23, 0.86, -0.24, 0.02, 2.24, 0.03, '#261c17')
    for (const y of [0.1, 1.25]) k.box(door.x, y, -0.23, 1.02, 0.05, 0.03, iron)
    archRing(k, door.x, 1.15, 1.58, 0.4, 0.2, 0.01, 0.12, dress, 10)
    for (const s of both)
      for (let i = 0; i < 6; i++)
        k.box(
          door.x + s * (0.575 + (i % 2 ? 0.17 : 0.11)),
          -0.1 + i * 0.3,
          -0.005,
          i % 2 ? 0.34 : 0.22,
          0.29,
          0.08,
          dress
        )
    k.box(door.x, -0.27, 0.12, 1.4, 0.09, 0.4, worn)
    strings(0, w)
    quoins(k, -w / 2, 1, -0.3, eave, 0, 1)
    quoins(k, w / 2, -1, 0.1, eave, 0, 1)
    // Eaves gutter, broken by the half-dormer.
    for (const [a, b] of [
      [-w / 2, gableAt - 1.55],
      [gableAt + 1.55, w / 2],
    ])
      k.box((a + b) / 2, eave - 0.17, 0.27, b - a, 0.12, 0.14, iron)
    downpipe(k, u(4.35), low + 0.2, eave - 0.2)
    downpipe(k, u(17), low + 0.2, eave - 0.2)
  })
  face(k, sw, se, (w) => {
    const h = w / 2,
      apex: Vec2 = [0.0, 13.4]
    const four: Hole = { x: 0.02, w: 2.7, sill: 7.35, head: 9.02 }
    const two = [-1.95, 1.87].map((x): Hole => ({ x, w: 1.1, sill: 4.55, head: 5.85 }))
    wall(
      k,
      [
        [low, -h, h],
        [eave, -h, h],
        [apex[1], apex[0], apex[0]],
      ],
      brick,
      [four, ...two]
    )
    lights(k, four, 4, [8.3])
    dressing(k, four)
    two.forEach((o) => {
      lights(k, o, 2)
      dressing(k, o)
    })
    strings(0, w + 0.1)
    quoins(k, -h, 1, -0.3, eave)
    quoins(k, h, -1, -0.3, eave)
    gable(k, [-h, eave], apex, [h, eave])
    ballFinial(k, apex[0], apex[1] + 0.12, -0.13, 1.25)
  })
  // West side, showing only above the kitchen roof and at the yard corner.
  const mid: Vec2 = [-3.77, back]
  face(k, mid, sw, (w) => {
    wall(
      k,
      [
        [low, -w / 2, w / 2],
        [9.0, -w / 2, w / 2],
      ],
      brick
    )
    quoins(k, w / 2, -1, 0.1, 9, 0, 1)
  })
}

// Old Senior Combination Room: a broad gable with the oriel and a narrow
// one over the pillared doorway, joined by a valley.
function combinationRoom(k: Kit, low: number) {
  const front = -1.31,
    end = 34.2,
    split = 30.7,
    ridgeX = 27.28
  k.at(0, 0, front, 0, () => {
    const oak1: Hole = { x: 24.78, w: 0.98, sill: 0.02, head: 2.2, depth: 0.16 }
    const passage: Hole = {
      x: 29.85,
      w: 1.2,
      sill: 0.0,
      head: 2.12,
      rise: 0.42,
      depth: 1.6,
      lining: 'brick:#6f5a52',
    }
    const side = both.map((s): Hole => ({ x: ridgeX + s * 2.05, w: 0.52, sill: 4.05, head: 6.1 }))
    const small: Hole = { x: 32.5, w: 1.12, sill: 4.2, head: 5.4 }
    const studded: Hole = { x: 32.42, w: 1.3, sill: 0.06, head: 2.45, rise: 0.55, depth: 0.32 }
    wall(
      k,
      [
        [low, west, split],
        [7.8, west, split],
        [11.35, ridgeX, ridgeX],
      ],
      brick,
      [oak1, passage, ...side]
    )
    wall(
      k,
      [
        [low, split, end],
        [6.9, split, end],
        [7.8, split, end - 0.8],
        [8.98, 32.35, 32.35],
      ],
      brick,
      [small, studded]
    )
    gable(k, [west + 0.1, 7.95], [ridgeX, 11.35], [split, 7.8])
    gable(k, [split, 7.8], [32.35, 8.98], [end, 6.9])
    obelisk(k, ridgeX, 11.5, -0.13, 1.3, 0.36, dress)
    obelisk(k, 32.35, 9.12, -0.13, 1.15, 0.32, dress)
    quoins(k, end, -1, 0.1, 6.8)
    // The plinth stops at the garden door and the passage.
    for (const [a, b] of [
      [west, 23.97],
      [25.6, 28.98],
    ]) {
      k.box((a + b) / 2, 0.28, 0.02, b - a, 0.12, 0.12, worn)
      k.box((a + b) / 2, 0.06, 0.02, b - a, 0.34, 0.08, 'stone:#b9b2a5')
    }
    // Oak garden door with two panes over it.
    dressing(k, { x: 24.78, w: 0.98, sill: 0.5, head: 2.2, depth: 0 }, { top: 0.2 })
    k.at(24.78, 0, -0.14, 0, () => {
      k.box(0, 1.1, 0, 0.98, 2.2, 0.05, oak)
      k.box(0, 1.12, 0.03, 0.72, 0.92, 0.02, 'glass:#8f8468')
      k.box(0, 1.1, 0.045, 0.09, 2.1, 0.03, oak)
      k.box(0, 1.66, 0.045, 0.98, 0.1, 0.05, oak)
      for (const s of both) k.box(s * 0.22, 1.93, 0.04, 0.32, 0.38, 0.02, pane)
      k.box(0.36, 0.95, 0.06, 0.05, 0.05, 0.06, brass)
    })
    // Dark covered way through to the kitchens.
    k.box(29.85, 1.06, -1.58, 1.2, 2.12, 0.04, gloom)
    k.box(29.85, 0.04, -0.79, 1.24, 0.14, 1.62, 'flags:#9d9384')
    archRing(k, 29.85, 1.2, 1.7, 0.42, 0.3, -0.008, 0.08, dress, 9)
    for (const s of both)
      for (let i = 0; i < 6; i++)
        k.box(
          29.85 + s * (0.6 + (i % 2 ? 0.19 : 0.12)),
          0.15 + i * 0.29,
          -0.01,
          i % 2 ? 0.38 : 0.24,
          0.28,
          0.08,
          dress
        )
    side.forEach((o) => {
      lights(k, o, 1, [5.12])
      dressing(k, o, { top: 0.24 })
    })
    lights(k, small, 2)
    dressing(k, small)
    oriel(k, ridgeX)
    pillaredDoor(k, 32.42)
    downpipe(k, split + 0.02, 0.05, 7.1)
    k.box(split + 0.02, 7.32, 0.12, 0.46, 0.3, 0.22, iron)
    k.ball(split + 0.02, 7.12, 0.27, 0.15, 0.2, 0.06, iron)
    downpipe(k, west + 0.16, 0.05, 7.4)
    lantern(k, 25.6, 2.95, 0, 0.3)
    // Rails to the ramp.
    for (const [a, b, lo, hi] of [
      [26.2, 27.0, 0.05, 0.9],
      [27.4, 29.0, 0.45, 1.05],
    ]) {
      k.rod(a, lo + 0.5, 0.95, b, hi, 0.95, 0.02, iron, 6)
      for (const x of [a, (a + b) / 2, b]) {
        const y = lo + 0.5 + ((hi - lo - 0.5) * (x - a)) / (b - a)
        k.box(x, y / 2, 0.95, 0.03, y, 0.03, iron)
      }
    }
  })
  roofPlane(
    k,
    [
      [west, 7.75, front],
      [west, 7.75, -11.9],
      [ridgeX, 11.1, -11.9],
      [ridgeX, 11.1, front],
    ],
    tile
  )
  roofPlane(
    k,
    [
      [split, 7.75, front],
      [split, 7.75, -11.9],
      [ridgeX, 11.1, -11.9],
      [ridgeX, 11.1, front],
    ],
    tile
  )
  k.rod(ridgeX, 11.13, front - 0.1, ridgeX, 11.13, -11.8, 0.1, 'slate:#8d7468', 6)
  // Cross roof against the Hall gable.
  const cross: P3 = [west, 10.3, -5],
    meet: P3 = [ridgeX - 0.81, 10.3, -5]
  roofPlane(k, [cross, meet, [west, 7.75, -2.2]], tile)
  roofPlane(k, [cross, meet, [west, 7.75, -7.8]], tile)
  for (const [x, y] of [
    [split, 7.75],
    [end + 0.05, 6.85],
  ])
    roofPlane(
      k,
      [
        [x, y, front],
        [x, y, -13.3],
        [32.35, 8.72, -13.3],
        [32.35, 8.72, front],
      ],
      tile
    )
  k.rod(32.35, 8.75, front - 0.1, 32.35, 8.75, -13.2, 0.09, 'slate:#8d7468', 6)
  // Rear gable, low flat office and the party wall above the 1964 link.
  face(k, [split, -13.31], [split, -11.9], (w) =>
    wall(
      k,
      [
        [6.4, -w / 2, w / 2],
        [7.76, -w / 2, w / 2],
      ],
      brick
    )
  )
  face(k, [split, -11.9], [23.25, -11.9], (w) => {
    wall(
      k,
      [
        [6, -w / 2, w / 2],
        [7.75, -w / 2, w / 2],
        [11.35, -w / 2 + split - ridgeX, -w / 2 + split - ridgeX],
      ],
      brick
    )
    coping(k, [-w / 2, 7.8], [-w / 2 + split - ridgeX, 11.35])
    coping(k, [w / 2 - 0.6, 7.8], [-w / 2 + split - ridgeX, 11.35])
  })
  roofPlane(
    k,
    [
      [split, 6.5, -11.9],
      [23.25, 6.5, -11.9],
      [23.25, 6.5, -13.31],
      [split, 6.5, -13.31],
    ],
    lead
  )
  // Lead over the corner between the west gable, this roof and the kitchens.
  roofPlane(
    k,
    [
      [23.2, 7.7, back],
      [west + 0.1, 7.7, back],
      [west + 0.1, 7.7, -11.92],
      [23.2, 7.7, -11.92],
    ],
    lead
  )
  face(k, [23.24, -11.92], [23.24, back], (w) =>
    wall(
      k,
      [
        [6, -w / 2, w / 2],
        [7.7, -w / 2, w / 2],
      ],
      brick
    )
  )
  face(k, [34.08, -13.34], [23.25, -13.31], (w) => {
    const u = -w / 2
    const windows: Hole[] = [
      { x: u + 1.75, w: 1.1, sill: 4.4, head: 5.6 },
      { x: u + 1.75, w: 1.1, sill: 1.1, head: 2.4 },
      { x: u + 5.9, w: 1.1, sill: 3.9, head: 5.1 },
      { x: u + 8.8, w: 1.1, sill: 3.9, head: 5.1 },
    ]
    wall(
      k,
      [
        [low, u, w / 2],
        [6.62, u, w / 2],
      ],
      brick,
      windows
    )
    wall(
      k,
      [
        [6.62, u, u + 3.42],
        [6.9, u, u + 3.42],
        [7.8, u + 0.85, u + 3.42],
        [8.95, u + 1.75, u + 1.75],
      ],
      brick
    )
    coping(k, [u, 6.95], [u + 1.75, 8.95])
    coping(k, [u + 3.42, 7.75], [u + 1.75, 8.95])
    k.box(u + 7.1, 6.64, -0.08, 7.5, 0.14, 0.36, dress)
    for (const o of windows) {
      lights(k, o, 2)
      dressing(k, o)
    }
  })
  face(k, [34.2, front], [34.08, -13.34], (w) =>
    wall(
      k,
      [
        [low, -w / 2, w / 2],
        [6.9, -w / 2, w / 2],
      ],
      brick
    )
  )
}

function oriel(k: Kit, x: number) {
  const plan = (a: number, b: number, d: number): Vec2[] => [
    [x - a, 0],
    [x - b, d],
    [x + b, d],
    [x + a, 0],
  ]
  // Stone margin joining the flat side lights to the canted middle.
  k.box(x, 6.36, 0.02, 4.86, 0.22, 0.14, dress)
  k.box(x, 6.49, 0.06, 5.06, 0.09, 0.24, shade)
  k.box(x, 3.93, 0.03, 4.9, 0.13, 0.17, worn)
  const inner = plan(1.52, 0.86, 0.56)
  for (let i = 0; i < 3; i++)
    face(k, inner[i], inner[i + 1], (w) => {
      const h = w / 2,
        middle = i === 1
      const o: Hole = { x: 0, w: w - (middle ? 0.3 : 0.38), sill: 4.05, head: 6.1, depth: 0.16 }
      wall(
        k,
        [
          [3.05, -h, h],
          [3.9, -h, h],
        ],
        brick
      )
      wall(
        k,
        [
          [3.9, -h, h],
          [6.5, -h, h],
        ],
        dress,
        [o]
      )
      lights(k, o, middle ? 2 : 1, [5.12])
      k.box(0, 3.94, 0.04, w + 0.07, 0.12, 0.17, worn)
      k.box(0, 6.38, 0.05, w + 0.1, 0.14, 0.2, dress)
      k.box(0, 6.49, 0.08, w + 0.14, 0.09, 0.28, shade)
      for (const s of both) k.box(s * (h - 0.17), 3.5, -0.012, 0.34, 0.72, 0.07, dress)
    })
  roofPlane(
    k,
    plan(1.6, 0.92, 0.66).map(([u, v]): P3 => [u, 6.53, v]),
    lead
  )
  // Corbel bowl in three tiers.
  const tier = (a: number, d: number): Vec2[] => [
    [x - a, 0],
    [x - a * 0.86, d * 0.55],
    [x - a * 0.52, d],
    [x + a * 0.52, d],
    [x + a * 0.86, d * 0.55],
    [x + a, 0],
  ]
  for (const [a, d, lo, b, e, hi] of [
    [0.72, 0.2, 2.2, 0.98, 0.38, 2.42],
    [1.06, 0.44, 2.42, 1.3, 0.62, 2.66],
    [1.38, 0.68, 2.66, 1.6, 0.84, 2.9],
    [1.66, 0.88, 2.9, 1.66, 0.88, 3.04],
  ])
    prism(k, tier(a, d), lo, tier(b, e), hi, dress)
  // Armorial block rising through the cornice.
  k.box(x, 7.2, 0.12, 1.56, 1.36, 0.36, dress)
  k.box(x, 7.92, 0.15, 1.76, 0.12, 0.46, shade)
  k.box(x, 7.22, 0.31, 0.92, 1.0, 0.04, shade)
  for (const s of both) {
    k.box(x + s * 0.5, 7.22, 0.32, 0.09, 1.12, 0.07, dress)
    k.box(x, 7.22 + s * 0.52, 0.32, 1.08, 0.09, 0.07, dress)
    k.box(x + s * 1.18, 7.72, 0.04, 0.7, 0.1, 0.14, shade)
    for (const [u, y] of [
      [1.5, 7.24],
      [1.42, 6.72],
      [0.92, 7.46],
      [0.92, 6.86],
    ])
      k.box(x + s * u, y, -0.012, u > 1 ? 0.5 : 0.3, 0.27, 0.07, dress)
    for (const t of both) {
      k.box(x + s * 0.27, 7.22 + t * 0.31, 0.35, 0.3, 0.06, 0.05, dress, 0, 0, s * t * 0.9)
      k.ball(x + s * 0.35, 7.22 + t * 0.4, 0.35, 0.075, 0.065, 0.03, dress)
    }
    k.box(x + s * 0.72, 3.5, -0.0, 0.3, 0.3, 0.06, dress)
  }
  k.box(x, 7.22, 0.35, 0.42, 0.42, 0.07, dress, 0, 0, Math.PI / 4)
  k.at(x, 0, 0.92, 0, () => basket(k, 0, 2.92, 0, 4))
}

function pillaredDoor(k: Kit, x: number) {
  k.at(x, 0, 0, 0, () => {
    archHead(k, 0, 1.3, 1.9, 0.55, 2.86, 0.05, 'stone:#cbbd9f', 0.34)
    for (const s of both) {
      k.box(s * 0.77, 1.4, 0.01, 0.24, 2.9, 0.09, 'stone:#cbbd9f')
      k.box(s * 1.02, 0.42, 0.14, 0.34, 0.8, 0.32, dress)
      k.box(s * 1.02, 0.85, 0.14, 0.4, 0.08, 0.38, dress)
      k.cyl(s * 1.02, 1.8, 0.16, 0.095, 0.115, 1.74, dress, 10)
      k.cyl(s * 1.02, 2.72, 0.16, 0.15, 0.1, 0.16, dress, 10)
      k.box(s * 1.02, 2.84, 0.15, 0.32, 0.09, 0.32, dress)
      k.box(s * 1.02, 3.08, 0.13, 0.28, 0.4, 0.3, dress)
      ballFinial(k, s * 1.02, 3.38, 0.14, 0.66, dress)
    }
    k.box(0, 3.05, 0.07, 2.3, 0.34, 0.18, dress)
    k.box(0, 3.05, 0.165, 1.66, 0.2, 0.03, brown)
    for (let i = 0; i < 9; i++)
      k.box((i - 4) * 0.18, 3.05, 0.185, 0.19, 0.03, 0.02, dress, 0, 0, i % 2 ? 0.6 : -0.6)
    k.box(0, 3.31, 0.17, 2.5, 0.1, 0.46, shade)
    archRing(k, 0, 1.3, 1.9, 0.55, 0.12, 0.06, 0.1, dress, 10)
    // Studded oak in a round head.
    k.box(0, 1.24, -0.3, 1.32, 2.44, 0.05, 'matte:#4d3423')
    for (let i = -3; i <= 3; i++) k.box(i * 0.18, 1.22, -0.27, 0.016, 2.4, 0.02, '#2b1d15')
    for (const y of [0.55, 1.75]) {
      k.box(0, y, -0.262, 1.2, 0.055, 0.02, iron)
      for (let i = -3; i <= 3; i++) k.box(i * 0.17 + 0.05, y, -0.25, 0.035, 0.035, 0.02, iron)
    }
    k.box(0, 0.05, 0.12, 1.5, 0.12, 0.5, worn)
    lantern(k, 0.1, 3.85, 0, 0.34)
  })
}

// Later kitchens at the rear. N Chadwick's views of 2014 and 2016 show four
// blank framed bays, a step in the wall and two bays with a pair of slits,
// all under a deep metal fascia. Levels were scaled from the 2016 view.
// https://www.geograph.org.uk/photo/4055399
// https://www.geograph.org.uk/photo/5011593
function kitchens(k: Kit, low: number) {
  const bays = (w: number, n: number, glazed: boolean) => {
    const pitch = w / n,
      middles = Array.from({ length: n }, (_, i) => (i + 0.5 - n / 2) * pitch)
    const slits = glazed ? middles.flatMap((x) => both.map((s) => x + s * pitch * 0.29)) : []
    const holes = slits.flatMap((x) =>
      [
        [0.9, 2.24],
        [2.9, 5.15],
      ].map(([sill, head]): Hole => ({ x, w: 0.62, sill, head, depth: 0.22 }))
    )
    wall(
      k,
      [
        [low, -w / 2, w / 2],
        [7.2, -w / 2, w / 2],
      ],
      brick,
      holes,
      0,
      'brick:#8f766c'
    )
    for (const { x, sill, head } of holes) {
      k.box(x, (sill + head) / 2, -0.2, 0.62, head - sill, 0.03, 'glass:#2c343a')
      for (const s of both) k.box(x + s * 0.29, (sill + head) / 2, -0.17, 0.04, head - sill, 0.05, '#39414a')
      k.box(x, head - 0.6, -0.17, 0.62, 0.05, 0.05, '#39414a')
      k.box(x, sill - 0.04, 0.02, 0.72, 0.09, 0.14, worn)
    }
    for (const x of middles) {
      const span = pitch - 0.5
      // Moulded brick frames, one round each blank bay or between the slits.
      const wide = glazed ? pitch * 0.58 - 1 : span - 0.62,
        [foot, head] = glazed ? [2.75, 5.3] : [1.5, 5.4]
      for (const [d, more, tint] of [
        [0.05, 0, brick],
        [0.025, 0.11, 'brick:#8f766c'],
      ] as const) {
        const u = wide - 2 * more,
          h = head - foot - 2 * more
        for (const s of both) {
          k.box(x + (s * u) / 2, (foot + head) / 2, d / 2, 0.11, h + 0.11, d, tint)
          k.box(x, (foot + head) / 2 + (s * h) / 2, d / 2, u + 0.11, 0.11, d, tint)
        }
      }
      k.box(x, 6.72, 0.05, span + 0.02, 1.3, 0.14, 'metal:#566168')
      k.box(x, 7.4, 0.07, span + 0.04, 0.08, 0.24, 'metal:#7a848a')
      k.box(x, 6.05, 0.05, span, 0.06, 0.18, 'metal:#4b555b')
      for (const t of [-0.375, -0.125, 0.125, 0.375])
        k.box(x + t * span, 6.72, 0.13, 0.03, 1.3, 0.03, 'metal:#4b555b')
    }
    for (let i = 0; i <= n; i++) {
      const x = Math.max(-w / 2 + 0.24, Math.min(w / 2 - 0.24, (i - n / 2) * pitch))
      k.box(x, (7.42 + low) / 2, 0.1, 0.48, 7.42 - low, 0.24, brick)
      k.box(x, 7.45, 0.1, 0.56, 0.08, 0.32, 'metal:#7a848a')
    }
  }
  const step = 6.25,
    front = -22.63,
    set = -21.28
  face(k, [23.24, -22.63], [6.2, -22.5], (w) => bays(w, 4, false))
  face(k, [6.2, -22.5], [6.29, -21.3], (w) =>
    wall(
      k,
      [
        [low, -w / 2, w / 2],
        [7.4, -w / 2, w / 2],
      ],
      brick
    )
  )
  face(k, [6.29, -21.3], [-2.93, -21.24], (w) => bays(w, 2, true))
  face(k, [23.25, -13.31], [23.24, -22.63], (w) => {
    wall(
      k,
      [
        [low, -w / 2, w / 2],
        [7.2, -w / 2, w / 2],
      ],
      brick
    )
    k.box(0, 6.95, -0.05, w, 0.94, 0.3, 'metal:#566168')
  })
  const grey = 'matte:#4e5457',
    r = 9.05,
    z = -17,
    fall = 0.37
  // One south slope runs to both fronts, so nothing opens at the step.
  const at = (x: number, v: number): P3 => [x, r - fall * Math.abs(v - z), v]
  const west = 23.2,
    hipW = 18.4,
    hipE = 2.6
  const planes: P3[][] = [
    [at(west, front), at(step, front), at(step, z), at(hipW, z)],
    [at(step, set), at(-2.9, set), at(hipE, z), at(step, z)],
    [at(west, back), at(hipW, z), at(hipE, z), at(-3.8, back)],
    [at(west, front), at(west, back), at(hipW, z)],
    [at(-2.9, set), at(-3.8, back), at(hipE, z)],
  ]
  for (const plane of planes) roofPlane(k, plane, grey)
  // Standing seams, square to the ridge.
  const tilt = Math.atan(fall)
  for (let x = 3; x < hipW; x += 1.3) {
    for (const [end, s] of [
      [x < step ? set : front, -1],
      [back, 1],
    ]) {
      const run = Math.abs(end - z) - 0.12
      k.box(
        x,
        r - (fall * run) / 2 + 0.03,
        z + (s * run) / 2,
        0.045,
        0.05,
        run / Math.cos(tilt),
        'matte:#41474a',
        s * tilt
      )
    }
  }
  k.rod(hipE, r + 0.03, z, hipW, r + 0.03, z, 0.08, 'matte:#41474a', 6)
}

function stacks(k: Kit) {
  // Slender flue on the west gable, seen from all over the court.
  stack(
    k,
    24.12,
    ridgeZ,
    [0.95, 1.5],
    7.5,
    15.5,
    18.4,
    [0.78, 1.02],
    [
      [0, -0.24],
      [0, 0.24],
    ]
  )
  stack(
    k,
    -4.62,
    -3.9,
    [0.95, 0.95],
    9,
    11.4,
    15.75,
    [0.84, 0.84],
    [
      [-0.18, 0],
      [0.2, 0.05],
    ]
  )
  // Clustered octagonal shafts on the Bursary ridge.
  const x = -7.45,
    z = -16.6
  k.box(x, 13.3, z, 1.5, 2.3, 1.9, brick)
  k.box(x, 14.5, z, 1.62, 0.14, 2.02, worn)
  for (const u of both)
    for (const v of both) {
      const a = x + u * 0.36,
        b = z + v * 0.46
      k.cyl(a, 15.6, b, 0.31, 0.34, 2.1, 'brick:#a3857a', 8, 0, Math.PI / 8)
      k.cyl(a, 16.35, b, 0.39, 0.33, 0.14, 'brick:#a3857a', 8, 0, Math.PI / 8)
      k.cyl(a, 16.62, b, 0.42, 0.42, 0.16, 'brick:#a3857a', 8, 0, Math.PI / 8)
      k.cyl(a, 16.77, b, 0.25, 0.38, 0.14, worn, 8, 0, Math.PI / 8)
      k.cyl(a, 17.05, b, 0.13, 0.16, 0.5, '#a25a40', 8)
      k.cyl(a, 17.27, b, 0.16, 0.16, 0.06, '#b56a4b', 8)
      k.cyl(a, 17.31, b, 0.1, 0.1, 0.02, '#33251f', 8)
    }
}

// Evergreens hide the foot of the Bursary. Low shrubs fill the third arch.
function planting(k: Kit) {
  const tints = ['#8aa868', '#7a985c', '#9bb674', '#6c8a52']
  for (const [i, [x, z, w, h, d]] of (
    [
      [-10.3, 1.15, 2.5, 2.1, 1.9],
      [-8.4, 1.25, 2.5, 2.9, 2.0],
      [-6.4, 1.3, 2.4, 3.3, 2.0],
      [9.4, 0.85, 1.7, 1.15, 1.2],
      [11.2, 0.85, 1.8, 1.25, 1.2],
      [22.9, 2.5, 1.5, 1.2, 1.1],
    ] as const
  ).entries())
    k.at(x, 0, z, 0, () =>
      hedge(k, 1909 + i, [w, h, d], { square: 2.4, loose: 0.06, tints, sprig: 0.6, density: 12 })
    )
}

// York stone runs from the mapped court path to the foot of the walls.
// The width beyond the path is an estimate from the 2009 panorama.
function courtPaving(k: Kit) {
  const slab = (l: number, r: number, near: number, far: number) =>
    k.convexGround(
      [
        [l, near],
        [l, far],
        [r, far],
        [r, near],
      ],
      paved,
      york
    )
  terrain(k, () => {
    slab(4.3, west, -0.1, 4.7)
    slab(0, 4.3, -0.1, 4.05)
    slab(west, 34.3, -1.4, 4.7)
  })
}

// Panelled brick wall beside the kitchens, with a splayed end at the drive,
// and the close-boarded fence that continues east of it. The corner, gate,
// panels and height were placed from N Chadwick's view of 30 April 2016, whose
// camera follows from four corners of the Bursary and kitchens. That view stops
// about 8 m west of the gate. The rest runs on to the mapped yard entrance, and
// the pier which ends it there is an estimate. He also shows the fence from
// here to beyond the Chapel. Its east end is not recorded.
// https://www.geograph.org.uk/photo/5011593
export const avenueWall = {
  yard: [-790.3, 391.55] as Vec2,
  gate: [
    [-771.2, 392.15],
    [-769.5, 392.2],
  ] as Vec2[],
  corner: [-757.4, 392.4] as Vec2,
  drive: [-755.7, 388.6] as Vec2,
  top: 2.6,
}
function avenueBoundary(k: Kit) {
  const { yard, gate, corner, drive, top } = avenueWall,
    foot = -0.55
  const sunk = 'brick:#a88b80',
    edge = 'brick:#8a7067'
  const stretch = (a: Vec2, b: Vec2, n: number, head: number, tint = brick, end = 0.5) =>
    face(k, a, b, (w) => {
      const pitch = (w - end) / n,
        first = -w / 2 + end / 2
      const low = 0.42,
        high = head - 0.42
      k.box(0, (head + foot) / 2, -0.24, w, head - foot, 0.18, sunk)
      // Plinth and head course run through in front of the sunk panels.
      k.box(0, (low + foot) / 2, -0.15, w, low - foot, 0.36, tint)
      k.box(0, (head + high) / 2, -0.15, w, head - high, 0.36, tint)
      k.box(0, head - 0.05, -0.15, w + 0.06, 0.1, 0.44, edge)
      k.box(0, head + 0.05, -0.15, w + 0.12, 0.12, 0.5, 'brick:#9d8177')
      for (let j = 0; j <= n; j++)
        k.box(first + j * pitch, (low + high) / 2, -0.15, end, high - low, 0.36, tint)
      for (let j = 0; j < n; j++) {
        const x = first + (j + 0.5) * pitch,
          span = pitch - end
        // A splayed brick sill and a dark moulded edge set off each panel.
        for (const s of both)
          k.box(x + s * (span / 2 - 0.035), (low + high) / 2, -0.12, 0.07, high - low, 0.12, edge)
        k.box(x, high - 0.04, -0.12, span, 0.08, 0.12, edge)
        k.box(x, low + 0.02, -0.1, span, 0.09, 0.14, tint, 0.5)
      }
    })
  stretch(yard, gate[0], 7, top - 0.14, 'brick:#b39c86')
  stretch(gate[1], corner, 4, top)
  stretch(corner, drive, 1, top, brick, 0.62)
  const pier = (x: number, z: number, h: number, tint: string) => {
    k.box(x, (h + foot) / 2, z, 0.6, h - foot, 0.56, tint)
    k.box(x, h + 0.05, z, 0.72, 0.12, 0.68, 'brick:#9d8177')
  }
  pier(yard[0], yard[1] - 0.15, top - 0.06, 'brick:#b39c86')
  // The dark boarded gate stands a little behind the face of the wall.
  face(k, gate[0], gate[1], (w) => {
    k.box(0, (top - 0.35 + foot) / 2, -0.24, w + 0.1, top - 0.35 - foot, 0.06, 'matte:#23211f')
    for (let i = 1; i < 11; i++)
      k.box((i / 11 - 0.5) * w, (top - 0.35 + foot) / 2, -0.205, 0.014, top - 0.4 - foot, 0.012, '#141312')
    for (const y of [0.3, 1.75]) k.box(0, y, -0.2, w, 0.11, 0.03, 'matte:#2b2825')
    k.box(w * 0.36, 0.95, -0.18, 0.05, 0.16, 0.05, iron)
  })
  const fence: Vec2[] = [
    [-749.6, 380],
    [-749.6, 392.9],
    [-698, 394.2],
  ]
  terrain(k, () => {
    for (let i = 1; i < fence.length; i++)
      face(k, fence[i - 1], fence[i], (w) => {
        const n = Math.round(w / 1.83),
          pitch = w / n
        const boards = ['matte:#42382f', 'matte:#483d34', 'matte:#3d342c', 'matte:#463b31']
        for (let j = 0; j < n; j++) {
          const x = (j + 0.5 - n / 2) * pitch
          for (let m = 0; m < 8; m++)
            k.box(
              x + ((m + 0.5) / 8 - 0.5) * pitch,
              0.95,
              m % 2 ? -0.03 : -0.018,
              pitch / 8 + 0.01,
              1.75,
              0.024,
              boards[(m * 3 + j) % 4]
            )
          k.box(x, 1.85, -0.02, pitch, 0.05, 0.09, 'matte:#3a312a')
          k.box(x, 0.1, -0.005, pitch, 0.2, 0.05, 'matte:#3a312a')
          k.box(x - pitch / 2, 0.95, -0.09, 0.1, 1.9, 0.1, 'matte:#3a312a')
        }
      })
    // Setts and gravel between the drive and either boundary.
    for (const ring of [
      [
        [-760.5, 393.5],
        [-754.8, 393.6],
        [-754.8, 388.4],
        [-755.7, 388.4],
      ],
      [
        [-752.7, 379],
        [-752.9, 393.7],
        [-749.3, 393.7],
        [-749.5, 379],
      ],
    ] as Vec2[][])
      k.convexGround(ring, 0.006, 'setts:#b9afa1')
    // Iron gates across the drive, folded back so the mapped way stays open.
    for (const [x, turn] of [
      [-754.28, Math.PI / 2],
      [-751.75, Math.PI / 2],
    ])
      k.at(x, 0, 374.2, turn, () => {
        for (const u of [0, 1.24]) k.box(u, 0.98, 0, 0.07, 1.96, 0.07, iron)
        for (const y of [0.18, 1.1, 1.72]) k.box(0.62, y, 0, 1.24, 0.05, 0.04, iron)
        for (let i = 1; i < 10; i++) k.box(i * 0.124, 1.0, 0, 0.022, 1.74, 0.022, iron)
      })
  })
}

const model: BuildingDetail = {
  id: 'w112682566',
  name: 'Selwyn College Hall',
  partOf: 'w112682557',
  view: [-770.6, 358, -774, 364, 5.5],
  wall: brick,
  roof: tile,
  mass(k, site) {
    const low = footing(k, site)
    inHall(k, () => {
      hallFront(k, low)
      greatBay(k, low)
      piers(k, low)
      hallRoof(k)
      entrance(k, low)
      bursary(k, low)
      avenueSide(k, low)
      rangeRoof(k)
      combinationRoom(k, low)
      kitchens(k, low)
      stacks(k)
      k.at(11.2, 0, ridgeZ, 0, () => fleche(k))
      planting(k)
      if (k.scope === 'district') courtPaving(k)
    })
    if (k.scope === 'district') avenueBoundary(k)
    return true
  },
}
export default model
