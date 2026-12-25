import type { Feature } from '../../geo'
import type { Kit } from '../kit'
import {
  along,
  black,
  both,
  chimney,
  depthAt,
  door,
  downpipe,
  flat,
  front,
  gabled,
  gutter,
  height,
  ivory,
  lead,
  leanTo,
  meet,
  paned,
  pitched,
  plain,
  plinth,
  rearRange,
  reveal,
  setback,
  sheet,
  shopWindow,
  soffit,
  stock,
  tiled,
  underJetty,
  type Front,
  type Hole,
  type P2,
  type Plane,
  type Section,
  type V3,
} from '../regional/castleEndTimber'
import { coryEast, coryLink } from '../regional/castleEndCory'
import type { BuildingDetail } from './types'

// The corner of Magdalene Street and Northampton Street. One surveyed outline
// holds No. 1 Northampton Street with 13 and 14 Magdalene Street, the east
// house and middle link of Cory House, 15 and 16 and 17 Magdalene Street.
// The party lines follow steps in the 2019 LiDAR surface and the proportions
// of the photographs, to about 0.7 m. They are not surveyed.
// https://www.british-history.ac.uk/rchme/cambs/pp319-358 (monuments 208 to 212)
// https://britishlistedbuildings.co.uk/101331873-1-northampton-street-see-details-for-further-address-information-cambridge-castle-ward
// https://britishlistedbuildings.co.uk/101126151-cory-house-cambridge-castle-ward
// https://britishlistedbuildings.co.uk/101347915-15-15a-15b-and-16-magdalene-street-cambridge-castle-ward
// https://britishlistedbuildings.co.uk/101126158-17-and-18-magdalene-street-cambridge-castle-ward
// https://www.geograph.org.uk/photo/818878 (14 May 2008, both fronts of the corner)
// https://www.geograph.org.uk/photo/5377273 (14 January 2017, gable and high roof)
// https://www.geograph.org.uk/photo/3969023 (15 March 2014, 13 to 16)
// https://www.geograph.org.uk/photo/4357728 (10 January 2015, 15 to 17)
// https://www.geograph.org.uk/photo/5540907 (16 July 2016, Northampton Street side)
const blue = '#6a93ae',
  lime = '#f1eee4',
  brickwork = 'paintedStock:#ece7da',
  tile = 'slate:#d3b69c',
  red = '#b0776a',
  redTile = 'slate:#d59e84',
  cream = '#e6dcc0'

// Upper line of the attic, first floor and ground floor of No. 1, measured
// outwards from the surveyed wall.
const attic = 0.28,
  shopLine = -0.28,
  jetty = 2.4,
  upper = 5,
  eaves = 6.45
const party = 20.4

// The two roofs of No. 1 meet above the corner. A steep range follows
// Magdalene Street and a lower one runs back along Northampton Street. Work
// in the frame of the long side, where t is the skewed line of the gable.
function cornerRoof(k: Kit, f: Front, t: P2) {
  const [tx, tz] = t,
    n: P2 = [-tz, tx] // outwards from Magdalene Street
  const north: Plane = [eaves + 0.46 * 0.996, 0, -0.996]
  const south: Plane = [8.9 + 0.97 * 2, 0, 0.97]
  const rise = 1.095,
    fall = 1.15
  // Distance behind the Magdalene Street wall is -(n · p).
  const east: Plane = [eaves + rise * 0.46, -rise * n[0], -rise * n[1]]
  const west: Plane = [10.35 + fall * 3.1, fall * n[0], fall * n[1]]
  const behind = (d: number): V3 => [n[0], n[1], -d]
  // Distance along the gable wall from the corner.
  const from = (s: number): V3 => [-tx, -tz, s]
  const s0 = 25.62 - party + 0.08
  const end = 9.05,
    verge = behind(-0.34)
  const at = (p: Plane, x: number, z: number): V3 => [x, height(p, x, z), z]
  const cross = (u: V3, v: V3): P2 => {
    const det = u[0] * v[1] - u[1] * v[0]
    return [(u[2] * v[1] - u[1] * v[2]) / det, (u[0] * v[2] - u[2] * v[0]) / det]
  }
  const z = (v: number): V3 => [0, 1, v],
    x = (v: number): V3 => [1, 0, v]
  const low = (9.85 - north[0]) / north[2] // foot of the small gablet
  const crest = -2
  const hipEast = meet(north, east, z(low)),
    hipWest = meet(north, west, z(low)),
    peak: V3 = (() => {
      const [px, pz] = cross(behind(3.1), z(low))
      return [px, 10.35, pz]
    })()
  const valley = meet(south, east, verge),
    fork = meet(south, east, z(crest)),
    joint = meet(south, west, z(crest)),
    apex = at(north, ...cross(verge, z(crest)))
  const rear = -4.8,
    gutterWest = meet(south, west, z(rear))
  const dip = (u: number, v: number) =>
    0.05 * Math.sin(1.3 * u + 0.4) * Math.min(1, Math.max(0, (0.4 - v) / 2.4)) ** 2
  tiled(
    k,
    [
      at(north, ...cross(verge, z(0.46))),
      at(north, end, 0.46),
      at(north, end, crest),
      joint,
      hipWest,
      hipEast,
      fork,
      apex,
    ],
    tile,
    { open: [0, 1], dip }
  )
  const eaveEnd = cross(behind(-0.46), z(valley[2] - 0.02))
  const south0 = cross(behind(-0.46), from(s0)),
    top0 = cross(behind(3.1), from(s0))
  tiled(
    k,
    [
      [south0[0], eaves, south0[1]],
      [eaveEnd[0], eaves, eaveEnd[1]],
      valley,
      fork,
      hipEast,
      peak,
      [top0[0], 10.35, top0[1]],
    ],
    tile,
    { open: [0, 6] }
  )
  const westEnd = at(west, ...cross(from(s0), behind((10.35 + fall * 3.1 - gutterWest[1]) / fall)))
  tiled(k, [peak, [top0[0], 10.35, top0[1]], westEnd, gutterWest, joint, hipWest], tile, { open: [1, 2] })
  tiled(k, [apex, fork, valley], tile, { open: [2] })
  tiled(k, [joint, at(south, end, crest), at(south, end, rear), gutterWest], tile, { open: [1, 2] })
  // Plastered gablet under the end of the high ridge.
  k.tri(hipEast, hipWest, peak, lime)
  k.rod(...peak, top0[0], 10.36, top0[1], 0.095, 'slate:#7d6253', 8)
  k.rod(...apex, ...fork, 0.09, 'slate:#7d6253', 8)
  k.rod(...joint, end, 8.9, crest, 0.09, 'slate:#7d6253', 8)
  k.rod(...fork, ...hipEast, 0.08, 'slate:#7d6253', 8)
  k.rod(...hipWest, ...joint, 0.08, 'slate:#7d6253', 8)
  // The dressed lead joint runs from the gablet to the eaves.
  const foot: V3 = at(north, 3.15, 0.38)
  const lift = (p: V3, u: number): V3 => [p[0] + u, p[1] + 0.025, p[2] + 0.02]
  k.tri(lift(hipWest, -0.06), lift(foot, -0.06), lift(foot, 0.07), '#8d9398')
  k.tri(lift(hipWest, -0.06), lift(foot, 0.07), lift(hipWest, 0.07), '#8d9398')

  // End wall over the lower mansard of 13 and 14, and the west gable.
  const wallAt = (s: number, d: number) => cross(from(s), behind(d))
  along(k, wallAt(25.62 - party, 6.55), wallAt(25.62 - party, -attic), (w) => {
    const u = (d: number) => w - (d + attic)
    sheet(
      k,
      [
        [0, upper - 1],
        [u(0.03), upper - 1],
        [u(0.03), upper],
        [w, upper],
        [w, eaves + rise * (0.46 - attic) - 0.03],
        [u(3.1), 10.32],
        [0, 10.32 - fall * (6.55 - 3.1)],
      ],
      0,
      lime
    )
  })
  along(k, [9, attic], [9, -4.67], (w) => {
    const u = (v: number) => attic - v
    sheet(
      k,
      [
        [0, upper - 0.2],
        [u(0), upper - 0.2],
        [u(0), f.base],
        [w, f.base],
        [w, height(south, 0, -4.67) - 0.03],
        [u(crest), 8.87],
        [0, height(north, 0, attic) - 0.03],
      ],
      0,
      lime
    )
  })
  // Rear walls of both ranges, closed down to the college yard.
  const corner = cross(behind(6.55), z(-4.67))
  along(k, [9, -4.67], corner, (w) => plain(k, 0, w, f.base, height(south, 0, -4.67), 0, lime))
  along(k, corner, wallAt(11.1, 6.55), (w) => plain(k, 0, w, f.base, 4.65, 0, lime))
  along(k, corner, wallAt(25.62 - party, 6.55), (w) => plain(k, 0, w, 4.6, 6.4, 0, lime))
  const section: Section = [
    [0.46, eaves],
    [crest, 8.9],
    [rear, height(south, 0, rear)],
  ]
  gabled(k, section, {
    x: 1.62,
    w: 1.16,
    sill: 6.62,
    head: 7.42,
    rise: 0.56,
    cheek: lime,
    tint: tile,
    paint: (v) =>
      paned(k, 1.62, 6.6, 1.1, 0.82, { z: v, lights: 3, cols: 1, rows: 2, frame: blue, stile: blue }),
  })
  // The wide right-hand dormer has its little gable at one end only.
  gabled(k, section, {
    x: 7.2,
    w: 2.16,
    sill: 6.66,
    head: 7.46,
    rise: 0.6,
    span: [6.12, 7.12],
    cheek: lime,
    tint: tile,
    paint: (v) => paned(k, 7.2, 6.64, 2.08, 0.84, { z: v, lights: 4, cols: 2, rows: 3, frame: blue, f: 0.06 }),
  })
  const v = depthAt(section, 6.66),
    back = depthAt(section, 7.6)
  k.box(7.72, 7.55, (v + 0.12 + back) / 2, 1.3, 0.06, v + 0.12 - back, lead, 0.12)
}

// Long side to Northampton Street.
function longSide(k: Kit, f: Front, turn: (u: number, out: number) => P2) {
  const { grade, base } = f
  const windows: [number, number, number, number, Parameters<typeof paned>[5]][] = [
    [1.48, 3.52, 1.16, 1.42, { lights: 3, cols: 1, rows: 3, frame: blue, bar: blue, drape: 'sides' }],
    [3.8, 3.54, 0.92, 1.36, { cols: 4, rows: 4, sash: true, frame: blue }],
    [5.65, 3.5, 0.86, 1.42, { lights: 2, cols: 1, rows: 3, frame: blue, bar: blue }],
    [7.12, 3.5, 0.98, 1.42, { lights: 2, cols: 1, rows: 3, frame: blue, bar: blue, drape: 'sides' }],
  ]
  plain(k, 0, 9, jetty + 0.2, upper + 0.02, 0, lime)
  for (const [x, y, w, h, o] of windows) paned(k, x, y, w, h, { ...o, f: 0.08 })
  // A little iron guard stands across the foot of the sash.
  for (const y of [3.68, 3.86]) k.box(3.8, y, 0.17, 1.02, 0.02, 0.02, black)
  for (let i = 0; i < 8; i++) k.box(3.33 + i * 0.134, 3.75, 0.17, 0.014, 0.24, 0.014, black)
  for (const s of both) k.box(3.8 + s * 0.5, 3.7, 0.09, 0.02, 0.02, 0.17, black)

  // Attic storey over the second jetty.
  const edge = turn(25.62, attic)
  plain(k, edge[0], 9, upper, eaves - 0.02, attic, lime)
  paned(k, 4.44, 5.66, 0.72, 0.74, { z: attic, lights: 2, cols: 1, rows: 1, frame: blue, sill: false })
  paned(k, 5.1, 5.64, 0.36, 0.78, { z: attic, cols: 1, rows: 1, frame: blue, sill: false })

  // Ground floor. Painted boards beside the shop, then limewashed brick.
  const z = shopLine,
    start = 1.12,
    split = 6.42
  const shop: Hole = { x: 1.86, y: 0.42, w: 0.86, h: 1.78 }
  plain(k, start, split, base, jetty, z, blue, [shop])
  plain(k, split, 9, base, jetty, z, brickwork)
  for (let y = 0.3; y < jetty; y += 0.21) {
    k.box((2.5 + split) / 2, y, z + 0.002, split - 2.5, 0.012, 0.012, '#56809b')
  }
  shopWindow(k, shop, z, 3, 5, blue, ivory, 'pots', 2)
  paned(k, 3.62, 1.1, 0.98, 1.08, { z, cols: 3, rows: 3, frame: blue, drape: 'net' })
  paned(k, 4.78, 1.62, 0.5, 0.56, { z, cols: 2, rows: 2, frame: blue })
  for (const [x, w] of [
    [2.72, 0.76],
    [4.72, 1.1],
  ])
    k.box(x, 1.02, z + 0.02, w, 0.16, 0.03, '#5b4a40')
  door(k, 5.88, grade(5.88, z), 0.8, 2.06, blue, { z, kind: 'plank', knob: -1 })
  paned(k, 7.55, 0.94, 1.4, 1.26, { z, lights: 2, cols: 3, rows: 4, frame: blue, drape: 'net' })
  plinth(k, f, split, 9, z, 0.16)
  k.box(start - 0.05, (base + jetty) / 2, z - 0.05, 0.16, jetty - base, 0.16, '#dcd9cf')
  soffit(k, [[0, 0], [9, 0], [9, z - 0.02], turn(24.3, z), turn(25.62, 0)], jetty + 0.01, '#d6d2c6')
  soffit(k, [edge, [9, attic], [9, -0.02], [-0.02, -0.02]], upper + 0.01, '#c9c6bc')
  underJetty(k, f, [
    [start, 0],
    [9, 0],
    [9, z],
    [start, z],
  ])
}

// The gable end and mansard to Magdalene Street.
function gableSide(k: Kit, f: Front) {
  const { w, base, grade } = f,
    z = shopLine
  // The first floor is one wall under both roofs.
  plain(k, 14.5, w, jetty + 0.2, upper + 0.02, 0, lime)
  paned(k, 17.65, 3.28, 1.42, 1.46, { cols: 4, rows: 4, sash: true, frame: blue, f: 0.1, drape: 0.3 })
  paned(k, 23.24, 3.56, 1.76, 1.36, { lights: 3, cols: 2, rows: 3, frame: blue, bar: '#7aa0b8', f: 0.09 })
  const windows: Hole[] = [
    { x: 17.72, y: 0.62, w: 2.12, h: 1.62 },
    { x: 22.5, y: 0.56, w: 1.6, h: 1.7 },
  ]
  const last = 24.26
  plain(k, 14.5, last, base, jetty, z, lime, windows)
  shopWindow(k, windows[0], z, 4, 4, blue, ivory, 'pictures', 1)
  shopWindow(k, windows[1], z, 3, 4, blue, ivory, 'pots', 3)
  // Blue pilasters and a panelled stall riser under the gable shop only.
  for (const x of [16.45, 18.98, 21.5, 23.5])
    k.box(x, 1.12 + base / 2, z + 0.035, 0.16, 2.32 - base, 0.09, blue)
  k.box(22.5, 0.2, z + 0.02, 1.9, 0.46, 0.05, blue)
  k.box(22.5, 0.2, z + 0.05, 1.5, 0.26, 0.02, '#7aa1ba')
  door(k, 15.2, grade(15.2, z), 0.86, 1.98, blue, { z, kind: 'panel', knob: 1 })
  door(k, 20.24, grade(20.24, z), 0.88, 2.1, blue, { z, kind: 'glazed', knob: -1 })
  for (const x of [14.6, 15.85, 19.62, 20.9, 24.15])
    k.box(x, 1.12 + base / 2, z + 0.03, 0.13, 2.32 - base, 0.07, '#dcd9cf')
  underJetty(k, f, [
    [14.5, 0],
    [last, 0],
    [last, z],
    [14.5, z],
  ])
  soffit(
    k,
    [
      [14.5, 0],
      [last + 0.3, 0],
      [last + 0.3, z - 0.02],
      [14.5, z - 0.02],
    ],
    jetty + 0.01,
    '#d6d2c6'
  )
  // The attic hangs over again under the gable.
  const mansard: Section = [
    [0.17, 4.76],
    [-0.8, 6.95],
    [-3, 9.05],
    [-5.4, 7.3],
    [-6.6, 4.7],
  ]
  pitched(k, mansard, {
    x0: 14.5,
    x1: party,
    tint: tile,
    sag: 0.05,
    left: { tint: lime, base: 2 },
    flash: '#a9aba6',
  })
  gutter(k, 14.5, party, 4.72, 0.2)
  downpipe(k, 14.56, 4.7, base, 0.02, 0.2)
  flat(k, mansard, {
    x: 17.66,
    w: 1.42,
    sill: 5.72,
    head: 7.04,
    cheek: lime,
    tint: tile,
    cover: lead,
    fall: 0.12,
    paint: (v) => paned(k, 17.66, 5.7, 1.36, 1.34, { z: v, lights: 2, cols: 2, rows: 4, frame: blue }),
  })
  chimney(k, { x: 20.98, z: -4.15, w: 1.12, d: 0.95, foot: 7, top: 12.25, pots: [3, 2] })
  leanTo(
    k,
    [
      [15.62, -6.5],
      [22.9, -6.5],
      [22.62, -8.57],
      [15.62, -8.48],
    ],
    4.5,
    3,
    base,
    stock,
    tile
  )
}

// 15 and 16 Magdalene Street, one jettied range under three gabled dormers.
function fifteen(k: Kit, f: Front) {
  const { base, grade } = f,
    x0 = 0,
    x1 = 14.5,
    z = -0.35,
    jetty = 2.65,
    eaves = 5
  plain(k, x0, x1, jetty + 0.18, eaves, 0, cream)
  const roof: Section = [
    [0.22, eaves - 0.12],
    [-2.6, 8.4],
    [-5.4, 4.9],
  ]
  pitched(k, roof, { x0, x1, tint: redTile, sag: 0.09, ridge: 'slate:#8a5847' })
  gutter(k, x0 + 0.02, x1, eaves - 0.17, 0.26)
  downpipe(k, 9.55, eaves - 0.2, base, 0.02, 0.26)
  for (const [x, w] of [
    [2.8, 1.46],
    [7.8, 1.12],
    [10.55, 1.0],
    [13, 1.02],
  ]) {
    paned(k, x, 3.08, w, 1.48, {
      cols: w > 1.3 ? 3 : 2,
      rows: 4,
      sash: true,
      frame: red,
      f: 0.09,
      drape: 'sides',
    })
    if (w > 1.3) continue
    // Window boxes, planted in both the 2008 and the 2015 view.
    k.box(x, 3.06, 0.22, w + 0.1, 0.2, 0.22, '#2b2724')
    for (let i = 0; i < 6; i++)
      k.ball(
        x + (w / 6) * (i - 2.5),
        3.2 + 0.03 * (i % 2),
        0.23,
        0.12,
        0.11 + 0.03 * (i % 3),
        0.12,
        i % 2 ? '#3f5136' : '#52633f'
      )
  }
  for (const x of [2.35, 7.35, 12.4])
    gabled(k, roof, {
      x,
      w: 1.34,
      sill: 5.5,
      head: 6.46,
      rise: 0.82,
      cheek: cream,
      tint: redTile,
      paint: (v) =>
        paned(k, x, 5.48, 1.28, 0.98, { z: v, lights: 2, cols: 2, rows: 2, frame: red, drape: 'net' }),
    })
  chimney(k, { x: 10, z: -3.4, w: 1.4, d: 0.95, foot: 6.6, top: 10.5, pots: [3, 1] })

  // Two shopfronts behind painted posts, with their doors side by side.
  const cases: Hole[] = [
    { x: 1.08, y: 0.42, w: 1.7, h: 1.92 },
    { x: 4.2, y: 0.5, w: 1.1, h: 1.78 },
    { x: 5.72, y: 0.5, w: 1.02, h: 1.78 },
    { x: 7.82, y: 0.5, w: 2.24, h: 1.78 },
    { x: 13.12, y: 0.62, w: 1.62, h: 1.66 },
  ]
  plain(k, x0, x1, base, jetty, z, 'paintedStock:#e3d6b4', cases)
  cases.forEach((c, i) =>
    shopWindow(k, c, z, i === 3 ? 3 : i === 0 ? 2 : 1, 1, red, i === 4 ? red : ivory, i ? 'tables' : 'pots', i)
  )
  for (const c of cases.slice(1, 4)) k.box(c.x, c.y + c.h - 0.24, z - 0.02, c.w, 0.04, 0.05, ivory)
  door(k, 2.62, grade(2.62, z), 0.86, 2.24, red, { z, kind: 'glazed', set: 0 })
  door(k, 10.02, grade(10.02, z), 0.84, 2.24, red, { z, kind: 'half', knob: -1 })
  door(k, 11.52, grade(11.52, z), 0.84, 2.24, red, { z, kind: 'half' })
  for (const x of [3.42, 4.96, 6.44, 9.12, 10.75, 12.2, 14.32]) {
    const foot = grade(x, z)
    k.box(x, (foot + jetty) / 2, z + 0.05, 0.2, jetty - foot, 0.12, red)
    k.box(x, foot + 0.22, z + 0.07, 0.24, 0.44, 0.13, red)
    // A short curved bracket carries the jetty over each post.
    k.box(x, jetty - 0.05, z + 0.19, 0.11, 0.1, 0.3, red)
    k.box(x, jetty - 0.17, z + 0.15, 0.09, 0.26, 0.07, red, 0.75)
  }
  for (const x of [3.42, 6.44, 9.12, 10.75]) {
    k.box(x, 2.02, z + 0.2, 0.12, 0.2, 0.12, 'light:#ffd391')
    k.box(x, 2.15, z + 0.17, 0.17, 0.05, 0.2, black)
    k.box(x, 1.9, z + 0.17, 0.14, 0.03, 0.18, black)
  }
  k.box((x0 + x1) / 2, jetty + 0.09, 0.015, x1 - x0, 0.22, 0.07, '#dedbd1')
  k.box((x0 + x1) / 2, jetty + 0.21, 0.03, x1 - x0, 0.035, 0.12, '#c9c5b9')
  soffit(
    k,
    [
      [x0, 0],
      [x1, 0],
      [x1, z - 0.02],
      [x0, z - 0.02],
    ],
    jetty + 0.01,
    '#b9ab8c'
  )
  plinth(
    k,
    f,
    x0,
    x1,
    z,
    0.2,
    [
      [2.1, 3.1],
      [9.5, 10.5],
      [11, 12.05],
    ],
    '#5e3a31'
  )
  underJetty(k, f, [
    [x0, 0],
    [x1, 0],
    [x1, z],
    [x0, z],
  ])
  // Rear wall, two low kitchens and the long wing toward the college.
  along(k, [x1, -5.25], [x0, -5.25], (w) => plain(k, 0, w, base, 5.05, 0, cream))
  leanTo(
    k,
    [
      [0.3, -5.2],
      [9.7, -5.2],
      [9.9, -9],
      [0.3, -9.1],
    ],
    4.3,
    3,
    base,
    stock,
    tile
  )
  rearRange(k, {
    corners: [
      [9.72, -5.3],
      [12.36, -5.3],
      [13.79, -16.39],
      [11.22, -16.7],
    ],
    eave: 3.9,
    ridge: 5.75,
    foot: base,
    wall: stock,
    tint: tile,
    across: true,
    skip: [0],
    face: (side, w) => {
      if (side === 1) for (const t of [0.35, 0.72]) paned(k, w * t, 1.2, 1, 1.25, { cols: 3, rows: 2 })
      if (side === 2) paned(k, w / 2, 2.3, 0.9, 1.1, { lights: 2, cols: 1, rows: 3 })
    },
  })
  // Garden wall across the open yard, with a tiled coping.
  along(k, [10.62, -14.41], [1.84, -14.45], (w) => {
    k.box(w / 2, (2.1 + base) / 2, -0.115, w, 2.1 - base, 0.23, stock)
    k.box(w / 2, 2.13, -0.115, w, 0.07, 0.34, 'stock:#cbbc9c')
  })
  k.box(6.2, base + 0.12 + 0.16, -11.75, 9.2, 0.04, 5.4, 'flags:#a79f91')
}

// 17 Magdalene Street, three storeys of painted brick behind a parapet.
function seventeen(k: Kit, f: Front) {
  const { w, base, grade } = f,
    top = 11.1,
    paint = 'paintedStock:#a3c8da',
    trim = '#46585c'
  const holes: Hole[] = []
  for (const x of [2.05, 5.4]) holes.push({ x, y: 4.35, w: 1.12, h: 2 }, { x, y: 7.7, w: 1.12, h: 1.72 })
  const shop: Hole = { x: 4.6, y: 0.72, w: 4.6, h: 1.95 }
  plain(k, 0, w, 3.1, top, 0, paint, holes)
  for (const o of holes) {
    reveal(k, o, 0, 0.11, '#93b6c7')
    paned(k, o.x, o.y, o.w, o.h, {
      cols: 2,
      rows: 2,
      sash: true,
      set: 0.1,
      frame: '#e4e6e2',
      sill: false,
      f: 0.05,
      drape: o.y > 6 ? 0.35 : 'sides',
    })
    k.box(o.x, o.y - 0.05, 0.05, o.w + 0.2, 0.1, 0.18, '#8fb3c6')
  }
  k.box(w / 2, 10.12, 0.02, w, 0.07, 0.07, '#8fb3c6')
  k.box(w / 2, top + 0.03, -0.1, w + 0.04, 0.09, 0.34, 'stone:#9a968a')
  // Shopfront with a deep raked fascia. No occupier is verified for 2026.
  plain(k, 0, w, base, 3.12, -0.02, trim, [shop, { x: 1.2, y: base, w: 1.1, h: 2.5 - base }])
  shopWindow(k, shop, -0.02, 2, 1, trim, '#d9d8d0', 'tables', 5)
  const foot = grade(1.2, -0.7)
  plain(k, 0.6, 1.8, base, 2.6, -0.8, trim)
  door(k, 1.2, foot, 0.86, 2.2, '#394a4d', { z: -0.79, kind: 'glazed' })
  for (const s of both) k.box(1.2 + s * 0.57, (base + 2.5) / 2, -0.42, 0.05, 2.5 - base, 0.8, trim)
  k.box(1.2, 2.52, -0.42, 1.12, 0.05, 0.8, trim)
  underJetty(k, f, [
    [0.65, 0],
    [1.75, 0],
    [1.75, -0.8],
    [0.65, -0.8],
  ])
  for (const x of [0.13, w - 0.13]) k.box(x, (base + 3) / 2, 0.05, 0.24, 3 - base, 0.12, trim)
  k.box(w / 2, 2.98, 0.1, w, 0.36, 0.2, '#7d8a8a', -0.22)
  k.box(w / 2, 3.2, 0.13, w + 0.04, 0.08, 0.34, trim)
  downpipe(k, w - 0.12, 10, base, 0.02)
  // Tall flank over 15 and 16, the slated roof behind and a rear wing.
  const roof: Section = [
    [-0.3, top - 0.6],
    [-3.4, 12.05],
    [-6.4, 10.2],
  ]
  along(k, [w, 0], [w, -6.3], (v) =>
    sheet(
      k,
      [
        [0, base],
        [v, base],
        [v, 10.2],
        [3.4, 12],
        [0.35, top + 0.02],
        [0, top + 0.02],
      ],
      0,
      stock
    )
  )
  along(k, [0, -6.3], [0, 0], (v) =>
    sheet(
      k,
      [
        [0, base],
        [v, base],
        [v, top + 0.02],
        [v - 0.35, top + 0.02],
        [v - 3.4, 12],
        [0, 10.2],
      ],
      0,
      stock
    )
  )
  along(k, [w, -6.3], [0, -6.3], (v) => {
    plain(k, 0, v, base, 10.2, 0, stock)
    for (const y of [1, 4.4, 7.6]) paned(k, v - 1.7, y, 1.1, 1.7, { cols: 3, rows: 4, sash: true })
  })
  along(k, [w, -0.24], [0, -0.24], (v) => plain(k, 0, v, 10.2, top, 0, stock))
  pitched(k, roof, { x0: 0, x1: w, tint: 'slate:#b9c0c6', ridge: 'slate:#6d7378' })
  chimney(k, { x: w - 0.45, z: -2.3, w: 0.72, d: 1.9, foot: 9, top: 13.5, tint: 'stock:#d8c9a8', pots: [1, 4] })
  chimney(k, { x: 0.35, z: -1.5, w: 0.7, d: 1.1, foot: 9, top: 12.9, tint: 'stock:#d8c9a8', pots: [1, 2] })
}
function seventeenRear(k: Kit, f: Front) {
  rearRange(k, {
    corners: [
      [-4.05, -5.8],
      [0.35, -5.8],
      [1.05, -12.9],
      [-3.9, -12.9],
    ],
    eave: 9.6,
    ridge: 10.95,
    foot: f.base,
    wall: stock,
    tint: 'slate:#b9c0c6',
    across: true,
    skip: [0],
    face: (side, w) => {
      if (side === 0 || side === 2) return
      for (const t of [0.3, 0.7])
        for (const y of side === 1 ? [5.2, 7.9] : [1.4, 4.7, 7.7])
          paned(k, w * t, y, 0.95, 1.45, { cols: 3, rows: 4, sash: true })
    },
  })
  rearRange(k, {
    corners: [
      [-3.9, -12.8],
      [1.4, -12.8],
      [1.86, -17.28],
      [-2.26, -17.52],
    ],
    eave: 3.3,
    ridge: 5.2,
    foot: f.base,
    wall: stock,
    tint: 'slate:#b9c0c6',
    across: true,
    skip: [0],
    face: (side, w) => {
      if (side === 2)
        for (const t of [0.3, 0.7]) paned(k, w * t, 1.1, 0.9, 1.3, { cols: 3, rows: 4, sash: true })
    },
  })
  leanTo(
    k,
    [
      [-3.98, -11.05],
      [-3.98, -14.6],
      [-5.37, -14.13],
      [-5.37, -11.02],
    ],
    3.4,
    2.5,
    f.base,
    stock,
    'slate:#b9c0c6'
  )
}

const model: BuildingDetail = {
  id: 'w137983089',
  name: '1 Northampton Street',
  aliases: ['13 and 14 Magdalene Street', '15 and 16 Magdalene Street', '17 Magdalene Street'],
  view: [-160, -757, -169.9, -742.5, 4.6],
  mass(k: Kit, site: Feature) {
    front(k, site, 25, 0.75, (f) => {
      const a = f.local(site.points[24]),
        l = Math.hypot(...a),
        t: P2 = [-a[0] / l, -a[1] / l],
        n: P2 = [-t[1], t[0]]
      // A point on the Magdalene Street side, at u metres from its south end.
      const turn = (u: number, out: number): P2 => {
        // Where the two offset lines cross, for the corner itself.
        if (u >= 25.6) return [(out - out * n[1]) / n[0], out]
        return [a[0] + t[0] * u + n[0] * out, a[1] + t[1] * u + n[1] * out]
      }
      longSide(k, f, turn)
      cornerRoof(k, f, t)
      // Double doors across the cut corner of the ground floor.
      const left = turn(24.26, shopLine),
        right: P2 = [1.1, shopLine]
      along(k, left, right, (w) => {
        const mid = f.grade((left[0] + right[0]) / 2, (left[1] + right[1]) / 2)
        plain(k, 0, w, f.base, jetty, 0, blue)
        // A worn stone threshold takes up the fall of the pavement.
        k.box(w / 2, (f.base + mid) / 2, 0.09, w - 0.16, mid - f.base + 0.03, 0.22, 'stone:#a49d90')
        for (const s of both)
          door(k, w / 2 + s * 0.335, mid, 0.6, 2.14, blue, { kind: 'half', frame: '#5b849f', knob: -s })
        for (const x of [0.06, w - 0.06])
          k.box(x, (f.base + jetty) / 2, 0.05, 0.13, jetty - f.base, 0.13, '#dcd9cf')
      })
      if (k.scope === 'district') {
        const lift = (p: P2): V3 => [p[0], f.grade(...p) - 0.034, p[1]]
        const [p, q, r] = [turn(24.26, 0), turn(25.62, 0), [1.1, 0] as P2]
        const paving = 'flags:#bdb5a8'
        for (const [u, v, x] of [
          [p, q, left],
          [q, right, left],
          [q, r, right],
        ])
          k.tri(lift(u), lift(v), lift(x), paving)
      }
      // Gable wall, white fascia and blue bressumer turning the corner.
      const e = turn(25.62, attic),
        g = turn(party - 0.08, attic)
      along(k, g, e, (w) => {
        const crest = w - (attic + 2) / t[1],
          heel = w - (attic + 4.56) / t[1]
        sheet(
          k,
          [
            [0, upper],
            [w, upper],
            [w, eaves + 0.15],
            [crest, 8.86],
            [heel, eaves + 0.12],
            [0, eaves + 0.12],
          ],
          0,
          lime
        )
        paned(k, w - 2.32, 6.5, 1.66, 1.14, { lights: 3, cols: 2, rows: 2, frame: blue, f: 0.08 })
        k.box(w / 2 + 0.01, upper + 0.11, 0.02, w + 0.05, 0.23, 0.09, blue)
        k.box(w - 2.32, 7.69, 0.08, 1.86, 0.05, 0.2, blue)
        gutter(k, 0, 0.95, eaves - 0.05, 0.2)
        k.rod(0.04, eaves - 0.08, 0.2, 0.04, eaves - 0.4, 0.04, 0.034, black, 7)
        k.rod(0.04, eaves - 0.4, 0.04, 0.04, upper - 0.2, 0.04, 0.034, black, 7)
      })
      k.box((e[0] + 9) / 2, upper + 0.11, attic + 0.02, 9 - e[0] + 0.06, 0.23, 0.09, blue)
      const south = turn(14.5, 0)
      along(k, south, turn(25.62, 0), (w) => {
        k.box(w / 2, jetty + 0.11, 0.02, w + 0.05, 0.23, 0.09, '#e4e0d4')
        k.box(w / 2, jetty + 0.24, 0.035, w + 0.07, 0.035, 0.12, '#cfcabd')
        k.sign(w - 0.86, 3.4, 0.03, 1.36, 0.17, 'MAGDALENE STREET', '#e9e6dc', '#23262a', 0, {
          height: 0.66,
          border: true,
        })
        soffit(
          k,
          [
            [party - 14.5, attic],
            [w + 0.2, attic],
            [w, -0.02],
            [party - 14.5, -0.02],
          ],
          upper + 0.01,
          '#c9c6bc'
        )
      })
      k.box(4.5, jetty + 0.11, 0.02, 9.02, 0.23, 0.09, '#e4e0d4')
      k.box(4.5, jetty + 0.24, 0.035, 9.02, 0.035, 0.12, '#cfcabd')
      k.sign(0.92, 3.36, 0.03, 1.5, 0.17, 'NORTHAMPTON STREET', '#e9e6dc', '#23262a', 0, {
        height: 0.66,
        border: true,
      })
      // Bracket under the dragon beam at the corner.
      k.box(0.02, upper - 0.27, 0.05, 0.12, 0.5, 0.16, '#2b2a29')
      gutter(k, e[0], 9, eaves - 0.05, 0.49)
      downpipe(k, 9.02, eaves - 0.08, f.base, 0.03, 0.49)
      setback(k, f, ['w3792618'], 0, f.w)
      coryEast(f)
      coryLink(f)
    })
    front(k, site, 24, 0.75, (f) => gableSide(k, f))
    front(k, site, 24, 0.3, (f) => {
      fifteen(k, f)
      setback(k, f, ['w3992970', 'w1447831383'], 0, f.w + 0.6)
      seventeenRear(k, f)
    })
    front(k, site, 23, -0.1, (f) => {
      seventeen(k, f)
      setback(k, f, ['w3992970', 'w1447831383'], 0, f.w)
    })
    return true
  },
}
export default model
