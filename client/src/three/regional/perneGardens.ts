import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { broadTree } from './castleEndTrees'
import { coat } from './homeFinish'
import { bush, hedge, laurel, yewClump } from './newnhamPlanting'

// Front gardens of the terrace and The Gables. The survey shows the hedges,
// the tall tree at the corner of the terrace and the conifer behind The
// Gables. The walls, fences and the purple trees are placed from photographs
// against the mapped paths, so their positions are estimates.
// https://www.geograph.org.uk/photo/7807419 (28 June 2024, terrace gardens)
// https://www.geograph.org.uk/photo/7371899 (31 December 2022, side wall)
// https://www.geograph.org.uk/photo/7694202 (23 January 2024, fence and hedges)
// Points are in the frame of each house: X to the right from its left front
// corner and Z towards the road.
const privet = ['#93a972', '#7f9a62', '#a7b985'],
  beech = ['#a3a877', '#8f9a66', '#b4b283'],
  leaves = 'grass:#87a266'

/** Boards or brickwork along a line, following the ground. */
function run(k: Kit, line: Vec2[], paint: (w: number) => void) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]]
    const w = Math.hypot(b[0] - a[0], b[1] - a[1])
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(w))
  }
}
function fence(k: Kit, line: Vec2[], h: number, tint: string, post: string) {
  run(k, line, (w) => {
    k.box(0, h / 2, 0, w, h, 0.045, tint)
    k.box(0, h + 0.02, 0, w, 0.05, 0.09, post)
    const n = Math.max(1, Math.round(w / 1.8))
    for (let i = 0; i <= n; i++) k.box((i / n - 0.5) * w, h / 2 + 0.03, 0, 0.1, h + 0.1, 0.1, post)
    // A few open joints are enough for boards at this distance.
    for (let i = 0; i < w / 0.3; i++)
      for (const s of [-1, 1]) k.box(-w / 2 + (i + 0.5) * 0.3, h / 2, s * 0.024, 0.014, h - 0.06, 0.004, post)
  })
}
function brickWall(k: Kit, line: Vec2[], h: number, brick: string, cap: string) {
  run(k, line, (w) => {
    k.box(0, h / 2, 0, w, h, 0.22, brick)
    k.box(0, h + 0.03, 0, w + 0.06, 0.07, 0.3, cap)
    const n = Math.max(1, Math.round(w / 3))
    for (let i = 0; i <= n; i++) k.box((i / n - 0.5) * w, h / 2 + 0.03, 0, 0.34, h + 0.08, 0.32, brick)
  })
}

export function terraceGardens(k: Kit) {
  terrain(k, () => {
    brickWall(
      k,
      [
        [-6.6, -13.6],
        [-6.2, -7.2],
        [-5.2, 0.4],
        [-4.3, 3.8],
      ],
      1.55,
      coat('gault:#a8946a').tint,
      '#a59d8b'
    )
    fence(
      k,
      [
        [-4.2, 4],
        [-2.2, 7],
        [0.4, 8.5],
        [12.2, 8.5],
      ],
      1.15,
      '#4b352c',
      '#3a2922'
    )
    fence(
      k,
      [
        [14.4, 8.5],
        [19, 8.5],
      ],
      1.05,
      '#94846c',
      '#7d6f5a'
    )
    brickWall(
      k,
      [
        [30.3, 8.5],
        [34, 8.5],
      ],
      0.85,
      coat('gault:#a8946a').tint,
      '#9b907e'
    )
  })
  // Paved paths from each pair of doors to the gaps in the boundary.
  terrain(k, () => {
    for (const [door, gate] of [
      [9.75, 13.3],
      [19.5, 19.8],
      [29.26, 28.9],
    ])
      k.convexGround(
        [
          [door - 0.95, 0.42],
          [gate - 0.7, 9.1],
          [gate + 0.7, 9.1],
          [door + 0.95, 0.42],
        ],
        0.012,
        'flags:#b3aa98'
      )
  })
  hedge(k, [0.1, 6.9], [3.4, 6.9], 1.9, 0.7, privet, leaves)
  hedge(k, [20.6, 8.1], [27.4, 8.1], 1.35, 0.7, privet, leaves)
  hedge(k, [34.6, 7.6], [34.6, 0.4], 1.75, 0.6, privet, leaves)
  const r = rng(312)
  for (const [x, z, w, h] of [
    [-1.7, -3.2, 2.3, 2.6],
    [9.3, 6.3, 2.1, 1.9],
    [18.4, 4.2, 2, 1.8],
    [23.4, 5.4, 2.4, 2.1],
  ])
    bush(k, r, x, z, w, h, laurel)
  broadTree(k, {
    at: [6.6, 5],
    h: 6.9,
    clear: 1.3,
    r: 2.3,
    girth: 0.14,
    tints: ['#5d7550', '#4c6443', '#6b835b', '#435a3c'],
    bark: '#4d453c',
    limbs: 13,
    sprays: 52,
    size: 0.62,
    stems: 3,
  })
  const purple = ['#a5607f', '#94536f', '#b2708c', '#84475f']
  // Copper beech at the west end, and a plum behind the side wall.
  broadTree(k, {
    at: [32, 5.6],
    h: 8.6,
    clear: 2.1,
    r: 3,
    girth: 0.2,
    tints: purple,
    bark: '#57504a',
    limbs: 14,
    sprays: 64,
    size: 0.7,
  })
  broadTree(k, {
    at: [-3.6, -9.5],
    h: 4.8,
    clear: 1.3,
    r: 2,
    girth: 0.12,
    tints: purple,
    bark: '#4c423b',
    limbs: 11,
    sprays: 46,
    size: 0.56,
  })
}

export function gablesGarden(k: Kit) {
  // Clipped about 1.9 m high round the corner, with a gap for the path.
  hedge(k, [-0.2, 7.5], [9.7, 7.5], 1.9, 0.6, beech, leaves)
  hedge(k, [9.7, 7.5], [11.9, 5.5], 1.9, 0.6, beech, leaves)
  hedge(k, [13.1, 4.45], [20.5, -2.2], 1.9, 0.5, privet, leaves)
  hedge(k, [20.5, -2.2], [23, -9.5], 1.9, 0.6, privet, leaves)
  terrain(k, () => {
    fence(
      k,
      [
        [23, -9.6],
        [23.7, -15.4],
      ],
      1.6,
      '#8a7963',
      '#75664f'
    )
    // Board on two posts beside the low roof. Its wording is not legible.
    k.at(14.9, 0, 1.8, 0.1, () => {
      for (const s of [-0.6, 0.6]) k.box(s, 1.2, 0, 0.07, 2.4, 0.07, '#3b3a38')
      k.box(0, 2.35, 0.05, 1.4, 0.92, 0.04, '#eceef0')
      k.cyl(0.42, 2.13, 0.08, 0.15, 0.15, 0.02, '#27418c', 12, Math.PI / 2)
    })
  })
  broadTree(k, {
    at: [6.3, 4.6],
    h: 3.9,
    clear: 1,
    r: 1.35,
    girth: 0.07,
    tints: ['#9aad72', '#87a060', '#aebc86'],
    bark: '#6d6253',
    limbs: 11,
    sprays: 26,
    size: 0.42,
    stems: 3,
  })
  // Conifer in the back garden, 12 m across in the survey and dark all year.
  yewClump(k, [
    [16.6, -17.2, 12.6, 2.9],
    [13.6, -19.2, 10.4, 2.5],
  ])
}
