import type { Vec2 } from '../../../geo'
import { bicycle } from '../../furniture'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { tiled } from '../hillsRoadStreet'
import { onSite, pier, railings } from '../hillsVillas'
import { board } from '../madingleyFurniture'
import { bend, strip } from '../madingleyRoad'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, boardFence, cycleStand, gardenWall, pave, shrub } from '../placeParts'
import { carriageway, footways, furniture, tar, yellow } from '../stPaulsHillsRoad'
import { shops } from '../stPaulsShops'
import plan, {
  bin,
  boards,
  boundary,
  church,
  college,
  flint,
  front,
  hills,
  hoops,
  houseWall,
  oak,
  parked,
  pubFence,
  seat,
  stPauls,
  stPaulsEast,
  walk,
  walkLamp,
} from './plans/stPaulsChurchyard'

// Hills Road from Hyde Park Corner to Glisson Road, St Paul's churchyard, the lane and
// walk beside it, and the front gardens on St Paul's Road.
// Kerbs, walls and trees: Environment Agency 1 m lidar. Street: Geograph 7061630 and
// 7061638 (5 June 2021), 6911142 (26 July 2021), 7646240 (3 March 2023). Churchyard:
// photographs of 10 October 2025 by Hassocks5489 on Wikimedia Commons. Vicarage garden:
// Cambridge_Muslim_College_A and B (28 August 2016).
// Estimated: the places of lamps, signals, cabinets, boards, bench and cycles within
// about 3 m, the paths and planting, the walk side of the churchyard, the pub garden,
// the footway between Hyde Park Corner and Coronation Street, and all rear gardens.
const brick = 'brick:#cfc9ce',
  coping = 'stone:#bcb4a2',
  old = 'stock:#e3d6bf',
  gravel = 'aggregate:#cdbb9c',
  flags = 'flags:#d6ccba',
  lawn = 'grass:#7d9c52',
  soil = 'aggregate:#7a6552',
  concrete = 'pavement:#c4bfb3',
  iron = 'metal:#1c1f21',
  oakwood = 'matte:#8b6b49',
  dark = 'matte:#3b2d25'
const ground = { lawn: -0.04, gravel: -0.03, path: -0.018, lane: -0.012, paint: -0.004 }
/** Across the front of the church and across the walk, for boards and stands. */
const roadside = yawOf(hills(110, 0), hills(111, 0))

/** Path of one width along a line. */
const path = (k: Kit, line: Vec2[], width: number, finish = flags, y = ground.path) =>
  terrain(k, () => strip(k, line, -width / 2, width / 2, y, y, finish))

/** Brick wall under a coping that sheds water to both sides. */
function churchWall(k: Kit, line: Vec2[], height: number, finish: string) {
  along(k, line, 3.2, (size) => {
    k.box(0, height / 2 - 0.15, 0, size + 0.02, height + 0.3, 0.34, finish)
    k.box(0, height + 0.04, 0, size + 0.02, 0.09, 0.44, coping)
    k.box(0, height + 0.1, 0, size + 0.02, 0.07, 0.24, coping)
  })
  // Round the outside of each bend
  terrain(k, () => {
    for (const [x, z] of line.slice(1, -1)) {
      k.cyl(x, height / 2 - 0.15, z, 0.17, 0.17, height + 0.3, finish, 10)
      k.cyl(x, height + 0.04, z, 0.22, 0.22, 0.09, coping, 10)
      k.cyl(x, height + 0.1, z, 0.12, 0.12, 0.07, coping, 10)
    }
  })
}

/** Low picket gate from its hinge, standing open. */
function picket(k: Kit, a: Vec2, b: Vec2) {
  terrain(k, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      const w = length(a, b)
      for (const y of [0.24, 0.78]) k.box(0, y, 0, w, 0.09, 0.04, dark)
      for (let i = 0; i < 6; i++) k.box(((i + 0.5) / 6 - 0.5) * w, 0.52, 0.03, 0.075, 0.9, 0.022, dark)
    })
  )
}

/** Slatted bench facing local +Z. */
function bench(k: Kit) {
  for (const s of [-1, 1]) {
    k.box(s * 0.62, 0.21, 0, 0.07, 0.44, 0.4, iron)
    k.box(s * 0.62, 0.62, -0.23, 0.06, 0.46, 0.05, iron)
  }
  for (let i = 0; i < 4; i++) k.box(0, 0.45, 0.16 - i * 0.115, 1.6, 0.035, 0.095, oakwood)
  for (const y of [0.62, 0.78]) k.box(0, y, -0.2, 1.6, 0.1, 0.03, oakwood)
}

/** Timber seat right round the great tree, with its back towards the trunk. */
function treeSeat(k: Kit) {
  terrain(k, () =>
    k.at(oak[0], 0, oak[1], 0, () => {
      const n = 10
      for (let i = 0; i < n; i++)
        k.at(0, 0, 0, (i * 2 * Math.PI) / n, () => {
          const wide = (r: number) => 2 * r * Math.tan(Math.PI / n)
          for (const r of [0.82, 0.96, 1.1]) k.box(0, 0.45, r, wide(r) - 0.015, 0.04, 0.125, oakwood)
          k.box(0, 0.76, 0.72, wide(0.72), 0.09, 0.03, oakwood)
          k.box(0, 0.62, 0.73, wide(0.73), 0.09, 0.03, oakwood)
          k.box(wide(0.74) / 2, 0.42, 0.74, 0.07, 0.86, 0.07, oakwood)
          k.box(wide(1.06) / 2, 0.2, 1.04, 0.07, 0.46, 0.07, oakwood)
        })
    })
  )
}

function* churchyard(k: Kit) {
  // Gravel on the west side, with the church as its inner edge
  pave(
    k,
    [
      [789.5, 713.1],
      [798.6, 729.3],
      [804.3, 739.4],
      [804.9, 740.1],
      [805.7, 740.2],
      walk(20.6, -2.25),
      church(4.2, 9.1),
      church(4.2, -0.1),
      church(0.1, -0.1),
      church(0.1, -4.45),
      church(-4.9, -4.45),
      church(-4.9, -11.9),
      church(0.2, -12),
      church(0.2, -17.2),
      church(13.2, -17.2),
      church(13.3, -21.3),
      [808.8, 701.6],
      [804.8, 703.8],
      [790.6, 712],
    ],
    ground.gravel,
    gravel
  )
  yield
  // Lawns by the walk and round the chancel
  pave(
    k,
    [
      walk(33.9, -1.9),
      walk(34.7, -1.9),
      walk(34.7, -0.75),
      walk(47, -0.75),
      [845, 710.5],
      [838.4, 703.5],
      church(32.5, -10),
      church(32.5, 0.3),
      church(21.5, 0.2),
      church(21.4, 5.2),
      church(13.1, 5.2),
      church(13.1, 9.1),
    ],
    ground.lawn,
    lawn
  )
  yield
  // Lawn under the two trees in the north
  pave(
    k,
    [
      [792.6, 711.3],
      [804.8, 704.2],
      [808.4, 702.2],
      church(12.4, -18.6),
      church(1.4, -18.8),
      church(-1.6, -14.4),
      [797.3, 712.6],
    ],
    ground.lawn + 0.018,
    lawn
  )
  // From the gate round the tower to its south door, then on to the hall
  path(k, bend([794.7, 722.3, 0, ...church(-7.4, -3.4), 2, ...church(-1.7, -2.8), 0]), 1.8)
  pave(
    k,
    [church(-3.5, -4.35), church(-1.7, -4.35), church(-1.7, -3.7), church(-3.5, -3.7)],
    ground.path,
    flags
  )
  path(
    k,
    bend([...church(-7.6, -4.6), 0, ...church(-6.4, 1.6), 2, ...church(4.3, 4.6), 0]),
    1.6,
    flags,
    ground.path - 0.005
  )
  path(k, [walk(14.4, -2.1), church(-2.6, 3.6)], 1.6, flags, ground.path - 0.005)
  yield
  for (const line of boundary) {
    churchWall(k, line, 0.86, brick)
    yield
  }
  churchWall(k, flint, 1.4, 'flint:#e6dfd0')
  // Brick courses between the flints
  for (const y of [0.12, 0.72, 1.34])
    along(k, flint, 6, (size) => k.box(0, y, 0, size + 0.02, 0.15, 0.36, brick))
  yield
  for (const at of [
    [790.6, 712],
    [794.25, 721.63],
    [795.04, 723.02],
    walk(13.6, -2.25),
    walk(15.2, -2.25),
  ] as Vec2[])
    pier(k, at, roadside, 0.44, 1.1, brick, coping)
  picket(k, [794.5, 721.5], [795.2, 721.1])
  picket(k, [795.3, 722.9], [796, 722.5])
  picket(k, walk(13.7, -2.4), walk(13.6, -3.15))
  picket(k, walk(15.1, -2.4), walk(15.2, -3.15))
  yield
  terrain(k, () => {
    k.at(seat[0], 0, seat[1], roadside - 0.05, () => bench(k))
    for (const at of boards)
      board(
        k,
        at,
        roadside,
        {
          w: 1.2,
          h: 1.1,
          foot: 0.85,
          back: '#e8e6df',
          lines: [["St Paul's Church", 0.22]],
        },
        '#2b3140'
      )
    // A sheet of notices, too small to read
    for (const [x, z] of boards)
      k.at(x, 0, z, roadside, () => {
        k.box(0, 1.25, 0.02, 1, 0.62, 0.012, '#a9afb0')
        for (const [u, v, tint] of [
          [-0.32, 1.3, '#d9d3bf'],
          [0, 1.24, '#9fb3bf'],
          [0.31, 1.29, '#cfae7e'],
        ] as const)
          k.box(u, v, 0.03, 0.24, 0.34, 0.008, tint)
      })
  })
  treeSeat(k)
  yield
  hoops.forEach(([x, z], i) =>
    terrain(k, () =>
      k.at(x, 0, z, roadside, () => {
        for (const u of [-0.3, 0.5]) cycleStand(k, u, 0)
        k.at(-0.1, 0, 0.05, i ? 0.05 : Math.PI + 0.04, () => bicycle(k, i ? '#7a2f35' : '#33536b', false))
      })
    )
  )
  yield
  // Shrubs behind the wall on Hills Road, clear of the gate, the boards and the stands
  const greens = ['#5d7f45', '#4d6d3f', '#6f8a4c', '#58704a']
  for (const [i, s] of [
    101.4, 104.9, 106.2, 111.6, 112.9, 114.3, 117.3, 118.6, 123.8, 125.3, 126.7,
  ].entries()) {
    shrub(k, ...hills(s, 6.85), 0.6 + ((i * 3) % 5) * 0.09, greens[i % 4])
    if (i % 4 === 3) yield
  }
  for (const [i, X] of [15, 17.6, 19.6, 23.6, 27.2, 30.6].entries())
    shrub(k, ...church(X, X < 21 ? 6 : 1.2), 0.65 + ((i * 2) % 3) * 0.12, greens[(i + 1) % 4])
  yield
}

/** Car park by the community rooms and the yard of the house next door. */
function* parking(k: Kit) {
  const at = stPaulsEast
  pave(
    k,
    [at(23.6, 5.2), at(33.1, 5.2), at(33.1, 5.7), at(33, 10.2), at(29.7, 10.7), at(24, 10.4), at(23.6, 9.5)],
    ground.lane,
    tar
  )
  // Gap between the footway and the walls
  pave(k, [at(15.4, 5.15), at(23.7, 5.15), at(23.7, 5.75), at(15.4, 5.75)], ground.lane, concrete)
  const west = stPauls
  pave(
    k,
    [
      west(8.4, 6),
      west(24.3, 6),
      at(0.2, 5.15),
      at(4.45, 5.15),
      at(4.45, 6.6),
      at(3.9, 6.6),
      west(23.9, 6.5),
      west(8.4, 6.35),
    ],
    ground.lane,
    concrete
  )
  pave(
    k,
    [
      at(33, 5.2),
      at(45.7, 5.2),
      at(45.7, 7),
      at(47.6, 9),
      at(50, 16),
      at(46.9, 17.4),
      at(44.7, 9.7),
      at(33, 10),
    ],
    ground.lane - 0.004,
    tar
  )
  yield
  boardFence(k, plan.walls.find(([name]) => name === 'parking')![1], 1.6)
  for (const [centre, yaw, paint] of parked) {
    parkedCar(k, { way: 'w4066407', segment: 1, centre, yaw, paint, scale: 1, height: 1 })
    yield
  }
  terrain(k, () =>
    k.at(bin[0], 0, bin[1], 0.6, () => {
      k.box(0, 0.52, 0, 0.5, 0.86, 0.56, '#54595c')
      k.box(0, 0.98, 0.01, 0.57, 0.07, 0.7, '#4a4f52')
      for (const s of [-0.24, 0.24]) k.cyl(s, 0.1, -0.27, 0.1, 0.1, 0.06, '#1d1f21', 8, 0, 0, Math.PI / 2)
    })
  )
  // Yellow and red bricks from older walls, with boarded gates in the middle
  const [a, b] = houseWall,
    d = length(a, b),
    on = (s: number): Vec2 => [a[0] + ((b[0] - a[0]) * s) / d, a[1] + ((b[1] - a[1]) * s) / d]
  const gate = [d / 2 - 1.2, d / 2 + 1.2]
  gardenWall(k, [a, on(gate[0])], 1.75, 'stock:#dcc3a4', 'brick:#c4aeb0')
  gardenWall(k, [on(gate[1]), b], 1.75, 'stock:#dcc3a4', 'brick:#c4aeb0')
  for (const s of gate) pier(k, on(s), yawOf(b, a), 0.36, 1.85, 'stock:#dcc3a4', 'stone:#b9b1a0')
  along(k, [on(gate[1]), on(gate[0])], 1.2, (size) => {
    k.box(0, 0.9, 0, size - 0.03, 1.66, 0.05, 'matte:#6b4a36')
    for (let i = 1; i < 7; i++) k.box((i / 7 - 0.5) * size, 0.9, 0.027, 0.014, 1.64, 0.006, 'matte:#4b3427')
  })
  yield
}

/** Front garden of the old vicarage: raised beds behind a low wall, and a flagged path to the porch. */
function* vicarage(k: Kit) {
  const c = college
  const outline = (...flat: number[]) =>
    Array.from({ length: flat.length / 2 }, (_, i) => c(flat[2 * i], flat[2 * i + 1]))
  // Strip in front of the wall, then the side passage
  pave(k, outline(-14.5, 6.1, 13, 6.1, 13, 7, -14.5, 7), ground.lane, concrete)
  pave(
    k,
    outline(
      -0.3,
      2,
      2.4,
      2,
      2.4,
      0,
      8.7,
      0,
      8.7,
      -4,
      13.4,
      -4,
      13.2,
      6.2,
      6.4,
      6.2,
      6.4,
      2.4,
      1.8,
      2.4,
      1.8,
      6.2,
      0,
      6.2
    ),
    ground.gravel,
    gravel
  )
  path(k, [c(0.85, 6.4), c(1.05, 2.2)], 1.5)
  yield
  const bed = 0.25
  for (const ring of [
    outline(-13, 5.15, -0.05, 5.15, -0.05, 6.3, -13, 6.3),
    outline(-9.75, 1.5, -5.75, 1.5, -5.75, 5.2, -9.75, 5.2),
    outline(1.75, 2.45, 6.35, 2.45, 6.35, 6.3, 1.75, 6.3),
  ])
    pave(k, ring, bed, soil)
  gardenWall(k, outline(-13.05, front, 0, front), 0.6, old, coping, 0.24)
  gardenWall(k, outline(1.65, front, 6.35, front), 0.6, old, coping, 0.24)
  // Kerbs that hold the beds on the inside
  for (const line of [
    outline(0, 6.25, 0, 5.1),
    outline(1.7, 6.25, 1.7, 2.4, 6.4, 2.4, 6.4, 6.25),
    outline(-9.8, 1.5, -9.8, 5.1),
  ])
    along(k, line, 6, (size) => k.box(0, 0.1, 0, size + 0.08, 0.36, 0.1, old))
  yield
  for (const [i, [X, Z, size, tint]] of (
    [
      [-0.55, 5.75, 0.6, '#48683a'],
      [-2.2, 5.75, 0.55, '#6f8a4c'],
      [-3.6, 5.8, 0.75, '#5d7f45'],
      [-5.2, 5.75, 0.6, '#7c8f58'],
      [-6.8, 5.6, 0.9, '#55743f'],
      [-8.4, 4.4, 1.2, '#5f7d47'],
      [-10.6, 5.75, 0.7, '#4d6d3f'],
      [-12.3, 5.75, 0.65, '#6f8a4c'],
      [2.3, 5.6, 0.6, '#48683a'],
      [3.4, 4.6, 0.8, '#6b8650'],
      [4.9, 5.5, 0.65, '#5d7f45'],
      [5.7, 3.7, 0.9, '#55743f'],
      [3.2, 3.2, 0.55, '#8a7a56'],
    ] as const
  ).entries()) {
    const [x, z] = c(X, Z)
    // The shrub finds the ground, and the soil lies above it.
    k.at(0, bed, 0, 0, () => shrub(k, x, z, size, tint))
    if (i % 4 === 3) yield
  }
  terrain(k, () => {
    for (const X of [-0.5, 2.6]) {
      const [x, z] = c(X, 2.25)
      if (X < 0) continue
      k.cyl(x, 0.2, z, 0.23, 0.16, 0.46, '#a8623f', 12)
      k.cyl(x, 0.52, z, 0.2, 0.22, 0.28, 'foliage:#4d6d3f', 8)
    }
  })
  const yaw = yawOf(c(1, 0), c(0, 0)) + Math.PI
  for (const X of [6.45, 7.95]) pier(k, c(X, front), yaw, 0.38, 1.75, old, coping)
  along(k, outline(7.75, front, 6.65, front), 2, (size) => {
    for (const y of [0.2, 0.95]) k.box(0, y, -0.03, size, 0.09, 0.04, dark)
    for (let i = 0; i < 9; i++) k.box(((i + 0.5) / 9 - 0.5) * size, 0.6, 0, 0.085, 1.08, 0.022, dark)
  })
  churchWall(k, outline(8.1, front - 0.05, 12.9, front - 0.05), 1.62, 'flint:#d9d0be')
  yield
}

/** St Paul's Place from Hills Road to its gate, with the yard behind No. 19. */
function* lane(k: Kit) {
  const [corner, rear]: Vec2[] = [
    [814.8, 755.6],
    [822.1, 749.5],
  ]
  tiled(
    k,
    [
      [812.9, 755.7],
      corner,
      rear,
      [825.7, 746.8],
      [831.1, 741.9],
      [837.1, 737.2],
      [833, 731.8],
      [837.7, 733.4],
      [841.1, 737.7],
      [832.3, 745.3],
      [831.9, 744.9],
      [820.3, 755.1],
      [819.1, 754.6],
      [813.2, 759.6],
      [813.1, 761.6],
    ],
    ground.lane,
    'asphalt:#b5b1ac'
  )
  pave(
    k,
    [
      [825.5, 746.9],
      [821.4, 740.8],
      [827.1, 736.3],
      [831.2, 741.8],
    ],
    ground.lane - 0.006,
    concrete
  )
  yield
  terrain(k, () => {
    for (const o of [0.32, 0.46]) {
      strip(
        k,
        [corner, rear, [825.7, 746.8], [831.1, 741.9], [837.2, 737.3]],
        o - 0.03,
        o + 0.03,
        ground.paint,
        ground.paint,
        yellow
      )
      strip(
        k,
        [
          [813.4, 759.4],
          [819.2, 754.6],
          [820.3, 755.1],
          [831.9, 744.9],
          [839, 738.8],
        ],
        -o - 0.03,
        -o + 0.03,
        ground.paint,
        ground.paint,
        yellow
      )
    }
    // Name and lamp on the flank of No. 19
    onSite(k, corner, rear, () => {
      k.box(2.2, 2.6, 0.03, 0.94, 0.39, 0.03, '#26292b')
      k.box(2.2, 2.6, 0.045, 0.9, 0.35, 0.02, '#eeede8')
      k.sign(2.2, 2.68, 0.058, 0.84, 0.16, "St Paul's Place", '#eeede8', '#191b1d', 0, {
        border: false,
        height: 0.8,
      })
      k.sign(2.2, 2.52, 0.058, 0.6, 0.1, 'Private road', '#eeede8', '#a32a2a', 0, {
        border: false,
        height: 0.8,
      })
      k.rod(4.9, 4.1, 0, 4.9, 4.3, 0.5, 0.022, iron, 6)
      k.box(4.9, 4.24, 0.62, 0.2, 0.12, 0.34, iron)
      k.box(4.9, 4.17, 0.62, 0.15, 0.02, 0.28, '#e8e4d2')
    })
  })
  yield
  // The garden of The Emperor behind its black fence
  pave(
    k,
    [
      [819.1, 754.6],
      [820.3, 755.1],
      [831.9, 744.9],
      [832.3, 745.4],
      [833.2, 753.6],
      [822.3, 762],
      [823.4, 762.1],
    ],
    ground.gravel,
    flags
  )
  boardFence(k, pubFence, 2, '#2b2c30')
  // Lean-to along the fence, over two tables
  const [a, b]: Vec2[] = [
    [830.6, 746.3],
    [823.2, 752.8],
  ]
  terrain(k, () =>
    onSite(k, b, a, () => {
      const w = length(a, b)
      k.box(w / 2, 2.25, 0.9, w + 0.2, 0.08, 1.9, 'matte:#2b2c30', 0, 0.06)
      for (const x of [0.1, w / 2, w - 0.1]) k.box(x, 1.1, 1.7, 0.09, 2.3, 0.09, 'matte:#2b2c30')
      for (const x of [w * 0.27, w * 0.73]) {
        k.box(x, 0.74, 1, 1.6, 0.05, 0.7, oakwood)
        for (const s of [-1, 1]) {
          k.box(x, 0.44, 1 + s * 0.62, 1.6, 0.045, 0.26, oakwood)
          k.box(x + s * 0.6, 0.36, 1, 0.09, 0.74, 0.12, oakwood)
          k.box(x + s * 0.6, 0.38, 1, 0.07, 0.07, 1.4, oakwood)
        }
      }
    })
  )
  yield
}

/** St Paul's Walk from Hills Road to its gate, paved from wall to wall. */
function* wholeWalk(k: Kit) {
  path(k, [walk(5, 0), walk(34.73, 0)], 1.6, 'pavement:#cbc5b9', -0.021)
  // The church side, wider in front of the low hall
  pave(
    k,
    [
      [805.6, 740.2],
      walk(20.6, -2.25),
      church(4.2, 9.1),
      church(13.1, 9.1),
      walk(33.9, -1.9),
      walk(34.7, -1.9),
      walk(34.7, 0),
      walk(6.6, 0.3),
    ],
    -0.027,
    concrete
  )
  pave(
    k,
    [
      walk(7, 0),
      walk(34.7, 0),
      walk(34.7, 1.2),
      walk(31.5, 1.3),
      [823.8, 732.4],
      [818, 735.85],
      [807.5, 743.4],
    ],
    -0.027,
    concrete
  )
  pave(
    k,
    [[823.7, 732.2], walk(31.5, 1.3), walk(34.7, 1.2), [829.7, 726], [833.2, 731.8], [826.9, 736.6]],
    ground.lawn,
    lawn
  )
  yield
  terrain(k, () => {
    const [x, z] = walkLamp
    k.cyl(x, 0.4, z, 0.07, 0.09, 1, iron, 10)
    k.cyl(x, 2, z, 0.035, 0.05, 2.4, iron, 8)
    k.cyl(x, 3.38, z, 0.15, 0.09, 0.4, '#e9e5d3', 8)
    k.cyl(x, 3.63, z, 0.05, 0.2, 0.12, iron, 8)
  })
  // Gate with its leaves folded back along the walk
  const [l, r] = [walk(34.7, -1.02), walk(34.7, 1.02)]
  terrain(k, () =>
    onSite(k, l, r, () => {
      for (const x of [0, 2.04]) k.box(x, 1.15, 0, 0.09, 2.5, 0.09, iron)
      k.box(1.02, 2.42, 0, 2.12, 0.08, 0.06, iron)
    })
  )
  for (const s of [-1, 1])
    railings(k, walk(34.6, s * 1), walk(33.65, s * 1.06), 1.75, { pitch: 0.12, posts: 1 })
  railings(k, walk(33.9, -1.9), l, 1.75, { posts: 1 })
  yield
  for (const [i, [s, o]] of [
    [30.6, 2.6],
    [32, 3.6],
    [33.4, 2.3],
    [32.6, 5.4],
    [30, 5],
  ].entries())
    shrub(k, ...walk(s, o), 0.7 + (i % 3) * 0.15, i % 2 ? '#5d7f45' : '#6f8a4c')
  yield
}

const place: Place = {
  *paint(k) {
    yield* carriageway(k)
    yield* footways(k)
    yield* furniture(k)
    yield* churchyard(k)
    yield* parking(k)
    yield* vicarage(k)
    yield* lane(k)
    yield* wholeWalk(k)
  },
  homes: shops,
}
export default place
