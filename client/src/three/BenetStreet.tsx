import { useEffect, useLayoutEffect, useMemo } from 'react'
import { useProjectionCleanup } from './usePhoto'
import * as T from 'three'
import type { Vec2 } from '../geo'
import { type Kit, rigid, terrain } from './kit'
import { Model } from './Model'
import { usePrepareShader } from './Optics'
import { frontageLevels, Panels } from './MarketPhoto'
import { nightGlow, districtPhotos } from './materials'
import { length, yawOf } from './streetPlan'
import { bicycle } from './furniture'

const photos = districtPhotos()

// The walls run left-to-right when standing on the street. Use a separate
// photograph chart at each change of plane, including the two chamfered corners.
type Wall = [Vec2, Vec2]
type Plate = {
  file: string
  wall: Wall
  width: number
  height: number
  gain: number
  source?: string
  draw: (p: Panels) => void
}
const chalk = 'stone:#eee4cf',
  lead = 'metal:#38352f',
  brass = 'metal:#be9254',
  lintel = 'stone:#c7b28c'
const parade: Wall = [
  [8.82, 6.61],
  [8.94, 16.52],
]
const turn: Wall = [parade[1], [13.67, 15.96]]
const chop: Wall = [turn[1], [25.03, 12.25]]
const nine: Wall = [chop[1], [33.53, 8.86]]
const eagle: Wall = [nine[1], [45.1, 4.01]]
const gelato: Wall = [eagle[1], [48.11, 2.78]]
const crafts: Wall = [gelato[1], [53.48, -0.43]]
const meat: Wall = [crafts[1], [58.55, -3.13]]
const bath: Wall = [
  [65.45, -6.87],
  [75.17, -11.49],
]
const bank: Wall = [
  [75.78, -4.45],
  [86.93, 15.85],
]
const gifts: Wall = [
  [70.49, -1.4],
  [65.38, 0.67],
]
const friar: Wall = [gifts[1], [57.68, 4.9]]
const lane: Wall = [friar[1], [62.77, 11.03]]
const smokeworks: Wall = [lane[1], [67.37, 16.36]]
const library: Wall = [
  [31.39, 19.11],
  [21.7, 22.86],
]
const inner: Wall = [library[1], [15.43, 25.8]]
const taylor: Wall = [
  [11.67, 28.81],
  [11.58, 43.28],
]
const porch: Wall = [
  [53.05, 18.29],
  [47.41, 18.23],
]
const churchFence: Wall[] = [
  [
    [54.4, 7.72],
    [48.23, 11.37],
  ],
  [
    [46.35, 12.38],
    [35.99, 17.48],
  ],
]
const gardenGate: Wall = [churchFence[0][1], churchFence[1][0]]

// Each return shares its shell's foundation even when part of the same
// photograph covers another building.
const wallLevel = frontageLevels({
  w134519874: [parade, turn, chop],
  w134519867: [nine],
  w149032866: [eagle, gelato],
  w134519866: [crafts, meat],
  w149032883: [bath],
  w1095395397: [bank],
  w134521107: [gifts],
  w134521110: [friar, lane],
  w134521108: [smokeworks],
  w148880401: [library, inner, taylor],
  w134521042: [porch],
})
const signX = 2.35
function offset([a, b]: Wall, x: number, z: number): Vec2 {
  const w = length(a, b),
    dx = (b[0] - a[0]) / w,
    dz = (b[1] - a[1]) / w
  return [a[0] + x * dx - z * dz, a[1] + x * dz + z * dx]
}
function along(k: Kit, [a, b]: Wall, run: (w: number) => void) {
  k.at(a[0], 0, a[1], yawOf(a, b), () => run(length(a, b)))
}
function on(k: Kit, wall: Wall, run: (w: number) => void) {
  rigid(k, wallLevel(wall), () => along(k, wall, run))
}

// The hostel's upper-floor outline overlaps the individual ground-floor
// premises. Its south elevation is hidden behind the measured frontages.
export const benetEaves: Record<string, number> = {
  w134519874: 10.65,
  w134519867: 10.36,
  w149032866: 10.05,
  w134519866: 9.6,
  w134521107: 10.1,
  w134521110: 9.06,
  w149032883: 6.92,
}
export function benetFront(id: string, x: number, z: number, yaw: number) {
  const east = Math.sin(yaw),
    south = Math.cos(yaw)
  switch (id) {
    case 'w134519874':
      return east < -0.8 || south > 0.8
    case 'w134519866':
      return south > 0.7
    case 'w134519867':
    case 'w149032866':
      return south > 0.86 && z > 3
    case 'w149032883':
      return south > 0.8 && z > -13
    case 'w134521107':
      return south < -0.8
    case 'w134521110':
      return south < -0.8 || east < -0.65
    case 'w1095395397':
      return east < -0.8 || south < -0.8
    case 'w148880401':
      return south < -0.6 || east < -0.86
    default:
      return false
  }
}
const street: Plate[] = [
  {
    file: 'chop',
    wall: parade,
    width: 820,
    height: 633,
    gain: 0.84,
    draw(p) {
      p.patch(parade, 0, 1, 3.42, 10.65, [102, 210, 409, 94, 410, 402, 104, 430])
      p.patch(turn, 0, 1, 3.42, 10.65, [410, 93, 489, 118, 490, 404, 413, 403])
    },
  },
  {
    file: 'corner',
    wall: chop,
    width: 453,
    height: 680,
    gain: 0.91,
    draw(p) {
      p.patch(chop, 0, 1, 3.44, 10.65, [81, 230, 347, 27, 350, 396, 74, 434])
      p.patch(chop, 0.56, 1, 0, 3.46, [223, 418, 351, 399, 351, 611, 225, 608])
      // Panelled door under the fanlight, behind the outer shop window.
      p.patch(chop, 0.381, 0.498, 0.305, 2.82, [171, 482, 210, 479, 211, 602, 171, 603], 0.095)
    },
  },
  {
    file: 'restaurant',
    wall: chop,
    width: 820,
    height: 548,
    gain: 1.15,
    draw(p) {
      // Keep the reflection of King's, clear of the cyclist in the doorway.
      // The narrow fascia above is lettered separately in chopFront.
      p.patch(chop, 0, 0.275, 0.33, 2.86, [178, 191, 397, 190, 394, 421, 178, 421], 0.252)
      p.patch(chop, 0.275, 0.381, 0.305, 2.86, [398, 202, 477, 202, 477, 387, 398, 387], 0.101)
      p.patch(chop, 0.498, 0.56, 0.305, 2.86, [567, 198, 621, 198, 621, 368, 567, 368], 0.101)
      p.patch(turn, 0, 1, 0.33, 2.86, [178, 191, 397, 190, 394, 421, 178, 421], 0.086)
    },
  },
  {
    file: 'nine',
    wall: nine,
    width: 500,
    height: 667,
    gain: 0.83,
    draw(p) {
      p.patch(nine, 0, 1, 0.71, 10.36, [31, 49, 483, 6, 495, 526, 5, 533])
    },
  },
  {
    file: 'eagle',
    wall: eagle,
    width: 960,
    height: 720,
    gain: 0.92,
    draw(p) {
      // Use independent charts across this strongly oblique photograph.
      // A repeat from the centre keeps passers-by out of the west bay.
      for (let j = 0; j < 2; j++)
        p.patch(eagle, j * 0.11, (j + 1) * 0.11, 0.19, 3.93, [310, 403, 369, 392, 353, 657, 295, 646])
      p.patch(eagle, 0.22, 0.414, 0.19, 3.93, [183, 428, 255, 414, 231, 632, 163, 613])
      p.patch(eagle, 0.414, 0.723, 0.19, 3.93, [253, 414, 373, 390, 355, 662, 228, 631])
      p.patch(eagle, 0.723, 1, 0.19, 3.93, [373, 390, 525, 357, 519, 693, 355, 662])
      p.patch(gelato, 0, 1, 0.19, 3.93, [525, 357, 922, 260, 940, 718, 520, 693])
      for (const w of [eagle, gelato]) {
        const n = w === eagle ? 5 : 1
        for (let i = 0; i < n; i++)
          p.patch(w, i / n, (i + 1) / n, 3.93, 10.05, [345, 117, 420, 62, 405, 381, 329, 397])
      }
    },
  },
  {
    file: 'sign',
    wall: eagle,
    width: 820,
    height: 547,
    gain: 1.42,
    draw(p) {
      const near = offset(eagle, signX, 0.29),
        far = offset(eagle, signX, 1.29)
      for (const edge of [
        [near, far],
        [far, near],
      ] as Wall[]) {
        p.patch(edge, 0, 1, 3.19, 4.55, [73, 51, 164, 60, 160, 188, 64, 181], 0.058)
        p.patch(edge, 0, 1, 4.61, 5.01, [72, 4, 166, 17, 166, 46, 69, 35], 0.049)
      }
      p.level = wallLevel(lane)
      for (let j = 0; j < 2; j++)
        p.patch(lane, j * 0.5, (j + 1) * 0.5, 3.6, 9.06, [506, 215, 595, 220, 598, 377, 509, 376])
    },
  },
  {
    file: 'posters',
    wall: gardenGate,
    source: 'tower',
    width: 500,
    height: 667,
    gain: 1.22,
    draw(p) {
      // Noticeboards tied to the street side of the iron railings.
      for (const [i, wall] of churchFence.entries()) {
        const n = i === 0 ? 2 : 3
        for (let j = 0; j < n; j++) {
          const x = j % 2 ? 262 : 95
          p.patch(
            wall,
            (j + 0.075) / n,
            (j + 0.94) / n,
            0.57,
            1.44,
            [x, 474, x + 167, 469, x + 167, 538, x, 531],
            0.074
          )
        }
      }
    },
  },
  {
    file: 'crafts',
    wall: crafts,
    width: 500,
    height: 667,
    gain: 0.91,
    draw(p) {
      p.patch(crafts, 0, 1, 0.14, 9.68, [102, 135, 413, 132, 441, 534, 73, 536])
    },
  },
  {
    file: 'meat',
    wall: meat,
    width: 500,
    height: 667,
    gain: 0.96,
    draw(p) {
      p.patch(meat, 0, 1, 0.41, 9.68, [84, 1, 407, 47, 480, 612, 14, 628])
    },
  },
  {
    file: 'bath',
    wall: bath,
    width: 820,
    height: 547,
    gain: 1.2,
    draw(p) {
      p.patch(bath, 0, 1, 2.89, 6.94, [264, 53, 442, 224, 439, 317, 263, 271])
      p.patch(bath, 0, 0.68, 0.1, 2.91, [253, 280, 395, 310, 394, 401, 254, 446])
      p.patch(bath, 0.68, 1, 0.1, 2.91, [262, 286, 345, 303, 345, 415, 262, 441])
    },
  },
  {
    file: 'bank',
    wall: bank,
    width: 500,
    height: 667,
    gain: 0.91,
    draw(p) {
      p.patch([[81.77, -7.22], bank[0]], 0, 1, 0.08, 11.8, [125, 78, 260, 57, 255, 557, 102, 563])
      for (let i = 0; i < 4; i++)
        p.patch(bank, i / 4, (i + 1) / 4, 0.08, 11.8, [261, 58, 359, 121, 376, 525, 259, 556])
    },
  },
  {
    file: 'gifts',
    wall: gifts,
    width: 500,
    height: 667,
    gain: 0.94,
    draw(p) {
      p.patch(gifts, 0, 1, 0.1, 10.12, [111, 91, 370, 2, 443, 663, 50, 602])
    },
  },
  {
    file: 'friar',
    wall: friar,
    width: 500,
    height: 667,
    gain: 0.9,
    draw(p) {
      p.patch(friar, 0, 1, 0.11, 9.06, [84, 149, 260, 52, 244, 623, 41, 568])
      p.gable(friar, 9.05, 11.75, [
        [90, 151],
        [150, 6],
        [251, 51],
      ])
      // Two different windows on the return. The round sign and doorway
      // continue into the first bay of no. 2 beyond the change of plane.
      p.patch(lane, 0, 1, 0.17, 3.61, [268, 392, 411, 426, 422, 573, 269, 622])
      p.level = wallLevel(smokeworks)
      const face = 0.283 // Just beyond the generic stone sill.
      p.patch(smokeworks, 0, 0.29, 0.08, 3.61, [411, 426, 461, 435, 472, 554, 422, 573], face)
      // The photo cuts off the lettering beneath the next window. Use
      // the adjacent white plaster for the plain panel below the sill.
      p.patch(smokeworks, 0.29, 0.5, 0.86, 3.61, [461, 435, 490, 442, 499, 521, 471, 523], face)
      p.patch(smokeworks, 0.29, 0.5, 0.08, 0.86, [456, 494, 467, 494, 468, 502, 457, 502], face)
    },
  },
  {
    file: 'library',
    wall: library,
    width: 820,
    height: 547,
    gain: 1.16,
    draw(p) {
      for (const w of [library, inner, taylor]) {
        const n = w === taylor ? 4 : w === inner ? 2 : 3
        for (let i = 0; i < n; i++)
          p.patch(w, i / n, (i + 1) / n, 0.62, 5.24, [295, 160, 633, 152, 643, 538, 304, 540], 0.135)
      }
    },
  },
  {
    file: 'taylor',
    wall: taylor,
    width: 250,
    height: 376,
    gain: 1.16,
    draw(p) {
      for (const w of [library, inner, taylor]) {
        const n = w === taylor ? 4 : w === inner ? 2 : 3
        for (let i = 0; i < n; i++)
          p.patch(w, i / n, (i + 1) / n, 5.23, 13.22, [11, 43, 70, 40, 60, 181, 5, 180], 0.13)
      }
    },
  },
]

// The tower occupies the highest plateau in the LiDAR profile. A single
// height field cannot describe the near-vertical sides of the belfry.
const tower: Wall = [
  [50.24, 28.02],
  [43.26, 28.02],
]
const side: Wall = [tower[1], [43.26, 35.35]]
const aisle: Wall = [
  [62.4, 22.1],
  [43.24, 22.1],
]
const church: Plate[] = [
  {
    file: 'tower',
    wall: porch,
    width: 500,
    height: 667,
    gain: 2.15,
    draw(p) {
      const belfry: Wall[] = [tower, side, [side[1], [50.24, 35.35]], [[50.24, 35.35], tower[0]]]
      for (const w of belfry) {
        p.patch(w, 0, 1, 10.3, 18.6, [265, 141, 364, 106, 372, 230, 264, 261])
        p.patch(w, 0, 1, 6.35, 10.3, [266, 267, 372, 239, 372, 293, 266, 323])
      }
    },
  },
  {
    file: 'west',
    wall: porch,
    width: 452,
    height: 680,
    gain: 1.93,
    draw(p) {
      p.patch(side, 0, 1, 0.43, 6.36, [303, 361, 372, 313, 391, 543, 305, 547])
      const end: Wall = [
        [43.24, 22.32],
        [43.26, 28.02],
      ]
      p.patch(end, 0, 1, 0.63, 6.27, [47, 326, 256, 407, 266, 564, 46, 589], 0.155)
      p.gable(end, 6.27, 8.3, [
        [49, 325],
        [183, 290],
        [252, 407],
      ])
    },
  },
  {
    file: 'porch',
    wall: porch,
    width: 500,
    height: 667,
    gain: 1.45,
    draw(p) {
      p.patch(porch, 0, 1, 0, 3.747, [168, 307, 474, 314, 485, 541, 155, 519], 0.094)
      p.gable(
        porch,
        3.737,
        6.18,
        [
          [167, 303],
          [302, 68],
          [481, 306],
        ],
        0.094
      )
      for (const wall of [
        aisle,
        [
          [64.86, 27.14],
          [64.82, 23.1],
        ],
        [
          [68.69, 40.67],
          [68.56, 27.25],
        ],
      ] as Wall[]) {
        const n = Math.round(length(...wall) / 3.9)
        for (let i = 0; i < n; i++)
          p.patch(wall, i / n, (i + 1) / n, 1.7, 6.24, [119, 195, 195, 183, 199, 366, 122, 370], 0.136)
      }
    },
  },
]

function churchBuilding(k: Kit) {
  const stone = 'stone:#bbac94',
    grey = 'slate:#a4a3a4'
  // Aisles, clerestory, chancel and the shorter projecting north porch.
  function ridge(x: number, z: number, w: number, d: number, y: number, r: number, yaw = 0) {
    k.at(x, 0, z, yaw, () => {
      const pitch = Math.atan2(2 * r, w),
        span = Math.hypot(w / 2, r)
      k.box(0, y / 2 - 0.375, 0, w, y + 0.75, d, stone)
      for (const s of [-1, 1]) {
        const f = (d * s) / 2
        k.tri([-w / 2, y, f], [w / 2, y, f], [0, y + r, f], stone)
        k.box((s * w) / 4, y + r / 2 + 0.035, 0, span + 0.27, 0.145, d + 0.34, grey, 0, 0, -s * pitch)
        for (const j of [-1, 1])
          k.box(
            (s * w) / 4,
            y + r / 2 + 0.126,
            j * (d / 2 + 0.12),
            span + 0.3,
            0.125,
            0.205,
            lintel,
            0,
            0,
            -s * pitch
          )
        k.box((s * w) / 2, y - 0.05, 0, 0.215, 0.15, d + 0.1, lead)
      }
      k.rod(0, y + r + 0.13, -d / 2 - 0.19, 0, y + r + 0.13, d / 2 + 0.19, 0.094, grey)
    })
  }
  ridge(53.03, 25.1, 5.84, 19.38, 6.23, 2.04, Math.PI / 2)
  ridge(56.8, 31.64, 7.16, 13.15, 9.38, 1.87, Math.PI / 2)
  ridge(53.03, 37.79, 5.59, 19.38, 6.25, 1.71, Math.PI / 2)
  ridge(65.13, 33.87, 7.01, 13.53, 6.13, 3.16)
  ridge(50.23, 20.29, 5.61, 4.03, 3.73, 2.45)
  for (const x of [48, 54.9, 59.65, 62.3]) {
    k.box(x, 2.385, 21.98, 0.43, 6.27, 0.81, stone)
    for (const y of [1, 4.5, 5.55]) k.box(x, y, 21.951, 0.521, 0.194, 0.88, chalk, -0.22)
  }
  for (let i = 0; i < 5; i++) k.box(51.63 + i * 2.33, 8.762, 28, 0.57, 0.833, 0.19, 'lattice:#c0bdd1')
  along(k, aisle, (w) => {
    for (const y of [0.31, 1.63, 6.23]) k.box(w / 2, y, 0.075, w, 0.18, 0.245, lintel)
  })
  k.box(46.75, 8.91, 31.685, 6.98, 19.32, 7.33, stone)
  for (const y of [10.29, 14.63, 18.58]) k.box(46.75, y, 31.685, 7.185, 0.128, 7.535, lintel)
  for (const x of [43.26, 50.24]) for (const z of [28.02, 35.35]) k.box(x, 8.915, z, 0.175, 19.32, 0.175, stone)
  k.cyl(46.75, 19.42, 31.685, 0.056, 0.091, 1.7, lead, 10)
  k.ball(46.75, 19.56, 31.685, 0.176, 0.176, 0.176, lead)
  for (let j = 0; j < 4; j++) {
    const a = (Math.PI * j) / 2
    k.rod(46.75, 20.2, 31.685, 46.75 + 0.68 * Math.cos(a), 20.2, 31.685 + 0.68 * Math.sin(a), 0.027, lead)
  }
  k.rod(46.75, 20.2, 31.685, 46.75, 20.786, 31.685, 0.032, lead)
}

function churchBeds(k: Kit) {
  // Maintain the existing route to the gate with beds on either side.
  for (const quad of [
    [
      [36.42, 17.55],
      [46.2, 12.79],
      [44.38, 19.24],
      [37.92, 25.22],
    ],
    [
      [51.01, 12.8],
      [54.2, 8.25],
      [63.62, 21.89],
      [52.49, 21.91],
    ],
    [
      [37.99, 25.22],
      [42.68, 21.76],
      [42.91, 35.6],
      [39.14, 35.6],
    ],
  ] as Vec2[][]) {
    const [a, b, c, d] = quad.map(([x, z]): [number, number, number] => [x, -0.024, z])
    k.tri(a, b, c, 'grass:#679544')
    k.tri(a, c, d, 'grass:#709848')
  }
}

function railings(k: Kit) {
  const stone = 'stone:#bbac94'
  for (const edge of churchFence)
    along(k, edge, (w) => {
      k.box(w / 2, 0.127, 0, w, 0.655, 0.375, 'brick:#77614d')
      k.box(w / 2, 0.49, 0, w, 0.088, 0.406, stone)
      const n = Math.ceil(w / 0.134)
      for (let j = 0; j <= n; j++) {
        const x = (w * j) / n
        k.cyl(x, 1.021, 0, 0.014, 0.014, 1.09, lead, 6)
        k.cyl(x, 1.619, 0, 0.006, 0.052, 0.19, lead, 6)
        k.cyl(x, 1.512, 0, 0.041, 0.041, 0.049, lead, 6)
      }
      for (const y of [0.63, 1.431]) k.box(w / 2, y, 0, w, 0.036, 0.06, lead)
    })
  along(k, gardenGate, (w) => {
    for (const x of [0, w]) {
      k.cyl(x, 1.015, 0, 0.049, 0.056, 2.04, lead, 10)
      k.ball(x, 2.065, 0, 0.09, 0.135, 0.09, lead)
    }
    for (const r of [w / 2, w / 2 - 0.125]) {
      const point = (j: number): [number, number, number] => [
        w / 2 + r * Math.cos((j * Math.PI) / 26),
        2 + r * Math.sin((j * Math.PI) / 26),
        0,
      ]
      for (let j = 0; j < 26; j++) k.rod(...point(j), ...point(j + 1), 0.019, lead)
    }
  })
}

function churchyard(k: Kit) {
  rigid(k, wallLevel(porch), () => churchBuilding(k))
  rigid(k, wallLevel(gardenGate), () => railings(k))
  terrain(k, () => churchBeds(k))
  const edge: Wall = [churchFence[0][0], [65.54, 22.74]]
  along(k, edge, () => {
    for (let j = 0; j < 4; j++) {
      const x = 2.36 + j * 2.4
      k.at(x, k.ground(x, 0.305) + 0.04, 0.305, 0.094 * j - 0.1, () =>
        bicycle(k, ['#884235', '#232222', '#48515a', '#465046'][j], j === 0)
      )
    }
    for (let j = 0; j < 9; j++) {
      const x = 2.32 + j * 1.55
      k.ball(x, k.ground(x, -0.72) + 1.01, -0.72, 0.98, 1 + 0.25 * Math.sin(x), 0.82, 'grass:#55733b')
    }
    const y = k.ground(0.09, 0.035)
    k.cyl(0.09, y + 1.617, 0.035, 0.068, 0.078, 3.234, lead, 12)
    for (const [i, name] of [
      'Cambridge Corn Exchange',
      'Tourist Information Centre',
      'Market Square',
      'Cambridge Arts Theatre',
    ].entries()) {
      k.box(1.02, y + 3.04 - i * 0.218, 0.034, 1.87, 0.216, 0.067, lead)
      k.sign(1.012, y + 3.042 - i * 0.218, 0.073, 1.84, 0.208, name, '#202023', '#f0e7cc')
    }
  })
}

// Deployed blinds and gilded corner window, 23 May 2026:
// https://commons.wikimedia.org/wiki/File:1126171_II_1%2C_KING%27S_PARADE_Cambridge_20260523_0002.jpg
// https://cambridgechophouse.co.uk/pre-theatre-dinner
function chopAwning(k: Kit, start: number, end: number) {
  // Stripe the fabric itself so the colours continue across the underside.
  // The cloth has a shallow sag between the back roller and the leading rail.
  const count = 21
  const point = (i: number, t: number): [number, number, number] => [
    start + ((end - start) * i) / (count * 2),
    3.36 - 0.96 * t - 0.076 * Math.sin(t * Math.PI),
    0.32 + 1.63 * t,
  ]
  for (let i = 0; i < count * 2; i++) {
    const cloth = i % 2 ? '#ddc79f' : '#fff6e4'
    for (let j = 0; j < 5; j++) {
      const a = point(i, j / 5),
        b = point(i + 1, j / 5),
        c = point(i, (j + 1) / 5),
        d = point(i + 1, (j + 1) / 5)
      k.tri(a, c, d, cloth)
      k.tri(a, d, b, cloth)
    }
  }
  k.rod(start, 3.36, 0.32, end, 3.36, 0.32, 0.053, '#e5d3b5')
  k.rod(start, 2.4, 1.95, end, 2.4, 1.95, 0.034, '#c2ad8c')
  for (const x of [start + 0.065, end - 0.065]) {
    k.rod(x, 2.15, 0.285, x, 2.37, 1.95, 0.021, lead)
    k.rod(x, 2.37, 1.95, x, 2.4, 1.95, 0.034, lead)
    k.box(x, 2.15, 0.275, 0.082, 0.167, 0.088, lead)
  }
}

// The entrance returns behind the plinth on Bene't Street.
// https://commons.wikimedia.org/wiki/File:Cambridge_Chop_House_-_geograph.org.uk_-_7780995.jpg
function chopFront(k: Kit) {
  const oak = '#37251f',
    bead = '#684732'
  // Close the mitre where the glazed bays project past the brick corner.
  const [x, z] = offset(parade, length(...parade) + 0.107, 0.137)
  k.at(x, wallLevel(turn), z, (yawOf(...parade) + yawOf(...turn)) / 2, () => {
    k.box(0, 1.59, 0, 0.355, 2.45, 0.329, oak)
    k.box(0, 1.59, 0.172, 0.083, 2.45, 0.031, bead)
    k.box(0, 3.123, 0, 0.423, 0.636, 0.394, oak)
    k.box(0, 0.183, 0, 0.374, 0.366, 0.325, '#e3dace')
  })
  for (const edge of [parade, turn, chop]) {
    on(k, edge, (width) => {
      const w = edge === chop ? width * 0.56 : width
      const glass = edge === chop ? width * 0.275 : w
      const bays = edge === parade ? 8 : 3
      const bay = glass / bays
      k.box(w / 2, 3.1, 0.143, w, 0.58, 0.291, oak)
      for (const y of [2.838, 3.35, 3.421])
        k.box(w / 2, y, 0.182, w + 0.034, 0.067, 0.334, y === 3.421 ? lead : oak)
      k.box(w / 2, 2.895, 0.303, w, 0.029, 0.05, bead)
      k.box(glass / 2, 0.163, 0.135, glass, 0.338, 0.273, '#e3dace')
      k.box(glass / 2, 0.35, 0.17, glass, 0.074, 0.313, oak)
      k.box(glass / 2, 0.397, 0.182, glass, 0.023, 0.271, bead)
      if (edge === parade) k.box(w / 2, 1.6, 0.135, w, 2.51, 0.211, 'restaurantWindow:#e4d4bb')
      if (edge === turn) k.box(w / 2, 1.6, 0.164, bay, 2.51, 0.155, 'restaurantWindow:#cab599')
      for (let j = 0; j <= bays; j++) {
        const x = bay * j
        const post = !j || j === bays || (edge === parade && j === 4)
        k.box(x, 1.59, 0.208, post ? 0.127 : 0.055, 2.48, 0.157, oak)
        k.box(x, 1.59, 0.29, 0.022, 2.48, 0.02, bead)
        for (const y of [0.47, 2.55, 2.636]) k.box(x, y, 0.239, post ? 0.162 : 0.088, 0.045, 0.151, bead)
        for (const s of [-1, 1]) {
          if ((j === 0 && s === -1) || (j === bays && s === 1)) continue
          k.rod(x, 2.56, 0.261, x + s * 0.079, 2.735, 0.261, 0.023, oak)
          k.rod(x + s * 0.079, 2.735, 0.261, x + s * 0.286, 2.826, 0.261, 0.023, oak)
        }
      }
      if (edge !== chop) {
        const n = edge === parade ? 2 : 1
        for (let j = 0; j < n; j++) chopAwning(k, (j * w) / n + 0.024, ((j + 1) * w) / n - 0.024)
        return
      }
      const entrance = (glass + w) / 2,
        door = width * 0.4395
      k.sign(w / 2, 3.11, 0.299, w - 0.05, 0.412, 'CAMBRIDGE CHOP HOUSE', '#eee3cf', '#37251f', 0, {
        weight: 400,
        font: 'Georgia, serif',
        height: 1.02,
        tracking: 0.036,
        border: false,
        pixelsPerMetre: 320,
        raised: true,
      })
      k.box(entrance, 1.58, 0.025, w - glass, 2.5, 0.123, '#261a16')
      k.box(entrance, 0.086, 0.281, w - glass, 0.172, 0.565, '#915640')
      k.box(entrance, 0.239, 0.173, w - glass, 0.136, 0.358, '#a5694e')
      for (const x of [width * 0.381, width * 0.498, w - 0.075]) {
        k.box(x, 1.57, 0.147, 0.103, 2.53, 0.137, oak)
        k.box(x, 1.57, 0.222, 0.048, 2.53, 0.023, bead)
      }
      for (const y of [0.573, 2.353]) k.box(door, y, 0.127, 1.38, 0.085, 0.065, oak)
      k.box(door, 0.447, 0.132, 0.329, 0.066, 0.046, brass)
      k.rod(door - 0.526, 1.084, 0.201, door - 0.526, 1.388, 0.201, 0.02, brass)
      for (const y of [1.084, 1.388]) k.rod(door - 0.526, y, 0.096, door - 0.526, y, 0.201, 0.019, brass)
    })
  }
}

function decoration(k: Kit) {
  churchyard(k)
  // The panel below each hanging sign is visible from both approaches.
  on(k, eagle, (w) => {
    const x = signX
    k.box(x, 3.87, 0.79, 0.099, 1.472, 1.078, lead)
    k.box(x, 4.81, 0.79, 0.084, 0.427, 1.03, lead)
    for (const y of [3.153, 4.585, 5.066]) k.box(x, y, 0.79, 0.156, 0.046, 1.179, lead)
    k.rod(x, 5.123, 0.06, x, 5.123, 1.458, 0.035, lead)
    k.rod(x, 5.938, 0.06, x, 5.123, 1.183, 0.026, lead)
    for (let j = 0; j < 3; j++) {
      const a = (i: number): [number, number, number] => [
        x,
        5.3 + Math.cos(i * 0.524) * 0.133 + j * 0.19,
        0.27 + Math.sin(i * 0.524) * 0.133,
      ]
      for (let i = 0; i < 12; i++) k.rod(...a(i), ...a(i + 1), 0.013, lead, 6)
    }
    // Projecting architrave and two small brass lanterns over the pub doorway.
    const door = w * 0.317
    for (const y of [3.61, 3.786]) k.box(door, y, 0.178, 2.355, 0.145, 0.415, lintel)
    for (const s of [-1, 1]) {
      k.box(door + s * 0.886, 1.842, 0.113, 0.128, 3.574, 0.177, lintel)
      const u = door + 1.27 * s
      k.rod(u, 3.328, 0.09, u, 3.296, 0.487, 0.027, lead)
      k.cyl(u, 3.012, 0.476, 0.116, 0.074, 0.294, '!#ffdc93', 6)
      k.cyl(u, 3.236, 0.476, 0.027, 0.179, 0.154, lead, 6)
      k.cyl(u, 2.823, 0.476, 0.119, 0.017, 0.099, lead, 6)
    }
    for (const u of [w * 0.756, w * 0.962]) k.box(u, 1.602, 0.104, 0.069, 3.104, 0.141, lead)
    k.box(w * 0.858, 3.15, 0.111, w * 0.223, 0.129, 0.147, lead)
  })
  // Eaves and plinth heights in metres, grouped by building.
  const fronts: [Wall, number, number][] = [
    [parade, 10.65, 0.2],
    [turn, 10.65, 0.2],
    [chop, 10.65, 0.2],
    [nine, 10.36, 0.74],
    [eagle, 10.05, 0.2],
    [gelato, 10.05, 0.2],
    [crafts, 9.68, 0.2],
    [meat, 9.68, 0.43],
    [bath, 6.94, 0.2],
    [bank, 11.8, 0.2],
    [gifts, 10.1, 0.2],
    [friar, 9.06, 0.2],
    [lane, 9.06, 0.2],
    [library, 13.22, 0.64],
    [inner, 13.22, 0.64],
    [taylor, 13.22, 0.64],
  ]
  for (const [edge, h, size] of fronts) {
    on(k, edge, (w) => {
      k.box(
        w / 2,
        size / 2 - 0.45,
        0.067,
        w,
        0.91 + size,
        0.183,
        edge === friar || edge === lane || edge === meat ? lead : lintel
      )
      k.box(w / 2, h - 0.033, 0.049, w + 0.023, 0.138, 0.27, edge === friar || edge === lane ? lead : chalk)
      if (edge !== turn) {
        k.cyl(0.051, h * 0.5, 0.13, 0.046, 0.057, h, lead, 8)
        for (let i = 1; i < h; i += 2.66) k.cyl(0.051, i, 0.13, 0.065, 0.065, 0.062, lead, 8)
      }
      if (edge === crafts || edge === meat || edge === gelato)
        k.box(w / 2, h / 2, -0.593, w, h, 1.217, edge === meat ? 'brick:#d6b28f' : chalk)
      if (edge === library || edge === inner || edge === taylor) {
        for (const y of [5.23, 9.22, 13.24]) k.box(w / 2, y, 0.126, w, 0.162, 0.467, lintel)
        const bays = edge === taylor ? 4 : edge === inner ? 2 : 3
        for (let j = 0; j < bays; j++) {
          const u = ((j + 0.5) * w) / bays
          k.box(u, 9.538, 0.147, 2.49, 0.13, 0.438, lintel)
          for (const s of [-1, 1]) k.box(u + s * 0.987, 7.338, 0.136, 0.14, 3.708, 0.243, lintel)
        }
      }
    })
  }
  on(k, parade, (w) => {
    for (let i = 0; i < 3; i++) {
      const u = (w * (i + 0.5)) / 3
      k.box(u, 11.215, -1.074, 1.3, 1.65, 1.23, chalk)
      k.box(u, 11.44, -0.425, 0.99, 0.922, 0.1, 'sash:#e8dfd7')
      k.box(u, 12.016, -1.05, 1.475, 0.152, 1.524, lead)
      for (const y of [3.59, 7.14]) k.box(u, y, 0.082, 1.429, 0.093, 0.23, lintel)
    }
  })
  chopFront(k)
  on(k, meat, (w) => {
    for (const u of [0.369, 0.743])
      for (const y of [4.175, 7.324]) {
        const x = w * u
        k.box(x, y, 0.212, 1.28, 0.078, 0.408, lead)
        for (let j = 0; j < 10; j++)
          k.rod(x - 0.6 + j * 0.133, y, 0.404, x - 0.6 + j * 0.133, y + 0.626, 0.404, 0.013, lead)
        k.rod(x - 0.627, y + 0.627, 0.404, x + 0.627, y + 0.627, 0.404, 0.023, lead)
      }
    k.box(w / 2, 3.746, 0.126, w, 0.13, 0.352, lead)
    for (let j = 0; j < 16; j++) k.ball(w * (0.04 + j * 0.057), 3.6, 0.164, 0.031, 0.037, 0.031, '!#ffde9d')
  })
  on(k, friar, (w) => {
    k.tri([0, 9.03, 0], [w, 9.03, 0], [w / 2, 11.78, 0], chalk)
    for (const s of [-1, 1]) k.rod(w / 2, 11.785, 0.07, w * (0.5 + s * 0.5), 9.06, 0.07, 0.09, lead)
    // The Tap has a separate entrance and brass pull on Bene’t Street.
    k.box(4.47, 0.14, 0.165, 1.21, 0.12, 0.243, lintel)
    k.rod(4.22, 1.21, 0.14, 4.22, 1.47, 0.14, 0.018, brass)
    for (const y of [1.21, 1.47]) k.box(4.22, y, 0.091, 0.035, 0.035, 0.1, brass)
  })
  on(k, smokeworks, (w) => {
    // Close the sides of the shopfront over the generic ground-floor sill.
    // Black jambs frame the single-width opening and low stone step.
    k.box(w / 4, 1.82, 0.138, w / 2, 3.58, 0.28, chalk)
    k.box(w / 4, 3.61, 0.15, w / 2 + 0.035, 0.137, 0.34, lead)
    for (const x of [0.62, 1.49]) k.box(x, 1.82, 0.288, 0.11, 3.49, 0.056, lead)
    k.box(1.055, 0.13, 0.293, 0.76, 0.1, 0.063, lintel)
    for (const x of [0.29, 0.5]) k.box(w * x, 2.23, 0.282, 0.084, 2.73, 0.058, lead)
    k.box(w * 0.395, 0.86, 0.282, w * 0.21 + 0.084, 0.081, 0.076, lead)
  })
  for (const edge of [lane, friar])
    on(k, edge, (w) => {
      for (const y of [3.61, 6.563]) k.box(w / 2, y, 0.092, w + 0.072, 0.137, 0.221, lead)
      for (const x of [0, w]) k.box(x, 1.817, 0.077, 0.198, 3.674, 0.28, lead)
    })
  on(k, bath, (w) => {
    k.box(w / 2, 2.92, 0.079, w, 0.137, 0.263, lead)
    k.box(w / 2, 4.34, 0.699, 0.104, 1.164, 0.94, '#1d3426')
    for (const s of [-1, 1])
      k.at(w / 2 + s * 0.058, 4.354, 0.699, (s * Math.PI) / 2, () =>
        k.sign(0, 0, 0, 0.919, 0.65, 'BATH HOUSE', '#294230', '#eee5c5')
      )
    k.rod(w / 2, 4.994, 0.068, w / 2, 4.994, 1.24, 0.034, lead)
  })
  for (const edge of [nine, eagle])
    on(k, edge, (w) => {
      k.box(w / 2, 3.96, 0.09, w, 0.065, 0.231, lead)
      const u = w - 0.53
      for (const y of [4.92, 6.67]) k.cyl(u, y, 0.224, 0.152, 0.155, 0.14, lead, 12)
      k.cyl(u, 5.79, 0.23, 0.109, 0.109, 1.67, '#fcf7e8', 18)
    })
}
// Gold lettering applied directly to the glass. Leave the gaps between
// the letters transparent so the dining room moves behind them.
function CornerWindow() {
  const map = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 480
    const c = canvas.getContext('2d')!
    c.textAlign = 'center'
    c.fillStyle = '#efd290'
    c.shadowColor = '#291807'
    c.shadowBlur = 5
    c.shadowOffsetY = 3
    for (const [word, size, baseline] of [
      ['THE', 38, 60],
      ['CAMBRIDGE', 74, 144],
      ['CHOP', 119, 272],
      ['HOUSE', 116, 389],
    ] as const) {
      c.font = size + 'px Georgia,serif'
      c.fillText(word, 256, baseline, 484)
    }
    c.fillRect(48, 429, 416, 4)
    c.fillRect(77, 439, 358, 2)
    const texture = new T.CanvasTexture(canvas)
    texture.colorSpace = T.SRGBColorSpace
    texture.anisotropy = 4
    return texture
  }, [])
  useEffect(() => () => map.dispose(), [map])
  const [x, z] = offset(turn, length(...turn) / 2, 0.257)
  return (
    <mesh position={[x, wallLevel(turn) + 1.653, z]} rotation-y={yawOf(...turn)}>
      <planeGeometry args={[1.397, 1.31]} />
      <meshStandardMaterial
        map={map}
        transparent
        depthWrite={false}
        roughness={0.4}
        emissiveMap={map}
        emissive="#836738"
      />
    </mesh>
  )
}

function Elevation({ plate }: { plate: Plate }) {
  const glazed = street.includes(plate) && plate.file !== 'sign' && plate.file !== 'posters'
  const geometry = useMemo(() => {
    const p = new Panels(plate.width, plate.height, glazed)
    p.level = wallLevel(plate.wall)
    plate.draw(p)
    return p.geometry()
  }, [plate, glazed])
  const material = useMemo(() => {
    const mat = new T.MeshStandardMaterial({
      map: photos.get('/benet/' + (plate.source ?? plate.file) + '.jpg'),
      roughness: 0.81,
      color: new T.Color().setScalar(plate.gain),
    })
    if (glazed) {
      mat.onBeforeCompile = (s) => {
        s.uniforms.nightGlow = nightGlow
        s.vertexShader =
          'attribute float localY; varying float elevation;\n' +
          s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nelevation=localY;')
        s.fragmentShader =
          'varying float elevation; uniform float nightGlow;\n' +
          s.fragmentShader
            .replace(
              '#include <roughnessmap_fragment>',
              `#include <roughnessmap_fragment>
 float glass=(1.-smoothstep(.05,.23,sampledDiffuseColor.g))*smoothstep(.35,.8,elevation)*(1.-smoothstep(2.9,3.7,elevation));
 roughnessFactor=mix(roughnessFactor,.23,glass);`
            )
            .replace(
              '#include <emissivemap_fragment>',
              `#include <emissivemap_fragment>
 totalEmissiveRadiance+=nightGlow*glass*(diffuseColor.rgb+.054)*vec3(.95,.568,.264);`
            )
      }
    }
    return mat
  }, [plate, glazed])
  const ref = usePrepareShader()
  useProjectionCleanup(geometry, material)
  return <mesh ref={ref} geometry={geometry} material={material} receiveShadow />
}
export function BenetStreet() {
  useLayoutEffect(photos.mount, [])
  return (
    <>
      <Model paint={decoration} />
      <CornerWindow />
      {[...street, ...church].map((plate) => (
        <Elevation key={plate.file} plate={plate} />
      ))}
    </>
  )
}
