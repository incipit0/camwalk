import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { terrain, type Kit } from '../kit'
import { citadelPosts } from '../regional/mawsonLanes'
import { citadel } from '../regional/mawsonPlan'
import {
  apron,
  arch,
  band,
  black,
  casements,
  cut,
  downpipe,
  face,
  frontage,
  gauged,
  leaves,
  onWall,
  pane,
  plane,
  rake,
  reveal,
  ridgeTile,
  ring,
  rubbed,
  slate,
  smallSash,
  white,
  type Hole,
  type Point,
} from '../regional/tenisonMasonry'
import type { BuildingDetail } from './types'

// The Salvation Army Citadel, Tenison Road. Foundation stones were laid in
// March 1914. The 2023 view gives the cream doors of the 2022 refurbishment.
// The gable is a parapet and stands well above the hall roof behind it.
// https://www.geograph.org.uk/photo/7873653
// https://capturingcambridge.org/petersfield/tenison-road/tenison-road-salvation-army-hall-site/
// https://www.salvationarmy.org.uk/news/transformed-salvation-army-church-reopen-september
//
// Front openings are scaled from the near-frontal 2023 photograph. The hall
// eaves come from the 2020 oblique view, the ridge from the 2022 surface.
// Bay spacing along the flanks and the whole rear wall are estimates.
const brick = 'stock:#e09a7c',
  gault = 'stock:#e0d3bb',
  render = '#e8ddc4',
  cream = '#eee4ce',
  dressing = '#e9dfca',
  coping = 'stone:#8f8b82',
  verdigris = '#6f9f8c',
  maroon = '#6e1f2e'
const { half, axis } = citadel,
  w = 2 * half,
  depth = 23.86
const shoulder = 5.35,
  apex = 9.6,
  eaves = 3.7,
  ridge = 7.8
// The doorway, lunette and gable share an axis a little left of centre.
const gable: Vec2[] = [
  [half, shoulder],
  [4.25, shoulder],
  [axis, apex],
  [-4.5, shoulder],
  [-half, shoulder],
]
const both = [-1, 1]
const lunette: Hole = { x: axis, w: 3.56, sill: 5.66, head: 7.22, rise: 1.56 }
const lights: Hole[] = [
  { x: axis - 4.05, w: 0.92, sill: 1.5, head: 4.03 },
  { x: axis + 4.1, w: 0.92, sill: 1.5, head: 4.03 },
]
const porch: Hole = { x: axis, w: 3.2, sill: 0, head: 3.86, rise: 0.98 }
const door: Hole = { x: axis, w: 1.86, sill: 0, head: 3.18, rise: 0.46 }

function lunetteWindow(k: Kit) {
  const outline = ring(lunette)
  reveal(k, outline, 0.05, -0.14, cream)
  face(k, outline, -0.14, pane)
  // Two moulded orders run round the head and die on the porch cornice.
  arch(k, lunette, 0.17, cream, 0.1)
  arch(k, { ...lunette, w: 3.88, head: 7.38, rise: 1.72 }, 0.16, cream, 0.15)
  for (const s of both) k.box(axis + s * 1.95, 5.68, 0.09, 0.4, 0.16, 0.2, cream)
  const top = (u: number) => lunette.sill + Math.sqrt(Math.max(0, 1.78 ** 2 - u * u)) * (1.56 / 1.78)
  for (let i = -4; i <= 4; i++) {
    const u = i * 0.356
    k.box(axis + u, (lunette.sill + top(u)) / 2, -0.115, 0.034, top(u) - lunette.sill, 0.04, white)
  }
  for (let j = 1; j <= 4; j++) {
    const y = j * 0.335
    const span = 1.78 * Math.sqrt(Math.max(0, 1 - (y / 1.56) ** 2))
    k.box(axis, lunette.sill + y, -0.112, 2 * span, 0.034, 0.04, white)
  }
  // The opening light in the middle has its own heavier frame.
  for (const s of both) {
    k.box(axis + s * 0.356, 6.5, -0.095, 0.062, 0.74, 0.07, white)
    k.box(axis, 6.5 + s * 0.34, -0.095, 0.77, 0.062, 0.07, white)
  }
  for (const [y, wide, h, z] of [
    [7.02, 0.2, 0.36, 0.12],
    [7.38, 0.235, 0.36, 0.13],
    [7.74, 0.27, 0.38, 0.14],
  ])
    k.box(axis, y, z, wide, h, 0.28, dressing)
}

function porchCase(k: Kit, base: number, floor: number) {
  const front = 0.14,
    back = -0.95
  const outer = ring({ ...porch, sill: base }),
    inner = ring({ ...door, sill: base })
  const span = 2.52
  cut(
    k,
    [
      [axis - span, base],
      [axis + span, base],
      [axis + span, 5.1],
      [axis - span, 5.1],
    ],
    [outer],
    render,
    front
  )
  for (const s of both)
    k.box(axis + s * (span - 0.02), (base + 5.1) / 2, front / 2 - 0.02, 0.04, 5.1 - base, front, render)
  // The jambs and the soffit taper together back to the narrower doors.
  outer.forEach((a, i) => {
    if (!i) return
    const j = (i + 1) % outer.length
    const p: Point = [...a, front],
      q: Point = [...outer[j], front],
      r: Point = [...inner[j], back],
      t: Point = [...inner[i], back]
    const dark: Point | undefined = k.scope === 'district' ? [1, 1, 0.74] : undefined
    const rear: Point | undefined = k.scope === 'district' ? [1, 0.74, 0.74] : undefined
    const uv = (v: Point): Vec2 => [v[2], v[1] + v[0] * 0.3]
    k.tri(p, q, r, render, [uv(p), uv(q), uv(r)], dark)
    k.tri(p, r, t, render, [uv(p), uv(r), uv(t)], rear)
  })
  plane(
    k,
    [
      [axis - 1.62, floor + 0.05, front + 0.55],
      [axis + 1.62, floor + 0.05, front + 0.55],
      [axis + 0.95, floor + 0.05, back],
      [axis - 0.95, floor + 0.05, back],
    ],
    'stone:#b5ab99'
  )
  k.box(axis, floor - 0.02, front + 0.54, 3.24, 0.14, 0.04, 'stone:#a49a88')
  // Raised lettering panel with its stepped apron.
  k.box(axis, 4.6, front + 0.012, 3.56, 0.92, 0.05, render)
  for (const s of both) {
    k.box(axis + s * 1.47, 4.09, front + 0.012, 0.62, 0.12, 0.05, render)
    k.box(axis + s * 1.7, 3.99, front + 0.012, 0.16, 0.1, 0.05, render)
    k.box(axis + s * 1.24, 3.99, front + 0.012, 0.16, 0.1, 0.05, render)
  }
  k.sign(axis, 4.56, front + 0.05, 3.16, 0.56, 'The Salvation Army', 'transparent', maroon, 0, {
    font: "'Gill Sans','Trebuchet MS',Arial,sans-serif",
    smallCaps: true,
    height: 0.86,
    weight: 700,
    border: false,
    pixelsPerMetre: 260,
  })
  for (const s of both)
    k.at(axis + s * 2.19, 0, front, 0, () => {
      // Flat pilaster with a sunk panel, neck moulding and scrolled bracket.
      k.box(0, 2.16 + base / 2, 0.06, 0.6, 4.32 - base, 0.12, render)
      for (const t of both) k.box(t * 0.24, 2.62, 0.135, 0.12, 2.76, 0.04, render)
      k.box(0, 3.94, 0.135, 0.6, 0.12, 0.04, render)
      k.box(0, 1.27, 0.135, 0.6, 0.12, 0.04, render)
      k.box(0, 0.62 + base / 2, 0.09, 0.68, 1.24 - base, 0.2, render)
      k.box(0, 4.16, 0.1, 0.7, 0.07, 0.24, cream)
      k.box(0, 4.25, 0.12, 0.76, 0.12, 0.3, cream)
      for (const t of both) k.box(t * 0.25, 4.04, 0.13, 0.16, 0.18, 0.1, cream)
      k.box(0, 4.7, 0.1, 0.42, 0.82, 0.2, cream)
      k.box(0, 4.62, 0.24, 0.32, 0.42, 0.14, cream, -0.24)
      k.cyl(0, 4.9, 0.28, 0.165, 0.165, 0.36, cream, 14, 0, 0, Math.PI / 2)
      k.cyl(0, 4.42, 0.2, 0.09, 0.09, 0.34, cream, 12, 0, 0, Math.PI / 2)
    })
  // The cornice stands out over the brackets. Lead dresses its top edge.
  for (const [y, h, d, wide] of [
    [5.12, 0.1, 0.42, 5.12],
    [5.22, 0.1, 0.56, 5.3],
    [5.37, 0.2, 0.68, 5.5],
    [5.5, 0.07, 0.76, 5.6],
  ])
    k.box(axis, y, d / 2 - 0.02, wide, h, d + 0.04, cream)
  plane(
    k,
    [
      [axis - 2.8, 5.54, 0.74],
      [axis + 2.8, 5.54, 0.74],
      [axis + 2.8, 5.66, 0],
      [axis - 2.8, 5.66, 0],
    ],
    'metal:#8b8b85'
  )
  for (const s of both)
    k.tri(
      [axis + s * 2.8, 5.54, s > 0 ? 0.74 : 0],
      [axis + s * 2.8, 5.54, s > 0 ? 0 : 0.74],
      [axis + s * 2.8, 5.66, 0],
      cream
    )
  doors(k, back, floor + 0.05)
  // Notice boards and hooded lamps on the two splayed cheeks.
  for (const s of both) {
    const yaw = -s * Math.atan2(front - back, (porch.w - door.w) / 2)
    k.at(axis + s * 1.27, 0, (front + back) / 2, yaw, () => {
      k.box(0, 1.88, 0.03, 0.62, 0.98, 0.06, '#d9d6d2')
      k.box(0, 1.88, 0.05, 0.55, 0.91, 0.05, maroon)
      k.box(0, 1.83, 0.068, 0.44, 0.74, 0.03, '#46424b')
      k.ball(0, 2.18, 0.08, 0.075, 0.085, 0.012, '#b8323a')
      for (let i = 0; i < 6; i++)
        k.box(0, 1.98 - i * 0.082, 0.086, i % 3 ? 0.32 : 0.25, 0.022, 0.006, '#ddd8d2')
      k.cyl(0, 2.62, 0.12, 0.1, 0.17, 0.3, '#35363b', 14)
      k.ball(0, 2.77, 0.12, 0.1, 0.055, 0.1, '#35363b')
      k.box(0, 2.62, 0.02, 0.1, 0.12, 0.05, '#35363b')
    })
  }
}

function doors(k: Kit, z: number, floor: number) {
  const spring = door.head - door.rise!
  // A timber screen fills the head. Glass sits behind its small panes.
  face(k, ring({ ...door, sill: floor }), z, pane)
  const outer = ring({ ...door, sill: floor }),
    inner = ring({ ...door, w: door.w - 0.12, head: door.head - 0.06, rise: 0.43, sill: floor })
  band(k, inner, outer, z + 0.09, cream, 2)
  const top = (u: number) => {
    const r = (door.w * door.w) / 8 / door.rise! + door.rise! / 2
    return door.head - r + Math.sqrt(Math.max(0, r * r - u * u))
  }
  for (const s of both)
    k.box(axis + s * (door.w / 2 - 0.03), (floor + spring) / 2, z + 0.05, 0.06, spring - floor, 0.1, cream)
  k.box(axis, 2.4, z + 0.06, door.w, 0.1, 0.12, cream)
  for (let i = -2; i <= 2; i++)
    k.box(axis + i * 0.3, (2.42 + top(i * 0.3)) / 2, z + 0.05, 0.045, top(i * 0.3) - 2.42, 0.06, cream)
  k.box(axis, 2.77, z + 0.052, door.w - 0.1, 0.045, 0.06, cream)
  leaves(k, axis, floor, door.w - 0.14, 2.35 - floor, z + 0.08, 2, cream, [
    [0.24, 0.86, true],
    [1.12, 2.12, true],
  ])
  for (const s of both) k.box(axis + s * 0.075, floor + 1.02, z + 0.13, 0.024, 0.32, 0.03, 'metal:#77736c')
}

function front(k: Kit, base: number, ground: (x: number, z?: number) => number) {
  const floor = ground(axis, 0.6)
  cut(
    k,
    [[-half, base], [half, base], ...gable],
    [
      // The masonry stops behind the doorcase, which has its own arch.
      [
        [axis - 2.3, base + 0.02],
        [axis + 2.3, base + 0.02],
        [axis + 2.3, 4.9],
        [axis - 2.3, 4.9],
      ],
      ring(lunette),
      ...lights.map((o) => ring(o)),
    ],
    brick
  )
  for (const o of lights) {
    reveal(k, ring(o), 0, -0.13, brick)
    smallSash(k, o, -0.12, 3, 3)
    gauged(k, o.x, o.head, o.w + 0.08, 0.4, 0.34, rubbed)
    for (const [y, wide] of [
      [4.13, 0.13],
      [4.33, 0.155],
      [4.53, 0.18],
    ])
      k.box(o.x, y, 0.05, wide, 0.21, 0.14, dressing)
  }
  // Foundation stones stand on a continuous sill course. The two between the
  // north window and the porch can be read in the view of 19 October 2026.
  // https://www.geograph.org.uk/photo/8438728
  const names = ['Mrs Agnes Smith-Lewis', 'C H Wilkinson Esq']
  for (const s of both) {
    const inner = axis + s * 2.52,
      outer = s * (half + 0.03)
    k.box((inner + outer) / 2, 1.36, 0.03, Math.abs(outer - inner), 0.2, 0.09, cream)
    const o = lights[s < 0 ? 0 : 1]
    k.box(o.x, 1.46, 0.08, 1.28, 0.08, 0.24, cream)
    k.box(o.x, 1.4, 0.06, 1.16, 0.06, 0.16, cream)
    const start = o.x - s * (o.w / 2 + 0.02)
    const gap = Math.abs(inner - start)
    for (let i = 0; i < 2; i++)
      tablet(k, start - s * gap * (0.25 + 0.5 * i), gap / 2 - 0.03, s < 0 ? names[i] : undefined)
    tablet(k, outer - s * 0.27, 0.46)
  }
  lunetteWindow(k)
  porchCase(k, base, floor)
  // Stone coping up both slopes and over the square shoulders.
  for (let i = 1; i < gable.length; i++) {
    const [a, b] = [gable[i], gable[i - 1]]
    rake(k, a, b, -0.17, 0.1, 0.46, coping, 0.05, i === 2 || i === 3 ? 0.06 : 0.02)
  }
}

function tablet(k: Kit, x: number, w: number, name?: string) {
  k.box(x, 1.68, 0.025, w, 0.45, 0.07, cream)
  k.box(x, 1.68, 0.045, w - 0.07, 0.37, 0.045, '#f4f1ea')
  if (name) {
    // The name is painted on one sheet as large as the stone. The lines above
    // and below it are strips of the same white.
    const line = (text: string, y: number, z: number, wide: number, h: number) =>
      k.sign(x, y, z, wide, h, text, '#f4f1ea', '#a39e93', 0, {
        font: "'Gill Sans','Trebuchet MS',Arial,sans-serif",
        weight: 600,
        height: 0.068 / h,
        smallCaps: true,
        border: false,
        pixelsPerMetre: 520,
      })
    line(name, 1.68, 0.069, w - 0.07, 0.37)
    line('Laid by', 1.8, 0.071, w * 0.4, 0.085)
    line('March 26th 1914', 1.56, 0.071, w - 0.09, 0.085)
    return
  }
  // No close photograph of the other four was found, so they carry plain lines.
  for (let i = 0; i < 4; i++)
    k.box(x, 1.8 - i * 0.075, 0.068, (w - 0.16) * (i % 2 ? 0.7 : 0.9), 0.016, 0.004, '#c8c4bb')
}

// The dwarf walls run between corner piers and the two rendered blocks
// which flank the entrance. Railings leave the space behind them visible.
function railings(k: Kit, ground: (x: number, z?: number) => number) {
  const { line } = citadel
  for (const s of both) {
    const block = axis + s * citadel.block,
      corner = s * (half - citadel.inset)
    const y = ground(block, line)
    k.box(block, 0.6 + y / 2, 0.72, 0.56, 1.24 - y, 0.92, cream)
    k.box(block, 0.12 + y, 0.72, 0.64, 0.42, 1, cream)
    k.box(block, 1.25, 0.72, 0.48, 0.1, 0.84, cream)
    k.box(corner, 0.52 + y / 2, line, 0.4, 1.1 - y, 0.4, brick)
    k.box(corner, 1.11, line, 0.5, 0.09, 0.5, dressing)
    k.cyl(corner, 1.21, line, 0.02, 0.34, 0.14, dressing, 4, 0, Math.PI / 4)
    const a = block + s * 0.26,
      b = corner - s * 0.18,
      span = Math.abs(b - a),
      mid = (a + b) / 2
    k.box(mid, 0.2 + y / 2, line, span, 0.46 - y, 0.22, brick)
    k.box(mid, 0.47, line, span, 0.09, 0.32, 'stone:#cfc6b4')
    k.box(mid, 0.96, line, span, 0.03, 0.04, black)
    k.box(mid, 0.62, line, span, 0.025, 0.035, black)
    const n = Math.round(span / 0.115)
    for (let i = 0; i < n; i++) k.box(a + ((b - a) * (i + 0.5)) / n, 0.76, line, 0.018, 0.5, 0.018, black)
    // A short return closes the area against the corner of the hall.
    k.box(corner, 0.45 + y / 2, line / 2, 0.23, 0.98 - y, line - 0.3, brick)
    k.box(corner, 0.96, line / 2, 0.32, 0.08, line - 0.3, 'stone:#cfc6b4')
  }
}

// The shop yard fills the gap to Sally Ann’s. A high brick wall screens the
// hall side and a pair of gates stands open against the shop’s north wall.
const wall = 'stock:#c98468'
function yard(k: Kit, reach: (x: number) => number) {
  apron(k, half, 17.9, -depth, reach, 'asphalt:#a39d94', -0.046)
  terrain(k, () => {
    const { wall: screen, pier, z: back, leaves, leaf } = citadel.yard
    k.box(screen.x, screen.h / 2 - 0.025, back, screen.w, screen.h + 0.05, 0.24, wall)
    k.box(screen.x, screen.h + 0.03, back, screen.w + 0.05, 0.09, 0.32, 'stock:#a7705c')
    k.box(pier, 1.24, back, 0.4, 2.62, 0.4, wall)
    k.box(pier, 2.58, back, 0.5, 0.1, 0.5, 'stock:#a7705c')
    for (const [x, z, yaw] of leaves)
      k.at(x, 0, z, yaw, () => {
        for (const y of [0.18, 1.02, 1.82]) k.box(0, y, 0, leaf, 0.05, 0.04, '#e3dfd0')
        for (let i = 0; i <= 16; i++) k.box((i / 16 - 0.5) * (leaf - 0.03), 1, 0, 0.026, 1.8, 0.026, '#e3dfd0')
      })
  })
}

const bays = [4.05, 8.4, 12.75, 17.1, 21.45]
function flank(k: Kit, width: number, base: number, side: number, yard: (x: number) => number) {
  // The street end lies at +x on the north flank and at -x on the south.
  const at = (d: number) => side * (width / 2 - d)
  const outline: Vec2[] = [
    [-width / 2, base],
    [width / 2, base],
    [width / 2, eaves],
    [-width / 2, eaves],
  ]
  const holes = bays.map((d): Hole => ({ x: at(d), w: 1.72, sill: 1.72, head: 3.14, rise: 0.13 }))
  cut(
    k,
    outline,
    holes.map((o) => ring(o)),
    gault
  )
  for (const o of holes) {
    reveal(k, ring(o), 0, -0.11, gault)
    casements(k, o, -0.11, 2, 2, 3)
    arch(k, o, 0.3, 'brick:#a9604f')
    k.box(o.x, 1.67, 0.05, 1.92, 0.12, 0.2, 'stone:#c6b99f')
  }
  for (const d of [6.225, 10.575, 14.925, 19.275]) {
    k.box(at(d), (eaves - 0.42 + base) / 2, 0.05, 0.46, eaves - 0.42 - base, 0.16, gault)
    k.box(at(d), eaves - 0.38, 0.03, 0.46, 0.1, 0.12, 'stone:#b8ab93')
  }
  k.box(at((width + 1.5) / 2), 0.12 + base / 2, 0.02, width - 1.5, 0.36 - base, 0.09, 'stock:#a59a88')
  // The red street front returns round the corner as a short parapet.
  k.box(at(0.76), (shoulder + base) / 2, -0.13, 1.52, shoulder - base, 0.29, brick)
  k.box(at(0.77), shoulder + 0.05, -0.13, 1.6, 0.1, 0.4, coping)
  k.box(at((width + 1.55) / 2), eaves - 0.06, 0.13, width - 1.6, 0.11, 0.13, black)
  k.box(at((width + 1.55) / 2), eaves - 0.17, 0.05, width - 1.6, 0.12, 0.12, '#d8d2c4')
  for (const d of [1.75, 14.6]) downpipe(k, at(d), eaves - 0.12, yard(at(d)) + 0.05)
}

function ventilator(k: Kit, z: number, drum: boolean) {
  const y = ridge - 0.05
  k.box(0, y + 0.12, z, 0.62, 0.5, 0.62, 'metal:#6b6f6e')
  k.box(0, y + 0.39, z, 0.74, 0.07, 0.74, drum ? verdigris : 'metal:#676d69')
  k.cyl(0, y + 0.66, z, 0.27, 0.27, 0.5, '#2e3331', 12)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    k.box(
      0.28 * Math.sin(a),
      y + 0.66,
      z + 0.28 * Math.cos(a),
      0.05,
      0.5,
      0.05,
      drum ? verdigris : '#4c5552',
      0,
      a
    )
  }
  if (drum) {
    k.cyl(0, y + 0.93, z, 0.36, 0.36, 0.07, verdigris, 16)
    k.ball(0, y + 0.96, z, 0.3, 0.15, 0.3, verdigris)
  } else {
    k.cyl(0, y + 0.93, z, 0.4, 0.43, 0.06, '#59645f', 12)
    k.cyl(0, y + 1.24, z, 0.03, 0.39, 0.58, '#66746d', 12)
    k.rod(0, y + 1.5, z, 0, y + 1.86, z, 0.018, '#59645f', 6)
    k.ball(0, y + 1.66, z, 0.05, 0.05, 0.05, '#59645f')
  }
}

const model: BuildingDetail = {
  id: 'w134708383',
  name: 'Salvation Army Citadel',
  aliases: ['The Salvation Army, Tenison Road', 'Cambridge Citadel'],
  view: [1303.4, 461, 1314, 462.6, 3.9],
  wall: brick,
  roof: slate,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    onWall(k, site, 2, (_w, base, ground) => {
      front(k, base, ground)
      // Back of the gable, visible over the hall roof and from the yard.
      const wall = gable.map(([x, y]): Vec2 => [-x, y]).reverse()
      k.at(0, 0, -0.34, Math.PI, () =>
        cut(
          k,
          [[-half, 3.4], [-2.6, 3.4], [-2.6, 4.4], [2.6, 4.4], [2.6, 3.4], [half, 3.4], ...wall],
          [],
          brick
        )
      )
      if (k.scope === 'district') {
        const { reach } = frontage(site, 2)
        apron(k, -half, half, 0, reach, 'flags:#c3b9aa')
        yard(k, reach)
      }
      railings(k, ground)
      // The hall roof runs back from the inside of the gable parapet.
      const l = half + 0.16,
        foot = eaves - 0.12,
        rear = -depth - 0.12,
        back = -1.52
      plane(
        k,
        [
          [l, foot, back],
          [l, foot, rear],
          [0, ridge, rear],
          [0, ridge, back],
        ],
        slate
      )
      plane(
        k,
        [
          [-l, foot, rear],
          [-l, foot, back],
          [0, ridge, back],
          [0, ridge, rear],
        ],
        slate
      )
      // Between the corner parapets the slates stop at the inner brick face.
      const inside = half - 0.27,
        low = ridge - ((ridge - foot) * inside) / l
      plane(
        k,
        [
          [inside, low, -0.33],
          [inside, low, back],
          [0, ridge, back],
          [0, ridge, -0.33],
        ],
        slate
      )
      plane(
        k,
        [
          [-inside, low, back],
          [-inside, low, -0.33],
          [0, ridge, -0.33],
          [0, ridge, back],
        ],
        slate
      )
      k.rod(0, ridge + 0.01, -0.33, 0, ridge + 0.01, rear, 0.085, ridgeTile, 8)
      ventilator(k, -5.2, true)
      ventilator(k, -11.6, false)
    })
    onWall(k, site, 1, (w, base, ground) => {
      flank(k, w, base, 1, (x) => ground(x))
      if (k.scope !== 'district') return
      // Tarmac meets the service road along the whole north side.
      const lane = region.roads.find((f) => f.id === 'w135028981')!
      const { reach } = frontage(site, 1, lane, 1.7)
      apron(k, -w / 2, w / 2 + 2.3, 0, reach, 'asphalt:#a39d94', -0.047)
    })
    onWall(k, site, 3, (w, base, ground) => flank(k, w, base, -1, (x) => ground(x)))
    onWall(k, site, 0, (w, base) => {
      const windows = [-3.1, 3.1].map((x): Hole => ({ x, w: 1.72, sill: 1.72, head: 3.14, rise: 0.13 }))
      cut(
        k,
        [
          [-w / 2, base],
          [w / 2, base],
          [w / 2, eaves],
          [0, ridge],
          [-w / 2, eaves],
        ],
        windows.map((o) => ring(o)),
        gault
      )
      for (const o of windows) {
        reveal(k, ring(o), 0, -0.11, gault)
        casements(k, o, -0.11, 2, 2, 3)
        arch(k, o, 0.3, 'brick:#a9604f')
        k.box(o.x, 1.67, 0.05, 1.92, 0.12, 0.2, 'stone:#c6b99f')
      }
      for (const s of both)
        rake(k, [0, ridge], [s * (w / 2 + 0.1), eaves - 0.09], 0.06, 0.16, 0.1, '#d8d2c4', -0.1)
    })
    citadelPosts(k)
    return true
  },
}
export default model
