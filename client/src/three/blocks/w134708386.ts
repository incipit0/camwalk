import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  apron,
  arch,
  band,
  black,
  cut,
  deepRed,
  downpipe,
  face,
  frontage,
  hedge,
  onWall,
  pane,
  plane,
  rake,
  red,
  reveal,
  ring,
  slate,
  teeth,
  white,
  type Hole,
} from '../regional/tenisonMasonry'
import type { BuildingDetail } from './types'

// Bolton’s Warehouse, 23 Tenison Road, built for George Bolton between 1904
// and 1906. The front follows the 2020 photographs, including the timber
// doors, railed opening, wall crane and faded name board. Allan Brigham's
// 1995 views show the south side before the hedge grew up.
// https://capturingcambridge.org/petersfield/tenison-road/tenison-road-boltons-warehouse/
// https://capturingcambridge.org/wp-content/uploads/2016/02/George-Boltons-Warehouse.-Carriers-Warehousemen-Brickmakers.pdf
//
// Openings are scaled from oblique photographs. Roof heights follow the 2022
// surface. The back wall, the shutter behind the hedge and the gap in the
// hedge are estimates.
const gault = 'stock:#fffae0',
  timber = '#a3754c',
  iron = '#7a3436',
  lead = 'metal:#84857f'
const w = 10.77,
  half = w / 2,
  depth = 16.34
const eaves = 9.1,
  ridge = 11.9
const both = [-1, 1]
const courses = [0.52, 1.78, 3.26, 4.86, 6.26, 7.76]

/** Cast-iron window: small panes, a pivoting light and two arcs under a round head. */
function ironWindow(k: Kit, o: Hole, z: number) {
  const { x, w, sill, head, rise = 0 } = o
  const outline = ring(o),
    spring = head - rise,
    bar = 0.022,
    out = z + 0.02
  face(k, outline, z, pane)
  const round = rise > 0.5
  band(
    k,
    ring({ ...o, w: w - 0.07, head: head - 0.035, rise: rise * (round ? 0.948 : 0.95) }),
    outline,
    out + 0.012,
    white,
    2,
    outline.length - 1
  )
  for (const s of both)
    k.box(x + s * (w / 2 - 0.018), (sill + spring) / 2, out, 0.036, spring - sill, 0.03, white)
  k.box(x, sill + 0.02, out, w, 0.04, 0.03, white)
  const top = (u: number) => {
    const r = (w * w) / 8 / rise + rise / 2
    return head - r + Math.sqrt(Math.max(0, r * r - u * u))
  }
  for (let i = -2; i <= 2; i++) {
    const u = (i * w) / 6,
      h = (round ? spring : top(u)) - sill
    k.box(x + u, sill + h / 2, out, bar, h, 0.026, white)
  }
  const rows = Math.round((spring - sill) / 0.25)
  for (let i = 1; i <= rows; i++)
    k.box(x, sill + ((spring - sill) * i) / rows, out, w - 0.05, bar, 0.026, white)
  if (round) {
    const r = w / 2
    // Two arcs and seven spokes. The hub meets the spring line.
    for (const q of [0.3, 0.66]) {
      const arc = (i: number): Vec2 => [
        x + q * r * Math.cos((i * Math.PI) / 12),
        spring + q * r * Math.sin((i * Math.PI) / 12),
      ]
      for (let i = 0; i < 12; i++) rake(k, arc(i), arc(i + 1), out, bar, 0.026, white, 0, 0.004)
    }
    for (let i = 1; i < 8; i++) {
      const t = (i * Math.PI) / 8,
        c = Math.cos(t),
        s = Math.sin(t)
      rake(
        k,
        [x + 0.3 * r * c, spring + 0.3 * r * s],
        [x + r * c * 0.97, spring + r * s * 0.97],
        out,
        bar,
        0.026,
        white
      )
    }
    // The opening light spans the four middle panes of the second and third rows.
    const pitch = (spring - sill) / rows,
      y = spring - 2 * pitch,
      span = (w * 2) / 3
    for (const s of both) {
      k.box(x + (s * span) / 2, y, out + 0.022, 0.055, 2 * pitch + 0.055, 0.05, white)
      k.box(x, y + s * pitch, out + 0.022, span, 0.055, 0.05, white)
    }
  }
}

function light(k: Kit, o: Hole, brick = red, reach = 0.4) {
  reveal(k, ring(o), 0, -0.2, gault)
  ironWindow(k, o, -0.19)
  arch(k, o, reach, brick, 0.018)
  k.box(o.x, o.sill - 0.05, 0.045, o.w + 0.26, 0.11, 0.3, 'stone:#b3aca0')
}

/** Red string courses which stop at the openings and spring into their arches. */
function strings(k: Kit, l: number, r: number, holes: Hole[], levels: number[]) {
  for (const y of levels) {
    let from = l
    const gaps = holes
      .map((o): [number, number] | undefined => {
        const spring = o.head - (o.rise ?? 0)
        if (y > spring - 0.12 && y < spring + 0.12) return [o.x - o.w / 2 - 0.39, o.x + o.w / 2 + 0.39]
        if (y > o.sill - 0.02 && y < o.head) return [o.x - o.w / 2, o.x + o.w / 2]
      })
      .filter((g) => !!g)
      .sort((a, b) => a[0] - b[0])
    for (const [a, b] of [...gaps, [r, r]]) {
      if (a > from + 0.02) k.box((from + a) / 2, y, 0.002, a - from, 0.15, 0.028, red)
      from = b
    }
  }
}

const upper: Hole[] = both.map((s) => ({ x: s * 3.3, w: 1.36, sill: 6.4, head: 8.52, rise: 0.68 }))
const first: Hole[] = both.map((s) => ({ x: s * 3.3, w: 1.36, sill: 3.4, head: 5.62, rise: 0.68 }))
const loft: Hole = { x: 0.06, w: 1.34, sill: 6.42, head: 8.5, rise: 0.67 }
const bay: Hole = { x: 0.04, w: 2.72, sill: 3.36, head: 5.52, rise: 0.36 }
const entry: Hole = { x: 0, w: 5, sill: -0.3, head: 2.75 }

function loftDoors(k: Kit) {
  const { x, w, sill } = loft,
    z = -0.2,
    r = w / 2,
    spring = loft.head - r
  reveal(k, ring(loft), 0, z, gault)
  face(k, ring(loft), z, timber)
  band(
    k,
    ring({ ...loft, w: w - 0.18, head: loft.head - 0.09, rise: r - 0.09 }),
    ring(loft),
    z + 0.04,
    '#8c6240',
    2,
    ring(loft).length - 1
  )
  for (const s of both) {
    k.box(x + s * (r - 0.045), (sill + spring) / 2, z + 0.02, 0.09, spring - sill, 0.05, '#8c6240')
    // Glazed upper half with a curved outer corner, boarding below.
    const l = x + s * 0.08,
      e = x + s * 0.46
    const glass: Vec2[] = [
      [l, 7.18],
      [e, 7.18],
      [e, spring + 0.12],
      [x + s * 0.36, spring + 0.34],
      [x + s * 0.22, spring + 0.46],
      [l, spring + 0.5],
    ]
    cut(k, glass, [], pane, z + 0.03)
    for (let i = 1; i < 3; i++) k.box(l + ((e - l) * i) / 3, 7.6, z + 0.036, 0.022, 0.84, 0.016, timber)
    for (const y of [7.4, 7.62, 7.84, 8.06]) k.box((l + e) / 2, y, z + 0.036, 0.38, 0.022, 0.016, timber)
    k.box((l + e) / 2, 6.8, z + 0.02, 0.4, 0.56, 0.02, '#8f6644')
    for (let i = 1; i < 4; i++) k.box(l + ((e - l) * i) / 4, 6.8, z + 0.032, 0.008, 0.54, 0.006, '#6d4b30')
  }
  k.box(x, (sill + loft.head) / 2 - 0.03, z + 0.03, 0.022, loft.head - sill - 0.1, 0.02, '#6d4b30')
  k.box(x, sill - 0.04, 0.08, 1.72, 0.09, 0.34, '#d9d6cf')
  // Four rails cross the doorway, bent back into the brick at either end.
  for (let i = 0; i < 4; i++) {
    const y = 6.62 + i * 0.36
    k.rod(x - 0.9, y, 0.2, x + 0.9, y, 0.2, 0.021, iron, 6)
    for (const s of both) k.rod(x + s * 0.9, y, 0, x + s * 0.9, y, 0.2, 0.021, iron, 6)
  }
}

// The swan-neck jib swings flat against the wall, over the loft doors.
function crane(k: Kit) {
  const z = 0.24,
    post = 1.32
  k.box(post, 8.58, 0.09, 0.42, 0.24, 0.18, iron)
  k.box(post, 6.72, 0.08, 0.34, 0.24, 0.16, iron)
  for (const [u, v] of [
    [0.14, 8.64],
    [-0.14, 8.64],
    [0.11, 6.72],
    [-0.11, 6.72],
  ])
    k.cyl(post + u, v, 0.2, 0.03, 0.03, 0.05, iron, 6, Math.PI / 2)
  for (const y of [8.56, 6.78]) k.box(post, y, 0.2, 0.16, 0.13, 0.2, iron)
  k.rod(post, 6.7, z, post, 8.68, z, 0.036, iron, 8)
  const pulley: Vec2 = [0.3, 8.7]
  const path = (t: number): Vec2 => {
    // Quadratic sweep from the foot of the post out to the pulley.
    const a: Vec2 = [post - 0.03, 6.95],
      b: Vec2 = [post - 0.16, 8.5]
    return [
      (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * pulley[0],
      (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * pulley[1],
    ]
  }
  for (let i = 0; i < 12; i++) rake(k, path(i / 12), path((i + 1) / 12), z, 0.07, 0.05, iron, 0, 0.02)
  rake(k, [post, 8.55], pulley, z, 0.055, 0.05, iron)
  for (const [u, v, r] of [
    [post - 0.2, 8.32, 0.15],
    [post - 0.11, 7.98, 0.09],
    [post - 0.46, 8.5, 0.07],
  ]) {
    for (let i = 0; i < 12; i++) {
      const p = (j: number): Vec2 => [u + r * Math.cos((j * Math.PI) / 6), v + r * Math.sin((j * Math.PI) / 6)]
      rake(k, p(i), p(i + 1), z, 0.032, 0.034, iron, 0, 0.01)
    }
  }
  k.cyl(pulley[0], pulley[1], z, 0.12, 0.12, 0.07, iron, 14, Math.PI / 2)
  k.cyl(pulley[0], pulley[1], z + 0.04, 0.045, 0.045, 0.02, '#4e2325', 10, Math.PI / 2)
}

function hoistBay(k: Kit) {
  const { x, w, sill } = bay,
    spring = bay.head - bay.rise!
  reveal(k, ring(bay), 0, -0.3, gault, lead)
  // The opening is unglazed. Its ceiling joists fade into the dark loft.
  face(k, ring(bay), -1.6, '#17181a')
  const inner: Hole = { ...bay, w: w + 0.02, head: bay.head + 0.01 }
  reveal(k, ring(inner), -0.3, -1.6, '#24231f')
  for (let i = 0; i < 6; i++) k.box(x, 5.28 - i * 0.012, -0.5 - i * 0.2, w - 0.1, 0.13, 0.05, '#35322c')
  for (const s of both)
    k.box(x + s * (w / 2 - 0.05), (sill + spring) / 2, -0.26, 0.1, spring - sill, 0.09, '#8a5a3a')
  // Brick arch with splayed ends. It is flatter than the window heads.
  arch(k, bay, 0.4, red, 0.018)
  // Balcony rail in front of the opening and its lead-covered ledge.
  const front = 0.34,
    span = w / 2 + 0.06
  for (let i = 0; i < 4; i++) {
    const y = 3.72 + i * 0.32
    k.rod(x - span, y, front, x + span, y, front, 0.021, iron, 6)
    for (const s of both) k.rod(x + s * span, y, 0, x + s * span, y, front, 0.021, iron, 6)
  }
  for (const u of [-1.28, 0.02, 1.28]) k.box(x + u, 4, front, 0.045, 1.42, 0.045, iron)
}

function signs(k: Kit) {
  k.box(0, 3.3, 0.16, 6, 0.05, 0.42, lead)
  k.box(0, 3.02, 0.13, 5.96, 0.52, 0.3, iron)
  k.box(0, 3.02, 0.145, 5.86, 0.42, 0.29, '#e9e7dd')
  k.sign(0.32, 3.03, 0.296, 3.7, 0.36, "BOLTON'S WAREHOUSE", 'transparent', '#a3273c', 0, {
    font: 'Arial,Helvetica,sans-serif',
    weight: 500,
    height: 0.82,
    border: false,
    pixelsPerMetre: 260,
  })
  // Faded to a pale ghost by 2020. Earlier photographs show it in red.
  k.box(0.04, 9.62, 0.045, 4.52, 0.66, 0.11, deepRed)
  k.box(0.04, 9.62, 0.055, 4.32, 0.47, 0.11, '#dcdad6')
  k.sign(0.04, 9.62, 0.114, 4.2, 0.44, 'GEORGE BOLTON.', 'transparent', '#b8969a', 0, {
    font: "'Gill Sans','Trebuchet MS',Arial,sans-serif",
    weight: 600,
    height: 0.86,
    tracking: 0.03,
    border: false,
    pixelsPerMetre: 260,
  })
}

/** Oversailing brick eaves: red, then dentils in white and red, then red again. */
function dentils(k: Kit, a: Vec2, b: Vec2, top = 0) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = Math.atan2(b[1] - a[1], b[0] - a[0])
  const at = (s: number, down: number): Vec2 => [
    a[0] + (b[0] - a[0]) * s + Math.sin(t) * (top + down),
    a[1] + (b[1] - a[1]) * s - Math.cos(t) * (top + down),
  ]
  rake(k, at(0, 0.15), at(1, 0.15), 0.09, 0.28, 0.22, red)
  rake(k, at(0, 0.05), at(1, 0.05), 0.13, 0.09, 0.3, deepRed)
  rake(k, at(0, 0.36), at(1, 0.36), 0.03, 0.15, 0.09, 'stock:#7d4438')
  rake(k, at(0, 0.47), at(1, 0.47), 0.045, 0.08, 0.1, red)
  const n = Math.round(l / 0.235)
  for (let i = 0; i < n; i++) {
    const [x, y] = at((i + 0.5) / n, 0.355)
    k.box(x, y, 0.09, 0.115, 0.1, 0.1, '#e7ddc4', 0, 0, t)
  }
}

function front(k: Kit, base: number, floor: number) {
  const holes = [...upper, ...first, loft, bay, { ...entry, sill: base }]
  const outline: Vec2[] = [
    [-half, base],
    [half, base],
    [half, eaves],
    [0, ridge],
    [-half, eaves],
  ]
  // The shutter opening meets the ground, so trim its sill inside the wall.
  cut(
    k,
    outline,
    holes.map((o) => ring({ ...o, sill: Math.max(o.sill, base + 0.01) })),
    gault
  )
  for (const o of [...upper, ...first]) light(k, o)
  strings(k, -half + 0.3, half - 0.3, holes, courses)
  for (const [y, l, r] of [
    [9.28, -half + 0.35, -2.24],
    [9.28, 2.32, half - 0.35],
    [10.76, -1.72, 1.72],
  ])
    k.box((l + r) / 2, y, 0.002, r - l, 0.15, 0.028, red)
  arch(k, loft, 0.4, red, 0.018)
  loftDoors(k)
  crane(k)
  hoistBay(k)
  signs(k)
  // Dark folding doors stand well back beneath the sign.
  reveal(k, ring({ ...entry, sill: base }), 0, -0.55, gault)
  k.box(0, (2.75 + floor) / 2, -0.58, 5, 2.75 - floor, 0.06, '#25232b')
  for (let i = -2; i <= 2; i++) k.box(i * 1, (2.75 + floor) / 2, -0.545, 0.05, 2.75 - floor, 0.03, '#3a3741')
  for (let i = 0; i < 4; i++) k.box(i - 1.5, 1.72, -0.547, 0.76, 1.5, 0.02, 'glass:#22252e')
  k.box(0, floor + 0.02, -0.25, 5, 0.06, 0.62, 'stone:#8d867a')
  for (const s of both) {
    teeth(k, s * half, -s, base, 8.42, 0.42, red)
    k.box(s * (half - 0.26), 8.55, 0.03, 0.54, 0.26, 0.1, '#d8cfbd')
    k.box(s * (half - 0.22), 8.78, 0.07, 0.62, 0.2, 0.22, red)
    dentils(
      k,
      s < 0 ? [-half - 0.2, eaves - 0.11] : [0, ridge],
      s < 0 ? [0, ridge] : [half + 0.2, eaves - 0.11],
      0.02
    )
  }
  // The junction at the apex needs its own cap over the two rakes.
  k.box(0, ridge - 0.12, 0.13, 0.3, 0.3, 0.31, deepRed)
}

function flank(k: Kit, width: number, base: number, side: number, ground: (x: number) => number) {
  // Side 1 is the north wall, which has the same frame of red brick but no
  // windows. The street corner is at +x there and at -x on the south side.
  const pitch = width / 3
  const holes: Hole[] = []
  if (side < 0)
    for (const x of [-pitch, 0, pitch]) {
      holes.push({ x, w: 1.36, sill: 0.86, head: 2.46, rise: 0.68 })
      holes.push({ x, w: 1.36, sill: 3.4, head: 5.62, rise: 0.68 })
      holes.push({ x, w: 1.36, sill: 6.4, head: 7.98, rise: 0.13 })
    }
  cut(
    k,
    [
      [-width / 2, base],
      [width / 2, base],
      [width / 2, eaves],
      [-width / 2, eaves],
    ],
    holes.map((o) => ring(o)),
    gault
  )
  for (const o of holes) light(k, o, o.rise! < 0.3 ? 'stock:#c99a74' : red, o.rise! < 0.3 ? 0.24 : 0.4)
  for (const x of [-pitch / 2, pitch / 2]) {
    k.box(x, (base + 8.2) / 2, 0.006, 0.46, 8.2 - base, 0.05, red)
    for (const s of both) teeth(k, x + s * 0.12, s, base, 8.2, 0.12, red, 0.008)
  }
  for (const [l, r] of [
    [-width / 2, -pitch / 2 - 0.2],
    [-pitch / 2 + 0.2, pitch / 2 - 0.2],
    [pitch / 2 + 0.2, width / 2],
  ])
    strings(k, l, r, holes, courses)
  for (const s of both) teeth(k, (s * width) / 2, -s, base, 8.42, 0.42, red)
  dentils(k, [-width / 2, eaves], [width / 2, eaves], 0.12)
  k.box(0, eaves - 0.03, 0.3, width + 0.1, 0.12, 0.13, black)
  const street = (side * width) / 2
  downpipe(k, street - side * 0.62, eaves - 0.5, ground(street - side * 0.62) + 0.04, iron, 0.1)
  k.rod(street - side * 0.62, eaves - 0.5, 0.1, street - side * 0.62, eaves - 0.12, 0.28, 0.038, iron, 8)
  if (side < 0) downpipe(k, width / 2 - 0.3, eaves - 0.5, ground(width / 2 - 0.3) + 0.04, iron, 0.1)
}

function roof(k: Kit) {
  const l = half + 0.36,
    rise = (ridge - eaves) / half,
    foot = ridge + 0.1 - rise * l,
    top = ridge + 0.1,
    a = 0.3,
    b = -depth - 0.14
  plane(
    k,
    [
      [l, foot, a],
      [l, foot, b],
      [0, top, b],
      [0, top, a],
    ],
    slate
  )
  plane(
    k,
    [
      [-l, foot, b],
      [-l, foot, a],
      [0, top, a],
      [0, top, b],
    ],
    slate
  )
  // Slate edge at the verge and the underside above the gutter.
  for (const s of both) {
    for (const z of [a - 0.02, b + 0.02]) rake(k, [0, top], [s * l, foot], z, 0.05, 0.05, '#34343a', -0.028)
    k.box(s * (l - 0.16), foot + 0.02, (a + b) / 2, 0.34, 0.03, a - b, '#4b4744')
  }
  k.box(0, top + 0.02, (a + b) / 2, 0.24, 0.09, a - b, 'slate:#77736f')
  // Patent glazing near the ridge lights the top floor from either side.
  const slope = Math.atan(rise),
    unit = Math.cos(slope)
  for (const s of both)
    for (let i = 0; i < 5; i++) {
      const z = -5.9 - i * 1.02,
        mid = 1.12
      const x = s * mid * unit,
        y = top - mid * Math.sin(slope) + 0.07
      k.box(x, y, z, 1.52, 0.08, 1.02, '#b9bfc0', 0, 0, -s * slope)
      k.box(x + s * 0.02, y + 0.03, z, 1.38, 0.05, 0.92, 'glass:#7f929c', 0, 0, -s * slope)
    }
}

const model: BuildingDetail = {
  id: 'w134708386',
  name: 'Bolton’s Warehouse',
  aliases: ['George Bolton warehouse', '23 Tenison Road'],
  view: [1291.6, 486.2, 1302.5, 489.9, 4.9],
  wall: gault,
  roof: slate,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    onWall(k, site, 2, (_w, base, ground) => {
      front(k, base, ground(0))
      roof(k)
      if (k.scope !== 'district') return
      const { reach } = frontage(site, 2)
      apron(k, -half - 0.2, half + 0.2, 0, reach, 'flags:#b9b0a2')
      const line = Math.min(reach(-half), reach(half)) - 0.62
      hedge(k, -half + 0.05, 1.15, line, 1.75, 0.95, 23)
      hedge(k, 2.95, half - 0.05, line, 1.5, 0.95, 24)
    })
    onWall(k, site, 1, (width, base, ground) => flank(k, width, base, 1, (x) => ground(x)))
    onWall(k, site, 3, (width, base, ground) => flank(k, width, base, -1, (x) => ground(x)))
    onWall(k, site, 0, (width, base) => {
      const r = width / 2
      cut(
        k,
        [
          [-r, base],
          [r, base],
          [r, eaves],
          [0, ridge],
          [-r, eaves],
        ],
        [],
        gault
      )
      strings(k, -r + 0.4, r - 0.4, [], courses)
      for (const s of both) {
        teeth(k, s * r, -s, base, 8.42, 0.42, red)
        dentils(
          k,
          s < 0 ? [-r - 0.2, eaves - 0.11] : [0, ridge],
          s < 0 ? [0, ridge] : [r + 0.2, eaves - 0.11],
          0.02
        )
      }
    })
    return true
  },
}
export default model
