import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { tiledSlope } from './stEdmundsHomes'
import { lamplit, panel, type P3 } from './stEdmundsShell'
import {
  along,
  deck,
  openWall,
  rect,
  ribbon,
  ridge,
  stoneCasement,
  stroke,
  tone,
  type Hole,
} from './stEdmundsNorfolkParts'

// The 1989-93 octagon, its square stair block and the slate-hung penthouse.
// All dimensions use the range's axes, with X east along the drive. Heights
// and widths are fitted to the photographs of 2000, 2009 and 2021, which agree
// with each other to about 20 cm. The surface model reads up to 1 m lower. The
// eaves are about the size of the mapped octagon but sit 0.4 m further south.
const cx = 57.6,
  cz = 37.9,
  face = 3.7,
  porch = 2.8,
  fascia = 4,
  eaves = 18.6
// South, south-east, east, north-east, north, then round the hidden west.
const half = (r: number) => r * Math.tan(Math.PI / 8)
const octagon = (r: number): Vec2[] => {
  const s = half(r)
  return (
    [
      [-s, r],
      [s, r],
      [r, s],
      [r, -s],
      [s, -r],
      [-s, -r],
      [-r, -s],
      [-r, s],
      [-s, r],
    ] as Vec2[]
  ).map(([x, z]) => [cx + x, cz + z])
}
// Sill, height and the share of it below the rail of the opening lights.
const bands = [
  [4, 1.4, 0.43],
  [7.45, 1.5, 0.79],
  [10.65, 1.5, 0.79],
  [13.5, 1.5, 0.79],
]
const lantern = [16.5, 2.05, 0.57]
/** Rooms with a light on, by side and sill. The front over the porch stays dark. */
const inUse = (side: number, s: number) => (side === 1 && s === 10.65) || (side === 3 && s === 7.45)
// Smooth grey granite. The shared stone scans show joints or stains.
const granite = '#92969a'

export function tower(k: Kit) {
  along(k, octagon(face), (w, i) => {
    const glazed = i > 0 && i < 4,
      // The stair block and the penthouse stand against these two sides.
      hidden = i === 5 || i === 6
    let y = fascia
    for (const [s, h, rail] of [...(glazed ? bands : []), ...(hidden ? [] : [lantern])]) {
      rect(k, -w / 2, w / 2, y, s, tone.buff)
      ribbon(k, 0, s, w, h, 5, true, rail, 1, inUse(i, s))
      y = s + h
    }
    if (hidden) rect(k, -w / 2, w / 2, y, eaves, tone.buff)
    if (i === 2) shield(k)
    if (i > 4) return
    // The grey fascia carries simple line reliefs of birds and leaves.
    k.box(0, (porch + fascia) / 2, -0.09, w + 0.05, fascia - porch, 0.3, granite)
    k.box(0, fascia, 0.02, w + 0.07, 0.06, 0.14, tone.timber)
    if (!glazed) return
    // Two birds look in at the middle flower.
    for (const side of [-1, 1]) {
      bird(k, side * 0.76, 3.38, side)
      flower(k, side * 1.22, 3.5, 0.55)
    }
    flower(k, 0, 3.36, 0.95)
  })
  const roof = octagon(4.18),
    under = octagon(face - 0.05)
  along(k, octagon(4.16), (w) => {
    k.box(0, eaves, -0.02, w, 0.2, 0.1, '#57362c')
    k.box(0, eaves + 0.1, 0.02, w + 0.02, 0.09, 0.12, tone.iron)
  })
  const peak: P3 = [cx, 20.9, cz]
  for (let i = 1; i < roof.length; i++) {
    const [a, b] = [roof[i - 1], roof[i]],
      y = eaves + 0.14
    const finish = '#66756d'
    panel(k, [[a[0], y, a[1]], [b[0], y, b[1]], peak], finish)
    deck(k, [a, b, under[i], under[i - 1]], eaves - 0.08, '#5c4a3e', true)
    // Standing seams taper towards the crown.
    for (const t of [0, 0.25, 0.5, 0.75]) {
      const x = a[0] + (b[0] - a[0]) * t,
        z = a[1] + (b[1] - a[1]) * t,
        f = t ? 0.55 : 0.97
      k.rod(
        x,
        y + 0.02,
        z,
        x + (cx - x) * f,
        y + 0.02 + (peak[1] - y) * f,
        z + (cz - z) * f,
        0.022,
        '#526059',
        4
      )
    }
  }
  finial(k)
  lodge(k)
}

/** Gold crown on a short stem, with a slim blue phoenix raising its wings. */
function finial(k: Kit) {
  const gold = 'metal:#d9ac3f',
    blue = '#2f7fb4'
  k.cyl(cx, 21.02, cz, 0.035, 0.08, 0.46, '#5a635f', 8)
  k.cyl(cx, 21.33, cz, 0.26, 0.15, 0.2, gold, 12)
  for (let i = 0; i < 8; i++)
    k.at(cx, 0, cz, (i * Math.PI) / 4, () => k.box(0, 21.5, 0.27, 0.1, 0.2, 0.03, gold, 0.25))
  k.cyl(cx, 21.77, cz, 0.05, 0.085, 0.5, blue, 6)
  k.cyl(cx + 0.03, 22.07, cz, 0.012, 0.05, 0.12, blue, 6, 0, 0, -0.9)
  for (const side of [-1, 1]) {
    const at = (x: number, y: number, z: number): P3 => [cx + x, y, cz + side * z]
    k.tri(at(0.02, 21.78, 0.03), at(-0.08, 21.95, 0.36), at(-0.1, 22.26, 0.27), blue)
    k.tri(at(0.02, 21.78, 0.03), at(-0.1, 22.26, 0.27), at(0, 21.98, 0.03), blue)
  }
}

/** Flat convex piece on a wall face, listed anticlockwise. */
function inlay(k: Kit, ring: Vec2[], finish: string, z = 0.02) {
  const at = ([x, y]: Vec2): P3 => [x, y, z]
  for (let i = 2; i < ring.length; i++) k.tri(at(ring[0]), at(ring[i - 1]), at(ring[i]), finish)
}

/** College shield in terracotta, set almost flush in the east face. */
function shield(k: Kit) {
  const clay = '#a4664a',
    pale = '#c4a57e'
  const rim: Vec2[] = [
    [0.79, 7.24],
    [0.79, 6.4],
    [0.76, 6.17],
    [0.68, 5.98],
    [0.54, 5.82],
    [0.32, 5.67],
    [0, 5.55],
  ]
  const line = [...rim.map(([x, y]): Vec2 => [-x, y]), ...rim.slice(0, -1).reverse()]
  stroke(k, [...line, line[0]], 0.06, 0.03, clay)
  const inner = line.map(([x, y]): Vec2 => [x * 0.95, 6.45 + (y - 6.45) * 0.95])
  stroke(k, [...inner, inner[0]], 0.02, 0.032, '#74442f')
  // First quarter: a pale sleeve between two red fields sown with crosses.
  inlay(k, [[-0.35, 6.9], [-0.01, 6.62], [-0.01, 7.16], [-0.35, 7.16]], clay) // prettier-ignore
  inlay(k, [[-0.73, 6.46], [-0.23, 6.46], [-0.54, 6.75], [-0.73, 6.75]], clay) // prettier-ignore
  inlay(k, [[-0.225, 6.46], [-0.01, 6.46], [-0.01, 6.62], [-0.345, 6.9], [-0.37, 6.77], [-0.54, 6.75]], pale) // prettier-ignore
  const cross = (x: number, y: number, finish: string) => {
    stroke(k, [[x - 0.05, y], [x + 0.05, y]], 0.025, 0.03, finish) // prettier-ignore
    stroke(k, [[x, y + 0.05], [x, y - 0.06]], 0.025, 0.03, finish) // prettier-ignore
  }
  for (const x of [-0.64, -0.46]) for (const y of [7.07, 6.89]) cross(x, y, clay)
  for (const [x, y] of [[-0.17, 7.07], [-0.17, 6.88], [-0.63, 6.61], [-0.47, 6.55]]) cross(x, y, pale) // prettier-ignore
  // Second: three lions walking, one above another.
  for (const y of [7.05, 6.82, 6.59]) {
    stroke(k, [[0.17, y], [0.56, y]], 0.075, 0.02, clay) // prettier-ignore
    inlay(
      k,
      [
        [0.06, y - 0.01],
        [0.17, y - 0.03],
        [0.19, y + 0.08],
        [0.09, y + 0.07],
      ],
      clay
    )
    for (const [u, v] of [[0.2, 0.12], [0.3, 0.27], [0.45, 0.43], [0.55, 0.6]])
      stroke(k, [[u, y], [v, y - 0.1]], 0.028, 0.02, clay) // prettier-ignore
    stroke(k, [[0.55, y + 0.02], [0.68, y + 0.03], [0.66, y + 0.085], [0.5, y + 0.075]], 0.022, 0.02, clay) // prettier-ignore
  }
  // Third: chequers, cut to the curve at the foot.
  const cell = 0.185
  for (const [column, row] of [
    [1, 0],
    [3, 0],
    [0, 1],
    [2, 1],
    [1, 2],
    [3, 2],
  ]) {
    const x = -0.74 + column * cell,
      y = 6.44 - row * cell
    rect(k, x, x + cell, y - cell, y, clay, 0.02)
  }
  inlay(
    k,
    [
      [-0.37, 5.885],
      [-0.34, 5.74],
      [-0.185, 5.68],
      [-0.185, 5.885],
    ],
    clay
  )
  // Fourth: a lion on its hind legs.
  stroke(k, [[0.36, 6.27], [0.33, 6.12], [0.4, 5.93]], 0.11, 0.02, clay) // prettier-ignore
  inlay(
    k,
    [
      [0.24, 6.29],
      [0.36, 6.24],
      [0.42, 6.36],
      [0.29, 6.39],
    ],
    clay
  )
  for (const limb of [
    [
      [0.33, 6.2],
      [0.2, 6.23],
      [0.13, 6.33],
    ],
    [
      [0.32, 6.13],
      [0.2, 6.1],
      [0.13, 6.15],
    ],
    [
      [0.38, 5.97],
      [0.25, 5.93],
      [0.22, 5.85],
    ],
    [
      [0.41, 5.96],
      [0.43, 5.84],
    ],
    [
      [0.43, 5.96],
      [0.55, 6.02],
      [0.52, 6.2],
      [0.6, 6.34],
    ],
  ] as Vec2[][])
    stroke(k, limb, 0.035, 0.02, clay)
}

// Incised lines on the porch fascia, simplified from the photographs.
const groove = '#b4b9bb'
const swallow: Vec2[] = [
  [-0.36, 0.13],
  [-0.27, 0.2],
  [-0.17, 0.17],
  [0.06, 0.04],
  [0.42, -0.2],
  [0.3, -0.2],
  [0.36, -0.29],
  [0.12, -0.17],
  [-0.12, -0.1],
  [-0.26, 0.02],
  [-0.29, 0.12],
  [-0.36, 0.13],
]
const wingLine: Vec2[] = [
  [-0.13, 0.09],
  [0.03, -0.04],
  [0.28, -0.14],
]
function bird(k: Kit, x: number, y: number, way: number) {
  for (const line of [swallow, wingLine]) {
    const placed = line.map(([u, v]): Vec2 => [x + way * u * 0.8, y + v * 0.9])
    stroke(k, way > 0 ? placed : placed.reverse(), 0.014, 0.063, groove)
  }
}
function flower(k: Kit, x: number, y: number, size: number) {
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5 + 0.3
    const at = (r: number, turn: number): Vec2 => [
      x + Math.cos(a + turn) * r * size,
      y + Math.sin(a + turn) * r * size,
    ]
    stroke(k, [at(0.04, 0), at(0.17, 0.3), at(0.31, 0), at(0.17, -0.3), at(0.04, 0)], 0.012, 0.063, groove)
  }
}

/** Fluted granite column. Its flat cap lines up with the corner of the fascia. */
function column(k: Kit, x: number, z: number, yaw: number) {
  const foot = 0.255,
    neck = 0.225,
    top = porch - 0.21,
    sides = 20
  k.at(x, 0, z, yaw, () => {
    k.cyl(0, 0.03, 0, 0.28, 0.28, 0.06, granite, 12)
    k.cyl(0, (top + 0.06) / 2, 0, neck, foot, top - 0.06, granite, sides)
    k.cyl(0, top + 0.05, 0, 0.3, neck, 0.1, granite, 12)
    k.cyl(0, porch - 0.05, 0, 0.335, 0.335, 0.12, granite, 8)
    // Hollow flutes are drawn as darker strips on alternate narrow facets.
    const flat = Math.cos(Math.PI / sides)
    for (let i = 0; i < sides; i++)
      k.at(0, 0, 0, ((i + 0.5) * 2 * Math.PI) / sides, () => {
        const [a, b] = [foot, neck].map((r) => r * flat + 0.004)
        const l: P3 = [-0.018, 0.08, a],
          r: P3 = [0.018, 0.08, a],
          m: P3 = [0.016, top - 0.02, b],
          n: P3 = [-0.016, top - 0.02, b]
        k.tri(l, r, m, '#777c80')
        k.tri(l, m, n, '#777c80')
      })
  })
}

/** Open porch with the Porters' Lodge entrance on its back wall. */
function lodge(k: Kit) {
  const back = 57.6,
    r = face,
    s = half(r)
  // The step follows the mapped outline, so it meets the paving.
  const apron = (edge: number, mid: number): Vec2[] => [
    [back, mid + edge],
    [cx + half(edge), mid + edge],
    [cx + edge, mid + half(edge)],
    [cx + edge, mid - half(edge)],
    [cx + half(edge), mid - edge],
    [back, mid - edge],
  ]
  const floor = apron(4.1, 37.5)
  deck(k, floor, 0, 'flags:#d9d3c5')
  deck(k, apron(r, cz), porch, '#b9b4aa', true)
  along(k, floor, (w) => {
    k.box(0, -0.3, -0.06, w, 0.6, 0.16, 'stone:#d9d1bd')
  })
  // Four corner columns, then a pair beside the back wall.
  for (const side of [-1, 1]) {
    column(k, cx + s - 0.1, cz + side * (r - 0.27), Math.PI / 8)
    column(k, cx + r - 0.27, cz + side * (s - 0.1), Math.PI / 8)
    column(k, back + 0.36, cz + side * (r - 0.27), Math.PI / 8)
  }
  // Blue screen with three glazed oak doors, seen behind the columns.
  k.at(back, 0, cz, Math.PI / 2, () => {
    const blue = '#1f78b4',
      oak = '#9a5f34',
      bar = '#b07440'
    rect(k, -r, r, -0.5, porch, tone.brown)
    k.box(-0.1, 1.4, 0.03, 6.9, 2.8, 0.06, blue)
    for (const [x, w] of [
      [-2.45, 0.95],
      [0, 1.9],
      [2.2, 0.95],
    ]) {
      k.box(x, 1.09, 0.07, w + 0.16, 2.18, 0.08, oak)
      const n = w > 1 ? 2 : 1
      for (let i = 0; i < n; i++) {
        const u = x + (i - (n - 1) / 2) * 0.95
        k.box(u, 1.3, 0.112, 0.66, 1.5, 0.02, 'glass:#4b4a40')
        // The lobby behind the middle pair has its light on.
        if (n > 1) rect(k, u - 0.25, u + 0.25, 0.7, 1.9, lamplit, 0.126)
        k.box(u, 1.3, 0.125, 0.03, 1.5, 0.02, bar)
        for (const y of [0.92, 1.3, 1.68]) k.box(u, y, 0.125, 0.66, 0.03, 0.02, bar)
        k.box(u, 0.3, 0.116, 0.7, 0.36, 0.02, '#7d4a28')
        k.box(u + (n === 1 ? 0.38 : i ? -0.41 : 0.41), 1.08, 0.14, 0.03, 0.34, 0.05, 'metal:#b7b2a4')
      }
    }
    for (const x of [-1.55, 1.35, 3.1]) k.box(x, 1.45, 0.075, 0.46, 1.9, 0.02, '#3c9bd8')
    // Lanterns hang from the soffit between the columns.
    for (const x of [-1.75, 1.75]) {
      k.box(x, 2.68, 2.2, 0.025, 0.26, 0.025, tone.iron)
      k.cyl(x, 2.4, 2.2, 0.11, 0.07, 0.28, 'light:#ead9ae', 6)
      k.cyl(x, 2.58, 2.2, 0.02, 0.14, 0.1, tone.iron, 6)
    }
  })
}

// The stair block has a square corner up to the third floor of the wing.
const setBack = 9.95,
  change = 7.05,
  blockWest = 48.5,
  blockSouth = 35.1

/** Square stair block. Its north-east corner is canted above the older storeys. */
export function stairBlock(k: Kit) {
  const top = 18.34
  // Three older storeys in the wing's two browns.
  along(
    k,
    [
      [57.5, blockSouth],
      [57.5, 30.15],
      [blockWest, 30.15],
    ],
    (w, i) => {
      const holes: Hole[] = i ? [] : stairWindows
      openWall(k, -w / 2, w / 2, -0.6, change, holes, tone.mottled)
      openWall(k, -w / 2, w / 2, change, setBack, holes, tone.brown)
      for (const o of holes) tripleLight(k, o)
    }
  )
  // Weathering between the square corner and the cant.
  const tip: P3 = [56.95, setBack + 0.45, 30.78]
  panel(k, [[57.54, setBack, 31.45], [57.54, setBack, 30.11], tip], 'stone:#8f8168') // prettier-ignore
  panel(k, [[57.54, setBack, 30.11], [56.35, setBack, 30.11], tip], 'stone:#8f8168') // prettier-ignore
  const path: Vec2[] = [
    [57.5, blockSouth],
    [57.5, 31.4],
    [56.4, 30.15],
    [blockWest, 30.15],
    [blockWest, blockSouth],
  ]
  // The left light of each pair opens. The low top strip has no rail to see.
  const upper = [
    [10.65, 1.45, 0.79],
    [13.5, 1.45, 0.79],
    [17.08, 0.7, 0.93],
  ]
  const pair = (x: number, w: number) => {
    for (const [s, h, rail] of upper) ribbon(k, x, s, w, h, 2, true, rail, 0, s === 13.5)
  }
  along(k, path, (w, i) => {
    if (i < 3) rect(k, -w / 2, w / 2, setBack, top, tone.buff)
    if (i === 0) {
      pair(w / 2 - 0.69, 1.37)
      flagpole(k, 0.05)
    } else if (i === 1) {
      pair(-0.1, w - 0.2)
    } else if (i === 3) {
      // Two rows of three small stair windows look west over the slates.
      const holes: Hole[] = []
      for (const s of [14.23, 17.12]) for (const x of [-1.3, 0.07, 1.44]) holes.push({ x, s, w: 0.6, h: 0.6 })
      openWall(k, -w / 2, w / 2, 7.5, top, holes, tone.buff, 0.1)
      for (const { x, s } of holes) {
        k.box(x, s + 0.3, -0.08, 0.6, 0.6, 0.05, tone.timber)
        k.box(x, s + 0.3, -0.05, 0.46, 0.46, 0.02, tone.glass)
      }
    }
    k.box(0, top + 0.05, -0.1, w + 0.1, 0.14, 0.36, tone.ridge)
  })
  deck(k, path, top - 0.1, '#55585a')
  k.box(52.6, top + 0.35, 31.5, 1.5, 0.8, 1, 'metal:#aeb4b6')
  k.cyl(54.6, top + 0.15, 31.6, 0.4, 0.4, 0.5, '#dfe3e4', 8)
}

const stairWindows: Hole[] = [
  { x: -0.17, s: 1.6, w: 2.2, h: 1.8 },
  { x: -0.17, s: 5.06, w: 2.2, h: 1.12 },
  { x: -0.17, s: 8.07, w: 2.2, h: 1.12 },
]
/** Stone window with a wide pair of casements between two narrow lights. */
function tripleLight(k: Kit, { x, s, w, h }: Hole) {
  const transom = s < 2 ? 1.2 : 0
  stoneCasement(k, x, s, w, h, 1, transom, false)
  for (const side of [-1, 1]) k.box(x + side * 0.58, s + h / 2, -0.05, 0.085, h, 0.13, tone.stone)
  k.box(x, s + h / 2, -0.066, 0.05, h - 0.1, 0.03, tone.iron)
  if (!transom) k.box(x, s + h * 0.64, -0.066, 1.08, 0.045, 0.03, tone.iron)
}

function flagpole(k: Kit, x: number) {
  k.cyl(x, 19.3, 0.28, 0.045, 0.075, 9.4, '#eeeeea', 8)
  k.ball(x, 24.07, 0.28, 0.1, 0.1, 0.1, '#eeeeea')
  for (const y of [14.8, 17.9]) k.box(x, y, 0.13, 0.16, 0.1, 0.34, tone.iron)
}

/** Slate-hung plant room with a louvred gable and a small south balcony. */
export function penthouse(k: Kit) {
  const west = blockWest,
    south = 38,
    north = blockSouth,
    end = 54.3
  const mid = (south + north) / 2,
    top = 18.75,
    peak = 19.8,
    hang = 'slate:#fbffff',
    louvre = '#b4beba'
  const porchWest = 51.55
  // The door is one 26-course lift of slates high, and both walls start three
  // lifts below its sill. Every piece then keeps the same courses.
  const lift = 2.694
  const door = { x: 52.85, s: 15.5, w: 1.5, h: lift },
    foot = door.s - 3 * lift
  const hung = (x0: number, x1: number, y0: number, y1: number) =>
    tiledSlope(k, [x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], hang)
  k.at(0, 0, south, 0, () => {
    const { x, s, w: gap, h } = door
    const l = x - gap / 2,
      r = x + gap / 2,
      t = s + h,
      back = -0.3
    hung(west, end, foot, s)
    hung(west, l, s, t)
    hung(r, end, s, t)
    hung(west, end, t, top)
    // Slates return into the reveal.
    tiledSlope(k, [l, s, 0], [l, s, back], [l, t, back], [l, t, 0], hang)
    tiledSlope(k, [r, s, back], [r, s, 0], [r, t, 0], [r, t, back], hang)
    tiledSlope(k, [l, t, back], [r, t, back], [r, t, 0], [l, t, 0], hang)
    // Fanlight and French windows in white joinery.
    k.box(x, s + h / 2, -0.28, gap, h + 0.01, 0.05, tone.white)
    for (const side of [-1, 1]) {
      k.box(x + side * 0.34, s + 1.05, -0.25, 0.5, 1.5, 0.03, tone.glass)
      k.box(x + side * 0.34, s + 1.05, -0.23, 0.03, 1.5, 0.02, tone.white)
      for (const y of [0.55, 1.05, 1.55]) k.box(x + side * 0.34, s + y, -0.23, 0.5, 0.03, 0.02, tone.white)
    }
    for (let i = 0; i < 6; i++) {
      const p = (n: number): P3 => {
        const a = (n * Math.PI) / 6
        return [x + Math.cos(a) * 0.6, s + 1.94 + Math.sin(a) * 0.6, -0.245]
      }
      k.tri([x, s + 1.94, -0.245], p(i), p(i + 1), tone.glass)
      if (i) {
        const a = (i * Math.PI) / 6
        k.box(
          x + Math.cos(a) * 0.32,
          s + 1.94 + Math.sin(a) * 0.32,
          -0.235,
          0.6,
          0.025,
          0.02,
          tone.white,
          0,
          0,
          a
        )
      }
    }
    // Balcony over the tile-hung gable.
    const w = end - porchWest,
      c = (end + porchWest) / 2
    k.box(c, s - 0.1, 0.45, w, 0.12, 0.95, '#3a3431')
    for (let i = 0; i < 5; i++) k.box(porchWest + 0.2 + i * 0.55, s - 0.28, 0.42, 0.07, 0.24, 0.85, '#3a3431')
    k.box(c, s + 0.95, 0.88, w, 0.05, 0.05, tone.white)
    k.box(c, s + 0.07, 0.88, w, 0.04, 0.04, tone.white)
    for (let i = 0; i <= 18; i++) k.box(porchWest + (i * w) / 18, s + 0.5, 0.88, 0.022, 0.86, 0.022, tone.white)
    k.box(porchWest, s + 0.95, 0.44, 0.04, 0.05, 0.9, tone.white)
    for (let i = 1; i < 6; i++) k.box(porchWest, s + 0.5, i * 0.15, 0.022, 0.86, 0.022, tone.white)
  })
  k.at(west, 0, mid, -Math.PI / 2, () => {
    const h = (south - north) / 2
    hung(-h, h, foot, top)
    k.tri([-h, top, 0], [h, top, 0], [0, peak, 0], louvre)
    // Seven dark gaps between the slats, running up to the barge boards.
    for (let i = 0; i < 7; i++) {
      const y = top + 0.2 + i * 0.085,
        u = (h * (peak - 0.25 - y)) / (peak - top)
      rect(k, -u, u, y, y + 0.035, '#2b3231', 0.02)
    }
    const d = Math.hypot(h, peak - top) + 0.35,
      a = Math.atan2(peak - top, h)
    for (const side of [-1, 1])
      k.box((side * (h + 0.3)) / 2, (peak + top) / 2 - 0.2, 0.18, d, 0.24, 0.09, '#6b4034', 0, 0, -side * a)
    k.box(0, top - 0.02, 0.06, 2 * h, 0.12, 0.14, louvre)
  })
  const e = (peak - top) / (south - mid)
  const low = top - 0.3 * e
  panel(
    k,
    [
      [west - 0.25, low, south + 0.3],
      [end, low, south + 0.3],
      [end, peak, mid],
      [west - 0.25, peak, mid],
    ],
    tone.slate
  )
  // The balcony recess shelters below a longer slope.
  panel(
    k,
    [
      [porchWest - 0.2, low - 0.5 * e, south + 0.8],
      [end + 0.4, low - 0.5 * e, south + 0.8],
      [end + 0.4, low + 0.02, south + 0.3],
      [porchWest - 0.2, low + 0.02, south + 0.3],
    ],
    tone.slate
  )
  k.box(
    (porchWest + end) / 2 + 0.1,
    low - 0.5 * e - 0.04,
    south + 0.78,
    end - porchWest + 0.6,
    0.12,
    0.08,
    '#6b4034'
  )
  panel(
    k,
    [
      [end, low, north - 0.3],
      [west - 0.25, low, north - 0.3],
      [west - 0.25, peak, mid],
      [end, peak, mid],
    ],
    tone.slate
  )
  k.box((west + end) / 2, low - 0.03, south + 0.28, end - west + 0.3, 0.14, 0.08, '#6b4034')
  ridge(k, [west - 0.25, peak, mid], [end, peak, mid], false)
  // Broad buff chimney behind the ridge.
  k.box(50, 19.1, north - 0.15, 1.4, 2, 0.9, tone.buff)
  k.box(50, 20.05, north - 0.15, 1.52, 0.14, 1.02, tone.buff)
  k.box(50, 20.17, north - 0.15, 1.62, 0.1, 1.12, tone.verge)
}
