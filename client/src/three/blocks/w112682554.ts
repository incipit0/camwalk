import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { paved, york } from '../regional/selwynCourt'
import {
  archHead,
  both,
  face,
  footing,
  lead,
  prism,
  quad,
  roofPlane,
  stack,
  wall,
  type Hole,
  type P3,
} from '../regional/selwynHall'
import { yawOf } from '../streetPlan'
import { spray } from './planting'
import type { BuildingDetail } from './types'

// The Junior Common Room and new Senior Combination Room of 1964 by
// Johnson-Marshall, now the café bar. One canted bay closes the corner of
// Old Court between the Hall and A staircase. The court side follows the
// 2009 panoramas, the heights the 2022 surface. No photograph of the south
// and west sides was found, so their openings are plain estimates.
// https://www.sel.cam.ac.uk/sites/default/files/assets/about/history/Selwyn-1882-1973.pdf
// https://commons.wikimedia.org/wiki/File:Selwyn_College_Old_Court_Panorama_from_North-West_corner.jpg
// https://commons.wikimedia.org/wiki/File:Selwyn_College_Old_Court_Panorama_from_South-West_corner.jpg
const brick = 'brick:#a58478',
  concrete = 'stone:#d3cfc6',
  stained = 'stone:#a39d90',
  clad = 'metal:#7f8c93',
  roofing = 'matte:#4e5457',
  glass = 'glass:#2a3034',
  frame = '#343a3d'
const origin: Vec2 = [-801.8, 362.5],
  axis = yawOf(origin, [-808, 362.1])
// Levels above the foundation: slab, first-floor glass, parapet and attic.
const slab = 3.1,
  soffit = 2.72,
  head = 6.32,
  parapet = 7.6,
  attic = 10.2,
  linkTop = 6.72
const bow: Vec2[] = [
  [0.52, -0.62],
  [1.2, 0.02],
  [4.96, 0.02],
  [5.64, -0.62],
]

function rect(l: number, r: number, back: number, front: number, y: number): P3[] {
  return [
    [l, y, front],
    [r, y, front],
    [r, y, back],
    [l, y, back],
  ]
}
const flat = (lo: number, hi: number, w: number): [number, number, number][] => [
  [lo, -w / 2, w / 2],
  [hi, -w / 2, w / 2],
]

function courtBay(k: Kit, low: number) {
  // Slab edge and its sloping soffit, following the bay above.
  const edge = (out: number): Vec2[] => [
    [0.0, -0.62 + out],
    [0.62 - out * 0.4, -0.62 + out],
    [1.2 - out * 0.4, 0.02 + out],
    [4.96 + out * 0.4, 0.02 + out],
    [5.54 + out * 0.4, -0.62 + out],
    [6.3, -0.62 + out],
    [6.3, -2.6],
    [0.0, -2.6],
  ]
  prism(k, edge(-0.28), soffit - 0.24, edge(0.12), soffit, stained, false)
  prism(k, edge(0.12), soffit, edge(0.12), slab, concrete)
  roofPlane(
    k,
    edge(-0.28).map(([x, z]): P3 => [x, soffit - 0.24, z]),
    'stone:#8c877c'
  )
  k.box(3.1, slab + 0.02, 0.1, 3.8, 0.04, 0.12, stained)
  // Two pale columns stand clear of the recessed glass.
  for (const x of [0.92, 5.34])
    k.box(x, (soffit - 0.2 + low) / 2, -0.62, 0.26, soffit - 0.2 - low, 0.26, concrete)
  // Brick piers either side of the first-floor window.
  for (const x of [0.24, 5.95]) {
    k.box(x, (slab + parapet) / 2, -0.85, 0.52, parapet - slab, 0.5, brick)
    k.box(x, 6.4, -0.84, 0.56, 0.13, 0.54, concrete)
    k.box(x, parapet + 0.03, -0.85, 0.58, 0.08, 0.56, 'metal:#4d565c')
  }
  for (let i = 1; i < bow.length; i++)
    face(k, bow[i - 1], bow[i], (w) => {
      const front = i === 2,
        count = front ? 3 : 1,
        side = front ? 0.16 : 0.12
      const inner = w - side * 2,
        pitch = inner / count
      k.box(0, (slab + head) / 2, -0.17, w, head - slab, 0.03, glass)
      for (const s of both)
        k.box(s * (w / 2 - side / 2), (slab + head) / 2, -0.05, side, head - slab, 0.24, concrete)
      for (let j = 1; j < count; j++)
        k.box((j / count - 0.5) * inner, (slab + head) / 2, -0.05, 0.13, head - slab, 0.22, concrete)
      k.box(0, 5.3, -0.07, w, 0.12, 0.18, concrete)
      k.box(0, slab + 0.05, -0.06, w, 0.1, 0.22, concrete)
      if (front)
        for (let j = 0; j < count; j++) {
          const x = (j + 0.5 - count / 2) * pitch
          for (const s of both) k.box(x + s * (pitch / 2 - 0.1), 5.82, -0.14, 0.05, 0.9, 0.05, '#d6d8d5')
          for (const y of [5.4, 6.24]) k.box(x, y, -0.14, pitch - 0.16, 0.05, 0.05, '#d6d8d5')
        }
      // Weathered concrete parapet. The arms are not legible in the source.
      k.box(0, (head + parapet) / 2, -0.09, w + 0.05, parapet - head, 0.2, stained)
      k.box(0, head + 0.06, -0.05, w + 0.08, 0.12, 0.26, concrete)
      k.box(0, parapet + 0.02, -0.08, w + 0.12, 0.08, 0.32, 'metal:#4d565c')
      const panel = front ? 2.5 : w * 0.5
      for (const s of both) {
        k.box(0, 7.02 + s * 0.38, 0.02, panel, 0.045, 0.05, concrete)
        k.box((s * panel) / 2, 7.02, 0.02, 0.045, 0.76, 0.05, concrete)
      }
      if (front)
        for (const x of [-0.78, 0, 0.78]) {
          k.box(x, 7.12, 0.02, 0.48, 0.34, 0.05, 'stone:#8d877a')
          archHead(k, x, 0.48, 6.95, -0.2, 6.95, 0.045, 'stone:#8d877a', 0.04, undefined, 8)
          for (const s of both) k.box(x + s * 0.39, 7.02, 0.02, 0.03, 0.76, 0.05, concrete)
        }
    })
  // Recessed ground floor: brick beside the link, then a dark glazed screen.
  const z = -2.45
  k.at(0, 0, z, 0, () => {
    k.box(-0.77, (soffit + low) / 2, -0.1, 3.14, soffit - low, 0.2, 'brick:#96756a')
    k.box(3.55, 1.36, -0.1, 5.5, 2.72, 0.04, glass)
    for (let i = 0; i <= 4; i++) k.box(0.84 + i * 1.36, 1.36, -0.04, 0.07, 2.72, 0.09, frame)
    for (const y of [0.32, 2.1, 2.66]) k.box(3.55, y, -0.04, 5.5, 0.07, 0.08, frame)
    k.box(3.55, 0.1, 0.0, 5.5, 0.4, 0.12, 'brick:#96756a')
    for (const s of both) k.box(3.56 + s * 0.09, 1.2, 0.03, 0.03, 0.7, 0.04, '#b9bcb9')
    for (const [x, y] of [
      [1.35, 1.75],
      [3.0, 1.72],
      [4.15, 1.6],
    ])
      k.box(x, y, -0.065, 0.3, 0.42, 0.012, '#c9cbc4')
  })
  face(k, [6.3, 0.0], [6.3, -2.6], (w) => wall(k, flat(low, parapet, w), brick))
  face(k, [6.3, -2.6], [6.3, -0.4], (w) => wall(k, flat(low, soffit, w), 'brick:#96756a'))
}

function link(k: Kit, low: number) {
  const l = -2.3,
    r = 0,
    z = -1.47,
    c = (l + r) / 2,
    w = r - l
  k.at(c, 0, z, 0, () => {
    k.box(0, (slab + soffit) / 2 + 0.02, -0.45, w, slab - soffit + 0.04, 1.1, concrete)
    k.box(0, 5.62, -0.06, w, 0.32, 0.2, concrete)
    wall(k, flat(5.76, linkTop, w), brick)
    wall(
      k,
      [
        [slab, -w / 2 + 0.4, w / 2 - 0.4],
        [5.5, -w / 2 + 0.4, w / 2 - 0.4],
      ],
      brick
    )
    for (const s of both) {
      k.box(s * (w / 2 - 0.2), 4.3, -0.14, 0.42, 2.42, 0.04, glass)
      k.box(s * (w / 2 - 0.2), 4.3, -0.1, 0.03, 2.42, 0.05, frame)
      quad(
        k,
        s < 0 ? [-w / 2 + 0.4, slab, -0.14] : [w / 2 - 0.4, slab, 0],
        s < 0 ? [-w / 2 + 0.4, slab, 0] : [w / 2 - 0.4, slab, -0.14],
        s < 0 ? [-w / 2 + 0.4, 5.5, 0] : [w / 2 - 0.4, 5.5, -0.14],
        s < 0 ? [-w / 2 + 0.4, 5.5, -0.14] : [w / 2 - 0.4, 5.5, 0],
        brick
      )
    }
    k.box(0, linkTop + 0.03, -0.1, w + 0.04, 0.1, 0.3, 'metal:#4d565c')
  })
  roofPlane(k, [...rect(l, 0.8, -12.85, z, linkTop - 0.12)], roofing)
  // The panel under the slab closes the soffit against the Hall.
  roofPlane(k, rect(l, r, -2.6, z, soffit), 'stone:#8c877c')
  stack(k, -1.5, -6.2, [0.72, 0.72], linkTop - 0.2, 7.2, 9.1, [0.66, 0.66], [], brick)
}

const block = { east: 0.8, west: 14.97, north: -4.9, south: -12.88 }
function body(k: Kit, low: number) {
  const { east, west, north, south } = block
  // Flat roof behind the bay parapet and the lower strip by A staircase.
  roofPlane(k, rect(0, 6.3, north, -0.6, parapet - 0.35), roofing)
  roofPlane(k, rect(6.3, west, north, -2.6, parapet - 0.02), roofing)
  face(k, [0, -1.5], [0, -0.6], (w) => wall(k, flat(slab, parapet, w), brick))
  face(k, [0, north], [0, -1.5], (w) => wall(k, flat(linkTop - 0.2, parapet, w), brick))
  for (const [a, b] of [
    [
      [6.3, -2.7],
      [12.17, -2.49],
    ],
    [
      [12.17, -2.49],
      [12.17, -2.76],
    ],
    [
      [12.17, -2.76],
      [14.95, -2.77],
    ],
  ] as [Vec2, Vec2][])
    face(k, a, b, (w) => {
      wall(k, flat(low, parapet, w), brick)
      k.box(0, parapet + 0.02, -0.08, w + 0.04, 0.09, 0.26, 'metal:#4d565c')
    })
  // Set-back attic, dull blue-grey sheet between brick end walls.
  const opening: Hole = { x: 0, w: 2, sill: 8.05, head: 9.35, depth: 0.12, lining: '#3d464c' }
  face(k, [east, north], [west, north], (w) => {
    const shift = -w / 2 - east
    const holes = [3.3, 7.4, 11.2].map((x) => ({ ...opening, x: x + shift }))
    wall(k, flat(6.6, attic - 0.14, w), clad, holes)
    for (let x = -w / 2 + 0.6; x < w / 2; x += 0.62)
      if (!holes.some((o) => Math.abs(x - o.x) < o.w / 2 + 0.05))
        k.box(x, 8.35, 0.015, 0.03, 3.4, 0.03, 'metal:#525d65')
    for (const o of holes) {
      k.box(o.x, 8.7, -0.12, 2, 1.3, 0.02, 'glass:#87908f')
      for (const u of [-0.98, -0.32, 0.98]) k.box(o.x + u, 8.7, -0.08, 0.05, 1.3, 0.05, '#cfd3d1')
      for (const y of [8.08, 9.32]) k.box(o.x, y, -0.08, 2, 0.05, 0.05, '#cfd3d1')
    }
    k.box(0, attic - 0.06, 0.02, w + 0.1, 0.2, 0.24, 'metal:#8fa09f')
    k.box(-w / 2 + 0.16, 8.5, 0.06, 0.34, 3.4, 0.22, brick)
  })
  face(k, [east, south], [east, north], (w) => {
    wall(k, flat(linkTop - 0.2, attic, w), brick)
    k.box(0, attic, -0.08, w + 0.1, 0.1, 0.26, 'metal:#8fa09f')
  })
  // West and south sides, unseen. Regular dark strips, no invented detail.
  const plain = (a: Vec2, b: Vec2, top: number, rows: [number, number][], n: number, width: number) =>
    face(k, a, b, (w) => {
      const holes = rows.flatMap(([sill, head]) =>
        Array.from(
          { length: n },
          (_, i): Hole => ({ x: ((i + 0.5) / n - 0.5) * w, w: width, sill, head, depth: 0.12, lining: brick })
        )
      )
      wall(k, flat(low, top, w), brick, holes)
      for (const o of holes) {
        const y = (o.sill + o.head) / 2,
          h = o.head - o.sill
        k.box(o.x, y, -0.12, o.w, h, 0.02, glass)
        for (const u of [-0.5, 0, 0.5]) k.box(o.x + u * (o.w - 0.05), y, -0.08, 0.05, h, 0.05, '#c7cbc8')
        for (const s of both) k.box(o.x, y + (s * (h - 0.05)) / 2, -0.08, o.w, 0.05, 0.05, '#c7cbc8')
        k.box(o.x, o.sill - 0.04, 0.02, o.w + 0.08, 0.08, 0.14, concrete)
      }
      k.box(0, 2.95, 0.01, w, 0.3, 0.06, concrete)
      if (top > 8) k.box(0, 6.6, 0.01, w, 0.26, 0.06, concrete)
      k.box(0, top, -0.08, w + 0.1, 0.12, 0.28, 'metal:#8fa09f')
    })
  plain([14.95, -2.77], [14.97, north], parapet, [], 1, 1)
  plain(
    [14.97, north],
    [14.98, south],
    attic,
    [
      [0.9, 2.3],
      [4.1, 5.6],
      [7.7, 9.1],
    ],
    2,
    1.7
  )
  plain(
    [14.98, south],
    [east, south],
    attic,
    [
      [0.6, 2.4],
      [3.9, 5.9],
      [7.7, 9.1],
    ],
    4,
    2.3
  )
  plain([east, south], [-2.23, south], linkTop, [[3.9, 5.4]], 1, 1.4)
  roofPlane(k, rect(east, 14.97, south, north, attic - 0.04), roofing)
  for (let x = 1.6; x < 14.8; x += 1.1)
    k.box(x, attic - 0.01, (south + north) / 2, 0.05, 0.05, north - south - 0.3, 'matte:#41474a')
}

// Three half-barrel planters stood under the link in June 2009.
function tubs(k: Kit) {
  for (let i = 0; i < 3; i++) {
    const x = -1.95 + i * 0.86,
      z = -0.85
    k.cyl(x, 0.2, z, 0.34, 0.28, 0.42, 'matte:#4a3a2e', 14)
    for (const y of [0.09, 0.33]) k.cyl(x, y, z, 0.3 + y * 0.12, 0.3 + y * 0.1, 0.035, '#34312e', 14)
    k.cyl(x, 0.43, z, 0.3, 0.3, 0.02, '#2d251e', 14)
    k.cyl(x, 0.75, z, 0.02, 0.03, 0.7, 'matte:#4d4132', 6)
    k.at(x, 0, z, 0.3, () => {
      spray(k, 0, 0.55, 0.02, 0.26, i === 1 ? '#c98aa0' : undefined)
      spray(k, 0, 1.0, 0, 0.22)
      if (i !== 1) spray(k, 0, 1.3, 0, 0.14)
    })
  }
}

// The flagged corner of the court runs in under the slab.
function paving(k: Kit) {
  terrain(k, () => {
    for (const [l, r, near, far] of [
      [-2.4, 3.4, -2.45, 5],
      [3.4, 6.3, -2.45, 1.9],
    ])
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
  })
}

const model: BuildingDetail = {
  id: 'w112682554',
  name: 'Selwyn College Bar',
  partOf: 'w112682557',
  view: [-804.3, 354, -805, 362.3, 4.4],
  wall: brick,
  roof: lead,
  mass(k, site) {
    const low = footing(k, site)
    k.at(origin[0], 0, origin[1], axis, () => {
      courtBay(k, low)
      link(k, low)
      body(k, low)
      tubs(k)
      if (k.scope === 'district') paving(k)
    })
    return true
  },
}
export default model
