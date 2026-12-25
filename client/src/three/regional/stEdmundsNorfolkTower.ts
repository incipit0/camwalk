import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel, type P3 } from './stEdmundsShell'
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
// All dimensions use the range's axes, with X east along the drive.
const cx = 57.6,
  cz = 37.5,
  porch = 2.8,
  fascia = 4,
  eaves = 18.6
// South, south-east, east, north-east, north, then round the hidden west.
const octagon = (r: number): Vec2[] => {
  const s = r * Math.tan(Math.PI / 8)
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
const bands = [
  [4, 1.5],
  [7.6, 1.5],
  [10.8, 1.5],
  [13.6, 1.55],
]
const lantern = [16.8, 1.75]

export function tower(k: Kit) {
  along(k, octagon(4.1), (w, i) => {
    const glazed = i > 0 && i < 4
    let y = fascia
    for (const [s, h] of [...(glazed ? bands : []), lantern]) {
      rect(k, -w / 2, w / 2, y, s, tone.buff)
      ribbon(k, 0, s, w, h, 5, glazed)
      y = s + h
    }
    if (i === 2) shield(k)
    if (i > 4) return
    // The grey fascia carries simple line reliefs of birds and leaves.
    k.box(0, (porch + fascia) / 2, -0.09, w + 0.05, fascia - porch, 0.3, tone.granite)
    k.box(0, fascia, 0.02, w + 0.07, 0.06, 0.14, tone.timber)
    if (glazed) for (const x of [-1.05, 0, 1.05]) (x ? bird : leaf)(k, x, 3.38, x < 0 ? 1 : -1)
  })
  const roof = octagon(4.62),
    under = octagon(4.05)
  along(k, octagon(4.6), (w) => {
    k.box(0, eaves, -0.02, w, 0.2, 0.1, '#57362c')
    k.box(0, eaves + 0.1, 0.02, w + 0.02, 0.09, 0.12, tone.iron)
  })
  const peak: P3 = [cx, 20.05, cz]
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

function finial(k: Kit) {
  const gold = 'metal:#d9ac3f',
    blue = '#2f7fb4'
  k.cyl(cx, 20.35, cz, 0.05, 0.09, 0.7, '#5a635f', 8)
  k.cyl(cx, 20.8, cz, 0.3, 0.2, 0.22, gold, 8)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    k.box(cx + Math.cos(a) * 0.28, 20.97, cz + Math.sin(a) * 0.28, 0.09, 0.18, 0.09, gold)
  }
  k.box(cx, 21.15, cz, 0.14, 0.42, 0.16, blue, 0, 0, 0.2)
  k.box(cx + 0.1, 21.4, cz, 0.16, 0.09, 0.08, blue)
  for (const side of [-1, 1]) k.box(cx - 0.06, 21.28, cz + side * 0.2, 0.08, 0.4, 0.2, blue, side * 0.7)
}

function shield(k: Kit) {
  // Terracotta relief on the east face, about 1.6 m wide.
  const clay = 'brick:#efa07a',
    y = 5.75,
    w = 0.76,
    z = 0.03
  k.box(0, y + 1.6, z, 2 * w, 0.06, 0.06, clay)
  for (const side of [-1, 1]) {
    k.box(side * w, y + 1.14, z, 0.06, 0.95, 0.06, clay)
    k.box(side * w * 0.79, y + 0.42, z, 0.06, 0.62, 0.06, clay, 0, 0, side * -0.55)
    k.box(side * w * 0.33, y + 0.08, z, 0.6, 0.06, 0.06, clay, 0, 0, side * 0.36)
  }
  k.box(0, y + 0.8, z, 0.05, 1.55, 0.05, clay)
  k.box(0, y + 0.82, z, 1.45, 0.05, 0.05, clay)
  k.box(-0.37, y + 1.22, z, 0.7, 0.16, 0.05, clay, 0, 0, -0.75)
  for (let i = 0; i < 3; i++) k.box(0.37, y + 1.02 + i * 0.2, z, 0.52, 0.07, 0.05, clay)
  for (let i = 0; i < 8; i++)
    k.box(-0.62 + (i % 4) * 0.17, y + 0.68 - ((i % 2) + (i > 3 ? 2 : 0)) * 0.16, z, 0.16, 0.15, 0.05, clay)
  k.box(0.33, y + 0.5, z, 0.16, 0.42, 0.05, clay, 0, 0, 0.35)
  k.box(0.33, y + 0.52, z, 0.44, 0.07, 0.05, clay, 0, 0, -0.35)
}

// Line reliefs on the porch fascia, simplified from the photographs.
const groove = '#eceeee'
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
    const placed = line.map(([u, v]): Vec2 => [x + way * u, y + v])
    stroke(k, way > 0 ? placed : placed.reverse(), 0.016, 0.063, groove)
  }
}
function leaf(k: Kit, x: number, y: number) {
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5 + 0.3
    const at = (r: number, turn: number): Vec2 => [x + Math.cos(a + turn) * r, y + Math.sin(a + turn) * r]
    stroke(k, [at(0.04, 0), at(0.17, 0.3), at(0.31, 0), at(0.17, -0.3), at(0.04, 0)], 0.014, 0.063, groove)
  }
}

/** Open porch with the Porters' Lodge entrance on its back wall. */
function lodge(k: Kit) {
  const back = 57.6,
    r = 4.1,
    s = r * Math.tan(Math.PI / 8)
  const floor: Vec2[] = [
    [back, cz + r],
    [cx + s, cz + r],
    [cx + r, cz + s],
    [cx + r, cz - s],
    [cx + s, cz - r],
    [back, cz - r],
  ]
  deck(k, floor, 0, 'flags:#d9d3c5')
  deck(k, floor, porch, '#b9b4aa', true)
  along(k, floor, (w) => {
    k.box(0, -0.3, -0.06, w, 0.6, 0.16, 'stone:#d9d1bd')
  })
  for (const [x, z] of [
    [cx + s - 0.12, cz + r - 0.3],
    [cx + r - 0.3, cz + s - 0.12],
    [cx + r - 0.3, cz - s + 0.12],
    [cx + s - 0.12, cz - r + 0.3],
  ])
    k.at(x, 0, z, Math.PI / 8, () => {
      k.cyl(0, 1.27, 0, 0.27, 0.335, 2.46, tone.granite, 16)
      k.cyl(0, 2.57, 0, 0.37, 0.28, 0.14, tone.granite, 16)
      k.box(0, 2.71, 0, 0.8, 0.18, 0.8, tone.granite, 0, -Math.PI / 8)
      k.cyl(0, 0.04, 0, 0.38, 0.38, 0.08, tone.granite, 16)
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        k.box(Math.sin(a) * 0.303, 1.27, Math.cos(a) * 0.303, 0.03, 2.4, 0.02, '#8f9396', -0.0265, a)
      }
    })
  // Blue screen with three glazed oak doors, seen behind the columns.
  k.at(back, 0, cz, Math.PI / 2, () => {
    const blue = '#1f78b4',
      oak = '#9a5f34'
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
        k.box(u, 1.3, 0.125, 0.03, 1.5, 0.02, oak)
        for (const y of [0.92, 1.3, 1.68]) k.box(u, y, 0.125, 0.66, 0.03, 0.02, oak)
        k.box(u, 0.3, 0.116, 0.7, 0.36, 0.02, '#7d4a28')
        k.box(u + (n === 1 ? 0.38 : i ? -0.41 : 0.41), 1.08, 0.14, 0.03, 0.34, 0.05, 'metal:#b7b2a4')
      }
    }
    for (const x of [-1.55, 1.35, 3.1]) k.box(x, 1.45, 0.075, 0.46, 1.9, 0.02, '#3c9bd8')
    // Lanterns hang from the soffit between the columns.
    for (const x of [-1.75, 1.75]) {
      k.box(x, 2.68, 2.2, 0.025, 0.26, 0.025, tone.iron)
      k.cyl(x, 2.4, 2.2, 0.11, 0.07, 0.28, 'glass:#8c8a78', 6)
      k.cyl(x, 2.58, 2.2, 0.02, 0.14, 0.1, tone.iron, 6)
    }
  })
}

/** Square stair block with a canted north-east corner. */
export function stairBlock(k: Kit) {
  const top = 17.7,
    path: Vec2[] = [
      [49.5, 34.1],
      [57.5, 34.1],
      [57.5, 31.4],
      [56.4, 30.15],
      [49.5, 30.15],
      [49.5, 34.1],
    ]
  const stone = [
    { x: -0.02, s: 1.7, w: 1.6, h: 1.85 },
    { x: -0.02, s: 5, w: 1.6, h: 1.2 },
    { x: -0.02, s: 8, w: 1.6, h: 1.15 },
  ]
  const brown = [
    [10.3, 1.45],
    [13, 1.4],
    [16.3, 0.7],
  ]
  along(k, path, (w, i) => {
    if (i === 0) rect(k, -w / 2, w / 2, 8, top, tone.buff)
    else if (i === 1) {
      // The octagon hides the first 70 cm of this face.
      openWall(k, -w / 2, w / 2, -0.6, 6.6, stone, tone.mottled)
      openWall(k, -w / 2, w / 2, 6.6, 9.7, stone, tone.brown)
      rect(k, -w / 2, w / 2, 9.7, top, tone.buff)
      for (const { x, s, w, h } of stone) stoneCasement(k, x, s, w, h, 3, s < 2 ? 1.25 : 0)
      for (const [s, h] of brown) ribbon(k, w / 2 - 0.6, s, 1.2, h, 2)
      flagpole(k, -w / 2 + 0.95)
    } else if (i === 2) {
      rect(k, -w / 2, w / 2, -0.6, 6.6, tone.mottled)
      rect(k, -w / 2, w / 2, 6.6, 9.7, tone.brown)
      rect(k, -w / 2, w / 2, 9.7, top, tone.buff)
      for (const [s, h] of brown) ribbon(k, -0.12, s, w - 0.24, h, 2)
    } else if (i === 3) {
      rect(k, -w / 2, w / 2, -0.5, 9.7, tone.mottled)
      rect(k, -w / 2, w / 2, 9.7, top, tone.buff)
    } else {
      // Two rows of three small stair windows look west over the slates.
      const holes: Hole[] = []
      for (const s of [14.4, 16.25]) for (const x of [-1.05, 0.15, 1.35]) holes.push({ x, s, w: 0.5, h: 0.5 })
      openWall(k, -w / 2, w / 2, 7.5, top, holes, tone.buff, 0.1)
      for (const { x, s } of holes) {
        k.box(x, s + 0.25, -0.08, 0.5, 0.5, 0.05, tone.timber)
        k.box(x, s + 0.25, -0.05, 0.38, 0.38, 0.02, tone.glass)
      }
    }
    k.box(0, top + 0.05, -0.1, w + 0.1, 0.14, 0.36, tone.ridge)
  })
  deck(k, path.slice(0, -1), top - 0.1, '#55585a')
  k.box(52.6, 18.05, 31.5, 1.5, 0.8, 1, 'metal:#aeb4b6')
  k.cyl(54.6, 17.85, 31.6, 0.4, 0.4, 0.5, '#dfe3e4', 8)
}

function flagpole(k: Kit, x: number) {
  k.cyl(x, 18.5, 0.28, 0.045, 0.075, 9, '#eeeeea', 8)
  k.ball(x, 23.07, 0.28, 0.1, 0.1, 0.1, '#eeeeea')
  for (const y of [14.2, 17.2]) k.box(x, y, 0.13, 0.16, 0.1, 0.34, tone.iron)
}

/** Slate-hung plant room with a louvred gable and a small south balcony. */
export function penthouse(k: Kit) {
  const west = 49.5,
    south = 38,
    north = 34.1,
    end = 54.3
  const mid = (south + north) / 2,
    top = 17.55,
    peak = 19.25,
    hang = 'slate:#fbffff'
  const porchWest = 51.55
  const door = { x: 52.85, s: 14.4, w: 1.5, h: 2.65 }
  k.at(0, 0, south, 0, () => {
    openWall(k, west, end, 8, top, [door], hang, 0.3)
    // Fanlight and French windows in white joinery.
    const { x, s } = door
    k.box(x, s + 1.32, -0.28, 1.5, 2.65, 0.05, tone.white)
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
    k.box(c, 14.3, 0.45, w, 0.12, 0.95, '#3a3431')
    for (let i = 0; i < 5; i++) k.box(porchWest + 0.2 + i * 0.55, 14.12, 0.42, 0.07, 0.24, 0.85, '#3a3431')
    k.box(c, 15.35, 0.88, w, 0.05, 0.05, tone.white)
    k.box(c, 14.47, 0.88, w, 0.04, 0.04, tone.white)
    for (let i = 0; i <= 18; i++) k.box(porchWest + (i * w) / 18, 14.9, 0.88, 0.022, 0.86, 0.022, tone.white)
    k.box(porchWest, 15.35, 0.44, 0.04, 0.05, 0.9, tone.white)
    for (let i = 1; i < 6; i++) k.box(porchWest, 14.9, i * 0.15, 0.022, 0.86, 0.022, tone.white)
  })
  k.at(west, 0, mid, -Math.PI / 2, () => {
    const h = (south - north) / 2
    rect(k, -h, h, 7.5, top, hang)
    k.tri([-h, top, 0], [h, top, 0], [0, peak, 0], '#4a4b4a')
    const rise = (peak - top) / h
    for (let y = top + 0.12; y < peak - 0.45; y += 0.17) {
      const w = 2 * ((peak - 0.3 - y) / rise)
      k.box(0, y, 0.03, w, 0.05, 0.08, '#b9bdb9', 0.5)
    }
    const d = Math.hypot(h, peak - top) + 0.35,
      a = Math.atan2(peak - top, h)
    for (const side of [-1, 1])
      k.box((side * (h + 0.3)) / 2, (peak + top) / 2 - 0.2, 0.18, d, 0.24, 0.09, '#6b4034', 0, 0, -side * a)
    k.box(0, top - 0.02, 0.06, 2 * h, 0.12, 0.14, tone.lead)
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
  k.box(50.3, 18.7, north - 0.15, 0.85, 3, 0.85, tone.buff)
  k.box(50.3, 20.1, north - 0.15, 1, 0.14, 1, tone.buff)
  k.box(50.3, 20.23, north - 0.15, 1.12, 0.12, 1.12, tone.verge)
}
