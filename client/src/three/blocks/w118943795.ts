import type { Kit } from '../kit'
import {
  archRing,
  archTop,
  buttress,
  decorated,
  foil,
  light,
  plate,
  pointedWindow,
  reveal,
  ribbon,
  tileSlope,
  windowHole,
  type Arch,
  type Pt,
} from '../regional/bodleyMasonry'
import type { BuildingDetail } from './types'

// The parish inventory (2025, pp. 10–13) distinguishes the south aisle's
// eastern light, the blocked tower window, and both orders of lucarnes.
// https://standrews-chesterton.org/wp-content/uploads/2025/02/2025.Statement-of-Significance.1.pdf
// https://historicengland.org.uk/listing/the-list/list-entry/1112541
// https://www.geograph.org.uk/photo/5256684 (north approach, 21 Dec 2016)
// Axes follow the south aisle of w118943795. The EA composite's 4.9 / 10.2
// range covers aisle and nave, not the steeple. Its heights are estimates.
const stone = 'portland:#e0d6be',
  mould = 'stone:#cfc3ac',
  wall = 'rubble:#d1c6b0'
const plinth = 'stone:#b9af9d',
  slate = 'slate:#7e8589',
  lead = 'metal:#858687'
const dark = '#25262a',
  pane = 'leaded:#57636a',
  oak = '#684d36'
const sides = [-1, 1],
  right = Math.PI / 2
const end = 23.55,
  east = 36.3,
  north = -7.22,
  south = 11.29
const base = -0.48
const rectangle = (l: number, r: number, b: number, t: number): Pt[] => [
  [l, b],
  [r, b],
  [r, t],
  [l, t],
]

type Opening = Arch & { panes: number; kind?: 'east' | 'early' | 'door' | 'porch' | 'belfry' | 'stained' }
function door(k: Kit, a: Opening) {
  const depth = a.kind === 'porch' ? 2.74 : 0.27
  const inner = archRing(a, 0, 0)
  reveal(k, windowHole(a, 0), inner, 0, depth, a.kind === 'porch' ? wall : stone)
  plate(k, inner, [], -depth, oak)
  for (let i = 1; i < 12; i++) {
    const x = a.x + a.w * (i / 12 - 0.5),
      h = archTop(a, x) - a.sill
    k.box(x, a.sill + h / 2, 0.012 - depth, 0.017, h, 0.024, '#34281f')
  }
  for (const s of sides) {
    for (const y of [0.42, 1.56]) k.box(a.x + s * a.w * 0.33, y, 0.025 - depth, a.w * 0.33, 0.058, 0.032, dark)
    k.box(a.x + s * 0.11, 1.08, 0.067 - depth, 0.036, 0.26, 0.09, 'metal:#a7945d')
    k.box(a.x + s * (a.w / 2 + 0.21), a.spring / 2, 0.014, 0.18, a.spring, 0.14, stone)
  }
  const head = archRing(a, 0.226, 0).slice(2)
  ribbon(k, head, 0.21, -0.016, 0.12, stone)
  k.box(a.x, a.sill - 0.05, 0.04, a.w + 0.46, 0.105, 0.42, plinth)
  if (a.kind === 'porch') {
    // Draught doors inside the arch, with the two wooden leaves behind.
    for (const s of sides) {
      k.box(a.x + s * a.w * 0.244, 1.08, -1.96, a.w * 0.472, 2.1, 0.018, 'plateGlass:#96acae')
      k.box(a.x + s * 0.046, 1.08, -1.91, 0.045, 2.11, 0.064, dark)
      k.box(a.x + s * 0.136, 1.07, -1.87, 0.026, 0.5, 0.049, 'metal:#c2b9a4')
    }
    k.box(a.x, 2.125, -1.95, a.w, 0.105, 0.11, dark)
  }
}

// The narrow vertical lights of the later windows continue into the head.
// The chancel's five lower lights have a second tier of slender tracery above.
function perpendicular(a: Opening) {
  const pitch = a.w / a.panes
  const holes: Pt[][] = []
  for (let i = 0; i < a.panes; i++) {
    const x = a.x + pitch * (i + 0.5 - a.panes / 2),
      w = pitch - 0.092
    const top = archTop(a, x + (Math.sign(x - a.x) * w) / 2) - 0.06
    const apex = a.kind === 'east' ? a.spring + 0.11 : Math.min(top + 0.17, a.spring + pitch * 0.6)
    holes.push(light(x, w, a.sill + 0.02, apex - w * 0.77, apex, 0.25))
    if (a.kind === 'east') {
      for (const s of sides) {
        const u = x + s * pitch * 0.24
        const high = archTop(a, u + Math.sign(u - a.x) * pitch * 0.13) - 0.05
        if (high > apex + 0.42) holes.push(light(u, w * 0.38, apex + 0.105, high - 0.27, high))
      }
    }
  }
  if (a.kind !== 'east' && a.panes > 1)
    for (let i = 1; i < a.panes; i++) {
      const x = a.x + pitch * (i - a.panes / 2)
      const h = archTop(a, x),
        r = Math.min(pitch * 0.23, (h - a.spring - pitch * 0.5) * 0.42)
      if (r > 0.05) holes.push(foil(x, h - r - 0.108, r))
    }
  return holes
}

function elevation(k: Kit, outline: Pt[], lights: Opening[], tint = wall) {
  const drop = (a: Opening) => (a.kind === 'door' || a.kind === 'porch' ? 0 : 0.18)
  plate(
    k,
    outline,
    lights.map((a) => windowHole(a, drop(a))),
    0,
    tint
  )
  for (const a of lights) {
    if (a.kind === 'porch' || a.kind === 'door') {
      door(k, a)
      continue
    }
    const bell = a.kind === 'belfry',
      early = bell || a.kind === 'early'
    const glass = bell ? dark : a.kind === 'east' || a.kind === 'stained' ? 'leaded:#424357' : pane
    const tracery = early ? decorated(a, 2) : perpendicular(a)
    pointedWindow(
      k,
      a,
      tracery,
      { stone, mould, glass },
      { drop: drop(a), depth: bell ? 0.39 : 0.24, hood: a.w > 1.25 }
    )
    if (bell) {
      for (let i = 0; i < 8; i++)
        k.box(a.x, a.sill + 0.14 + i * 0.205, -0.492, a.w - 0.04, 0.07, 0.086, '#645c50', 0.37)
    } else {
      for (let y = a.sill + 0.54; y < a.spring - 0.14; y += 0.63)
        k.box(a.x, y, -0.329, a.w - 0.038, 0.025, 0.029, '#383838')
    }
  }
}

// Cover the junction of masonry and lead without a rim of coplanar faces.
function battlement(k: Kit, w: number, y: number, n: number, h = 0.44) {
  const pitch = w / n
  k.box(0, y - 0.047, -0.13, w, 0.118, 0.394, mould)
  k.box(0, y + 0.146, -0.13, w - 0.01, 0.277, 0.29, stone)
  k.box(0, y + 0.295, -0.13, w + 0.02, 0.085, 0.358, plinth)
  for (let i = 0; i < n; i++) {
    const x = pitch * (i + 0.5 - n / 2)
    k.box(x, y + 0.317 + h / 2, -0.13, pitch * 0.57, h, 0.31, stone)
    k.box(x, y + 0.313 + h, -0.13, pitch * 0.62, 0.078, 0.37, mould)
  }
}

function plinthCourse(k: Kit, x: number, w: number) {
  k.box(x, 0.058, 0.045, w, 0.95, 0.128, plinth)
  k.box(x, 0.568, 0.05, w + 0.014, 0.104, 0.181, mould)
}
function spout(k: Kit, x: number, y: number) {
  k.box(x, y, 0.246, 0.225, 0.26, 0.59, plinth, -0.13)
  k.box(x, y + 0.046, 0.51, 0.272, 0.315, 0.24, mould, -0.11)
  k.box(x, y + 0.064, 0.634, 0.13, 0.068, 0.023, dark)
}

function aisle(k: Kit, s: number) {
  const z = s > 0 ? south : north,
    inner = s > 0 ? 6.1 : -0.82,
    yaw = s > 0 ? 0 : Math.PI
  const step = end / 7
  k.at(end / 2, 0, z, yaw, () => {
    const lights: Opening[] = []
    if (s > 0)
      lights.push({ x: -step * 3, w: 1.35, sill: 0.04, spring: 1.82, apex: 2.72, panes: 0, kind: 'door' })
    for (let j = -2; j <= 3; j++) {
      const early = j === 3 && s > 0
      lights.push({
        x: s * j * step,
        w: early ? 1.44 : 1.91,
        sill: 1.27,
        spring: early ? 2.92 : 3.17,
        apex: 4.25,
        panes: early ? 2 : 3,
        kind: early ? 'early' : (s > 0 && j >= 1) || (s < 0 && j === -1) ? 'stained' : undefined,
      })
    }
    elevation(k, rectangle(-end / 2, end / 2, base, 4.93), lights)
    plinthCourse(k, (s * step) / 2, step * 6)
    battlement(k, end, 4.91, 13)
    for (let i = 1; i < 7; i++) {
      const x = s * (i - 3.5) * step
      if (s > 0)
        buttress(
          k,
          x,
          0.45,
          base,
          [
            [1.3, 0.63],
            [3.96, 0.43],
          ],
          mould,
          stone
        )
      else if (i > 1 && i % 2 === 0) spout(k, x, 4.74)
    }
    if (s < 0) {
      // The 1797 memorial is represented by the plaque, with no invented text.
      k.box(1.68, 1.23, 0.05, 0.81, 1.09, 0.117, 'stone:#8c867d')
      k.box(1.68, 1.26, 0.116, 0.72, 0.97, 0.039, 'portland:#d4cebc')
      k.box(1.68, 1.83, 0.093, 0.9, 0.115, 0.21, mould)
    }
  })
  tileSlope(
    k,
    [s > 0 ? 0 : end, 4.9, z],
    [s > 0 ? end : 0, 4.9, z],
    [s > 0 ? end : 0, 6.54, inner],
    [s > 0 ? 0 : end, 6.54, inner],
    lead
  )
  k.at(end / 2, 0, inner, yaw, () => {
    const lights: Opening[] = Array.from({ length: 7 }, (_, i) => ({
      x: (i - 3) * step,
      w: 1.36,
      sill: 6.98,
      spring: 7.72,
      apex: 8.5,
      panes: 2,
    }))
    elevation(k, rectangle(-end / 2, end / 2, 6.46, 9.12), lights)
    battlement(k, end, 9.08, 14, 0.375)
  })
  tileSlope(
    k,
    [s > 0 ? 0 : end, 9.09, inner],
    [s > 0 ? end : 0, 9.09, inner],
    [s > 0 ? end : 0, 10.2, 2.64],
    [s > 0 ? 0 : end, 10.2, 2.64],
    lead
  )
  // Returns slope under the clerestory, with a window at each exposed end.
  for (const f of sides) {
    if (s < 0 && f > 0) {
      // The aisle roof drops to the lower vestry, behind the east gable.
      k.at(end, 0, 0, right, () =>
        plate(
          k,
          [
            [0.82, 5.46],
            [-north, 4.23],
            [-north, 4.94],
            [0.82, 6.55],
          ],
          [],
          0,
          wall
        )
      )
      continue
    }
    const left = Math.min(-f * z, -f * inner),
      rightEdge = Math.max(-f * z, -f * inner)
    k.at(f > 0 ? end : 0, 0, 0, f * right, () => {
      const x = (left + rightEdge) / 2
      const atLeft = left === -f * z
      elevation(
        k,
        [
          [left, base],
          [rightEdge, base],
          [rightEdge, atLeft ? 6.55 : 4.93],
          [left, atLeft ? 4.93 : 6.55],
        ],
        [{ x, w: 2.16, sill: 1.21, spring: 3.24, apex: 4.52, panes: 3, kind: 'stained' }]
      )
      plinthCourse(k, x, rightEdge - left)
      if (f > 0) spout(k, x - 0.99, 4.92)
    })
  }
}

function chancel(k: Kit) {
  // The wide north vestry and organ chamber hide one side of the chancel.
  const l = east - end
  k.at(end + l / 2, 0, north, Math.PI, () => {
    elevation(k, rectangle(-l / 2, l / 2, base, 4.27), [
      { x: 3.87, w: 1.55, sill: 1.25, spring: 2.75, apex: 3.73, panes: 2 },
      { x: -1.08, w: 1.21, sill: 0.025, spring: 1.94, apex: 2.78, panes: 0, kind: 'door' },
      { x: -4.24, w: 1.51, sill: 1.28, spring: 2.57, apex: 3.54, panes: 2 },
    ])
    k.box(0, 4.22, 0.06, l, 0.154, 0.187, mould)
  })
  tileSlope(k, [east, 4.26, north], [end, 4.26, north], [end, 5.6, -0.46], [east, 5.6, -0.46], slate)
  k.at(east, 0, 0, right, () => {
    elevation(
      k,
      [
        [0.46, base],
        [-north, base],
        [-north, 4.27],
        [0.46, 5.61],
      ],
      [{ x: 3.86, w: 1.64, sill: 1.37, spring: 2.7, apex: 3.77, panes: 2 }]
    )
    plinthCourse(k, 3.84, 6.76)
    // The east window has a very different scale from the small north lights.
    elevation(
      k,
      [
        [-5.69, base],
        [0.46, base],
        [0.46, 6.55],
        [-2.615, 9.03],
        [-5.69, 6.55],
      ],
      [{ x: -2.615, w: 3.84, sill: 1.21, spring: 4.84, apex: 7.54, panes: 5, kind: 'east' }]
    )
    plinthCourse(k, -2.615, 6.15)
    for (const s of sides) {
      buttress(
        k,
        -2.615 + s * 2.783,
        0.485,
        base,
        [
          [1.47, 0.72],
          [4.46, 0.48],
          [5.68, 0.25],
        ],
        mould,
        stone
      )
      k.box(-2.615 + s * 1.5375, 7.82, -0.075, 4.05, 0.17, 0.32, stone, 0, 0, -s * Math.atan2(2.48, 3.075))
    }
    k.box(-2.615, 9.33, -0.075, 0.087, 0.88, 0.13, mould)
    k.box(-2.615, 9.52, -0.075, 0.48, 0.1, 0.11, mould)
  })
  for (const s of sides) {
    const z = s > 0 ? 5.69 : -0.46
    k.at(end + l / 2, 0, z, s > 0 ? 0 : Math.PI, () => {
      const windows: Opening[] =
        s > 0
          ? [-4.15, 0, 4.15].map((x) => ({ x, w: 2.17, sill: 1.47, spring: 4.08, apex: 5.63, panes: 3 }))
          : []
      elevation(k, rectangle(-l / 2, l / 2, s > 0 ? base : 5.48, 6.55), windows)
      k.box(0, 6.49, 0.062, l, 0.14, 0.175, mould)
      if (s < 0) return
      for (const x of [-2.08, 2.08, l / 2 - 0.3])
        buttress(
          k,
          x,
          0.51,
          base,
          [
            [1.62, 0.72],
            [4.38, 0.5],
            [5.69, 0.23],
          ],
          mould,
          stone
        )
      plinthCourse(k, 0, l)
    })
    tileSlope(
      k,
      [s > 0 ? end : east, 6.55, z],
      [s > 0 ? east : end, 6.55, z],
      [s > 0 ? east : end, 8.98, 2.615],
      [s > 0 ? end : east, 8.98, 2.615],
      slate
    )
  }
  k.box((end + east) / 2, 8.993, 2.615, l, 0.125, 0.187, lead)
  // Close the raised ends of the nave above the tower and chancel junctions.
  for (const s of sides)
    k.at(s > 0 ? end : 0, 0, 2.64, s * right, () => {
      plate(
        k,
        [
          [-3.46, base],
          [3.46, base],
          [3.46, 9.1],
          [0, 10.2],
          [-3.46, 9.1],
        ],
        [],
        0,
        wall
      )
      if (s > 0)
        for (const j of sides) k.box(j * 1.73, 9.69, -0.093, 3.71, 0.187, 0.273, mould, 0, 0, -j * 0.307)
    })
}

function porch(k: Kit) {
  k.at(1.88, 0, -10.89, Math.PI, () => {
    elevation(
      k,
      rectangle(-1.88, 1.88, base, 4.08),
      [{ x: 0, w: 1.93, sill: 0.015, spring: 2.08, apex: 3.33, panes: 0, kind: 'porch' }],
      mould
    )
    battlement(k, 3.76, 4.06, 4)
    k.box(0, 4.03, -1.835, 3.76, 0.14, 3.67, lead)
    for (const s of sides) {
      buttress(
        k,
        1.56 * s,
        0.426,
        base,
        [
          [1.3, 0.34],
          [3.37, 0.206],
        ],
        stone,
        mould
      )
      k.box(1.6 * s, 4.86, -0.196, 0.303, 0.59, 0.305, mould)
      k.cyl(1.6 * s, 5.49, -0.196, 0.03, 0.239, 0.745, stone, 4, 0, Math.PI / 4)
      k.at(1.88 * s, 0, -1.835, s * right, () => {
        elevation(k, rectangle(-1.835, 1.835, base, 4.08), [
          { x: 0, w: 1.34, sill: 1.38, spring: 2.72, apex: 3.56, panes: 2 },
        ])
        battlement(k, 3.67, 4.06, 4)
        plinthCourse(k, 0, 3.67)
      })
    }
  })
}

const deck = 16.5,
  tip = 32.82
function steeple(k: Kit) {
  for (let i = 0; i < 4; i++)
    k.at(0, 0, 0, i * right, () => {
      const w = i % 2 === 0 ? 5.36 : 5.8
      k.at(0, 0, i % 2 === 0 ? 2.9 : i === 1 ? 2.696 : 2.68, 0, () => {
        const bell: Opening = {
          x: 0,
          w: 1.69,
          sill: 11.79,
          spring: 13.94,
          apex: 15.37,
          panes: 2,
          kind: 'belfry',
        }
        // Only the belfry rises clear of the nave at the east.
        elevation(k, rectangle(-w / 2, w / 2, i === 1 ? 9.02 : base, deck), [bell])
        battlement(k, w, deck - 0.02, 5, 0.62)
        for (const s of sides) {
          const reach = (w - 2.17) / 2
          k.box(s * (w / 2 - reach / 2), 13.79, 0.042, reach, 0.118, 0.179, mould)
          spout(k, s * w * 0.29, 16.18)
          if (i !== 1)
            buttress(
              k,
              s * (w / 2 - 0.42),
              0.64,
              base,
              [
                [1.47, 0.69],
                [5.59, 0.573],
                [10.43, 0.406],
                [14.46, 0.218],
              ],
              mould,
              stone
            )
        }
        if (i === 1) return
        plinthCourse(k, 0, w)
        for (const y of [1.43, 5.55, 10.39]) k.box(0, y, 0.042, w + 0.07, 0.159, 0.213, mould)
        if (i === 3) {
          // Blocked west window and the staggered slits of the internal stair.
          const infill = { x: 0, w: 1.87, sill: 1.61, spring: 4.08, apex: 5.37 }
          const ring = archRing(infill)
          plate(k, ring, [], 0.028, 'rubble:#b8ab94')
          ribbon(k, [...ring, ring[0]], 0.14, 0.01, 0.115, stone)
          for (const [x, y] of [
            [-0.41, 2.08],
            [0.39, 3.11],
            [0.04, 4.22],
          ])
            k.box(x, y, 0.052, 0.143, 0.62, 0.05, dark)
        }
      })
    })
  k.box(0, deck - 0.055, 0, 5.36, 0.103, 5.8, lead)
  // Eight dressed faces. Alternate the single high and double low dormers.
  const apothem = 2.17,
    half = apothem * Math.tan(Math.PI / 8)
  for (let i = 0; i < 8; i++)
    k.at(0, 0, 0, (i * Math.PI) / 4, () => {
      k.tri([-half, deck, apothem], [half, deck, apothem], [0, tip, 0], mould, [
        [-half, 0],
        [half, 0],
        [0, tip - deck],
      ])
      k.rod(half, deck, apothem, 0, tip, 0, 0.048, stone, 5)
      const paired = i % 2 === 0
      const y = paired ? 21.17 : 26.11,
        w = paired ? 1.13 : 0.576,
        h = paired ? 1.3 : 0.87
      const z = (apothem * (tip - y)) / (tip - deck) + 0.08
      k.box(0, y + h / 2, z - 0.275, w, h, 0.55, mould)
      k.box(0, y, z - 0.14, w + 0.13, 0.126, 0.39, stone)
      for (const s of sides) {
        k.box(s * w * 0.243, y + h * 1.215, z - 0.228, w * 0.69, 0.118, 0.71, stone, 0, 0, -s * 0.895)
        if (paired) k.box(s * w * 0.473, y + h * 0.82, z + 0.02, 0.096, h * 0.85, 0.13, stone)
      }
      k.tri([-w / 2, y + h, z], [w / 2, y + h, z], [0, y + h * 1.49, z], mould)
      for (let j = 0; j < (paired ? 2 : 1); j++) {
        const x = paired ? w * (j - 0.5) * 0.41 : 0
        plate(k, light(x, paired ? 0.36 : 0.26, y + 0.12, y + h * 0.68, y + h * 0.894), [], z + 0.015, dark)
      }
      if (paired) plate(k, foil(0, y + h * 1.038, 0.156), [], z + 0.018, dark)
      k.cyl(0, y + h * 1.55, z, 0.012, 0.105, 0.374, stone, 5)
    })
  k.cyl(0, tip, 0, 0.083, 0.169, 0.44, stone, 8)
  k.ball(0, tip + 0.24, 0, 0.177, 0.151, 0.177, 'metal:#a89c65')
  k.box(0, tip + 0.773, 0, 0.045, 1.11, 0.05, dark)
  k.box(0, tip + 0.96, 0, 0.627, 0.052, 0.043, dark)
}

const model: BuildingDetail = {
  id: 'w118943795',
  name: 'St Andrew’s Church, Chesterton',
  aliases: ['Chesterton Parish Church', 'St Andrew’s Chesterton'],
  view: [1524.9, -1310.98, 1515.2, -1273.7, 12.1],
  wall,
  roof: slate,
  eaves: 9.1,
  roofRise: 1.1,
  mass(k, { points }) {
    if (points.length !== 12) return false
    k.at(points[10][0], 0, points[10][1], 0.183, () => {
      for (const s of sides) aisle(k, s)
      chancel(k)
      porch(k)
      k.at(-2.68, 0, 2.9, 0, () => steeple(k))
    })
    return true
  },
}
export default model
