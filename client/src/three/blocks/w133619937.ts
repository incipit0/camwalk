import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { dim } from '../regional/homeFinish'
import type { Hole } from '../regional/homeFronts'
import { almshouses as edges } from '../regional/millVineryEdges'
import { bush, creeper, evergreen, hedge, laurel } from '../regional/newnhamPlanting'
import {
  alongEdge,
  archRing,
  box,
  brickStack,
  coat,
  deck,
  eavesBoard,
  groundAt,
  hole,
  inPlan,
  light,
  paintRoofs,
  panel,
  pitched,
  placeOn,
  shaded,
  sheet,
  sheetOf,
  wall,
  type Place,
} from '../regional/vineryWork'
import type { BuildingDetail } from './types'

// Waters Almshouses, Seymour Street. Three low ranges of dark red brick round
// a lawn, opened in July 1914 with money left by Adelaide Waters.
// https://www.geograph.org.uk/photo/744257 (30 March 2008, from the south-east)
// https://www.geograph.org.uk/photo/6494494 (1 June 2020, from the south-west)
// https://capturingcambridge.org/romsey/seymour-street/waters-almshouses/
// Roofs from the Environment Agency 1 m LiDAR flown on 11 December 2019: one
// ridge height all round, and a low lobby with its own ridge outside each wing.
// The windows, stacks and doors stand where the two photographs put them. The
// rear and the outer walls are estimates.
const brick = 'brick:#674f45',
  dark = 'brick:#55423a',
  tiles = 'plain:#634a3f',
  crest = '#5f4339',
  white = '#f0eee6',
  red = '#97282b'
const eaves = 2.62,
  top = 4.93
// Wings, main range and lobbies in the plan. The front is the line of the
// west gable, and the east wing comes forward a little.
const west: Vec2 = [0, 5.4],
  east: Vec2 = [21.3, 27],
  back = 10.7,
  front = 5.1,
  reach = -0.41
const [left, right] = edges.porch.u,
  face = edges.porch.v[0]
const porch = (left + right) / 2,
  half = (right - left) / 2,
  arch = 1.15
const slope = (top - eaves) / ((back - front) / 2)
const roofs = [
  pitched({
    u: west,
    v: [0, back],
    along: 'v',
    eaves,
    ridge: top,
    hips: [undefined, slope],
    verge: -0.28,
    cover: tiles,
    crest,
  }),
  pitched({
    u: east,
    v: [reach, back],
    along: 'v',
    eaves,
    ridge: top,
    hips: [undefined, slope],
    verge: -0.28,
    cover: tiles,
    crest,
  }),
  pitched({
    u: [2.7, 24.15],
    v: [front, back],
    along: 'u',
    eaves,
    ridge: top,
    verge: 0,
    cover: tiles,
    crest,
  }),
  // The lobbies run on under the roofs of the wings.
  ...edges.lobbies.map(({ u, v, high }, i) =>
    pitched({
      u: i ? [24.3, u[1]] : [u[0], 2.7],
      v,
      along: 'u',
      eaves: high,
      ridge: 3.72,
      verge: 0.1,
      out: 0.32,
      cover: tiles,
      crest,
    })
  ),
]

const panes = ['glass:#3f4a55', 'glass:#6f7672', 'glass:#4a5458', 'glass:#8a8c86', 'glass:#36414e']
/** White casement with a top light, three rows of small panes and a red tile sill. */
function cottageLight(k: Kit, x: number, w: number, low: number, high: number, z: number, seed: number) {
  const count = w > 0.9 ? 2 : 1,
    each = w / count
  for (let i = 0; i < count; i++)
    light(k, x + (i - (count - 1) / 2) * each, [low, high], each, z, {
      frame: white,
      glass: panes[(seed + i * (seed % 2)) % panes.length],
      cols: count > 1 && w < 1.5 ? 2 : 3,
      rows: 3,
      transom: (high - low) * 0.27,
      edge: 0.055,
    })
  k.box(x, low - 0.035, 0.0, w + 0.12, 0.07, 0.2, '#74423a')
}
function redDoor(k: Kit, x: number, step: number, w: number, z: number, hand = 1) {
  const high = 1.98
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 - 0.03), step + high / 2, z + 0.04, 0.06, high + 0.06, 0.08, dim(red, 0.8))
  k.box(x, step + high + 0.03, z + 0.04, w, 0.06, 0.08, dim(red, 0.8))
  k.box(x, step + high / 2, z + 0.02, w - 0.12, high, 0.045, red)
  const front = z + 0.044
  // A slot of four panes over the lock rail and plain boards beside it.
  const slot = x - hand * w * 0.14
  sheet(k, slot - 0.075, slot + 0.075, step + 1.13, step + 1.83, front, dim(red, 0.7))
  for (let i = 0; i < 4; i++)
    sheet(
      k,
      slot - 0.055,
      slot + 0.055,
      step + 1.15 + i * 0.17,
      step + 1.3 + i * 0.17,
      front + 0.003,
      'glass:#3a4048'
    )
  for (const y of [0.98, 1.0])
    sheet(k, x - w / 2 + 0.07, x + w / 2 - 0.07, step + y, step + y + 0.012, front, dim(red, 0.62))
  sheet(
    k,
    x + hand * w * 0.12,
    x + hand * w * 0.12 + 0.012,
    step + 0.05,
    step + high - 0.04,
    front,
    dim(red, 0.62)
  )
  k.box(x, step + 0.9, front + 0.008, 0.24, 0.045, 0.016, 'metal:#2f2c2a')
  k.box(x + hand * (w / 2 - 0.13), step + 1.04, front + 0.02, 0.03, 0.13, 0.045, 'metal:#a89f8d')
}

/** Doorway in the corner of a court, under the main roof. */
const recess = (x: number, step: number): Hole => hole(x, 0.98, step, 2.36, 0.85)

function gable(k: Kit, place: Place, [u0, u1]: Vec2, v: number) {
  const mid = (u1 - u0) / 2,
    shoulder = 3.2,
    peak = 5.22
  const paint = coat(brick)
  const long = u1 - u0
  wall(
    k,
    place,
    [u0, v],
    [u1, v],
    { paint: () => paint, top: shoulder, holes: [hole(mid, 2.06, 0.62, 2.38, 0.08)] },
    () => {
      const ring: Vec2[] = [
        [0.42, shoulder],
        [long - 0.42, shoulder],
        [mid, peak],
      ]
      sheetOf(k, ring, 0, paint, u0)
      sheetOf(k, ring, -0.3, paint, u0, true)
      // Coping of bricks on edge from the kneelers to the point.
      const run = Math.hypot(mid - 0.42, peak - shoulder),
        turn = Math.atan2(peak - shoulder, mid - 0.42)
      for (const s of [-1, 1]) {
        k.box(
          mid + (s * (mid - 0.42)) / 2,
          (shoulder + peak) / 2 + 0.03,
          -0.15,
          run + 0.05,
          0.1,
          0.38,
          coat(dark).tint,
          0,
          0,
          -s * turn
        )
        const x = mid + s * (mid - 0.18)
        k.box(x, shoulder + 0.045, -0.15, 0.5, 0.1, 0.4, coat(dark).tint)
        for (const [d, o] of [
          [0.045, 0.055],
          [0.12, 0.028],
        ])
          k.box(mid + s * (mid + o / 2 - 0.05), shoulder - d, -0.15, 0.1 + o, 0.075, 0.34 + o, coat(brick).tint)
      }
      // Wide window under a blind arch, both read from the 2020 view.
      cottageLight(k, mid, 2.06, 0.62, 2.38, -0.08, u0 > 9 ? 0 : 1)
      k.box(mid, 2.42, 0.004, 2.34, 0.075, 0.03, coat(dark).tint)
      archRing(k, mid, 2.45, 1.08, coat(dark).tint, { sides: 17, z: 0.012, thick: 0.05 })
      // Air bricks near the point.
      for (const [x, y] of [
        [0, 4.38],
        [-0.22, 4.17],
        [0.22, 4.17],
        [0, 3.96],
      ])
        sheet(k, mid + x - 0.055, mid + x + 0.055, y - 0.035, y + 0.035, 0.004, '#1f1a18')
    }
  )
  // Back of the parapet above the tiles.
  alongEdge(k, [u1, v + 0.3], [u0, v + 0.3], (w) =>
    panel(k, 0, w, eaves - 0.1, shoulder, 0, shaded(paint, 0.9))
  )
}

// Shaped gable in front of the main range with a round arch and the doors of
// two homes behind it. Steps, stone and lozenge are measured on the 2008 view.
function entrance(k: Kit, place: Place) {
  const paint = coat(brick),
    tint = paint.tint,
    cap = coat(dark).tint
  const step = groundAt(place, porch, face - 0.6) + 0.16
  const spring = step + 1.13,
    level = 2.98,
    deep = 1.45
  const [u0, u1] = [porch - half, porch + half]
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [u0, porch - arch] : [porch + arch, u1]
    wall(k, place, [a, face], [b, face], { paint: () => paint, top: spring })
  }
  k.at(porch, 0, -face, 0, () => {
    // The wall round the arch in upright strips.
    const n = 16
    for (let i = 0; i < n; i++) {
      const [s, t] = [Math.PI - (i * Math.PI) / n, Math.PI - ((i + 1) * Math.PI) / n]
      const a: Vec2 = [arch * Math.cos(s), spring + arch * Math.sin(s)],
        b: Vec2 = [arch * Math.cos(t), spring + arch * Math.sin(t)]
      sheetOf(k, [a, b, [b[0], level], [a[0], level]], 0, paint, porch)
      // Underside of the arch.
      const l = (arch * Math.PI) / n
      const at = (p: Vec2, z: number): [number, number, number] => [p[0], p[1], z]
      const under = shaded(paint, 0.55)
      k.tri(
        at(b, 0),
        at(a, 0),
        at(a, -0.33),
        under.tint,
        [
          [l, 0],
          [0, 0],
          [0, 0.33],
        ],
        [0.6, 0.6, 0.45]
      )
      k.tri(
        at(b, 0),
        at(a, -0.33),
        at(b, -0.33),
        under.tint,
        [
          [l, 0],
          [0, 0.33],
          [l, 0.33],
        ],
        [0.6, 0.45, 0.45]
      )
    }
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-half, -arch] : [arch, half]
      panel(k, a, b, spring, level, 0, paint, porch)
    }
    archRing(k, 0, spring, arch, cap, { sides: 21, z: 0.015, thick: 0.05 })
    k.box(0, spring + arch + 0.16, 0.03, 0.055, 0.3, 0.08, cap)
    // Impost course on both piers.
    for (const s of [-1, 1]) k.box((s * (half + arch)) / 2, spring - 0.03, 0.012, half - arch, 0.07, 0.05, cap)
    // Steps up to the round head.
    const rise: [half: number, low: number, high: number][] = [
      [half, level, 3.16],
      [1.53, 3.16, 3.47],
      [1.24, 3.47, 3.75],
    ]
    for (const [w, low, high] of rise) {
      k.box(0, (low + high) / 2, -0.165, 2 * w, high - low, 0.33, tint)
      for (const s of [-1, 1]) k.box(s * (w - 0.11), high + 0.02, -0.165, 0.3, 0.055, 0.37, cap)
    }
    const r = 0.86,
      foot = 3.76
    const rounded = Array.from({ length: 13 }, (_, i): Vec2 => {
      const t = (i * Math.PI) / 12
      return [r * Math.cos(t), foot + r * Math.sin(t)]
    })
    sheetOf(k, rounded, 0, paint, porch)
    sheetOf(k, rounded, -0.33, paint, porch, true)
    archRing(k, 0, foot, r - 0.01, cap, { sides: 15, z: -0.15, thick: 0.4, deep: 0.13 })
    for (const s of [-1, 1]) k.box(s * 1.04, foot + 0.035, -0.15, 0.42, 0.1, 0.4, cap)
    // Date stone, without its lettering, and the lozenge.
    k.box(0, 3.31, 0.0, 0.8, 0.45, 0.05, '#cfcdc4')
    const z = 0.012,
      y = 4.13
    k.tri([-0.13, y, z], [0, y - 0.2, z], [0.13, y, z], '#eceae2')
    k.tri([-0.13, y, z], [0.13, y, z], [0, y + 0.2, z], '#eceae2')
    // Inside of the porch.
    const inner = 1.36
    const plaster = shaded(paint, 0.62)
    panel(k, -inner, inner, step - 0.1, 2.6, -deep, plaster, porch)
    for (const s of [-1, 1])
      k.at(s * inner, 0, -deep / 2, (-s * Math.PI) / 2, () =>
        panel(k, -deep / 2, deep / 2, step - 0.1, 2.6, 0, plaster)
      )
    for (const s of [-1, 1])
      k.at(s * arch, 0, -0.165, (-s * Math.PI) / 2, () =>
        panel(k, -0.165, 0.165, step - 0.3, spring, 0, plaster)
      )
    deck(k, [-inner, inner], [0.33, deep], 2.45, coat('render:#8d877b'), true)
    deck(k, [-inner, inner], [0, deep], step, coat('tile:#7d4a3d'))
    for (const s of [-1, 1]) redDoor(k, s * 0.47, step, 0.92, -deep + 0.01, s)
    k.box(0, step - 0.1, 0.12, 2.3, 0.2, 0.5, 'stone:#a59d91')
  })
  // Short returns between the gable and the wall behind.
  for (const [u, s] of [
    [u0, -1],
    [u1, 1],
  ]) {
    const [p, q]: Vec2[] =
      s < 0
        ? [
            [u, front],
            [u, face],
          ]
        : [
            [u, face],
            [u, front],
          ]
    wall(k, place, p, q, { paint: () => paint, top: level })
  }
}

function courts(k: Kit, place: Place) {
  const paint = () => coat(brick)
  // West court wall, main range on both sides of the porch, east court wall.
  const step = (u: number, v: number) => groundAt(place, u, v) + 0.08
  type Item = [x: number, w: number]
  const run = (p: Vec2, q: Vec2, windows: Item[], door?: number) => {
    const holes = windows.map(([x, w]) => hole(x, w, 0.86, 2.3, 0.07))
    const w = Math.hypot(q[0] - p[0], q[1] - p[1])
    if (door !== undefined) {
      const f = door / w
      const out: Vec2 = [p[0] + f * (q[0] - p[0]), p[1] + f * (q[1] - p[1])]
      holes.push(recess(door, step(...out)))
    }
    wall(k, place, p, q, { paint, top: eaves, holes }, () => {
      windows.forEach(([x, wide], i) => cottageLight(k, x, wide, 0.86, 2.3, -0.07, i + Math.round(p[0])))
      if (door !== undefined) {
        const low = holes.at(-1)!.low
        panel(k, door - 0.49, door + 0.49, low, 2.36, -0.85, shaded(coat(brick), 0.5))
        redDoor(k, door, low, 0.88, -0.84)
        k.box(door, low - 0.05, -0.38, 0.98, 0.1, 0.96, 'stone:#97897d')
      }
    })
  }
  run(
    [5.4, 0],
    [5.4, front],
    [
      [2.02, 0.62],
      [3.85, 1.05],
    ],
    0.98
  )
  run(
    [5.4, front],
    [porch - half, front],
    [
      [3.7, 1.06],
      [5.62, 0.62],
    ],
    0.86
  )
  const start = porch + half
  run(
    [start, front],
    [21.3, front],
    [
      [0.58, 0.62],
      [2.5, 1.06],
    ],
    21.3 - start - 0.86
  )
  run(
    [21.3, front],
    [21.3, reach],
    [
      [1.66, 1.05],
      [3.49, 0.62],
    ],
    4.53
  )
  // Gutters over them and white pipes down.
  const over = 0.3,
    y = eaves - over * 0.83
  const style = { board: '#e9e6dc', gutter: white, high: 0.14, soffit: 0.28 }
  eavesBoard(k, [5.4 + over, 0], [5.4 + over, front - over], y, style)
  eavesBoard(k, [5.4 + over, front - over], [porch - half, front - over], y, style)
  eavesBoard(k, [start, front - over], [21.3 - over, front - over], y, style)
  eavesBoard(k, [21.3 - over, front - over], [21.3 - over, reach], y, style)
  for (const [u, v] of [
    [porch - half - 1.35, front - 0.07],
    [porch + half + 1.35, front - 0.07],
  ])
    k.box(u, y / 2 - 0.05, -v, 0.07, y - 0.05, 0.07, white)
}

function outer(k: Kit, place: Place) {
  const paint = () => coat(brick)
  const style = { board: '#e9e6dc', gutter: white, high: 0.14, soffit: 0.28 }
  const y = eaves - 0.25
  const plain = (p: Vec2, q: Vec2, xs: number[]) =>
    wall(k, place, p, q, { paint, top: eaves, holes: xs.map((x) => hole(x, 1.05, 0.95, 2.25, 0.07)) }, () =>
      xs.forEach((x, i) => cottageLight(k, x, 1.05, 0.95, 2.25, -0.07, i))
    )
  plain([east[1], reach], [east[1], back], [8.6])
  plain([east[1], back], [0, back], [2.4, 6.4, 9.6, 13.2, 17.4, 20.6, 24.6])
  plain([0, back], [0, 0], [2.4])
  eavesBoard(k, [27.3, back + 0.3], [-0.3, back + 0.3], y, style)
  eavesBoard(k, [-0.3, back + 0.3], [-0.3, 0], y, style)
  eavesBoard(k, [27.3, reach], [27.3, back + 0.3], y, style)
  // Lobbies outside the wings. The west one has a glazed red door to the street.
  edges.lobbies.forEach(({ u: [u0, u1], v: [near, far], high }, i) => {
    const end = i ? 1 : -1
    const mid = (u1 - u0) / 2
    const step = groundAt(place, u0 + mid, 1.6) + 0.08
    const roof = roofs[3 + i]
    wall(
      k,
      place,
      [u0, near],
      [u1, near],
      { paint, top: high, holes: [hole(mid, 1.5, step, 2.14, 0.1)] },
      () => {
        for (const s of [-1, 1])
          light(k, mid + s * 0.375, [step, 2.14], 0.75, -0.1, {
            frame: '#b3262a',
            glass: 'glass:#9aa09b',
            cols: 3,
            rows: 5,
            edge: 0.09,
          })
        for (const s of [-1, 1]) k.box(mid + s * 0.375, step + 0.2, -0.06, 0.66, 0.4, 0.05, '#b3262a')
        k.box(mid, step - 0.05, 0.12, 1.7, 0.1, 0.5, 'stone:#a59d91')
      }
    )
    wall(k, place, [u1, far], [u0, far], { paint, top: high })
    if (end < 0) wall(k, place, [u0, far], [u0, near], { paint, under: roof.planes })
    else wall(k, place, [u1, near], [u1, far], { paint, under: roof.planes })
    eavesBoard(k, [u0, near - 0.32], [u1, near - 0.32], high - 0.24, style)
  })
}

function stacks(k: Kit) {
  const paint = coat(brick)
  const pot = '#a8513c'
  const place: [u: number, v: number, pots: number][] = [
    [2.7, 2.7, 2],
    [4.6, 7.9, 1],
    [10.4, 7.9, 1],
    [16.6, 7.9, 1],
    [22.4, 7.9, 1],
    [24.15, 2.9, 1],
  ]
  for (const [u, v, n] of place) {
    brickStack(
      k,
      u,
      v,
      [4.2, 6.42],
      [0.76, 0.76],
      paint,
      [
        [5.72, 0.075, 0.035],
        [5.795, 0.45, 0.075],
        [6.245, 0.12, 0.035],
      ],
      n > 1
        ? [
            [-0.2, 0, 0.26, '#8f4c3b'],
            [0.18, 0, 0.34, pot],
          ]
        : [[0, 0, 0.34, pot]]
    )
    // Lead at the foot, on the street side of the ridge.
    k.box(u, top - 0.24, -v + 0.4, 0.92, 0.05, 0.22, '#c4c6c5', 0.7)
  }
  // Aerials as they were in 2008.
  const mast = 'metal:#8b8f90'
  for (const [u, v, high] of [
    [2.42, 3.1, 1.9],
    [10.7, 8.3, 1.6],
    [4.9, 8.3, 1.6],
    [16.9, 8.3, 1.3],
  ]) {
    const y = 6.3 + high
    k.rod(u, 5.4, -v, u, y, -v, 0.018, mast, 5)
    k.rod(u - 0.55, y - 0.06, -v, u + 0.6, y - 0.02, -v, 0.012, mast, 5)
    for (let i = 0; i < 6; i++) k.box(u - 0.48 + i * 0.18, y - 0.04, -v, 0.01, 0.01, 0.44 - i * 0.04, mast)
  }
  // Solar panels on the west half of the main range, there by 2020.
  const pitch = Math.atan(slope)
  for (let i = 0; i < 3; i++) {
    const v = 6.32
    k.at(7.45 + i * 1.01, eaves + (v - front) * slope, -v, 0, () =>
      k.box(0, 0.09, 0, 0.99, 0.04, 1.6, 'glass:#22304a', pitch)
    )
    k.at(7.45 + i * 1.01, eaves + (v - front) * slope, -v, 0, () =>
      k.box(0, 0.075, 0, 1.01, 0.04, 1.63, 'metal:#aeb3b6', pitch)
    )
  }
}

// Weathered pickets along the back of the footway, the hedge at the west end
// and the shrubs of the lawn. The gate in front of the porch stands open, so
// that a walker can reach the doors. Which way it opens is an estimate.
const { line, gate } = edges
function garden(k: Kit) {
  const wood = ['#857c6b', '#7a7161', '#8f8673', '#6f685a']
  const pale = (x: number, z: number, i: number, high: number) => {
    const tone = wood[(i * 7 + (i >> 2)) % 4]
    k.box(x, 0.1 + high / 2 - 0.04, z, 0.085, high - 0.08, 0.022, tone)
    k.box(x, 0.02 + high, z, 0.06, 0.06, 0.022, tone, 0, 0, Math.PI / 4)
  }
  const rail = (a: number, b: number) => {
    for (let x = a; x < b - 0.05; x += 2.4) {
      const e = Math.min(b, x + 2.4)
      for (const y of [0.34, 0.86]) k.box((x + e) / 2, y, -line - 0.035, e - x, 0.075, 0.04, wood[3])
      k.box((x + e) / 2, 0.06, -line, e - x, 0.13, 0.1, '#89816f')
      k.box(x + 0.05, 0.55, -line - 0.08, 0.095, 1.08, 0.095, wood[1])
    }
    k.box(b - 0.05, 0.55, -line - 0.08, 0.095, 1.08, 0.095, wood[1])
  }
  for (const { u, high } of edges.pickets) {
    const first = Math.round(u[0] / 0.172)
    for (let i = 0, x = u[0] + 0.05; x < u[1] - 0.04; x = u[0] + 0.05 + ++i * 0.172)
      pale(x, -line, i + first, high - 0.04 + 0.018 * Math.sin((i + first) * 2.3))
    rail(...u)
  }
  // The leaf hangs on the right-hand post and is folded back into the garden.
  const { leaf } = edges
  k.at((leaf.u[0] + leaf.u[1]) / 2, 0, -leaf.v[0], Math.PI / 2, () => {
    for (let i = 0; i < 6; i++) pale(0.08 + i * 0.172, 0, i, 1.02)
    for (const y of [0.34, 0.86]) k.box(0.52, y, -0.03, 1.04, 0.075, 0.035, wood[1])
  })
  const { u, v, high } = edges.hedge,
    mid = -(v[0] + v[1]) / 2
  hedge(k, [u[0], mid], [u[1], mid], high, v[1] - v[0], evergreen)
  // Slab path from the gate, past the front of the main range.
  const slabs = 'flags:#b9b1a3'
  const ground = (u: Vec2, v: Vec2) => {
    const ring = box(u, v).map(([x, y]): Vec2 => [x, -y])
    k.convexGround(ring, -0.012, slabs)
  }
  ground(gate, [line - 0.25, face - 0.5])
  ground([5.55, 21.2], [3.75, face - 0.35])
  ground([5.55, 6.6], [0.2, 3.75])
  ground([20.15, 21.2], [0.2, 3.75])
  let n = 5
  const random = (scale = 1) => {
    n = (n * 16807) % 2147483647
    return (n / 2147483647) * scale
  }
  for (const [u, v, w, h, leaf] of [
    [11.6, 0.2, 1.7, 2.3, laurel],
    [10.7, -1.6, 1.1, 1.1, evergreen],
    [18.9, -1.5, 1.5, 1.5, laurel],
    [20.9, -1.7, 1.2, 1.2, creeper],
    [7.2, 1.7, 1.0, 0.9, evergreen],
    [26, -1.9, 1.5, 1.3, creeper],
    [23.2, -1.8, 1.2, 1.0, evergreen],
  ] as [number, number, number, number, string[]][])
    bush(k, random, u, -v, w, h, leaf)
}

const almshouses: BuildingDetail = {
  id: 'w133619937',
  name: 'Waters Almshouses',
  view: [2405, 590.5, 2411.8, 575.3, 2.6],
  wall: brick,
  roof: tiles,
  eaves,
  mass(k, b) {
    const place = placeOn(k, b, ...edges.front(b.points))
    inPlan(k, place, () => {
      paintRoofs(k, place, roofs, 0.105)
      gable(k, place, west, 0)
      gable(k, place, east, reach)
      courts(k, place)
      entrance(k, place)
      outer(k, place)
      stacks(k)
      if (place.inStreet) terrain(k, () => garden(k))
    })
    return true
  },
}
export default almshouses
