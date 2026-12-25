import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { kitchens } from '../regional/magdaleneKitchens'
import {
  coping,
  cut,
  dormerRoof,
  downpipe,
  dress,
  footing,
  frame,
  iron,
  lead,
  lights,
  pitch,
  plate,
  rect,
  stack,
  wall,
  weathered,
  type Lights,
  type Point,
} from '../regional/magdaleneRiver'
import { riverFacing, riverTrees } from '../regional/magdaleneRiverside'
import type { BuildingDetail } from './types'

// Bright’s Building, or Ramsay Hall, by Aston Webb and Ingress Bell, 1908–9.
// The mapped outline also holds the modern kitchens. The survey height
// is an average of both. The ridge, the kitchens and the north-east stack
// follow the 2022 lidar surface and the rest is scaled from photographs.
// https://historicengland.org.uk/listing/the-list/list-entry/1125502
// https://www.geograph.org.uk/photo/6958110
// https://www.geograph.org.uk/photo/5621154
// https://www.geograph.org.uk/photo/5106112
// https://commons.wikimedia.org/wiki/File:1125502_II_MAGDALENE_COLLEGE,_BRIGHT%27S_BUILDING_Cambridge_20260523_0001.jpg
// https://commons.wikimedia.org/wiki/File:Brights_Building_and_Second_Court_Wall,_Magdalene_College.jpg
// Eaves and other stacks are ±0.5 m and openings are ±0.3 m.
const brick = 'brick:#a0abb6',
  tile = 'slate:#cf9a80',
  mortar = 'brick:#8b949d',
  crown = 'brick:#8f938c'
const sides = [-1, 1]
const eaves = 8.6,
  ridge = 11.95,
  gutter = 8.93

const stoneLights = (
  x: number,
  sill: number,
  w: number,
  h: number,
  n: number,
  more: Partial<Lights> = {}
): Lights => ({
  x,
  sill,
  w,
  h,
  n,
  glazing: 'lead',
  arch: 0.14,
  head: 'label',
  ...more,
})
const plain = { arch: 0, head: 'plain' } as const

// A shallow bow of three lights on moulded corbels. The carved parapet has
// a coloured shield. Side lights are part of the same first-floor room.
function oriel(k: Kit, x: number) {
  const sill = 4.35,
    head = 6.2
  const bow: Vec2[] = [
    [-1.02, 0],
    [-0.94, 0.3],
    [-0.42, 0.52],
    [0.42, 0.52],
    [0.94, 0.3],
    [1.02, 0],
  ]
  k.at(x, 0, 0, 0, () => {
    const shape = (out: number, y: number): Point[] =>
      bow.map(([u, v]) => [u * (1 + out / 1.02), y, v ? v + out : 0])
    const course = (low: number, high: number, a: number, b: number, tint = dress) => {
      const p = shape(a, low),
        q = shape(b, high)
      for (let i = 1; i < p.length; i++) {
        const [c, d] = [p[i - 1], p[i]],
          [e, f] = [q[i - 1], q[i]]
        const run = Math.hypot(d[0] - c[0], d[2] - c[2]),
          rise = high - low
        const uv: Vec2[] = [
          [0, 0],
          [run, 0],
          [run, rise],
          [0, rise],
        ]
        k.tri(c, d, f, tint, [uv[0], uv[1], uv[2]])
        k.tri(c, f, e, tint, [uv[0], uv[2], uv[3]])
      }
      pitch(k, q, tint)
      pitch(k, p, tint)
    }
    course(3.62, 3.8, -0.62, -0.42, weathered)
    course(3.8, 3.98, -0.38, -0.2)
    course(3.98, 4.14, -0.14, -0.02)
    course(4.14, 4.35, 0.06, 0.06)
    course(6.2, 6.34, 0, 0.08)
    course(6.34, 7.34, 0, 0)
    course(7.34, 7.42, 0.07, 0.1, weathered)
    course(7.42, 7.5, 0.1, 0.02, lead)
    // Three glazed faces with mullions at each angle.
    for (let i = 2; i < bow.length - 1; i++) {
      const [a, b] = [bow[i - 1], bow[i]]
      wall(k, a, b, (w) => {
        const clear = w - 0.12
        const split = 5.25
        k.box(0, (sill + head) / 2, -0.12, clear, head - sill, 0.02, 'glass:#303b49')
        k.box(0, split, -0.05, clear, 0.1, 0.14, dress)
        const columns = Math.round(clear / 0.15)
        for (let j = 1; j < columns; j++)
          k.box(clear * (j / columns - 0.5), (sill + head) / 2, -0.105, 0.012, head - sill, 0.012, '#5d625f')
        for (let j = 1; j < 10; j++)
          k.box(0, sill + ((head - sill) * j) / 10, -0.104, clear, 0.012, 0.012, '#5d625f')
      })
    }
    for (const [u, v] of bow.slice(1, -1))
      k.cyl(u, (sill + head) / 2, v - 0.05, 0.075, 0.075, head - sill, dress, 8)
    for (const s of sides) k.box(s * 0.97, (sill + head) / 2, 0.1, 0.1, head - sill, 0.3, dress)
    k.box(0, 6.86, 0.56, 0.46, 0.62, 0.1, dress)
    plate(
      k,
      [
        [-0.15, 7.08],
        [-0.15, 6.8],
        [0, 6.62],
        [0.15, 6.8],
        [0.15, 7.08],
      ],
      [],
      x < 0 ? '#ddd6c4' : '#d8c27a',
      0.618
    )
    k.box(0, 6.86, 0.622, 0.05, 0.4, 0.006, x < 0 ? '#5d6b74' : '#3f5f8e', 0, 0, 0.7)
  })
}

// The gables on the river have stone shoulders and a moulded coping.
function cappedGable(k: Kit, x: number, w: number, foot: number, apex: number, depth = 0.4) {
  const h = w / 2
  for (const s of sides) {
    coping(k, [x + s * (h + 0.1), foot - 0.08], [x, apex + 0.05], weathered, depth, 0.11)
    k.box(x + s * (h - 0.06), foot - 0.2, 0.07 - depth / 2, 0.42, 0.34, depth, dress)
    k.box(x + s * (h + 0.09), foot - 0.02, 0.07 - depth / 2, 0.2, 0.2, depth + 0.02, dress)
  }
}

function riverFront(k: Kit, a: Vec2, b: Vec2, base: number) {
  wall(k, a, b, (w) => {
    const at = (left: number) => left - w / 2
    const dormers = [4.8, 10.1, 15.25].map((m) => ({ x: at(m), w: 2.8, back: 0, shoulder: 9.36, apex: 10.75 }))
    const windows: Lights[] = [
      stoneLights(at(0.95), 6.4, 0.86, 1.05, 2, plain),
      stoneLights(at(0.95), 3.55, 0.86, 1.15, 2),
      stoneLights(at(19.35), 6.4, 0.86, 1.05, 2, plain),
      stoneLights(at(19.35), 3.55, 0.86, 1.15, 2),
      stoneLights(at(19.4), 1.5, 0.42, 0.62, 1, plain),
      stoneLights(at(10.1), 4.45, 2.15, 1.65, 4),
      ...[4.8, 10.1, 15.25].map((m) => stoneLights(at(m), 1.35, 2.9, 1.6, 5)),
      ...dormers.map((d) => stoneLights(d.x, 7.72, 1.72, 1.24, 3, plain)),
      ...[4.8, 15.25].flatMap((m) =>
        sides.map((s) => stoneLights(at(m) + s * 1.52, 4.4, 0.46, 1.75, 1, { transom: 0.52, arch: 0.08 }))
      ),
    ]
    const top: Vec2[] = []
    for (const d of [...dormers].reverse())
      top.push(
        [d.x + 1.4, eaves],
        [d.x + 1.4, d.shoulder],
        [d.x, d.apex],
        [d.x - 1.4, d.shoulder],
        [d.x - 1.4, eaves]
      )
    plate(k, [[-w / 2, base], [w / 2, base], [w / 2, eaves], ...top, [-w / 2, eaves]], windows.map(cut), brick)
    for (const o of windows) lights(k, o)
    for (const m of [4.8, 15.25]) oriel(k, at(m))
    for (const d of dormers) {
      cappedGable(k, d.x, d.w, d.shoulder, d.apex, 0.34)
      dormerRoof(k, d, { eaves, rise: slope }, brick, tile)
    }
    // The gutter and its stone course stop against the dormers.
    const gaps = [-w / 2, ...dormers.flatMap((d) => [d.x - 1.4, d.x + 1.4]), w / 2]
    for (let i = 0; i < gaps.length; i += 2) {
      const mid = (gaps[i] + gaps[i + 1]) / 2,
        run = gaps[i + 1] - gaps[i]
      k.box(mid, eaves - 0.25, 0.05, run, 0.1, 0.14, dress)
      k.box(mid, eaves - 0.09, 0.14, run - 0.02, 0.15, 0.26, iron)
    }
    for (const m of [2.4, 7.4, 12.65, 17.7]) downpipe(k, at(m), base + 0.1, eaves - 0.2)
    k.box(0, (0.42 + base) / 2, 0.02, w, 0.42 - base, 0.07, mortar)
  })
}
const slope = (ridge - eaves) / 4.05

// Gabled bays at either end of the river front.
function bay(k: Kit, a: Vec2, b: Vec2, c: Vec2, d: Vec2, foot: (a: Vec2, b: Vec2) => number) {
  const low = 8.45
  wall(k, a, b, (w) => {
    const base = foot(a, b),
      apex = low + 0.2 + w * 0.49
    const windows = [
      stoneLights(0, 1.4, 2.45, 1.65, 4),
      stoneLights(0, 4.7, 2.45, 1.6, 4),
      stoneLights(0, 7.65, 1.85, 1.25, 3, plain),
    ]
    plate(
      k,
      [
        [-w / 2, base],
        [w / 2, base],
        [w / 2, low + 0.2],
        [0, apex],
        [-w / 2, low + 0.2],
      ],
      windows.map(cut),
      brick
    )
    for (const o of windows) lights(k, o)
    cappedGable(k, 0, w, low + 0.2, apex)
    k.box(0, (0.42 + base) / 2, 0.02, w, 0.42 - base, 0.07, mortar)
  })
  // Roof back into the main slope.
  const top = low + Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.49
  const mid: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const deep = (y: number) => -(y - eaves) / slope - 0.05
  for (const [p, s] of [
    [a, -1],
    [b, 1],
  ] as const) {
    const out = p[0] + s * 0.16,
      drop = low - 0.16
    pitch(
      k,
      [
        [mid[0], top, mid[1] - 0.2],
        [out, drop, p[1] - 0.2],
        [out, drop, deep(drop)],
        [mid[0], top, deep(top)],
      ],
      tile
    )
  }
  k.rod(mid[0], top, mid[1] - 0.2, mid[0], top, deep(top), 0.08, tile, 6)
  for (const [p, q] of [
    [c, a],
    [b, d],
  ])
    wall(k, p, q, (w) => {
      const base = foot(p, q)
      plate(k, rect(-w / 2, base, w / 2, low), [], brick)
      k.box(0, low - 0.1, 0.1, w, 0.13, 0.2, iron)
    })
}

/**
 * Stone and brick chequer between the twin stacks, seen from the bridge.
 * Counted from the 2026 photograph. The shield itself is worn and generic.
 */
function chequer(k: Kit, half: number, foot: number, apex: number, z: number) {
  const steep = (apex - foot) / half
  const inside = (x: number, y: number) => y < apex - Math.abs(x) * steep
  plate(
    k,
    [
      [-half, foot],
      [half, foot],
      [0, apex],
    ],
    [],
    dress,
    z
  )
  const size = 0.3
  for (let j = 0; j < 9; j++)
    for (let i = -10; i <= 10; i++) {
      const x = i * size,
        y = foot + 0.04 + (j + 0.5) * size
      if (!inside(Math.abs(x) + size * 0.12, y + size * 0.12)) continue
      if (Math.abs(x) < 0.62 && y > foot + 0.4 && y < foot + 1.6) continue
      if ((i + j) % 2 === 0) k.box(x, y, z + 0.006, size - 0.012, size - 0.012, 0.03, 'brick:#a9a9ad')
      else if (Math.abs(i) < 4 && Math.abs(i) > 1)
        for (const [u, v] of [
          [0, 0],
          [0.07, 0],
          [-0.07, 0],
          [0, 0.07],
          [0, -0.07],
        ])
          k.box(x + u, y + v, z + 0.004, 0.042, 0.042, 0.012, '#493d39')
    }
  // Carved panel with a wreath, on brackets at its sides and foot.
  const y = foot + 1
  k.box(0, y, z + 0.05, 1.18, 1.18, 0.12, dress)
  k.box(0, y, z + 0.115, 1, 1, 0.02, weathered)
  for (const s of sides) {
    k.box(s * 0.545, y, z + 0.12, 0.09, 1.18, 0.05, dress)
    k.box(0, y + s * 0.545, z + 0.12, 1.18, 0.09, 0.05, dress)
    k.box(s * 0.65, y, z + 0.06, 0.13, 0.34, 0.12, dress)
    k.box(s * 0.65, y - 0.2, z + 0.07, 0.09, 0.1, 0.1, weathered)
    for (const t of sides) k.ball(s * 0.39, y + t * 0.39, z + 0.13, 0.085, 0.085, 0.035, dress)
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    k.box(0.37 * Math.cos(a), y + 0.37 * Math.sin(a), z + 0.14, 0.13, 0.16, 0.07, dress, 0, 0, a)
  }
  const shield = (r: number): Vec2[] => [
    [-0.21 * r, y + 0.22 * r],
    [-0.21 * r, y - 0.05 * r],
    [0, y - 0.26 * r],
    [0.21 * r, y - 0.05 * r],
    [0.21 * r, y + 0.22 * r],
  ]
  plate(k, shield(1.1), [], dress, z + 0.15)
  for (const s of sides) k.box(0, y - 0.01, z + 0.153, 0.42, 0.03, 0.012, weathered, 0, 0, s * 0.8)
  k.box(0, foot + 0.33, z + 0.08, 0.36, 0.2, 0.16, dress)
  for (const s of sides) coping(k, [s * (half + 0.02), foot], [0, apex + 0.03], dress, 0.18, 0.09, z + 0.12)
  k.box(0, apex + 0.12, z - 0.02, 0.24, 0.26, 0.24, dress)
  k.cyl(0, apex + 0.5, z - 0.02, 0.045, 0.1, 0.55, dress, 8)
  k.ball(0, apex + 0.82, z - 0.02, 0.08, 0.09, 0.08, dress)
}

const model: BuildingDetail = {
  id: 'w23694402',
  name: 'Bright’s Building, Magdalene College',
  partOf: 'w137975134',
  view: [-14.2, -699.6, -34.9, -711.6, 6],
  wall: brick,
  roof: tile,
  eaves,
  mass(k, site) {
    const f = frame(site.points[5], site.points[6])
    const p = site.points.map(f.local)
    const foot = (a: Vec2, b: Vec2) => footing(k, site, f, a, b)
    k.at(f.x, 0, f.z, f.yaw, () => {
      const west = p[3][0],
        // The north wall carries on behind the kitchens to the end gable.
        back = p[9][1] + ((p[8 + 1][1] - p[10][1]) * (west - p[9][0])) / (p[9][0] - p[10][0])
      const corner: Vec2 = [west, back]
      riverFront(k, p[5], p[6], foot(p[5], p[6]))
      bay(k, p[3], p[4], [west, -0.1], p[5], foot)
      bay(k, p[7], p[8], p[6], [p[8][0], -0.1], foot)

      // One long roof on the line of the ridge between both end walls.
      const over = 0.24,
        drop = eaves - over * slope
      const ridgeAt = (x: number) => (back + ((x - west) * (p[9][1] - back)) / (p[9][0] - west)) / 2
      const a: Point = [west + 0.2, ridge, ridgeAt(west)],
        b: Point = [p[9][0] - 0.2, ridge, ridgeAt(p[9][0])]
      // Leave the tiles out behind the flush river dormers.
      const eave: Point[] = [[p[9][0] - 0.2, drop, over]]
      const cheek = (eaves - 9.36) / slope
      for (const m of [15.25, 10.1, 4.8]) {
        const x = p[5][0] + m
        eave.push([x + 1.4, drop, over], [x + 1.4, 9.36, cheek], [x - 1.4, 9.36, cheek], [x - 1.4, drop, over])
      }
      eave.push([west + 0.2, drop, over])
      pitch(k, [a, b, ...eave], tile)
      // The court slope runs down to the lead gutter behind the parapet.
      const inset = (gutter + 0.02 - eaves) / slope
      pitch(
        k,
        [a, b, [p[9][0] - 0.2, gutter + 0.02, p[9][1] + inset], [west + 0.2, gutter + 0.02, back + inset]],
        tile
      )
      k.rod(...a, ...b, 0.1, tile, 6)

      // Stacks through the ridge. The second is broad from front to back.
      stack(k, -6.75, ridgeAt(-6.75), ridge - 1.1, 14.05, 0.95, 0.95, brick, { crown, panels: 1 })
      stack(k, 1.55, ridgeAt(1.55), ridge - 1.6, 14.1, 1.25, 2.5, brick, { crown, panels: 1, pots: 0 })
      for (const t of sides) k.cyl(1.55, 14.25, ridgeAt(1.55) + t * 0.6, 0.12, 0.14, 0.34, '#96543c', 8)

      endGable(k, corner, [west, p[3][1]], foot)
      gardenGable(k, p[8], p[9], foot)
      courtFront(k, p[9], corner, foot)
      kitchens(k, p, [[west, -0.3], corner], foot)
    })
    if (k.scope === 'district') {
      riverFacing(k, foundationLevel(site))
      riverTrees(k, foundationLevel(site))
    }
    return true
  },
}

// South-west end: a broad breast carries the pair of stacks and the chequer.
function endGable(k: Kit, a: Vec2, b: Vec2, foot: (a: Vec2, b: Vec2) => number) {
  wall(k, a, b, (w) => {
    const base = foot(a, b)
    const at = (z: number) => z - a[1] - w / 2
    const l = -w / 2,
      r = at(0),
      mid = (l + r) / 2,
      high = eaves + 0.62
    plate(
      k,
      [
        [l, base],
        [r, base],
        [r, high],
        [mid, ridge + 0.2],
        [l, high],
      ],
      [],
      brick
    )
    for (const [edge, s] of [
      [l, -1],
      [r, 1],
    ]) {
      coping(k, [edge + s * 0.05, high - 0.04], [mid, ridge + 0.24], dress, 0.44, 0.15)
      k.box(edge - s * 0.16, high - 0.16, -0.14, 0.44, 0.34, 0.46, dress)
    }
    const half = 3,
      out = 0.62,
      band = 9.4,
      shoulder = 9.85,
      apex = 12.45
    const window = stoneLights(mid + 0.02, 6.85, 0.86, 1.22, 2, { arch: 0.26 })
    k.at(mid, 0, out, 0, () => {
      const local = { ...window, x: 0.02 }
      plate(k, rect(-half, 3, half, band), [cut(local)], brick)
      lights(k, local)
      k.box(0, band + 0.225, -0.06, half * 2 + 0.03, 0.45, 0.15, dress)
      k.box(0, band - 0.02, -0.04, half * 2 + 0.07, 0.07, 0.2, dress)
      for (const s of sides) {
        k.at(s * half, 0, 0, (s * Math.PI) / 2, () =>
          plate(
            k,
            s > 0 ? rect(0, 3, out + 0.02, band + 0.45) : rect(-out - 0.02, 3, 0, band + 0.45),
            [],
            brick
          )
        )
        const x = s * (half - 0.96)
        stack(k, x, -0.86, shoulder - 0.02, 15.1, 1.92, 1.72, brick, { crown, panels: 2, pots: 3 })
        // Tiled weatherings where the breast narrows to the shaft.
        for (const [u, v] of [
          [half - 0.45, shoulder + 0.85],
          [half - 1.35, shoulder + 1.55],
        ])
          k.box(s * u, v, 0.05, 0.5, 0.15, 0.13, '#3d3633', 0.5)
      }
      plate(
        k,
        [
          [-half, band],
          [half, band],
          [half, shoulder],
          [0, apex],
          [-half, shoulder],
        ],
        [],
        brick,
        -0.02
      )
      chequer(k, half, shoulder, apex, 0.03)
      // Close the hollow behind the gable, between the shafts.
      k.box(0, (shoulder + 11.6) / 2, -0.5, 2.2, 11.6 - shoulder, 0.9, brick)
    })
  })
}

// North-east end towards the garden, with one broad stack.
function gardenGable(k: Kit, a: Vec2, b: Vec2, foot: (a: Vec2, b: Vec2) => number) {
  wall(k, a, b, (w) => {
    const base = foot(a, b)
    const l = 1.28 - w / 2,
      r = w / 2,
      mid = (l + r) / 2,
      high = eaves + 0.4
    plate(
      k,
      [
        [l - 0.02, base],
        [r, base],
        [r, high],
        [mid, ridge + 0.1],
        [l - 0.02, high],
      ],
      [],
      brick
    )
    k.box(0, (0.4 + base) / 2, 0.02, w, 0.4 - base, 0.07, mortar)
    const half = 3.2,
      shoulder = 9.3,
      neck = 11.8,
      shaft = 1.5
    const windows = [
      stoneLights(-half + 1.75, 7.1, 0.86, 1.15, 2, { arch: 0.26 }),
      stoneLights(-half + 1.75, 3.9, 0.86, 1.15, 2, { arch: 0.26 }),
    ]
    k.at(mid - 0.05, 0, 0.24, 0, () => {
      plate(
        k,
        [
          [-half, base],
          [half, base],
          [half, shoulder],
          [shaft, neck],
          [-shaft, neck],
          [-half, shoulder],
        ],
        windows.map(cut),
        brick
      )
      for (const o of windows) lights(k, o)
      for (const s of sides) {
        k.at(s * half, 0, 0, (s * Math.PI) / 2, () =>
          plate(k, s > 0 ? rect(0, base, 0.26, shoulder) : rect(-0.26, base, 0, shoulder), [], brick)
        )
        coping(k, [s * (half + 0.06), shoulder - 0.05], [s * shaft, neck], dress, 0.62, 0.14, 0.06)
        k.box(s * (half - 0.12), shoulder - 0.22, -0.18, 0.36, 0.36, 0.5, dress)
        k.box(s * (shaft - 0.1), neck - 0.05, 0.02, 0.5, 0.7, 0.12, dress)
      }
      stack(k, 0, -0.7, neck - 1.2, 14.5, 3, 1.4, brick, { crown, panels: 3 })
      k.box(0, (0.4 + base) / 2, 0.02, half * 2, 0.4 - base, 0.07, mortar)
    })
  })
}

// Second Court side: a brick parapet, seven stone dormers and a doorway.
function courtFront(k: Kit, a: Vec2, b: Vec2, foot: (a: Vec2, b: Vec2) => number) {
  wall(k, a, b, (w) => {
    const at = (m: number) => m - w / 2
    const base = foot(a, b),
      cornice = 8.15,
      top = 9.2
    const centres = [2, 5, 8.1, 13.4, 18.5, 22.9, 27.4]
    const first = centres.map((m, i) =>
      i === 0
        ? stoneLights(at(m), 5.2, 1.5, 2.1, 2, { transom: 0.5, arch: 0.2 })
        : i === 3
          ? stoneLights(at(m), 5.55, 1.7, 1.6, 3, { arch: 0.2 })
          : stoneLights(at(m), 5.65, 1, 1.35, 2, { arch: 0.2 })
    )
    // Kitchens cover the last bays of the ground floor.
    const ground = [2.1, 4.4, 10.2, 13.4, 16.8, 20.6].map((m) =>
      stoneLights(at(m), 1.45, m === 13.4 ? 2.6 : 1.9, 1.75, m === 13.4 ? 5 : 4)
    )
    const windows = [...first, ...ground]
    const door = at(6.8)
    const arch: Vec2[] = [
      [door - 0.62, 0.05],
      [door - 0.62, 1.95],
    ]
    for (let i = 1; i < 10; i++) {
      const t = (Math.PI * i) / 10
      arch.push([door - 0.62 * Math.cos(t), 1.95 + 0.5 * Math.sin(t)])
    }
    arch.push([door + 0.62, 1.95], [door + 0.62, 0.05])
    // The parapet stops either side of each dormer, so that the stone fronts
    // rise unbroken from the cornice.
    const dormers = centres.map((m, i) => ({ x: at(m), round: i === 3, half: i === 3 ? 1.05 : 0.82 }))
    const crest: Vec2[] = [...dormers].reverse().flatMap(({ x, half }): Vec2[] => [
      [x + half - 0.01, top],
      [x + half - 0.01, cornice + 0.27],
      [x - half + 0.01, cornice + 0.27],
      [x - half + 0.01, top],
    ])
    plate(
      k,
      [[-w / 2, base], [w / 2, base], [w / 2, top], ...crest, [-w / 2, top]],
      [...windows.map(cut), arch],
      brick
    )
    for (const o of windows) lights(k, o)
    // Panelled oak door in a stone arch.
    k.box(door, 1.25, -0.16, 1.24, 2.5, 0.06, 'matte:#7a4524')
    for (const s of sides)
      for (const [y, h] of [
        [0.62, 0.72],
        [1.58, 0.86],
      ])
        k.box(door + s * 0.29, y, -0.12, 0.4, h, 0.03, 'matte:#8d5429')
    for (let i = 1; i < arch.length; i++) {
      const [x, y] = arch[i - 1],
        [u, v] = arch[i]
      const run = Math.hypot(u - x, v - y),
        turn = Math.atan2(v - y, u - x)
      k.box(
        (x + u) / 2 - Math.sin(turn) * 0.09,
        (y + v) / 2 + Math.cos(turn) * 0.09,
        -0.04,
        run + 0.04,
        0.18,
        0.24,
        dress,
        0,
        0,
        turn
      )
    }
    k.box(door, 2.72, 0.08, 1.75, 0.1, 0.24, weathered)
    k.box(door, 3.3, 0.24, 0.24, 0.36, 0.24, iron)
    k.box(door, 3.28, 0.24, 0.17, 0.22, 0.25, 'light:#ffe3a6')

    k.box(0, cornice, 0.04, w, 0.12, 0.14, dress)
    k.box(0, cornice + 0.2, 0.16, w + 0.1, 0.1, 0.38, dress)
    k.box(0, cornice + 0.27, 0.19, w + 0.14, 0.05, 0.44, lead)
    const blocks = Math.round(w / 0.75)
    for (let i = 0; i < blocks; i++)
      k.box(w * ((i + 0.5) / blocks - 0.5), cornice + 0.11, 0.14, 0.13, 0.1, 0.24, dress)
    // Each length of parapet has a brick back, a capping and a gutter floor.
    const stops = [-w / 2, ...dormers.flatMap(({ x, half }) => [x - half, x + half]), w / 2]
    for (let i = 0; i < stops.length; i += 2) {
      const mid = (stops[i] + stops[i + 1]) / 2,
        run = stops[i + 1] - stops[i]
      k.box(mid, (gutter + top) / 2 - 0.03, -0.12, run, top - gutter + 0.02, 0.2, brick)
      k.box(mid, top - 0.02, -0.1, run, 0.08, 0.3, lead)
      k.box(mid, gutter, -0.33, run - 0.02, 0.03, 0.3, lead)
      // A black rainwater head stands in front of each length.
      const spout = i === 0 ? mid + 0.1 : mid
      k.cyl(spout, cornice + 0.42, 0.12, 0.05, 0.05, 0.34, iron, 8)
      k.box(spout, cornice + 0.68, 0.13, 0.27, 0.2, 0.22, iron)
      k.box(spout, cornice + 0.8, 0.13, 0.33, 0.05, 0.27, iron)
    }

    dormers.forEach(({ x, round, half }) => {
      const window = stoneLights(0, 8.56, round ? 1.5 : 1.02, 1.15, round ? 3 : 2, { ...plain, jamb: 0.1 })
      k.at(x, 0, 0.05, 0, () => {
        const shoulder = 9.82
        const head: Vec2[] = round
          ? Array.from({ length: 9 }, (_, j) => {
              const t = (Math.PI * j) / 8
              return [half * Math.cos(t), shoulder + 0.16 + 0.62 * Math.sin(t)]
            })
          : [
              [half, shoulder + 0.16],
              [0, shoulder + 0.72],
              [-half, shoulder + 0.16],
            ]
        plate(k, [[-half, 8.41], [half, 8.41], ...head], [cut(window)], dress)
        lights(k, window)
        k.box(0, shoulder + 0.13, 0.05, half * 2 + 0.16, 0.12, 0.2, dress)
        for (let j = 1; j < head.length; j++) {
          const [p, q] = head[j - 1],
            [u, v] = head[j]
          k.box(
            (p + u) / 2,
            (q + v) / 2 + 0.04,
            0.02,
            Math.hypot(u - p, v - q) + 0.06,
            0.09,
            0.3,
            weathered,
            0,
            0,
            Math.atan2(v - q, u - p)
          )
        }
        const rear = -(shoulder - eaves) / slope
        for (const s of sides) k.box(s * (half - 0.05), 9.18, rear / 2, 0.1, 1.54, -rear, brick)
        const peak = shoulder + (round ? 0.78 : 0.72)
        const deep = -(peak - eaves) / slope - 0.1
        for (let j = 1; j < head.length; j++) {
          const [p, q] = head[j - 1],
            [u, v] = head[j]
          pitch(
            k,
            [
              [p, q, -0.02],
              [u, v, -0.02],
              [u, v, deep],
              [p, q, deep],
            ],
            tile
          )
        }
      })
      if (!round) return
      // The middle dormer opens on a bowed stone balustrade over the cornice.
      const bow: Vec2[] = [
        [-1.45, 0.1],
        [-1.05, 0.52],
        [1.05, 0.52],
        [1.45, 0.1],
      ]
      k.at(x, 0, 0, 0, () => {
        pitch(
          k,
          [...bow, [1.45, 0] as Vec2, [-1.45, 0] as Vec2].map(([u, v]): Point => [u, cornice + 0.34, v]),
          lead
        )
        for (let j = 1; j < bow.length; j++)
          wall(k, bow[j - 1], bow[j], (run) => {
            k.box(0, cornice + 0.16, -0.05, run + 0.05, 0.36, 0.14, dress)
            k.box(0, cornice + 0.98, -0.05, run + 0.05, 0.1, 0.18, dress)
            const n = Math.max(2, Math.round(run / 0.3))
            for (let i = 0; i < n; i++)
              k.cyl(run * ((i + 0.5) / n - 0.5), cornice + 0.64, -0.05, 0.045, 0.08, 0.6, dress, 8)
          })
      })
    })
    for (const m of [0.5, 5.72, 11.65, 15.25, 21.97, 25.4]) downpipe(k, at(m), base + 0.1, cornice - 0.02)
    k.box(0, (0.42 + base) / 2, 0.02, w, 0.42 - base, 0.07, mortar)
  })
}
export default model
