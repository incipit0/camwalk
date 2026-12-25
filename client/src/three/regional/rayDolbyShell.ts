import { ShapeUtils, Vector2 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { dolbySite, grid, linkTop, northTop, onFace, screenTop, tint, toMap, type UV } from './rayDolbyPlan'
import { sheet } from './placeParts'
import { soffit } from './rayDolbyParts'

// Roofs, plant blocks, towers and the west side of the Ray Dolby Centre. Positions in U/V
// from rayDolbyPlan. The west front of the second plant block was photographed square on
// in 2025, and its tower scales to the stated 25 m. The other three blocks repeat it at
// their mapped widths. Their stair heights and side walls are from the drawn sections.

// Above the ceilings that show through the public wing's glass.
const roofs = { main: 17, parapet: 17.6 }
const rails = [4, 7.6, 12.9, 16.5]
const channel = 'enamel:#a6c1ba',
  channelLit = 'enamel:#c4d6cf',
  rib = 'enamel:#d3e0da',
  silver = 'metal:#c3c7c6',
  door = 'enamel:#c9cbca'

/** Flat rectangle on the current wall. */
function plate(k: Kit, x: number, X: number, y: number, Y: number, z: number, finish: string) {
  k.tri([x, y, z], [X, y, z], [X, Y, z], finish)
  k.tri([x, y, z], [X, Y, z], [x, Y, z], finish)
}

type Line = [a: UV, b: UV]
/** Outer edges run clockwise from above, as in the map. Openings run the other way. */
function roof(k: Kit, ring: UV[], y: number, top: number, wells: UV[][] = [], open: number[] = []) {
  const flat = (points: UV[]) => points.map(([u, v]) => new Vector2(u, v))
  const all = [ring, ...wells].flat()
  grid(k, () => {
    for (const face of ShapeUtils.triangulateShape(flat(ring), wells.map(flat))) {
      const [a, b, c] = face.map((i) => all[i])
      const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
      const [p, q, r] = up ? [a, b, c] : [a, c, b]
      k.tri([p[0], y, -p[1]], [q[0], y, -q[1]], [r[0], y, -r[1]], tint.roof)
    }
  })
  // The upstand reaches just behind the wall line, so each front still owns its own face.
  for (const edges of [ring, ...wells])
    edges.forEach((a, i) => {
      if (edges === ring && open.includes(i)) return
      onFace(k, { a, b: edges[(i + 1) % edges.length] }, (w) =>
        k.box(0, (y + top) / 2 - 0.305, -0.21, w - 0.02, top - y + 0.59, 0.4, tint.concrete)
      )
    })
}
const rect = (u: number, U: number, v: number, V: number): UV[] => [
  [u, v],
  [U, v],
  [U, V],
  [u, V],
]

/** White wall with ribbon windows. Each row gives the sill and head. */
function ribbonWall(k: Kit, [a, b]: Line, from: number, top: number, rows: UV[]) {
  onFace(k, { a, b }, (w) => {
    plate(k, -w / 2, w / 2, from, top, 0, tint.concrete)
    const n = Math.max(1, Math.round(w / 1.8))
    for (const [y, Y] of rows) {
      plate(k, 0.5 - w / 2, w / 2 - 0.5, y, Y, 0.02, tint.ribbon)
      for (let i = 0; i <= n; i += 2)
        k.box((i / n - 0.5) * (w - 1), (y + Y) / 2, 0.04, 0.08, Y - y, 0.08, tint.dark)
      k.box(0, Y - 0.9, 0.035, w - 1, 0.07, 0.07, tint.dark)
    }
  })
}

/** Courts within the wings, on the third floor to the west and the second floor to the east. */
const upperCourts = (u: number) =>
  [
    { u: [u + 7.2, u + 17], v: [48.6, 66.9], floor: 12.3 },
    { u: [u + 9.6, u + 19.9], v: [35.4, 47.4], floor: 7.5 },
  ].map(({ u: [w, e], v: [n, s], floor }) => ({ floor, ring: rect(w, e, n, s).reverse() }))
function upperCourt(k: Kit, { ring, floor }: ReturnType<typeof upperCourts>[number]) {
  grid(k, () =>
    sheet(
      k,
      [...ring].reverse().map(([u, v]) => [u, floor, -v]),
      tint.paving
    )
  )
  ring.forEach((a, i) =>
    ribbonWall(
      k,
      [a, ring[(i + 1) % 4]],
      floor,
      17.5,
      floor > 8
        ? [[13.1, 15.8]]
        : [
            [8.3, 11.4],
            [13.1, 15.8],
          ]
    )
  )
}

/** U shaped channel glass between silver rails, over a pale room. */
function channelGlass(k: Kit, x: number, X: number, y: number, rows = rails) {
  const top = rows.at(-1)!
  rows.forEach((Y, i) => {
    const from = i ? rows[i - 1] : y
    plate(k, x, X, from, Y - 1.1, 0.02, channel)
    plate(k, x, X, Y - 1.1, Y, 0.02, channelLit)
    k.box((x + X) / 2, Y, 0.08, X - x + 0.1, 0.14, 0.2, silver)
  })
  const n = Math.round((X - x) / 0.28)
  for (let i = 0; i < n; i++) {
    const at = x + ((i + 0.5) / n) * (X - x)
    plate(k, at - 0.035, at + 0.035, y, top, 0.07, rib)
  }
  k.box((x + X) / 2, y + 0.06, 0.08, X - x + 0.1, 0.16, 0.2, silver)
  for (const s of [x, X]) k.box(s, (y + top) / 2, 0.08, 0.1, top - y, 0.18, silver)
}
function louvres(k: Kit, x: number, X: number, y: number, Y: number) {
  k.box((x + X) / 2, (y + Y) / 2, 0.08, X - x, Y - y, 0.12, tint.louvre)
  const n = Math.round((Y - y) / 0.16)
  for (let i = 0; i < n; i++) {
    const at = y + ((i + 0.3) / n) * (Y - y)
    plate(k, x + 0.05, X - 0.05, at, at + 0.05, 0.15, 'matte:#86817a')
  }
  for (const s of [x, X]) k.box(s, (y + Y) / 2, 0.1, 0.1, Y - y, 0.22, silver)
}
function brace(k: Kit, x: number, X: number, y: number, Y: number) {
  for (const [a, b] of [
    [y, Y],
    [Y, y],
  ])
    sheet(
      k,
      [
        [x, a - 0.09, 0.045],
        [X, b - 0.09, 0.045],
        [X, b + 0.09, 0.045],
        [x, a + 0.09, 0.045],
      ],
      'enamel:#dfe9e5'
    )
}
/** Clear full height slot beside the stair, with glazed doors at the foot. */
function slot(k: Kit, x: number, X: number, y: number, top: number, doors: boolean) {
  const mid = (x + X) / 2,
    w = X - x
  plate(k, x, X, y, top, -0.25, tint.ribbon)
  for (const Y of rails) if (Y < top - 0.5) k.box(mid, Y - 0.35, -0.2, w, 0.7, 0.08, 'glass:#a4c3bc')
  for (const s of [x, X]) k.box(s, (y + top) / 2, -0.12, 0.08, top - y, 0.3, silver)
  k.box(mid, top - 0.06, -0.12, w, 0.14, 0.3, silver)
  if (!doors) return
  for (const s of [-1, 0, 1]) k.box(mid + s * (w / 2 - 0.1), y + 1.25, -0.16, s ? 0.14 : 0.18, 2.5, 0.1, silver)
  k.box(mid, y + 2.5, -0.16, w, 0.14, 0.1, silver)
  k.box(mid, y + 0.1, -0.16, w, 0.2, 0.1, silver)
}
/** Ground just outside the current wall, relative to the ground floor. */
const grade = (k: Kit, x: number) =>
  k.scope === 'building' ? 0 : k.ground(x, 0.4) - foundationLevel(dolbySite)

/** Pale steel double doors. */
function doors(k: Kit, x: number, w: number, z: number) {
  const y = grade(k, x)
  k.box(x, y + 1.24, z, w, 2.52, 0.08, silver)
  for (const s of [-1, 1]) {
    k.box(x + (s * w) / 4, y + 1.22, z + 0.05, w / 2 - 0.09, 2.38, 0.04, door)
    k.box(x + s * 0.13, y + 1.1, z + 0.09, 0.04, 0.2, 0.05, tint.dark)
  }
}
/** Glazed door in a corridor bay, where a path meets it. */
function gardenDoor(k: Kit, x: number) {
  const y = grade(k, x)
  k.box(x, y + 1.2, 0.05, 1.1, 2.4, 0.06, 'glass:#6d8a90')
  for (const s of [-1, 1]) k.box(x + s * 0.56, y + 1.22, 0.08, 0.1, 2.5, 0.14, silver)
  for (const v of [0.08, 1.05, 2.45]) k.box(x, y + v, 0.08, 1.1, v > 1 && v < 2 ? 0.06 : 0.14, 0.13, silver)
}
/** White precast wall with its panel joints and narrow stair windows. */
function precast(k: Kit, x: number, X: number, y: number, top: number, slits: number[] = []) {
  plate(k, x, X, y, top, 0, tint.concrete)
  for (const Y of [...rails.slice(0, 3), 17.2])
    if (Y < top - 0.6) plate(k, x, X, Y - 0.015, Y + 0.015, 0.015, tint.joint)
  const n = Math.round((X - x) / 4.2)
  for (let i = 1; i < n; i++) {
    const at = x + (i / n) * (X - x)
    plate(k, at - 0.015, at + 0.015, y, top, 0.015, tint.joint)
  }
  for (const at of slits) {
    const Y = Math.min(top - 2.1, 18.9)
    plate(k, at - 0.45, at + 0.45, 2, Y, 0.02, tint.ribbon)
    for (const s of [-1, 1]) k.box(at + s * 0.45, (2 + Y) / 2, 0.05, 0.07, Y - 2, 0.1, tint.dark)
    for (const v of [2, ...rails.filter((r) => r < Y - 0.5), Y]) k.box(at, v, 0.05, 0.9, 0.08, 0.1, tint.dark)
  }
}

/** Black flue tower at the north-west corner of a plant block. `u` and `v` are that corner. */
function tower(k: Kit, u: number, v: number) {
  const w = 3.6,
    d = 6.3,
    top = 25,
    fin = 'metal:#1f2224'
  const [x, z] = toMap([u, v])
  const base =
    k.scope === 'building' ? -0.12 : Math.min(-0.12, terrainHeight(x, z) - foundationLevel(dolbySite) - 0.3)
  grid(k, () =>
    k.at(u - w / 2, 0, -(v - d / 2), 0, () => {
      k.box(0, (base + 13.4) / 2, 0, w, 13.4 - base, d, 'enamel:#1b1e21')
      k.box(0, (13.4 + 22.9) / 2, 0, w, 9.5, d, tint.tower)
      for (const y of [2.5, 6.1, 9.7, 13.4, 16.6, 18.7, 20.8, 22.9])
        k.box(0, y, 0, w + 0.04, 0.05, d + 0.04, fin)
      // The mesh stops below the flues. Slim posts carry the frame above it.
      const post = (a: number, b: number) => k.box(a, (13.4 + top) / 2, b, 0.07, top - 13.4, 0.07, fin)
      for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) post((i / 6 - 0.5) * w, (s * d) / 2)
      for (let i = 1; i < 10; i++) for (const s of [-1, 1]) post((s * w) / 2, (i / 10 - 0.5) * d)
      for (const s of [-1, 1]) {
        k.box(0, top - 0.08, (s * d) / 2, w + 0.1, 0.16, 0.12, fin)
        k.box((s * w) / 2, top - 0.08, 0, 0.12, 0.16, d + 0.1, fin)
      }
      for (const s of [-1, 0, 1]) k.cyl(0, 23.7, s * 1.9, 0.5, 0.5, 1.7, 'metal:#8d9294', 12)
    })
  )
}

type Plant = { u: UV; v: UV; stair: UV; top: number; slot: number }
// `stair` is the width of the stair block and where it starts, going west.
const plants: Plant[] = [
  // Its west front ends on the face of the south wing, which stands 15 mm out.
  { u: [-45.03, -18.6], v: [77.55, 87.23], stair: [4.2, 77.55], top: 17.6, slot: 1.9 },
  { u: [2.85, 30.3], v: [78.1, 94], stair: [4.2, 84.3], top: 18, slot: 1.9 },
  { u: [50.05, 79.1], v: [78.7, 100.9], stair: [4.2, 84.9], top: 21, slot: 1.9 },
  // The north wing's plant stands apart above a covered yard. No photograph shows it.
  { u: [97.35, 127.05], v: [88.2, 108.15], stair: [3.6, 95.3], top: 18, slot: 0 },
]
const towerWidth = 3.6,
  towerDepth = 6.3

function plantBlock(
  k: Kit,
  { u: [s, n], v: [e, w], stair: [stair, split], top, slot: gap }: Plant,
  index: number
) {
  const edge = s + stair
  // West front, from the tower to the stair.
  onFace(k, { a: [n, w], b: [s, w] }, (width, low) => {
    const left = towerWidth - width / 2,
      right = width / 2 - stair - gap,
      door = right - 2.4
    const y = Math.max(0, grade(k, left))
    const bay = left + 3.7,
      grille = bay + (right - left) * 0.475
    plate(k, left, right, low, y, 0.02, 'stone:#b9b6ae')
    channelGlass(k, left, right, y)
    for (const [a, b] of [
      [y + 0.2, 3.9],
      [4.1, 7.5],
      [7.7, 12.8],
    ])
      brace(k, left + 0.15, bay - 0.1, a, b)
    louvres(k, bay, grille, 4.1, 7.5)
    louvres(k, bay, grille, 7.7, 12.8)
    doors(k, door, 2.9, 0.16)
    if (gap) {
      slot(k, right, right + gap, y, 17.2, true)
      k.box(right + gap / 2, 16.6, -1.7, gap, 1.15, 2.8, tint.concrete)
    }
    precast(k, right + gap, width / 2, low, top)
  })
  // North side, broken by the tower. It shows between the blocks.
  onFace(k, { a: [n, e], b: [n, w - towerDepth] }, (width, low) => {
    plate(k, -width / 2, width / 2, low, 0.02, 0.02, 'stone:#b9b6ae')
    channelGlass(k, -width / 2, width / 2, Math.max(0, -0.1))
  })
  tower(k, n, w)
  // South side of the stair and of the rooms beside the corridor.
  if (index) stairSide(k, s, e, split, w, top, index)
  // Stair walls above the lower roofs beside it.
  for (const [a, b] of [
    [
      [edge, split],
      [edge, w],
    ],
    [
      [s, split],
      [edge, split],
    ],
  ] satisfies Line[])
    onFace(k, { a, b }, (width) => plate(k, -width / 2, width / 2, 15.8, top, 0, tint.concrete))
  roof(k, rect(s, edge, split, w), top - 0.7, top)
  roof(k, rect(edge - 0.1, n, e - 0.1, w), 16, 16.5, [], [0, 3])
  if (index)
    roof(
      k,
      rect(s, edge + 0.1, e - 0.1, split + 0.1),
      index > 2 ? 16 : 16.8,
      index > 2 ? 16.5 : 17.5,
      [],
      [0, 2]
    )
  // Guard rail behind the plant roof edge.
  onFace(k, { a: [n, w - 1], b: [edge, w - 1] }, (width) => {
    for (const y of [16.9, 17.3]) k.box(1.8, y, 0, width - 3.6, 0.04, 0.04, tint.steel)
    for (let i = 0; i <= 5; i++)
      k.box(1.8 + (i / 5 - 0.5) * (width - 3.6), 16.65, 0, 0.04, 1.3, 0.04, tint.steel)
  })
}

function stairSide(k: Kit, u: number, e: number, split: number, w: number, top: number, index: number) {
  const north = index === 3
  onFace(k, { a: [u, w], b: [u, split] }, (width, low) => {
    const x = -width / 2
    const at = width > 14 ? 9.8 : 7.4
    if (north) return precast(k, x, width / 2, low, top, [x + 2.1])
    precast(k, x, x + at, low, top, [x + 2.1])
    slot(k, x + at, x + at + 1.7, low, top, false)
    precast(k, x + at + 1.7, width / 2, low, top)
    doors(k, x + at - 2.5, 1.7, 0.05)
    k.box(x + at - 0.8, 1, 0.1, 0.5, 0.75, 0.18, 'enamel:#a02c26')
  })
  if (north) {
    onFace(k, { a: [u, split], b: [u, e] }, (width, low) => {
      plate(k, -width / 2, width / 2, low, 0, 0.02, 'stone:#b9b6ae')
      channelGlass(k, -width / 2, width / 2, 0)
    })
    return
  }
  // Offices with a window on each floor and shallow horizontal boards.
  onFace(k, { a: [u, split], b: [u, e] }, (width, low) => {
    plate(k, -width / 2, width / 2, low, 17.5, 0, tint.concrete)
    for (let y = 0.6; y < 17.3; y += 0.62) k.box(0, y, 0.03, width - 0.1, 0.05, 0.06, 'matte:#d2d1cc')
    for (const [y, Y, x, X] of [
      [1.4, 3.7, -0.7, 1.9],
      [8.7, 12.2, -2.9, 2],
      [13.6, 15.9, -2.9, 2],
    ]) {
      k.box((x + X) / 2, (y + Y) / 2, 0.05, X - x, Y - y, 0.08, tint.ribbon)
      for (const p of [x, (x + X) / 2, X]) k.box(p, (y + Y) / 2, 0.08, 0.08, Y - y, 0.1, tint.dark)
      for (const v of [y, Y - 0.8, Y]) k.box((x + X) / 2, v, 0.08, X - x, 0.08, 0.1, tint.dark)
    }
  })
}

/** Glazed corridor between two plant blocks, with glass fins and two louvred columns. */
function corridor(k: Kit, a: UV, b: UV, top: number, north: boolean, south: boolean) {
  onFace(k, { a, b }, (w, low) => {
    const l = -w / 2,
      r = w / 2,
      n = Math.round(w / 1.62)
    plate(k, l, r, low, 0.05, 0.03, 'stone:#b9b6ae')
    plate(k, l, r, 0.05, top, 0, 'glass:#55707b')
    const lines = [3.8, 7.5, 12.2].filter((y) => y < top - 1)
    // Pale slab edges and the tops of the lit rooms show through the glass.
    for (const y of [...lines, top]) plate(k, l, r, y - 0.75, y, 0.015, 'glass:#93aeb0')
    for (const y of [0.1, ...lines]) k.box(0, y, 0.05, w, 0.09, 0.1, silver)
    k.box(0, top - 0.08, 0.06, w, 0.2, 0.3, silver)
    for (let i = 0; i <= n; i++) k.box((i / n - 0.5) * w, top / 2, 0.16, 0.05, top, 0.32, 'glass:#b9cfcf')
    for (const x of [l + 3, r - 1.95]) {
      k.box(x, top / 2, 0.02, 1.25, top, 0.09, tint.concrete)
      for (const [i, y] of [0, ...lines].entries()) {
        const Y = [...lines, top][i]
        k.box(x, (y + Y) / 2, 0.05, 1.25, Y - y - 0.9, 0.1, 'metal:#77736e')
      }
    }
    if (north) gardenDoor(k, l + 1.3)
    if (south) gardenDoor(k, r - 0.68)
    for (const y of [0.5, 0.95]) k.box(0, top + y, -0.8, w, 0.04, 0.04, tint.steel)
    for (let i = 0; i <= 6; i++) k.box((i / 6 - 0.5) * w, top + 0.35, -0.8, 0.04, 1.2, 0.04, tint.steel)
  })
}

export function rayDolbyShell(k: Kit) {
  const inside = [upperCourts(-45), upperCourts(2.8), upperCourts(50.2)]
  const holes = inside.map((group) => group.map(({ ring }) => ring))
  // The south wing, then the public wing with the two wings behind it.
  const [first, ...rest] = holes
  roof(
    k,
    [
      [-44.86, 21.21],
      [-17.69, 21.31],
      [-18.15, 31.8],
      [-18.28, 68.5],
      [-18.55, 77.55],
      [-45, 77.55],
    ],
    roofs.main,
    roofs.parapet,
    first,
    [5]
  )
  roof(
    k,
    [
      [0, 0],
      [79.61, 0],
      [79.5, 21.7],
      [79.38, 31.23],
      [79.16, 78.7],
      [50.17, 78.7],
      [50.29, 68.15],
      [50.34, 32.3],
      [30.41, 32.3],
      [30.31, 68.15],
      [30.33, 78.1],
      [2.85, 78.1],
      [2.72, 68.5],
      [2.8, 31.8],
      [0, 31.8],
      [0, 21.71],
    ],
    roofs.main,
    roofs.parapet,
    rest.flat(),
    // The public wing brings its own parapet along the avenue and over its south terrace.
    [0, 15]
  )
  for (const court of inside.flat()) upperCourt(k, court)

  // Lower ranges tuck under the taller walls at their ends.
  const { south, north } = linkTop
  roof(k, rect(-18.4, 0.3, 21.72, 31.8), south - 0.5, south, [], [1, 3])
  roof(k, rect(-18.7, 3, 68.5, 77.55), south - 0.5, south, [], [1, 3])
  roof(k, rect(30.1, 50.5, 68.15, 78.7), south - 0.5, south, [], [1, 3])
  roof(k, rect(79.2, 97.1, 21.7, 31.23), north - 0.5, north, [], [1, 3])
  roof(k, rect(79, 97.6, 67.4, 80.12), north - 0.5, north, [], [1, 3])
  roof(k, rect(96.86, 127.1, 19.82, 88.3), northTop - 0.8, northTop, [], [2])
  // Roof terrace on the two storey range west of the north court.
  roof(k, rect(79.2, 97.5, 51.2, 67.5), 7.55, 8.4, [], [1, 2, 3])
  ribbonWall(k, [[79.3, 67.4], [97.4, 67.4]], 7.5, north, [[8.4, 11.2], [12, 13.2]]) // prettier-ignore
  ribbonWall(k, [[79.36, 51.2], [79.3, 67.4]], 7.5, 17.4, [[8.4, 11.4], [13.1, 15.8]]) // prettier-ignore
  ribbonWall(k, [[97.36, 67.4], [97.32, 51.2]], 7.5, 12.4, [[8.4, 11.2]]) // prettier-ignore
  for (const [a, b] of [
    [21.7, 31.3],
    [67.4, 80.2],
  ])
    onFace(k, { a: [79.4, a], b: [79.3, b] }, (w) => plate(k, -w / 2, w / 2, 13, 17.4, 0, tint.concrete))

  corridor(k, [2.9, 77.57], [-18.58, 77.52], south, true, false)
  corridor(k, [50.17, 78.71], [30.33, 78.67], south, true, true)
  corridor(k, [97.35, 80.13], [79.16, 80.11], north, false, false)
  plants.forEach((plant, i) => plantBlock(k, plant, i))
  coveredYard(k)
  roofPlant(k)
}

/** Second floor rooms bridge the service yard between the north wing and its plant. */
function coveredYard(k: Kit) {
  for (const [u, from, to] of [
    [127.05, 80.13, 88.2],
    [97.35, 88.2, 80.13],
  ])
    onFace(k, { a: [u, from], b: [u, to] }, (w, low) => {
      const l = -w / 2,
        r = w / 2
      plate(k, l, r, 7.1, 12.5, 0, tint.concrete)
      plate(k, l + 0.9, r - 0.9, 8.7, 11.3, 0.02, tint.ribbon)
      for (let i = 0; i <= 4; i++) k.box((i / 4 - 0.5) * (w - 1.8), 10, 0.05, 0.08, 2.6, 0.1, tint.dark)
      plate(k, l, r, low, 7.1, -0.6, 'metal:#2c2f31')
      soffit(k, [
        [l, 7.1, 0],
        [l, 7.1, -0.6],
        [r, 7.1, -0.6],
        [r, 7.1, 0],
      ])
      // Steel gates close the yard at both ends.
      for (let i = 0; i <= 16; i++)
        k.box((i / 16 - 0.5) * w, (low + 3.4) / 2, -0.3, 0.06, 3.4 - low, 0.06, silver)
      for (const y of [0.2, 1.8, 3.4]) k.box(0, y, -0.3, w, 0.1, 0.08, silver)
      for (const s of [-1, 1])
        k.box(s * (w / 2 - 0.2), (low + 7.1) / 2, -0.25, 0.4, 7.1 - low, 0.5, tint.concrete)
    })
}

function roofPlant(k: Kit) {
  // The set back screen follows the avenue from the first fin line.
  const screen = rect(4.4, 78.6, 1.1, 24.4)
  screen.forEach((a, i) =>
    onFace(k, { a, b: screen[(i + 1) % 4] }, (w) => {
      k.box(0, (16.9 + screenTop) / 2, -0.12, w, screenTop - 16.9, 0.22, tint.concrete)
      const n = Math.round(w / 7.16)
      for (let j = 1; j < n; j++)
        plate(k, (j / n - 0.5) * w - 0.015, (j / n - 0.5) * w + 0.015, 17.5, screenTop, 0.006, tint.joint)
    })
  )
  grid(k, () => {
    // Rooflight over the atrium, then air handling plant behind the screen.
    k.box(37.5, 17.6, -13, 9.5, 1.6, 15, tint.concrete)
    for (const s of [-1, 0, 1]) k.box(37.5 + s * 3, 18.44, -13, 2.6, 0.1, 14, tint.clear)
    for (const [u, v, w, d, h] of [
      [15, 8, 9, 4, 1.7],
      [15, 16, 9, 4, 1.9],
      [55, 9, 11, 4.5, 1.8],
      [56, 17, 8, 4, 1.6],
      [70, 13, 5, 9, 1.8],
    ])
      k.box(u, roofs.main + h / 2, -v, w, h, d, 'metal:#a5aaa9')
    // Chillers and ducts on the open roof of the north wing.
    for (const [u, v, w, d, h] of [
      [103.5, 28, 2.4, 12, 1.5],
      [103.5, 48, 2.4, 11, 1.5],
      [108.5, 44, 2.4, 14, 1.5],
      [115, 33, 1, 22, 0.9],
      [115, 66, 1, 20, 0.9],
      [121, 26, 9, 9, 2.4],
      [109.5, 70, 3, 9, 1.8],
      [121, 60, 2.2, 12, 1.5],
    ])
      k.box(u, 11.8 + h / 2, -v, w, h, d, 'metal:#aeb2b0')
  })
}
